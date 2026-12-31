import { useTranslation } from 'react-i18next'
import { CategoryCard } from '@/components/home/CategoryCard'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Skeleton } from '@/components/ui/skeleton'
import { useCategories } from '@/hooks/useCategories'
import { useContentLang } from '@/hooks/useContentLang'
import { pickField } from '@/lib/contentLocale'

/** Shop By Category — horizontal scroll with in-section arrows (no View all). */
export function CategoryStrip() {
  const { t } = useTranslation(['home', 'common'])
  const lang = useContentLang()
  const { data: categories, isLoading } = useCategories()
  const topLevel = categories?.filter((c) => !c.parent_id) || []

  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6">
        <Skeleton className="mb-6 h-9 w-56" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-[42%] shrink-0 rounded-2xl sm:w-[28%] lg:w-[15%]" />
          ))}
        </div>
      </div>
    )
  }

  if (!topLevel.length) return null

  return (
    <section className="py-10 sm:py-12">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 className="font-display text-[clamp(20px,2.2vw,32px)] leading-tight text-navy">
            {t('home:shopByCategory')}
          </h2>
        </div>

        <Carousel
          opts={{ align: 'start', dragFree: true, containScroll: 'trimSnaps' }}
          className="px-1"
        >
          <CarouselContent className="-ml-3 sm:-ml-4">
            {topLevel.map((category) => (
              <CarouselItem
                key={category.id}
                className="basis-[42%] pl-3 sm:basis-[28%] sm:pl-4 md:basis-[22%] lg:basis-[16.66%]"
              >
                <CategoryCard
                  category={category}
                  name={pickField(category, 'name', lang)}
                />
              </CarouselItem>
            ))}
          </CarouselContent>
          {topLevel.length > 3 && (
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
