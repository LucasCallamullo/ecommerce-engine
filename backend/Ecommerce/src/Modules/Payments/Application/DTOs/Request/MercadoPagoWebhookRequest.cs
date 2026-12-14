namespace Ecommerce.Payments.Application.DTOs.Request;

using System.Text.Json.Serialization;

public record MercadoPagoWebhookData(
    [property: JsonPropertyName("id")] string? Id
);

public record MercadoPagoWebhookRequest(
    [property: JsonPropertyName("id")] long? Id,
    [property: JsonPropertyName("type")] string? Type,
    [property: JsonPropertyName("action")] string? Action,
    [property: JsonPropertyName("data")] MercadoPagoWebhookData? Data
);