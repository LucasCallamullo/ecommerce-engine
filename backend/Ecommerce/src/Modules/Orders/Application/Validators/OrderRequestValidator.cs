namespace Ecommerce.Orders.Application.DTOs.Request;

using FluentValidation;

public class OrderRequestValidator : AbstractValidator<OrderRequest>
{
    public OrderRequestValidator()
    {
        RuleFor(x => x.RecipientName)
            .NotEmpty().WithMessage("Recipient name is required.")
            .MaximumLength(120);

        RuleFor(x => x.RecipientPhone)
            .NotEmpty().WithMessage("Recipient phone is required.")
            .MaximumLength(30);

        RuleFor(x => x.ShippingAddress)
            .NotEmpty().WithMessage("Shipping address is required.")
            .MaximumLength(250);

        RuleFor(x => x.ShippingCity)
            .NotEmpty().WithMessage("City is required.")
            .MaximumLength(100);

        RuleFor(x => x.ShippingProvince)
            .NotEmpty().WithMessage("Province is required.")
            .MaximumLength(100);

        RuleFor(x => x.ShippingPostalCode)
            .NotEmpty().WithMessage("Postal code is required.")
            .MaximumLength(20);

        RuleFor(x => x.Notes)
            .MaximumLength(500);
    }
}