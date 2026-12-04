namespace Ecommerce.Orders.Domain.Enums;

public enum OrderItemStatus
{
    /// <summary>Item follows the parent Order's fulfillment lifecycle.</summary>
    Active = 1,

    /// <summary>Item was cancelled before shipment (stock released, total adjusted).</summary>
    Cancelled = 2,

    /// <summary>Item was returned and refunded after payment/delivery.</summary>
    Refunded = 3
}