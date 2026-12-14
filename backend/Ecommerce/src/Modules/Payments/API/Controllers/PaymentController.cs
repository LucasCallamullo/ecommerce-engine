namespace Ecommerce.Payments.API.Controllers;

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Ecommerce.Payments.Application.DTOs.Request;
using Ecommerce.Payments.Application.DTOs.Response;
using Ecommerce.Payments.Application.Interfaces;
using Ecommerce.Shared.Auth.Interfaces;

[ApiController]
[Route("api/v1/payments")]
public class PaymentsController(
    IPaymentService paymentService,
    ICurrentUserProvider currentUserProvider) : ControllerBase
{
    /// <summary>Creates a Mercado Pago Checkout Pro preference for a pending order.</summary>
    [HttpPost("checkout/{orderId:int}")]
    [Authorize]
    [ProducesResponseType(typeof(PaymentPreferenceResponse), StatusCodes.Status200OK)]
    public async Task<IActionResult> CreateCheckoutPreference(int orderId, CancellationToken ct)
    {
        var userId = currentUserProvider.GetRequiredUserId();
        var preference = await paymentService.InitiatePaymentAsync(userId, orderId, ct);
        return Ok(preference);
    }

    /// <summary>Receives asynchronous payment notifications from Mercado Pago.</summary>
    [HttpPost("webhook")]
    [AllowAnonymous]
    [ProducesResponseType(StatusCodes.Status200OK)]
    public async Task<IActionResult> Webhook(
        [FromBody] MercadoPagoWebhookRequest? payload,
        [FromQuery] string? topic,
        [FromQuery] string? id,
        CancellationToken ct)
    {
        Console.WriteLine("==================================================");
        Console.WriteLine("   WEBHOOK DE MERCADO PAGO RECIBIDO!");
        Console.WriteLine($"   Topic/Type: {payload?.Type ?? topic} | ID: {payload?.Data?.Id ?? id}");
        Console.WriteLine("==================================================");

        await paymentService.ProcessWebhookAsync(
            payload ?? new MercadoPagoWebhookRequest(null, null, null, null),
            topic,
            id,
            ct);

        Console.WriteLine("==================================================");
        Console.WriteLine("   PAGO PROCESADO / ACTUALIZADO EN BASE DE DATOS");
        Console.WriteLine("==================================================");

        return Ok();
    }
}