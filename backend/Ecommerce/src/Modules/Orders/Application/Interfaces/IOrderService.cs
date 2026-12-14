namespace Ecommerce.Orders.Application.Interfaces;

using Ecommerce.Orders.Application.DTOs.Request;
using Ecommerce.Orders.Application.DTOs.Response;

/// <summary>
/// Defines business operations for order creation, retrieval, and lifecycle management.
/// </summary>
public interface IOrderService
{
    /// <summary>
    /// Creates an order from the user's active cart, reserves stock, and clears the cart.
    /// </summary>
    Task<OrderResponse> CheckoutAsync(Guid userId, OrderRequest request, CancellationToken ct = default);

    /// <summary>
    /// Cancels an unpaid order owned by the user and releases reserved stock.
    /// </summary>
    Task CancelOrderAsync(Guid userId, int orderId, CancellationToken ct = default);

    /// <summary>
    /// Retrieves summaries of all orders across the system (Admin only).
    /// </summary>
    Task<List<OrderSummaryResponse>> GetAllOrdersAsync(CancellationToken ct = default);

    /// <summary>
    /// Retrieves summaries of all orders belonging to the specified user.
    /// </summary>
    Task<List<OrderSummaryResponse>> GetMyOrdersAsync(Guid userId, CancellationToken ct = default);

    /// <summary>
    /// Retrieves full order details and line items if owned by the user or requested by an admin.
    /// </summary>
    Task<OrderResponse> GetOrderByIdAsync(Guid userId, int orderId, bool isAdmin = false, CancellationToken ct = default);
}