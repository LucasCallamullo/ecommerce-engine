namespace Ecommerce.Orders.Application.DTOs.Response;

using Ecommerce.Orders.Domain.Enums;

public record OrderItemResponse(
    int Id,
    int ProductId,
    int ProductVariantId,
    string ProductName,
    string VariantName,
    string Sku,
    string? ImageUrl,
    decimal UnitPriceArs,
    decimal DiscountPercentageArs,
    decimal FinalUnitPriceArs,
    int Quantity,
    decimal LineTotalArs,
    OrderItemStatus Status
);

public record OrderResponse(
    int Id,
    string OrderNumber,
    OrderStatus Status,
    decimal SubtotalArs,
    decimal TotalDiscountArs,
    decimal ShippingCostArs,
    decimal TotalAmountArs,
    string RecipientName,
    string RecipientPhone,
    string ShippingAddress,
    string ShippingCity,
    string ShippingProvince,
    string ShippingPostalCode,
    string? Notes,
    DateTime ExpiresAt,
    DateTime? PaidAt,
    DateTime CreatedAt,
    List<OrderItemResponse> Items
);

public record OrderSummaryResponse(
    int Id,
    string OrderNumber,
    OrderStatus Status,
    decimal TotalAmountArs,
    int TotalItems,
    DateTime ExpiresAt,
    DateTime CreatedAt
);