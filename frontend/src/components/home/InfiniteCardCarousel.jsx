import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from '@/components/ui/carousel'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

/**
 * Full-width infinite horizontal strip with corner arrows.
 * Used by Categories / Collections “View all” pages.
 */
export function InfiniteCardCarousel({
  items = [],
  isLoading = false,
  getKey,
  renderItem,
  itemClassName,
  skeletonClassName,
  eyebrow,
  title,
  description,
}) {
  if (isLoading) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-12">
        {eyebrow ? <Skeleton className="mb-2 h-3 w-24" /> : null}
        <Skeleton className="h-10 w-64" />
        {description ? <Skeleton className="mt-3 h-4 w-80 max-w-full" /> : null}
        <div className="mt-10 flex gap-4 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton
              key={i}
              className={cn('h-44 w-[42%] shrink-0 rounded-2xl sm:w-[28%] lg:w-[18%]', skeletonClassName)}
            />
          ))}
        </div>
      </div>
    )
  }

  if (!items.length) {
    return (
      <div className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 sm:py-12">
        {eyebrow ? (
          <p className="text-xs font-black uppercase tracking-[.12em] text-gold">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1 font-display text-[clamp(22px,2.4vw,36px)] leading-tight text-navy">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>
    )
  }

  // Duplicate slides when the set is small so Embla loop feels continuous.
  const loopItems =
    items.length >= 8
      ? items
      : [...items, ...items, ...items].map((item, index) => ({
          item,
          key: `${getKey(item)}-loop-${index}`,
        }))

  const slides =
    items.length >= 8
      ? items.map((item) => ({ item, key: getKey(item) }))
      : loopItems

  return (
    <div className="overflow-x-clip py-10 sm:py-12">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        {eyebrow ? (
          <p className="text-xs font-black uppercase tracking-[.12em] text-gold">{eyebrow}</p>
        ) : null}
        <h1 className="mt-1 font-display text-[clamp(22px,2.4vw,36px)] leading-tight text-navy">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm text-muted">{description}</p> : null}
      </div>

      <div className="relative mt-8 sm:mt-10">
        <Carousel
          opts={{
            align: 'start',
            loop: true,
            dragFree: true,
            containScroll: false,
          }}
          className="mx-auto max-w-[1320px] px-10 sm:px-14"
        >
          <CarouselContent className="-ml-3 sm:-ml-4">
            {slides.map(({ item, key }) => (
              <CarouselItem
                key={key}
                className={cn(
                  'basis-[46%] pl-3 sm:basis-[31%] sm:pl-4 md:basis-[24%] lg:basis-[18%] xl:basis-[15%]',
                  itemClassName,
                )}
              >
                {renderItem(item)}
              </CarouselItem>
            ))}
          </CarouselContent>

          <CarouselPrevious className="left-1 z-10 h-11 w-11 border-gold/30 bg-ivory text-navy shadow-[0_8px_24px_rgba(20,33,61,.14)] hover:bg-ivory-2 hover:text-gold sm:left-2 sm:h-12 sm:w-12" />
          <CarouselNext className="right-1 z-10 h-11 w-11 border-gold/30 bg-ivory text-navy shadow-[0_8px_24px_rgba(20,33,61,.14)] hover:bg-ivory-2 hover:text-gold sm:right-2 sm:h-12 sm:w-12" />
        </Carousel>
      </div>
    </div>
  )
}
