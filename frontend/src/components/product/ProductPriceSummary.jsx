import { useTranslation } from 'react-i18next'
import { formatINR } from '@/lib/pricing'
import { usePriceBreakup } from '@/hooks/usePriceBreakup'
import { Skeleton } from '@/components/ui/skeleton'
import { TabbyPromoSnippet } from '@/components/payments/TabbySnippet'
import { ProductPaymentOptions } from '@/components/product/ProductPaymentOptions'
import { useStoreSettings } from '@/hooks/useStoreSettings'

export function ProductPriceSummary({ variantId, showPaymentOptions = true, showTabbyPromo = true }) {
  const { t } = useTranslation('product')
  const { data: settings } = useStoreSettings()
  const { data: breakup, isLoading, error } = usePriceBreakup(variantId)
  const tabbyOn = settings?.online_checkout_enabled && settings?.tabby_configured
  const hasFixedPrice = breakup?.fixed_price != null || breakup?.price_override != null

  if (isLoading) {
    return (
      <div>
        <Skeleton className="h-10 w-40" />
        <Skeleton className="mt-2 h-4 w-56" />
      </div>
    )
  }

  if (error || !breakup) {
    return <p className="text-sm text-muted">{t('priceUnavailable')}</p>
  }

  return (
    <div>
      <p className="font-display text-[clamp(28px,4vw,36px)] leading-none text-gold">
        {formatINR(breakup.display_total ?? breakup.total)}
      </p>
      {hasFixedPrice ? (
        <p className="mt-2 text-xs text-muted">
          {t('fixedPriceInclusive')} · {t('includesVatNote')}
        </p>
      ) : (
        <p className="mt-2 text-xs text-muted">
          {t('liveGoldRateLine', {
            purity: breakup.purity?.toUpperCase(),
            rate: formatINR(breakup.gold_rate),
          })}
          {Number(breakup.stone_charge) > 0 && ` · ${t('includesStoneCharge')}`}
          {` · ${t('includesVatNote')}`}
        </p>
      )}
      {showTabbyPromo && tabbyOn && (
        <div className="mt-3">
          <TabbyPromoSnippet
            price={breakup.display_total ?? breakup.total}
            source="product"
          />
        </div>
      )}
      {showPaymentOptions ? (
        <ProductPaymentOptions
          price={breakup.display_total ?? breakup.total}
          showTabby={false}
        />
      ) : null}
    </div>
  )
}
