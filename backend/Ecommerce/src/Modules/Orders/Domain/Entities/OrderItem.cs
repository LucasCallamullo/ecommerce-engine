namespace Ecommerce.Orders.Domain.Entities;

using Ecommerce.Orders.Domain.Enums;
using Ecommerce.Shared.Common;

/// <summary>Represents an immutable line-item snapshot belonging to an <see cref="Order"/>.</summary>
public class OrderItem : BaseEntity<int>
{
    public int OrderId { get; set; }

    // Catalog Reference IDs (decoupled scalar FKs)
    public int ProductId { get; set; }
    public int ProductVariantId { get; set; }

    // Frozen Catalog Snapshot at Checkout
    public string ProductName { get; set; } = string.Empty;
    public string VariantName { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }

    // Frozen Unit Pricing (ARS)
    public decimal UnitPriceArs { get; set; }
    public decimal DiscountPercentageArs { get; set; }
    public decimal FinalUnitPriceArs { get; set; }

    public int Quantity { get; set; }
    public decimal LineTotalArs { get; set; }

    public OrderItemStatus Status { get; set; } = OrderItemStatus.Active;

    // Navigation Property
    public Order Order { get; set; } = null!;
}