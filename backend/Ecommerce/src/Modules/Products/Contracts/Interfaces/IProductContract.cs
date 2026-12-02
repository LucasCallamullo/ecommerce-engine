namespace Ecommerce.Products.Contracts.Interfaces;

using Ecommerce.Products.Contracts.DTOs;

public interface IProductContract
{
    Task<ProductVariantContractDto?> GetVariantByIdAsync(int variantId, CancellationToken ct = default);

    Task<Dictionary<int, ProductVariantContractDto>> GetVariantsByIdsAsync(
        IEnumerable<int> variantIds, 
        CancellationToken ct = default
    );

    // Orders Modules Uses
    Task<List<VariantOrderDto>> GetVariantsForCheckoutAsync(
        IEnumerable<int> variantIds, 
        CancellationToken ct = default
    );

    Task<bool> ReserveStockAsync(List<StockAdjustmentDto> stocks, CancellationToken ct = default);
    Task<bool> ReleaseStockAsync(List<StockAdjustmentDto> stocks, CancellationToken ct = default);
}