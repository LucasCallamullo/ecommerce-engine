namespace Ecommerce.Orders.Application.DTOs.Request;
 
public record OrderRequest(
    string RecipientName,
    string RecipientPhone,
    string ShippingAddress,
    string ShippingCity,
    string ShippingProvince,
    string ShippingPostalCode,
    string? Notes
);