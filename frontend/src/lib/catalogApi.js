import { api } from '@/lib/api'
import { isStorefrontVariantValid } from '@/lib/storefrontVariants'
import { fuzzyFilter } from '@/lib/fuzzySearch'

const list = (resource, query = {}) => api.get(`/customer/catalog/${resource}`, { limit: 100, ...query })
export const getCategories = () => list('categories')
export const getBrands = ({ includeInactive = false } = {}) => includeInactive ? api.get('/admin/catalog/brands', { limit: 100 }) : list('brands')
export const getProductVariants = (_productIds, { includeInactive = false } = {}) => (includeInactive ? api.get('/admin/catalog/variants', { limit: 100 }) : list('variants')).then((rows) => rows.sort((a, b) => Number(a.display_order ?? a.weight_grams ?? 0) - Number(b.display_order ?? b.weight_grams ?? 0)))
export const getProductImages = () => list('images').then((rows) => rows.map((image) => ({ ...image, url: image.image_url })))

function normalizeProductDetail(product) {
  if (!product) return null
  const variants = (product.product_variants || product.variants || []).map((variant) => {
    const stones = variant.product_stones || []
    const primaryStone = stones.find((stone) => stone?.stone_type && stone.stone_type !== 'none')
    return {
      ...variant,
      variant_label: variant.label || variant.variant_label,
      size_type: variant.size_type || variant.jewellery_type || null,
      size: variant.size
        || variant.size_label
        || variant.ring_size
        || variant.bangle_size
        || variant.chain_length_inch
        || null,
      stone_type: variant.stone_type || primaryStone?.stone_type || 'none',
      product_stones: stones,
    }
  })
  const images = (product.product_images || product.images || []).map((image) => ({
    ...image,
    url: image.image_url || image.url,
  }))
  return {
    ...product,
    // Storefront/admin UI uses short_desc*; API persists short_description*
    short_desc: product.short_desc ?? product.short_description ?? '',
    short_desc_ar: product.short_desc_ar ?? product.short_description_ar ?? '',
    short_description: product.short_description ?? product.short_desc ?? null,
    short_description_ar: product.short_description_ar ?? product.short_desc_ar ?? null,
    occasions: product.occasions || product.occasion || [],
    variants,
    product_variants: variants,
    images,
    product_images: images,
    category: product.category || product.categories || null,
    categories: product.categories || product.category || null,
    brands: product.brands || product.brand || null,
    certificates: product.certificates || [],
    primary_image: product.primary_image || images.find((image) => image.is_primary)?.image_url || images[0]?.image_url || null,
    has_certificate: product.has_certificate ?? (product.certificates || []).length > 0,
  }
}

/**
 * Server-side hydrated product listing. Returns { items, meta } when withMeta is true,
 * otherwise a plain array for backward-compatible storefront callers.
 */
function joinCsv(value) {
  if (value == null || value === '') return undefined
  if (Array.isArray(value)) {
    const parts = value.map((entry) => String(entry || '').trim()).filter(Boolean)
    return parts.length ? parts.join(',') : undefined
  }
  const raw = String(value).trim()
  return raw || undefined
}

function buildProductListQuery(options = {}) {
  const page = options.page || 1
  const limit = options.limit || 50
  return {
    page,
    limit,
    hydrate: '1',
    search: options.search || undefined,
    category_id: options.categoryId || undefined,
    brand_id: options.brandId || undefined,
    status: options.status || undefined,
    purity: options.purity || undefined,
    gender: joinCsv(options.gender || options.genders),
    occasion: joinCsv(options.occasion || options.occasions),
    size: joinCsv(options.size || options.sizes),
    stone_type: joinCsv(options.stoneType || options.stoneTypes),
    min_weight: options.minWeight ?? undefined,
    max_weight: options.maxWeight ?? undefined,
    min_price: options.minPrice ?? undefined,
    max_price: options.maxPrice ?? undefined,
    sort: options.sort || undefined,
    is_featured: options.featured ? true : undefined,
    created_within_days: options.createdWithinDays || undefined,
    cursor: options.cursor || undefined,
  }
}

function mapProductListRows(data, options = {}) {
  const admin = options.includeInactive
  let mapped = (data || []).map(normalizeProductDetail)
  if (!admin) {
    mapped = mapped
      .map((product) => ({
        ...product,
        variants: (product.variants || []).filter(isStorefrontVariantValid),
        product_variants: (product.product_variants || []).filter(isStorefrontVariantValid),
      }))
      .filter((product) => product.product_variants.length)
  }
  return mapped
}

export async function getProducts(options = {}) {
  const admin = options.includeInactive
  const base = admin ? '/admin/catalog' : '/customer/catalog'
  const query = buildProductListQuery(options)
  const { data, meta } = await api.getWithMeta(`${base}/products`, query)
  let mapped = mapProductListRows(data, options)
  if (options.search && !query.search) {
    mapped = fuzzyFilter(mapped, options.search, ['name', 'name_ar', 'short_description', 'description', 'slug', 'metal_color', 'brands.name'])
  }
  if (options.withMeta) {
    return {
      items: mapped,
      meta: meta || {
        page: query.page,
        limit: query.limit,
        total: mapped.length,
        pages: 1,
        next_cursor: null,
        has_more: false,
      },
    }
  }
  return mapped
}

/** One page for infinite/cursor product lists. */
export async function getProductsPage(options = {}) {
  const result = await getProducts({ ...options, withMeta: true })
  return {
    items: result.items || [],
    meta: result.meta || {},
    nextCursor: result.meta?.next_cursor || null,
    hasMore: Boolean(result.meta?.has_more),
  }
}

/** Direct product detail by id or slug — avoids downloading the full catalog join. */
export async function getProductById(idOrSlug, options = {}) {
  if (!idOrSlug) return null
  const admin = options.includeInactive
  const base = admin ? '/admin/catalog' : '/customer/catalog'
  try {
    const product = await api.get(`${base}/products/${encodeURIComponent(idOrSlug)}`)
    const normalized = normalizeProductDetail(product)
    if (!admin && normalized) {
      normalized.variants = (normalized.variants || []).filter(isStorefrontVariantValid)
      normalized.product_variants = (normalized.product_variants || []).filter(isStorefrontVariantValid)
      if (!normalized.product_variants.length) return null
    }
    return normalized
  } catch {
    return null
  }
}

export const getBanners = () => list('banners')
export const getCurrentGoldRates = async () => (await api.get('/customer/catalog/bootstrap')).gold_rates || []
export const getCurrentGoldBuybackRates = async () => (await api.get('/customer/catalog/bootstrap')).gold_buyback_rates || []
