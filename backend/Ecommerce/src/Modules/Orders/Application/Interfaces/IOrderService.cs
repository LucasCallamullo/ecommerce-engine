namespace Ecommerce.Orders.Application.Interfaces;

using Ecommerce.Orders.Application.DTOs.Request;
using Ecommerce.Orders.Application.DTOs.Response;

public interface IOrderService
{
    Task<OrderResponse> CheckoutAsync(Guid userId, OrderRequest request, CancellationToken ct = default);
    Task<List<OrderSummaryResponse>> GetMyOrdersAsync(Guid userId, CancellationToken ct = default);
    Task<OrderResponse> GetOrderByIdAsync(Guid userId, int orderId, CancellationToken ct = default);
    Task CancelOrderAsync(Guid userId, int orderId, CancellationToken ct = default);
}