namespace Ecommerce.Orders.Domain.Entities;

using Ecommerce.Orders.Domain.Enums;
using Ecommerce.Shared.Common;

/// <summary>Represents a customer purchase order within the Orders bounded context.</summary>
public class Order : BaseEntity<int>
{
    /// <summary>Human-readable unique order code (e.g., "ORD-20261129-0001").</summary>
    public string OrderNumber { get; set; } = string.Empty;

    /// <summary>Foreign key referencing the customer in the Users module.</summary>
    public Guid UserId { get; set; }

    /// <summary>Current lifecycle state of the order.</summary>
    public OrderStatus Status { get; set; } = OrderStatus.PendingPayment;

    // Monetary Totals (Snapshot in ARS at checkout)
    public decimal SubtotalArs { get; set; }
    public decimal TotalDiscountArs { get; set; }
    public decimal ShippingCostArs { get; set; }
    public decimal TotalAmountArs { get; set; }

    // Shipping Destination Snapshot
    public string RecipientName { get; set; } = string.Empty;
    public string RecipientPhone { get; set; } = string.Empty;
    public string ShippingAddress { get; set; } = string.Empty;
    public string ShippingCity { get; set; } = string.Empty;
    public string ShippingProvince { get; set; } = string.Empty;
    public string ShippingPostalCode { get; set; } = string.Empty;
    public string? Notes { get; set; }

    // Lifecycle Timestamps
    /// <summary>Deadline before an unpaid order expires and releases reserved stock.</summary>
    public DateTime ExpiresAt { get; set; }
    public DateTime? PaidAt { get; set; }
    public DateTime? CancelledAt { get; set; }

    // Navigation Properties
    public ICollection<OrderItem> Items { get; set; } = new List<OrderItem>();
}