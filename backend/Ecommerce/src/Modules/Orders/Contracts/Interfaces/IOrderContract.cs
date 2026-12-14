namespace Ecommerce.Orders.Contracts.Interfaces;

using Ecommerce.Orders.Contracts.DTOs;

public interface IOrderContract
{
    Task<OrderPaymentDto?> GetOrderForPaymentAsync(Guid userId, int orderId, CancellationToken ct = default);
    Task MarkOrderAsPaidAsync(int orderId, string externalPaymentId, CancellationToken ct = default);
    Task FailOrCancelOrderPaymentAsync(int orderId, CancellationToken ct = default);
}