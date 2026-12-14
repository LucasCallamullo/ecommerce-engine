namespace Ecommerce.Payments.Application.Services;

using Microsoft.EntityFrameworkCore;
using Ecommerce.Payments.Application.DTOs.Request;
using Ecommerce.Payments.Application.DTOs.Response;
using Ecommerce.Payments.Application.Interfaces;
using Ecommerce.Payments.Domain.Entities;
using Ecommerce.Payments.Domain.Enums;

using Ecommerce.Orders.Contracts.Interfaces;
using Ecommerce.Orders.Contracts.DTOs;

using Ecommerce.Shared.Exceptions;
using Ecommerce.Shared.Database;

public class PaymentService(
    AppDbContext dbContext,
    IOrderContract orderContract,
    IPaymentGateway paymentGateway) : IPaymentService
{
    public async Task<PaymentPreferenceResponse> InitiatePaymentAsync(
        Guid userId,
        int orderId,
        CancellationToken ct = default)
    {
        var order = await orderContract.GetOrderForPaymentAsync(userId, orderId, ct)
            ?? throw AppException.NotFound($"Order #{orderId} was not found.");

        if (order.Status != "PendingPayment")
            throw AppException.BadRequest($"Order #{order.OrderNumber} is in status '{order.Status}' and cannot be paid.");

        if (order.ExpiresAt <= DateTime.UtcNow)
            throw AppException.BadRequest($"Order #{order.OrderNumber} reservation has expired.");

        var preference = await paymentGateway.CreateCheckoutSessionAsync(order, ct);

        var transaction = new PaymentTransaction
        {
            OrderId = order.OrderId,
            Provider = paymentGateway.ProviderName,
            PreferenceId = preference.PreferenceId,
            Status = PaymentStatus.Pending,
            AmountArs = order.TotalAmountArs,
            CreatedAt = DateTime.UtcNow
        };

        dbContext.Set<PaymentTransaction>().Add(transaction);
        await dbContext.SaveChangesAsync(ct);

        return preference;
    }

    public async Task ProcessWebhookAsync(
        MercadoPagoWebhookRequest payload,
        string? queryTopic,
        string? queryId,
        CancellationToken ct = default)
    {
        var eventType = payload.Type ?? queryTopic;
        var externalPaymentId = payload.Data?.Id ?? queryId;

        if (!string.Equals(eventType, "payment", StringComparison.OrdinalIgnoreCase)
            || string.IsNullOrWhiteSpace(externalPaymentId))
        {
            return; // Ignore non-payment events (e.g., merchant_order)
        }

        // Idempotency check: skip if this exact payment ID was already finalized
        var alreadyProcessed = await dbContext.Set<PaymentTransaction>()
            .AnyAsync(t => t.ExternalPaymentId == externalPaymentId
                        && (t.Status == PaymentStatus.Approved || t.Status == PaymentStatus.Rejected), ct);

        if (alreadyProcessed) return;

        // Always fetch authoritative status directly from Mercado Pago API
        var result = await paymentGateway.GetPaymentDetailsAsync(externalPaymentId, ct);
        if (result is null) return;

        var transaction = await dbContext.Set<PaymentTransaction>()
            .OrderByDescending(t => t.CreatedAt)
            .FirstOrDefaultAsync(t => t.OrderId == result.OrderId, ct);

        if (transaction is null)
        {
            transaction = new PaymentTransaction
            {
                OrderId = result.OrderId,
                Provider = paymentGateway.ProviderName,
                AmountArs = result.TransactionAmount,
                CreatedAt = DateTime.UtcNow
            };
            dbContext.Set<PaymentTransaction>().Add(transaction);
        }

        transaction.ExternalPaymentId = result.ExternalPaymentId;
        transaction.Status = result.Status;
        transaction.ProviderStatusDetail = result.StatusDetail;
        transaction.RawPayload = result.RawJson;
        transaction.UpdatedAt = DateTime.UtcNow;

        await dbContext.SaveChangesAsync(ct);

        if (result.Status == PaymentStatus.Approved)
        {
            await orderContract.MarkOrderAsPaidAsync(result.OrderId, result.ExternalPaymentId, ct);
        }
        else if (result.Status is PaymentStatus.Rejected or PaymentStatus.Cancelled)
        {
            await orderContract.FailOrCancelOrderPaymentAsync(result.OrderId, ct);
        }
    }
}