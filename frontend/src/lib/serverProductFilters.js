/**
 * Map FilterBar state + sort into catalog API query options.
 * Server owns filtering/sorting for infinite scroll correctness.
 */
export function toServerProductQuery({ filters = {}, sort = 'featured', extras = {} } = {}) {
  const purity = filters.purities?.[0] || extras.purity || undefined
  const occasionFromFilters = filters.occasions || []
  const occasion = occasionFromFilters.length
    ? occasionFromFilters
    : (extras.occasion ? [extras.occasion] : undefined)

  return {
    categoryId: filters.categoryId || extras.categoryId || undefined,
    brandId: filters.brandId || extras.brandId || undefined,
    search: extras.search || undefined,
    purity: purity || undefined,
    genders: filters.genders?.length ? filters.genders : undefined,
    occasions: occasion?.length ? occasion : undefined,
    sizes: filters.sizes?.length ? filters.sizes : undefined,
    stoneTypes: filters.stoneTypes?.length ? filters.stoneTypes : undefined,
    minWeight: filters.minWeight ?? undefined,
    maxWeight: filters.maxWeight ?? undefined,
    minPrice: filters.minPrice ?? undefined,
    maxPrice: filters.maxPrice ?? undefined,
    sort: sort || 'featured',
    enabled: extras.enabled,
  }
}
