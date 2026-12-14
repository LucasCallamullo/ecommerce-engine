namespace Ecommerce.Payments.Application.DTOs.Response;

public record PaymentPreferenceResponse(
    string PreferenceId,
    string InitPoint,
    string SandboxInitPoint
);