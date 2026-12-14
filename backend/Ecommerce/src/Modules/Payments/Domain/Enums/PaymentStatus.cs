namespace Ecommerce.Payments.Domain.Enums;

public enum PaymentStatus
{
    Pending = 0,
    Approved = 1,
    Rejected = 2,
    Cancelled = 3,
    Refunded = 4
}