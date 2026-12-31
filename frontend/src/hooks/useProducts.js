import { useMemo } from 'react'
import { useInfiniteQuery, useQuery } from '@tanstack/react-query'
import { getProducts, getProductById, getProductsPage } from '@/lib/catalogApi'
import { isStorefrontVariantValid } from '@/lib/storefrontVariants'

const DEFAULT_PAGE_SIZE = 24

function pickListOptions(options = {}) {
  return {
    categoryId: options.categoryId,
    brandId: options.brandId,
    featured: options.featured,
    occasion: options.occasion,
    occasions: options.occasions,
    search: options.search,
    purity: options.purity,
    genders: options.genders,
    gender: options.gender,
    sizes: options.sizes,
    size: options.size,
    stoneTypes: options.stoneTypes,
    stoneType: options.stoneType,
    minWeight: options.minWeight,
    maxWeight: options.maxWeight,
    minPrice: options.minPrice,
    maxPrice: options.maxPrice,
    sort: options.sort,
    createdWithinDays: options.createdWithinDays,
    limit: options.limit,
  }
}

export function useProducts(options = {}) {
  const {
    categoryId, brandId, featured, occasion, search, purity, createdWithinDays, limit, enabled = true,
  } = options

  return useQuery({
    queryKey: ['products', { categoryId, brandId, featured, occasion, search, purity, createdWithinDays, limit }],
    queryFn: async () => {
      return getProducts({ categoryId, brandId, featured, occasion, search, purity, createdWithinDays, limit })
    },
    enabled,
    staleTime: 1000 * 60 * 2,
    refetchOnReconnect: false,
  })
}

/**
 * Cursor-based infinite product list for Shop All / category / brand browse.
 */
export function useInfiniteProducts(options = {}) {
  const {
    limit = DEFAULT_PAGE_SIZE,
    enabled = true,
    ...rest
  } = options

  const filters = { ...pickListOptions(rest), limit }

  const query = useInfiniteQuery({
    queryKey: ['products-infinite', filters],
    queryFn: ({ pageParam }) => getProductsPage({
      ...filters,
      cursor: pageParam || undefined,
      page: 1,
    }),
    initialPageParam: null,
    getNextPageParam: (lastPage) => (
      lastPage?.hasMore && lastPage?.nextCursor ? lastPage.nextCursor : undefined
    ),
    enabled,
    staleTime: 1000 * 60 * 2,
    refetchOnReconnect: false,
  })

  const products = useMemo(() => {
    const seen = new Set()
    const rows = []
    for (const page of query.data?.pages || []) {
      for (const product of page.items || []) {
        const id = product?.id
        if (!id || seen.has(id)) continue
        seen.add(id)
        rows.push(product)
      }
    }
    return rows
  }, [query.data])

  const total = query.data?.pages?.[0]?.meta?.total ?? products.length

  return {
    ...query,
    products,
    total,
  }
}

export function useProductBySlug(slug) {
  return useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProductById(slug),
    enabled: !!slug,
    staleTime: 1000 * 60 * 2,
    refetchOnReconnect: false,
  })
}

export function getDefaultVariant(product) {
  const variants = product?.product_variants || []
  if (!variants.length) return null

  const valid = variants.filter(isStorefrontVariantValid)
  const validInStock = valid.filter((variant) => Number(variant.stock_qty || 0) > 0)

  if (validInStock.length) return validInStock[0]
  if (valid.length) return valid[0]
  return variants[0]
}

/** Primary listing image + next gallery image for card hover (if any). */
export function getProductCardImages(product) {
  const sorted = [...(product?.product_images || [])].sort((a, b) => {
    if (a.is_primary !== b.is_primary) return Number(b.is_primary) - Number(a.is_primary)
    return (a.display_order ?? 0) - (b.display_order ?? 0)
  })

  const primary =
    product?.primary_image ||
    sorted.find((img) => img.is_primary)?.url ||
    sorted[0]?.url ||
    null

  const hover = sorted.map((img) => img.url).find((url) => url && url !== primary) || null

  return { primary, hover }
}
