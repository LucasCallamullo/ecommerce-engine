namespace Ecommerce.Orders.Application;

using Microsoft.Extensions.DependencyInjection;

using Ecommerce.Orders.Application.Services;
using Ecommerce.Orders.Application.Interfaces;
using FluentValidation;

using Ecommerce.Orders.Contracts.Interfaces;


public static class DependencyInjection
{
    public static IServiceCollection AddOrdersModule(this IServiceCollection services)
    {
            {
        // 1. Application Services Registration
        services.AddScoped<IOrderService, OrderService>();
        services.AddScoped<IOrderContract, OrderContractService>();

        // contracts to other models
        // services.AddScoped<IProductContract, ProductContract>();

        // 2. Automatic scanning of ALL AbstractValidators in the Application assembly
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);

        // 3. Automatic scanning of ALL Mapster IRegister configurations in the Application assembly
        // var config = TypeAdapterConfig.GlobalSettings;
        // config.Scan(Assembly.GetExecutingAssembly());
    }
        return services;
    }
}
