namespace Ecommerce.Payments.Application.Interfaces;

using Ecommerce.Payments.Application.DTOs.Request;
using Ecommerce.Payments.Application.DTOs.Response;

public interface IPaymentService
{
    Task<PaymentPreferenceResponse> InitiatePaymentAsync(Guid userId, int orderId, CancellationToken ct = default);
    Task ProcessWebhookAsync(MercadoPagoWebhookRequest payload, string? queryTopic, string? queryId, CancellationToken ct = default);
}