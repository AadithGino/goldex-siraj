import { useTranslation } from 'react-i18next'
import { BrandCollectionCard } from '@/components/home/BrandCollectionCard'
import { InfiniteCardCarousel } from '@/components/home/InfiniteCardCarousel'
import { useBrands } from '@/hooks/useBrands'
import { useProducts } from '@/hooks/useProducts'
import { useContentLang } from '@/hooks/useContentLang'
import { pickField } from '@/lib/contentLocale'

export function CollectionsPage() {
  const { t } = useTranslation(['home', 'common'])
  const lang = useContentLang()
  const { data: brands, isLoading: brandsLoading } = useBrands()
  const { data: products, isLoading: productsLoading } = useProducts()

  const activeBrands = (brands || []).filter((brand) => brand.is_active !== false)
  const productCountByBrand = new Map()
  ;(products || []).forEach((product) => {
    if (!product.brand_id) return
    productCountByBrand.set(product.brand_id, (productCountByBrand.get(product.brand_id) || 0) + 1)
  })

  return (
    <InfiniteCardCarousel
      items={activeBrands}
      isLoading={brandsLoading}
      getKey={(brand) => brand.id}
      eyebrow={t('home:brandsEyebrow')}
      title={t('home:shopByBrand')}
      description={t('home:collectionsDirectoryDesc')}
      renderItem={(brand) => (
        <BrandCollectionCard
          brand={brand}
          brandName={pickField(brand, 'name', lang)}
          productCount={productCountByBrand.get(brand.id) || 0}
          productsLoading={productsLoading}
        />
      )}
    />
  )
}
