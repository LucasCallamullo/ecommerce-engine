namespace Ecommerce.Payments.Application;

using Microsoft.Extensions.DependencyInjection;
using Ecommerce.Payments.Application.Interfaces;
using Ecommerce.Payments.Application.Services;

public static class DependencyInjection
{
    public static IServiceCollection AddPaymentsModule(this IServiceCollection services)
    {
        services.AddScoped<IPaymentService, PaymentService>();
        return services;
    }
}
