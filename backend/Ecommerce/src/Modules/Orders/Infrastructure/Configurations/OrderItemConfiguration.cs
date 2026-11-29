namespace Ecommerce.Orders.Infrastructure.Persistence.Configurations;

using Ecommerce.Orders.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

public class OrderItemConfiguration : IEntityTypeConfiguration<OrderItem>
{
    public void Configure(EntityTypeBuilder<OrderItem> builder)
    {
        builder.ToTable("order_items");

        builder.HasKey(i => i.Id);

        builder.Property(i => i.ProductName).IsRequired().HasMaxLength(200);
        builder.Property(i => i.VariantName).IsRequired().HasMaxLength(120);
        builder.Property(i => i.Sku).IsRequired().HasMaxLength(64);
        builder.Property(i => i.ImageUrl).HasMaxLength(500);

        builder.Property(i => i.UnitPriceArs).HasPrecision(18, 2);
        builder.Property(i => i.DiscountPercentageArs).HasPrecision(5, 2);
        builder.Property(i => i.FinalUnitPriceArs).HasPrecision(18, 2);
        builder.Property(i => i.LineTotalArs).HasPrecision(18, 2);

        builder.Property(i => i.Status)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(24);

        builder.HasIndex(i => i.OrderId);
        builder.HasIndex(i => i.ProductVariantId);

        // Match parent Order soft-delete query filter
        builder.HasQueryFilter(i => !i.IsDeleted);
    }
}