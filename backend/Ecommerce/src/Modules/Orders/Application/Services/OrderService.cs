namespace Ecommerce.Orders.Application.Services;

using Ecommerce.Orders.Application.DTOs.Request;
using Ecommerce.Orders.Application.DTOs.Response;
using Ecommerce.Orders.Domain.Entities;
using Ecommerce.Orders.Domain.Enums;

using Ecommerce.Carts.Contracts.Interfaces;
using Ecommerce.Products.Contracts.Interfaces;
using Ecommerce.Products.Contracts.DTOs;

using Ecommerce.Orders.Application.Interfaces;

using Ecommerce.Shared.Database;
using Ecommerce.Shared.Exceptions;
using Microsoft.EntityFrameworkCore;
using System.Net;


public class OrderService(
    AppDbContext dbContext,
    ICartContract cartContract,
    IProductContract productContract) : IOrderService
{
    private readonly AppDbContext _dbContext = dbContext;
    private readonly ICartContract _cartContract = cartContract;
    private readonly IProductContract _productContract = productContract;

    public async Task<OrderResponse> CheckoutAsync(Guid userId, OrderRequest request, CancellationToken ct = default)
    {
        var cart = await _cartContract.GetCartByUserIdAsync(userId, ct);
        if (cart is null || cart.Items.Count == 0)
        {
            throw new AppException("Cannot checkout with an empty cart.", HttpStatusCode.BadRequest);
        }

        var variantIds = cart.Items.Select(i => i.ProductVariantId).Distinct().ToList();
        var variants = await _productContract.GetVariantsForCheckoutAsync(variantIds, ct);
        var variantMap = variants.ToDictionary(v => v.ProductVariantId);

        var orderItems = new List<OrderItem>();
        var stockReservations = new List<StockAdjustmentDto>();

        decimal subtotalArs = 0m;
        decimal totalDiscountArs = 0m;

        foreach (var cartItem in cart.Items)
        {
            if (!variantMap.TryGetValue(cartItem.ProductVariantId, out var variant) || !variant.IsActive)
            {
                throw new AppException(
                    $"Product variant (ID: {cartItem.ProductVariantId}) is no longer available.",
                    HttpStatusCode.BadRequest
                );
            }

            if (variant.AvailableStock < cartItem.Quantity)
            {
                throw new AppException(
                    $"Insufficient stock for '{variant.ProductName} - {variant.VariantName}'. Available: {variant.AvailableStock}.",
                    HttpStatusCode.BadRequest
                );
            }

            var discountPerUnit = Math.Round(variant.UnitPriceArs * (variant.DiscountPercentageArs / 100m), 2);
            var finalUnitPrice = variant.UnitPriceArs - discountPerUnit;
            var lineTotal = finalUnitPrice * cartItem.Quantity;

            subtotalArs += variant.UnitPriceArs * cartItem.Quantity;
            totalDiscountArs += discountPerUnit * cartItem.Quantity;

            orderItems.Add(new OrderItem
            {
                ProductId = variant.ProductId,
                ProductVariantId = variant.ProductVariantId,
                ProductName = variant.ProductName,
                VariantName = variant.VariantName,
                Sku = variant.Sku,
                ImageUrl = variant.ImageUrl,
                UnitPriceArs = variant.UnitPriceArs,
                DiscountPercentageArs = variant.DiscountPercentageArs,
                FinalUnitPriceArs = finalUnitPrice,
                Quantity = cartItem.Quantity,
                LineTotalArs = lineTotal,
                Status = OrderItemStatus.Active
            });

            stockReservations.Add(new StockAdjustmentDto(variant.ProductVariantId, cartItem.Quantity));
        }

        const decimal shippingCostArs = 0m; // Extend later with shipping rules
        var totalAmountArs = subtotalArs - totalDiscountArs + shippingCostArs;

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);

        // 1. Reserve stock in Products module
        await _productContract.ReserveStockAsync(stockReservations, ct);

        // 2. Create Order in PendingPayment state (30-minute reservation window)
        var order = new Order
        {
            OrderNumber = GenerateOrderNumber(),
            UserId = userId,
            Status = OrderStatus.PendingPayment,
            SubtotalArs = subtotalArs,
            TotalDiscountArs = totalDiscountArs,
            ShippingCostArs = shippingCostArs,
            TotalAmountArs = totalAmountArs,
            RecipientName = request.RecipientName.Trim(),
            RecipientPhone = request.RecipientPhone.Trim(),
            ShippingAddress = request.ShippingAddress.Trim(),
            ShippingCity = request.ShippingCity.Trim(),
            ShippingProvince = request.ShippingProvince.Trim(),
            ShippingPostalCode = request.ShippingPostalCode.Trim(),
            Notes = request.Notes?.Trim(),
            ExpiresAt = DateTime.UtcNow.AddMinutes(30),
            Items = orderItems
        };

        _dbContext.Set<Order>().Add(order);
        await _dbContext.SaveChangesAsync(ct);

        // 3. Clear user's cart
        await _cartContract.ClearCartAsync(userId, ct);

        await transaction.CommitAsync(ct);

        return MapToOrderResponse(order);
    }

    
    public async Task CancelOrderAsync(Guid userId, int orderId, CancellationToken ct = default)
    {
        var order = await _dbContext.Set<Order>()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId, ct);

        if (order is null)
        {
            throw new AppException($"Order with ID {orderId} was not found.", HttpStatusCode.NotFound);
        }

        if (order.Status != OrderStatus.PendingPayment)
        {
            throw new AppException(
                $"Only orders in '{OrderStatus.PendingPayment}' status can be cancelled.",
                HttpStatusCode.BadRequest
            );
        }

        await using var transaction = await _dbContext.Database.BeginTransactionAsync(ct);

        var stockToRelease = order.Items
            .Where(i => i.Status == OrderItemStatus.Active)
            .Select(i => new StockAdjustmentDto(i.ProductVariantId, i.Quantity))
            .ToList();

        await _productContract.ReleaseStockAsync(stockToRelease, ct);

        order.Status = OrderStatus.Cancelled;
        order.CancelledAt = DateTime.UtcNow;

        foreach (var item in order.Items)
        {
            item.Status = OrderItemStatus.Cancelled;
        }

        await _dbContext.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
    }

    //? ==========================================================================
    //?            GETTERS
    //? ==========================================================================

    public async Task<List<OrderSummaryResponse>> GetAllOrdersAsync(CancellationToken ct = default)
    {
        return await _dbContext.Set<Order>()
            .AsNoTracking()
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new OrderSummaryResponse(
                o.Id,
                o.OrderNumber,
                o.Status,
                o.TotalAmountArs,
                o.Items.Sum(i => i.Quantity),
                o.ExpiresAt,
                o.CreatedAt
            ))
            .ToListAsync(ct);
    }

    public async Task<List<OrderSummaryResponse>> GetMyOrdersAsync(Guid userId, CancellationToken ct = default)
    {
        return await _dbContext.Set<Order>()
            .AsNoTracking()
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new OrderSummaryResponse(
                o.Id,
                o.OrderNumber,
                o.Status,
                o.TotalAmountArs,
                o.Items.Sum(i => i.Quantity),
                o.ExpiresAt,
                o.CreatedAt
            ))
            .ToListAsync(ct);
    }

    public async Task<OrderResponse> GetOrderByIdAsync(
        Guid userId,
        int orderId,
        bool isAdmin = false,
        CancellationToken ct = default)
    {
        var order = await _dbContext.Set<Order>()
            .AsNoTracking()
            .Include(o => o.Items)
            .FirstOrDefaultAsync(o => o.Id == orderId && (isAdmin || o.UserId == userId), ct)
            ?? throw new AppException(
                $"Order with ID {orderId} was not found.",
                HttpStatusCode.NotFound
            );

        return MapToOrderResponse(order);
    }

    //? ================================================================
    //?    PRIVATE METHODS
    //? ================================================================

    private static string GenerateOrderNumber()
    {
        var datePart = DateTime.UtcNow.ToString("yyyyMMdd");
        var randomPart = Random.Shared.Next(100000, 999999);
        return $"ORD-{datePart}-{randomPart}";
    }

    private static OrderResponse MapToOrderResponse(Order order) => new(
        order.Id,
        order.OrderNumber,
        order.Status,
        order.SubtotalArs,
        order.TotalDiscountArs,
        order.ShippingCostArs,
        order.TotalAmountArs,
        order.RecipientName,
        order.RecipientPhone,
        order.ShippingAddress,
        order.ShippingCity,
        order.ShippingProvince,
        order.ShippingPostalCode,
        order.Notes,
        order.ExpiresAt,
        order.PaidAt,
        order.CreatedAt,
        order.Items.Select(i => new OrderItemResponse(
            i.Id,
            i.ProductId,
            i.ProductVariantId,
            i.ProductName,
            i.VariantName,
            i.Sku,
            i.ImageUrl,
            i.UnitPriceArs,
            i.DiscountPercentageArs,
            i.FinalUnitPriceArs,
            i.Quantity,
            i.LineTotalArs,
            i.Status
        )).ToList()
    );
}