namespace Ecommerce.Carts.Contracts.Interfaces;

using Ecommerce.Carts.Contracts.DTOs;

public interface ICartContract
{
    Task<CartSnapshotDto> GetCartByUserIdAsync(Guid userId, CancellationToken ct = default);
    Task ClearCartAsync(Guid userId, CancellationToken ct = default);
}