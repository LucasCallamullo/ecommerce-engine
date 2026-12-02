namespace Ecommerce.Carts.Application.Services.Contracts;

using System.Net;
using Microsoft.EntityFrameworkCore;

using Ecommerce.Carts.Contracts.DTOs;
using Ecommerce.Carts.Contracts.Interfaces;
using Ecommerce.Carts.Domain.Entities;

using Ecommerce.Shared.Database;
using Ecommerce.Shared.Exceptions;


public class CartContract(AppDbContext context) : ICartContract
{
    private readonly AppDbContext _context = context;

    public async Task<CartSnapshotDto> GetCartByUserIdAsync(Guid userId, CancellationToken ct = default)
    {
        return await _context.Set<Cart>()
            .AsNoTracking()
            .Where(c => c.UserId == userId)
            .Select(c => new CartSnapshotDto(
                c.Id,
                c.UserId,
                c.Items.Select(i => new CartItemSnapshotDto(
                    i.VariantId,
                    i.Quantity
                )).ToList()
            ))
            .FirstOrDefaultAsync(ct)
            ?? throw new AppException("Cart not found.", HttpStatusCode.NotFound);
    }

    public async Task ClearCartAsync(Guid userId, CancellationToken ct = default)
    {
        var cart = await _context.Set<Cart>()
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.UserId == userId, ct);

        if (cart is null || cart.Items.Count == 0)
        {
            return;
        }

        _context.Set<CartItem>().RemoveRange(cart.Items);
        await _context.SaveChangesAsync(ct);
    }
}