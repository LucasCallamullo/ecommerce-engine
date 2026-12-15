using Ecommerce.Shared.Caching;
using Ecommerce.Shared.Database;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using StackExchange.Redis;

namespace Ecommerce.Shared.DependencyInjection;

public static class SharedServiceExtensions
{
    public static IServiceCollection AddRedisCaching(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var redisConnection = configuration.GetConnectionString("Redis");

        // Graceful fallback: when no Redis connection string is provided (e.g., single-instance free-tier hosting),
        // fall back to in-memory distributed cache to avoid TCP connection timeouts and keep zero-latency caching.
        if (string.IsNullOrWhiteSpace(redisConnection))
        {
            services.AddDistributedMemoryCache();
            services.AddScoped<ICacheService, RedisCacheService>();
            return services;
        }

        services.AddSingleton<IConnectionMultiplexer>(_ =>
        {
            var config = ConfigurationOptions.Parse(redisConnection);
            config.AbortOnConnectFail = false;
            return ConnectionMultiplexer.Connect(config);
        });

        services.AddStackExchangeRedisCache(options =>
        {
            options.Configuration = redisConnection;
            options.InstanceName = "Ecommerce:";
        });

        services.AddScoped<ICacheService, RedisCacheService>();

        return services;
    }

    public static IServiceCollection AddDatabase(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

        services.AddDbContext<AppDbContext>(options =>
            options.ConfigureDatabaseProvider(connectionString));

        return services;
    }

    // Generic overload for AppDbContextFactory (preserves DbContextOptionsBuilder<TContext>)
    // SQL MIGRATIONS & RUNTIME PROVIDER CONFIGURATION
    public static DbContextOptionsBuilder<TContext> ConfigureDatabaseProvider<TContext>(
        this DbContextOptionsBuilder<TContext> optionsBuilder,
        string connectionString) where TContext : DbContext
    {
        ((DbContextOptionsBuilder)optionsBuilder).ConfigureDatabaseProvider(connectionString);
        return optionsBuilder;
    }

    // Non-generic overload for services.AddDbContext<AppDbContext>(options => ...)
    public static DbContextOptionsBuilder ConfigureDatabaseProvider(
        this DbContextOptionsBuilder optionsBuilder,
        string connectionString)
    {
        if (connectionString.Contains("Host=", StringComparison.OrdinalIgnoreCase))
        {
            return optionsBuilder
                .UseNpgsql(connectionString)
                .UseSnakeCaseNamingConvention();
        }

        return optionsBuilder
            .UseSqlite(connectionString)
            .UseSnakeCaseNamingConvention();
    }
}
