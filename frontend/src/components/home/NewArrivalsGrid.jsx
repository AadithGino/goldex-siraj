import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductGrid } from '@/components/product/ProductGrid'
import { useProducts } from '@/hooks/useProducts'

const NEW_ARRIVAL_DAYS = 30

function isNewArrival(product, days = NEW_ARRIVAL_DAYS) {
  const raw = product?.created_at || product?.createdAt
  if (!raw) return false
  const created = new Date(raw).getTime()
  if (!Number.isFinite(created)) return false
  return created >= Date.now() - days * 24 * 60 * 60 * 1000
}

export function NewArrivalsGrid({ products: sourceProducts = null, isLoadingProducts = false }) {
  const { t } = useTranslation(['home', 'common'])
  const usingSharedProducts = Array.isArray(sourceProducts)
  const arrivalsQuery = useProducts({
    createdWithinDays: NEW_ARRIVAL_DAYS,
    limit: 8,
    enabled: !usingSharedProducts,
  })

  const products = usingSharedProducts
    ? sourceProducts
        .filter((product) => isNewArrival(product))
        .sort((a, b) => {
          const at = new Date(a?.created_at || a?.createdAt || 0).getTime()
          const bt = new Date(b?.created_at || b?.createdAt || 0).getTime()
          return bt - at
        })
    : arrivalsQuery.data

  const isLoading = usingSharedProducts ? isLoadingProducts : arrivalsQuery.isLoading
  const error = arrivalsQuery.error

  // Avoid an empty block on the homepage when nothing is new.
  if (!isLoading && !error && !(products?.length)) return null

  return (
    <section className="py-10 sm:py-12">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-[.12em] text-gold">{t('home:newArrivalsEyebrow')}</p>
            <h2 className="font-display text-[clamp(20px,2.2vw,32px)] leading-tight text-navy">
              {t('home:newArrivalsTitle')}
            </h2>
          </div>
          <p className="max-w-sm text-sm text-muted">
            {t('home:newArrivalsSubtitle')}
          </p>
        </div>

        <ProductGrid
          products={products}
          isLoading={isLoading}
          error={error}
          emptyMessage={t('home:newArrivalsEmpty')}
        />

        <div className="mt-8 text-center">
          <Button variant="outline" asChild>
            <Link to="/search?sort=newest">
              {t('common:viewAllTitle')}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
