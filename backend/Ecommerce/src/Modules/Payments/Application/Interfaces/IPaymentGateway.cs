namespace Ecommerce.Payments.Application.Interfaces;

using Ecommerce.Payments.Application.DTOs.Response;
using Ecommerce.Orders.Contracts.Interfaces;
using Ecommerce.Orders.Contracts.DTOs;

public interface IPaymentGateway
{
    string ProviderName { get; }
    Task<PaymentPreferenceResponse> CreateCheckoutSessionAsync(OrderPaymentDto order, CancellationToken ct = default);
    Task<PaymentGatewayResult?> GetPaymentDetailsAsync(string externalPaymentId, CancellationToken ct = default);
}