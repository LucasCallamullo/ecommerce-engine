namespace Ecommerce.Orders.Application.Services;

using Microsoft.EntityFrameworkCore;
using Ecommerce.Orders.Domain.Entities;
using Ecommerce.Orders.Domain.Enums;

using Ecommerce.Shared.Exceptions;
using Ecommerce.Shared.Database;

using Ecommerce.Orders.Contracts.DTOs;
using Ecommerce.Orders.Contracts.Interfaces;

using Ecommerce.Products.Contracts.DTOs;
using Ecommerce.Products.Contracts.Interfaces;

public class OrderContractService(
    AppDbContext dbContext,
    IProductContract productContract) : IOrderContract
{
    private readonly AppDbContext _dbContext = dbContext;
    private readonly IProductContract _productContract = productContract;

    public async Task<OrderPaymentDto?> GetOrderForPaymentAsync(Guid userId, int orderId, CancellationToken ct = default)
    {
        var order = await _dbContext.Set<Order>()
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);

        if (order is null) return null;

        return new OrderPaymentDto(
            order.Id,
            order.OrderNumber,
            order.UserId,
            order.Status.ToString(),
            order.TotalAmountArs,
            order.ExpiresAt,
            order.Items.Select(i => new OrderPaymentItemDto(
                i.VariantName,
                i.Quantity,
                i.FinalUnitPriceArs
            )).ToList()
        );
    }

    public async Task MarkOrderAsPaidAsync(int orderId, string externalPaymentId, CancellationToken ct = default)
    {
        var order = await _dbContext.Set<Order>().FirstOrDefaultAsync(o => o.Id == orderId, ct)
            ?? throw AppException.NotFound($"Order #{orderId} not found.");

        if (order.Status == OrderStatus.Paid) return; // Idempotent

        if (order.Status != OrderStatus.PendingPayment)
            throw AppException.Conflict($"Order #{orderId} cannot be marked as paid from status {order.Status}.");

        order.Status = OrderStatus.Paid;
        order.PaidAt = DateTime.UtcNow;

        await _dbContext.SaveChangesAsync(ct);
    }

    public async Task FailOrCancelOrderPaymentAsync(int orderId, CancellationToken ct = default)
    {
        var order = await _dbContext.Set<Order>()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId, ct);

        if (order is null || order.Status != OrderStatus.PendingPayment) return;

        order.Status = OrderStatus.Cancelled;

        var stockToRelease = order.Items
            .Select(i => new StockAdjustmentDto(i.ProductVariantId, i.Quantity))
            .ToList();

        await _productContract.ReleaseStockAsync(stockToRelease, ct);
        await _dbContext.SaveChangesAsync(ct);
    }
}