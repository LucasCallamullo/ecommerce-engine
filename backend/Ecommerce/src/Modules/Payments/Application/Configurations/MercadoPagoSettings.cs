namespace Ecommerce.Payments.Application.Configurations;

public class MercadoPagoSettings
{
    public const string SectionName = "MercadoPago";

    public string AccessToken { get; set; } = string.Empty;
    public string WebhookSecret { get; set; } = string.Empty;
    public string NotificationUrl { get; set; } = string.Empty;
    public string SuccessUrl { get; set; } = "http://localhost:5173/orders";
    public string FailureUrl { get; set; } = "http://localhost:5173/orders";
    public string PendingUrl { get; set; } = "http://localhost:5173/orders";
}