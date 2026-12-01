namespace Ecommerce.Orders.API.Controllers;

using Ecommerce.Orders.Application.DTOs.Request;
using Ecommerce.Orders.Application.DTOs.Response;
using Ecommerce.Orders.Application.Services;
using Ecommerce.Shared.Auth;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Authorize]
[Route("api/v1/orders")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;
    private readonly ICurrentUserProvider _currentUserProvider;

    public OrdersController(IOrderService orderService, ICurrentUserProvider currentUserProvider)
    {
        _orderService = orderService;
        _currentUserProvider = currentUserProvider;
    }

    /// <summary>Creates a new order from the authenticated user's active cart and reserves stock.</summary>
    [HttpPost("checkout")]
    [ProducesResponseType(typeof(OrderResponse), StatusCodes.Status201Created)]
    public async Task<IActionResult> Checkout([FromBody] CheckoutOrderRequest request, CancellationToken ct)
    {
        var userId = _currentUserProvider.UserId;
        var result = await _orderService.CheckoutAsync(userId, request, ct);
        return CreatedAtAction(nameof(GetOrderById), new { orderId = result.Id }, result);
    }

    /// <summary>Retrieves the authenticated user's order history.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<OrderSummaryResponse>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetMyOrders(CancellationToken ct)
    {
        var userId = _currentUserProvider.UserId;
        var orders = await _orderService.GetMyOrdersAsync(userId, ct);
        return Ok(orders);
    }

    /// <summary>Retrieves detailed information and line items for a specific order.</summary>
    [HttpGet("{orderId:int}")]
    [ProducesResponseType(typeof(OrderResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetOrderById(int orderId, CancellationToken ct)
    {
        var userId = _currentUserProvider.UserId;
        var order = await _orderService.GetOrderByIdAsync(userId, orderId, ct);
        return Ok(order);
    }

    /// <summary>Cancels an unpaid order and releases reserved stock.</summary>
    [HttpPost("{orderId:int}/cancel")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    public async Task<IActionResult> CancelOrder(int orderId, CancellationToken ct)
    {
        var userId = _currentUserProvider.UserId;
        await _orderService.CancelOrderAsync(userId, orderId, ct);
        return NoContent();
    }
}