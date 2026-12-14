namespace Ecommerce.Payments.Infrastructure.Gateways;

using System.Text.Json;
using MercadoPago.Client.Payment;
using MercadoPago.Client.Preference;
using MercadoPago.Config;
using MercadoPago.Resource.Payment;
using MercadoPago.Resource.Preference;
using Microsoft.Extensions.Options;

using Ecommerce.Payments.Application.Configurations;
using Ecommerce.Payments.Application.DTOs.Response;
using Ecommerce.Payments.Application.Interfaces;
// using Ecommerce.Payments.Domain.Enums;

using Ecommerce.Orders.Contracts.Interfaces;
using Ecommerce.Orders.Contracts.DTOs;

using PaymentStatus = Ecommerce.Payments.Domain.Enums.PaymentStatus;

public class MercadoPagoGateway : IPaymentGateway
{
    private readonly MercadoPagoSettings _settings;

    public string ProviderName => "MercadoPago";

    public MercadoPagoGateway(IOptions<MercadoPagoSettings> options)
    {
        _settings = options.Value;
        MercadoPagoConfig.AccessToken = _settings.AccessToken;
    }

    public async Task<PaymentPreferenceResponse> CreateCheckoutSessionAsync(
        OrderPaymentDto order,
        CancellationToken ct = default)
    {
        var request = new PreferenceRequest
        {
            ExternalReference = order.OrderId.ToString(),
            Items = order.Items.Select(item => new PreferenceItemRequest
            {
                Title = item.Title,
                Quantity = item.Quantity,
                CurrencyId = "ARS",
                UnitPrice = item.UnitPriceArs
            }).ToList(),
            BackUrls = new PreferenceBackUrlsRequest
            {
                Success = $"{_settings.SuccessUrl}/{order.OrderId}",
                Failure = $"{_settings.FailureUrl}/{order.OrderId}",
                Pending = $"{_settings.PendingUrl}/{order.OrderId}"
            },
            AutoReturn = "approved",
            NotificationUrl = string.IsNullOrWhiteSpace(_settings.NotificationUrl)
                ? null
                : _settings.NotificationUrl,
            Expires = true,
            ExpirationDateTo = order.ExpiresAt
        };

        var client = new PreferenceClient();
        Preference preference = await client.CreateAsync(request, cancellationToken: ct);

        return new PaymentPreferenceResponse(
            preference.Id,
            preference.InitPoint,
            preference.SandboxInitPoint
        );
    }

    public async Task<PaymentGatewayResult?> GetPaymentDetailsAsync(
        string externalPaymentId,
        CancellationToken ct = default)
    {
        if (!long.TryParse(externalPaymentId, out var numericPaymentId))
            return null;

        var client = new PaymentClient();
        Payment payment = await client.GetAsync(numericPaymentId, cancellationToken: ct);

        if (payment is null || !int.TryParse(payment.ExternalReference, out var orderId))
            return null;

        var mappedStatus = payment.Status?.ToLowerInvariant() switch
        {
            "approved" => PaymentStatus.Approved,
            "rejected" => PaymentStatus.Rejected,
            "cancelled" => PaymentStatus.Cancelled,
            "refunded" or "charged_back" => PaymentStatus.Refunded,
            _ => PaymentStatus.Pending
        };

        return new PaymentGatewayResult(
            ExternalPaymentId: payment.Id?.ToString() ?? externalPaymentId,
            OrderId: orderId,
            Status: mappedStatus,
            StatusDetail: payment.StatusDetail ?? string.Empty,
            TransactionAmount: payment.TransactionAmount ?? 0m,
            RawJson: JsonSerializer.Serialize(payment)
        );
    }
}