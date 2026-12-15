using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace Ecommerce.Shared.Caching;

/// <summary>
/// Distributed cache implementation backed by <see cref="IDistributedCache"/>.
/// Supports Redis via <see cref="IConnectionMultiplexer"/> for prefix-based invalidation,
/// and gracefully degrades to single-instance in-memory caching when Redis is not configured.
/// </summary>
public sealed class RedisCacheService(
    IDistributedCache distributedCache,
    ILogger<RedisCacheService> logger,
    IConnectionMultiplexer? redis = null) : ICacheService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public async Task<T?> GetAsync<T>(string key, CancellationToken ct = default)
    {
        try
        {
            // Reads from the configured IDistributedCache provider (Redis or in-memory fallback)
            var cached = await distributedCache.GetStringAsync(key, ct);
            return cached is null ? default : JsonSerializer.Deserialize<T>(cached, JsonOptions);
        }
        catch (Exception ex)
        {
            // Graceful degradation: log cache failure and allow the caller to fall back to the database
            logger.LogWarning(ex, "Cache GET failed for key {CacheKey}. Falling back to DB.", key);
            return default;
        }
    }

    public async Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, CancellationToken ct = default)
    {
        try
        {
            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = expiration ?? TimeSpan.FromMinutes(10)
            };

            var serialized = JsonSerializer.Serialize(value, JsonOptions);
            await distributedCache.SetStringAsync(key, serialized, options, ct);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Cache SET failed for key {CacheKey}.", key);
        }
    }

    public async Task RemoveAsync(string key, CancellationToken ct = default)
    {
        try
        {
            await distributedCache.RemoveAsync(key, ct);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Cache REMOVE failed for key {CacheKey}.", key);
        }
    }

    public async Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default)
    {
        // Prefix scanning requires a Redis server connection; skip safely when running on in-memory cache
        if (redis is null)
        {
            logger.LogDebug(
                "Skipping prefix invalidation for {Prefix}: running with single-instance in-memory cache.",
                prefix);
            return;
        }

        try
        {
            // Scan all connected Redis endpoints to delete keys matching the module prefix
            var endpoints = redis.GetEndPoints();
            foreach (var endpoint in endpoints)
            {
                var server = redis.GetServer(endpoint);
                var keys = server.Keys(pattern: $"Ecommerce:{prefix}*").ToArray();
                if (keys.Length > 0)
                {
                    var db = redis.GetDatabase();
                    await db.KeyDeleteAsync(keys);
                }
            }
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Redis prefix invalidation failed for {Prefix}.", prefix);
        }
    }
}