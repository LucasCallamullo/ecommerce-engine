namespace Ecommerce.Payments.Domain.Entities;

using Ecommerce.Payments.Domain.Enums;

using Ecommerce.Shared.Common;

/// <summary>Represents a master product entity within the catalog bounded context.</summary>
/// <remarks>
/// Inherits from <see cref="BaseEntity{TKey}"/> to provide core auditing and soft-delete attributes:
/// <list type="bullet">
/// <item><description><c>Id</c>: Integer primary key identifier.</description></item>
/// <item><description><c>CreatedAt</c>: UTC timestamp recorded upon insertion.</description></item>
/// <item><description><c>UpdatedAt</c>: Nullable UTC timestamp recorded upon modification.</description></item>
/// <item><description><c>IsDeleted</c>: Boolean flag for logical soft deletion.</description></item>
/// </list>
/// </remarks>
public class PaymentTransaction : BaseEntity<int>
{
    public int OrderId { get; set; }
    public string Provider { get; set; } = "MercadoPago";
    public string? PreferenceId { get; set; }
    public string? ExternalPaymentId { get; set; }
    public PaymentStatus Status { get; set; } = PaymentStatus.Pending;
    public string? ProviderStatusDetail { get; set; }
    public decimal AmountArs { get; set; }
    public string? RawPayload { get; set; }
}