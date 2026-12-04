namespace Ecommerce.Orders.Domain.Enums;

public enum OrderStatus
{
    /// <summary>Order created and stock reserved; awaiting payment confirmation.</summary>
    PendingPayment = 1,

    /// <summary>Payment approved via payment provider webhook; invoice generated.</summary>
    Paid = 2,

    /// <summary>Order is being prepared/packed in the warehouse.</summary>
    Processing = 3,

    /// <summary>Order has been handed over to the carrier.</summary>
    Shipped = 4,

    /// <summary>Order delivered to the customer.</summary>
    Delivered = 5,

    /// <summary>Order manually cancelled by the customer or admin; stock released.</summary>
    Cancelled = 6,

    /// <summary>Payment window expired without confirmation; stock released automatically.</summary>
    Expired = 7,

    PartiallyRefunded = 8,
    Refunded = 9
}