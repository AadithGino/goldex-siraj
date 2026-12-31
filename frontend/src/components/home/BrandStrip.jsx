import { useTranslation } from 'react-i18next'
import { BrandCollectionCard } from '@/components/home/BrandCollectionCard'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Skeleton } from '@/components/ui/skeleton'
import { useBrands } from '@/hooks/useBrands'
import { useContentLang } from '@/hooks/useContentLang'
import { pickField } from '@/lib/contentLocale'

/** Shop By Collection — horizontal scroll with in-section arrows (no View all). */
export function BrandStrip() {
  const { t } = useTranslation(['home', 'common'])
  const lang = useContentLang()
  const { data: brands, isLoading: brandsLoading } = useBrands()

  const activeBrands = (brands || []).filter((brand) => brand.is_active !== false)

  if (brandsLoading) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <Skeleton className="mb-6 h-9 w-56" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-[46%] shrink-0 rounded-2xl sm:w-[31%] lg:w-[16%]" />
          ))}
        </div>
      </div>
    )
  }

  if (!activeBrands.length) return null

  return (
    <section className="py-10 sm:py-12">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="mb-6">
          <p className="text-xs font-black uppercase tracking-[.12em] text-gold">{t('home:brandsEyebrow')}</p>
          <h2 className="font-display text-[clamp(20px,2.2vw,32px)] leading-tight text-navy">
            {t('home:shopByBrand')}
          </h2>
        </div>

        <Carousel
          opts={{ align: 'start', dragFree: true, containScroll: 'trimSnaps' }}
          className="px-1"
        >
          <CarouselContent className="-ml-3 sm:-ml-4">
            {activeBrands.map((brand) => {
              const brandName = pickField(brand, 'name', lang)
              const productCount = Number(brand.product_count ?? brand.productCount ?? 0) || 0
              return (
                <CarouselItem
                  key={brand.id}
                  className="basis-[46%] pl-3 sm:basis-[31%] sm:pl-4 md:basis-[24%] lg:basis-[20%] xl:basis-[16.66%]"
                >
                  <BrandCollectionCard
                    brand={brand}
                    brandName={brandName}
                    productCount={productCount}
                    productsLoading={false}
                  />
                </CarouselItem>
              )
            })}
          </CarouselContent>
          {activeBrands.length > 3 && (
            <>
              <CarouselPrevious className="left-0 border-line bg-white/95 shadow-md disabled:opacity-40 sm:left-1" />
              <CarouselNext className="right-0 border-line bg-white/95 shadow-md disabled:opacity-40 sm:right-1" />
            </>
          )}
        </Carousel>
      </div>
    </section>
  )
}
