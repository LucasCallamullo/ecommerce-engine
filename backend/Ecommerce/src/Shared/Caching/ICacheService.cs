namespace Ecommerce.Shared.Caching;

/// <summary>
/// Defines a distributed caching abstraction for storing, retrieving, and invalidating serialized data.
/// </summary>
public interface ICacheService
{
    /// <summary>
    /// Retrieves a cached item by its unique key and deserializes it to <typeparamref name="T"/>.
    /// </summary>
    /// <typeparam name="T">The expected type of the cached value.</typeparam>
    /// <param name="key">The unique cache key (excluding the global instance prefix).</param>
    /// <param name="ct">A token to observe while waiting for the task to complete.</param>
    /// <returns>The deserialized cached value if found; otherwise, <see langword="null"/> or <see langword="default"/>.</returns>
    Task<T?> GetAsync<T>(string key, CancellationToken ct = default);

    /// <summary>
    /// Serializes and stores an item in the cache with an optional absolute expiration window.
    /// </summary>
    /// <typeparam name="T">The type of the value to cache.</typeparam>
    /// <param name="key">The unique cache key.</param>
    /// <param name="value">The value to serialize and store.</param>
    /// <param name="expiration">Optional time-to-live (TTL). Defaults to 10 minutes if omitted.</param>
    /// <param name="ct">A token to observe while waiting for the task to complete.</param>
    Task SetAsync<T>(string key, T value, TimeSpan? expiration = null, CancellationToken ct = default);

    /// <summary>
    /// Deletes a single cached entry identified by <paramref name="key"/>.
    /// </summary>
    /// <param name="key">The unique cache key to remove.</param>
    /// <param name="ct">A token to observe while waiting for the task to complete.</param>
    Task RemoveAsync(string key, CancellationToken ct = default);

    /// <summary>
    /// Invalidates all cached entries whose keys start with the specified <paramref name="prefix"/>.
    /// </summary>
    /// <param name="prefix">The key prefix pattern to match (e.g., <c>"categories:"</c> or <c>"products:"</c>).</param>
    /// <param name="ct">A token to observe while waiting for the task to complete.</param>
    Task RemoveByPrefixAsync(string prefix, CancellationToken ct = default);
}