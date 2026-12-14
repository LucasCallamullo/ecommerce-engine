namespace Ecommerce.Payments.Infrastructure;

using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Ecommerce.Payments.Application.Configurations;
using Ecommerce.Payments.Application.Interfaces;
using Ecommerce.Payments.Infrastructure.Gateways;

public static class DependencyInjection
{
    public static IServiceCollection AddPaymentsInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.Configure<MercadoPagoSettings>(
            configuration.GetSection(MercadoPagoSettings.SectionName));

        services.AddScoped<IPaymentGateway, MercadoPagoGateway>();

        return services;
    }
}
