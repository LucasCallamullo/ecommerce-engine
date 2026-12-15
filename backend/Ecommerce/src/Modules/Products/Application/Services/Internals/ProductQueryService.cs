namespace Ecommerce.Products.Application.Services.Internals;

using Mapster;
using Microsoft.EntityFrameworkCore;

using Ecommerce.Products.Application.DTOs.Request;
using Ecommerce.Products.Application.DTOs.Response;
using Ecommerce.Products.Application.Interfaces;
using Ecommerce.Products.Domain.Entities;

using Ecommerce.Shared.Database;
using Ecommerce.Shared.Responses;
using Ecommerce.Shared.Common.Constants;
using Ecommerce.Shared.Caching;

/// <summary>
/// Application service providing optimized read-only queries and dynamic filtering over the <see cref="Product"/> catalog.
/// </summary>
public class ProductQueryService(
    AppDbContext context,
    ICacheService cacheService) : IProductQueryService
{
    private readonly AppDbContext _context = context;
    private readonly ICacheService _cacheService = cacheService;

    private const string ProductsCachePrefix = "products:";
    private static readonly TimeSpan ProductsCacheTtl = TimeSpan.FromMinutes(5);

    public async Task<PagedResultDto<ProductResponse>> GetPagedProductsAsync(
        ProductFilterQuery filter,
        CancellationToken ct = default)
    {
        // Step 1: Normalize and clamp pagination parameters before building the cache key
        var (cleanPageNumber, cleanPageSize) = PaginationUtils.Normalize(filter.PageNumber, filter.PageSize);
        var cacheKey = BuildPagedCacheKey(filter, cleanPageNumber, cleanPageSize);

        // Step 2: Attempt to serve the paged result from Redis (Cache-Aside)
        var cachedResult = await _cacheService.GetAsync<PagedResultDto<ProductResponse>>(cacheKey, ct);
        if (cachedResult is not null)
            return cachedResult;

        // Step 3: Base query for active, non-deleted products
        var query = _context.Set<Product>()
            .AsNoTracking()
            .Where(p => p.IsActive && !p.IsDeleted);

        // Step 4: Apply category, subcategory, and brand filters
        if (filter.SubcategoryId.HasValue)
        {
            query = query.Where(p => p.SubcategoryId == filter.SubcategoryId.Value);
        }
        else if (filter.CategoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == filter.CategoryId.Value);
        }

        if (filter.BrandId.HasValue)
        {
            query = query.Where(p => p.BrandId == filter.BrandId.Value);
        }

        // Step 5: Apply optional case-insensitive text search
        if (!string.IsNullOrWhiteSpace(filter.SearchTerm))
        {
            var cleanTerm = filter.SearchTerm.Trim().ToLower();
            query = query.Where(p => p.Name.ToLower().Contains(cleanTerm) ||
                                     p.Slug.Contains(cleanTerm));
        }

        // Step 6: Apply requested sorting strategy
        query = filter.SortBy switch
        {
            "price_asc" => query.OrderBy(p => p.Variants.Min(v => v.PriceArs)),
            "price_desc" => query.OrderByDescending(p => p.Variants.Min(v => v.PriceArs)),
            "name_asc" => query.OrderBy(p => p.Name),
            "name_desc" => query.OrderByDescending(p => p.Name),
            "oldest" => query.OrderBy(p => p.CreatedAt),
            _ => query.OrderByDescending(p => p.Id) // Default: newest first
        };

        // Step 7: Count total matching records before pagination
        var totalCount = await query.CountAsync(ct);

        // Step 8: Apply pagination and Mapster SQL projection
        var items = await query
            .Skip((cleanPageNumber - 1) * cleanPageSize)
            .Take(cleanPageSize)
            .ProjectToType<ProductResponse>()
            .ToListAsync(ct);

        var result = new PagedResultDto<ProductResponse>(items, totalCount, cleanPageNumber, cleanPageSize);

        // Step 9: Store result in Redis for subsequent identical queries
        await _cacheService.SetAsync(cacheKey, result, ProductsCacheTtl, ct);

        return result;
    }

    private static string BuildPagedCacheKey(
        ProductFilterQuery filter,
        int pageNumber,
        int pageSize)
    {
        var search = filter.SearchTerm?.Trim().ToLowerInvariant() ?? string.Empty;
        var sort = filter.SortBy?.Trim().ToLowerInvariant() ?? "newest";

        return $"{ProductsCachePrefix}list:p{pageNumber}:s{pageSize}:cat{filter.CategoryId}:sub{
            filter.SubcategoryId}:brand{filter.BrandId}:sort{sort}:q{search}";
    }
}