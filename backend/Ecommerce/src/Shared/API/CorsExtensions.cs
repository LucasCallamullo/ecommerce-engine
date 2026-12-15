namespace Ecommerce.Shared.API;

using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

/// <summary>
/// Provides extension methods for setting up Cross-Origin Resource Sharing (CORS) 
/// within the application's Dependency Injection container.
/// </summary>
public static class CorsExtensions
{
    /// <summary>
    /// Registers a custom CORS policy named "DefaultCors" to allow requests from the React frontend client.
    /// </summary>
    /// <param name="services">The service collection instance.</param>
    /// <param name="config">The application configuration properties for dynamic origin loading.</param>
    /// <returns>The updated <see cref="IServiceCollection"/> for method chaining.</returns>
    public static IServiceCollection AddCustomCors(this IServiceCollection services, IConfiguration config)
    {
        // Load additional allowed origins from configuration/environment variables (e.g., Cors__AllowedOrigins__0)
        var configuredOrigins = config.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];

        var allowedOrigins = configuredOrigins
            .Concat(["http://localhost:5173", "https://ecommerce-engine-peach.vercel.app"])
            .Select(origin => origin.TrimEnd('/'))
            .Distinct()
            .ToArray();

        services.AddCors(options =>
        {
            options.AddPolicy("DefaultCors", policy =>
            {
                policy.WithOrigins(allowedOrigins)
                      .AllowAnyHeader()
                      .AllowAnyMethod()
                      .AllowCredentials(); // Enables credentials (cookies, auth headers)
            });
        });

        return services;
    }
}