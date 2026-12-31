import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { brandLogoUrl } from '@/lib/catalogPayloads'

export function BrandCollectionCard({ brand, brandName, productCount, productsLoading }) {
  const { t } = useTranslation('common')
  const logo = brandLogoUrl(brand)
  const mark = logo || brand.banner_mobile_url || brand.banner_tablet_url || brand.banner_desktop_url

  return (
    <Link
      to={`/brand/${brand.slug}`}
      className="group flex h-full flex-col items-center rounded-2xl border border-line bg-ivory-2 px-4 py-5 text-center transition-all hover:border-gold/40 hover:shadow-[0_10px_24px_rgba(20,33,61,.12)]"
    >
      <div className="flex h-14 w-full items-center justify-center sm:h-16">
        {mark ? (
          <img
            src={mark}
            alt=""
            className="max-h-12 max-w-[7.5rem] object-contain sm:max-h-14 sm:max-w-[8.5rem]"
          />
        ) : (
          <span className="font-display text-2xl text-gold">{brandName.charAt(0)}</span>
        )}
      </div>
      <p className="mt-3 line-clamp-2 text-sm font-semibold text-navy">{brandName}</p>
      <p className="mt-0.5 text-xs text-muted">
        {productsLoading ? t('loading') : t('pieceCount', { count: productCount })}
      </p>
    </Link>
  )
}
