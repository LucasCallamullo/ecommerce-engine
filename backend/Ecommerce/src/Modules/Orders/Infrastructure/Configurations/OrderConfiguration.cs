namespace Ecommerce.Orders.Infrastructure.Configurations;

using Ecommerce.Orders.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("orders");

        builder.HasKey(o => o.Id);

        builder.Property(o => o.OrderNumber)
            .IsRequired()
            .HasMaxLength(32);

        builder.HasIndex(o => o.OrderNumber)
            .IsUnique();

        builder.Property(o => o.Status)
            .IsRequired()
            .HasConversion<string>()
            .HasMaxLength(24);

        // Monetary columns
        builder.Property(o => o.SubtotalArs).HasPrecision(18, 2);
        builder.Property(o => o.TotalDiscountArs).HasPrecision(18, 2);
        builder.Property(o => o.ShippingCostArs).HasPrecision(18, 2);
        builder.Property(o => o.TotalAmountArs).HasPrecision(18, 2);

        // Shipping snapshot
        builder.Property(o => o.RecipientName).IsRequired().HasMaxLength(120);
        builder.Property(o => o.RecipientPhone).IsRequired().HasMaxLength(30);
        builder.Property(o => o.ShippingAddress).IsRequired().HasMaxLength(250);
        builder.Property(o => o.ShippingCity).IsRequired().HasMaxLength(100);
        builder.Property(o => o.ShippingProvince).IsRequired().HasMaxLength(100);
        builder.Property(o => o.ShippingPostalCode).IsRequired().HasMaxLength(20);
        builder.Property(o => o.Notes).HasMaxLength(500);

        // Query performance indexes
        builder.Property(o => o.UserId)
            .IsRequired();
        builder.HasIndex(o => new { o.UserId, o.CreatedAt });
        builder.HasIndex(o => new { o.Status, o.ExpiresAt });

        // Global soft-delete filter (consistent with BaseEntity)
        builder.HasQueryFilter(o => !o.IsDeleted);

        // Relationship: Order 1 -> N OrderItems
        builder.HasMany(o => o.Items)
            .WithOne(i => i.Order)
            .HasForeignKey(i => i.OrderId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}