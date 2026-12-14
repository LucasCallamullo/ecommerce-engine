namespace Ecommerce.Orders.Contracts.DTOs;

public record OrderPaymentItemDto(
    string Title,
    int Quantity,
    decimal UnitPriceArs
);

public record OrderPaymentDto(
    int OrderId,
    string OrderNumber,
    Guid UserId,
    string Status,
    decimal TotalAmountArs,
    DateTime ExpiresAt,
    List<OrderPaymentItemDto> Items
);
