namespace Ecommerce.Carts.Contracts.DTOs;

public record CartSnapshotDto(
    int CartId,
    Guid UserId,
    List<CartItemSnapshotDto> Items
);

public record CartItemSnapshotDto(
    int ProductVariantId,
    int Quantity
);