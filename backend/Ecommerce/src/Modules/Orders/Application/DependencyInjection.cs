using Microsoft.Extensions.DependencyInjection;

namespace Ecommerce.Orders.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddOrdersModule(this IServiceCollection services)
    {
        // Register application services, validators, and contracts
        return services;
    }
}
