import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { BROWSE_PURITIES, normalizePurityParam, shopAllWithPurity } from '@/lib/purityFilter'
import { cn } from '@/lib/utils'

function purityLabel(purity, t) {
  if (!purity) return t('nav:browsePurityAll')
  return t(`nav:purityShort.${purity}`, { defaultValue: String(purity).toUpperCase() })
}

function useBrowsePurityOptions() {
  const { t } = useTranslation(['nav', 'home'])
  const location = useLocation()
  const [searchParams] = useSearchParams()

  const activePurity =
    location.pathname.startsWith('/search')
      ? normalizePurityParam(searchParams.get('purity'))
      : null

  const options = [
    { value: null, to: '/search', label: purityLabel(null, t) },
    ...BROWSE_PURITIES.map((purity) => ({
      value: purity,
      to: shopAllWithPurity(purity),
      label: purityLabel(purity, t),
    })),
  ]

  return { t, location, activePurity, options }
}

/** Desktop nav dropdown: "Purity: All ▾" */
function NavPurityDropdown({ className, t, location, activePurity, options }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuId = useId()

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname, location.search])

  return (
    <div ref={rootRef} className={cn('relative inline-flex', className)}>
      <button
        type="button"
        className="inline-flex items-center gap-1 text-sm font-medium text-navy hover:text-gold"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={t('nav:browsePurity')}
        onClick={() => setOpen((value) => !value)}
      >
        <span>
          {t('nav:browsePurity')}:{' '}
          <span className="text-gold">{purityLabel(activePurity, t)}</span>
        </span>
        <ChevronDown className={cn('h-3.5 w-3.5 shrink-0 transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute start-0 top-[calc(100%+0.5rem)] z-50 min-w-[8.5rem] overflow-hidden rounded-2xl border border-gold/20 bg-ivory py-1 shadow-[0_12px_30px_rgba(26,39,68,0.12)]"
        >
          <p className="px-3.5 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
            {t('nav:browsePurity')}
          </p>
          {options.map((option) => {
            const selected = option.value === activePurity
            return (
              <Link
                key={option.value || 'all'}
                role="menuitem"
                to={option.to}
                className={cn(
                  'block px-3.5 py-2 text-sm font-medium text-navy transition-colors hover:bg-ivory-2 hover:text-gold',
                  selected && 'bg-ivory-2 text-gold',
                )}
                onClick={() => setOpen(false)}
              >
                {option.label}
              </Link>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

/** Mobile: labeled horizontal purity chips under the header row */
function MobilePurityChips({ className, t, activePurity, options }) {
  return (
    <div className={cn('lg:hidden', className)}>
      <div className="flex items-center gap-2">
        <span className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">
          {t('nav:browsePurity')}
        </span>
        <div
          className="-mx-0.5 flex min-w-0 flex-1 gap-1.5 overflow-x-auto px-0.5 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="navigation"
          aria-label={t('nav:browsePurity')}
        >
          {options.map((option) => {
            const selected = option.value === activePurity
            return (
              <Link
                key={option.value || 'all'}
                to={option.to}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition-colors',
                  selected
                    ? 'border-navy bg-navy text-gold-3'
                    : 'border-gold/25 bg-ivory-2 text-navy hover:border-gold',
                )}
              >
                {option.label}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function HeaderBrowsePuritySelect({ className, variant = 'nav' }) {
  const state = useBrowsePurityOptions()
  if (variant === 'chips') {
    return <MobilePurityChips className={className} {...state} />
  }
  return <NavPurityDropdown className={className} {...state} />
}
