namespace Ecommerce.Payments.Application.DTOs.Response;

using Ecommerce.Payments.Domain.Enums;

public record PaymentGatewayResult(
    string ExternalPaymentId,
    int OrderId,
    PaymentStatus Status,
    string StatusDetail,
    decimal TransactionAmount,
    string RawJson
);