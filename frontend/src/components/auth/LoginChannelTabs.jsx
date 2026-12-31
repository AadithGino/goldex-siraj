import { useTranslation } from 'react-i18next'
import { cn } from '@/lib/utils'

export function LoginChannelTabs({ channel, onChange }) {
  const { t } = useTranslation('auth')
  const tabs = [
    { value: 'phone', label: t('channelPhone') },
    { value: 'email', label: t('channelEmail') },
  ]

  return (
    <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-gold/20 bg-ivory-3/70 p-1">
      {tabs.map((tab) => {
        const active = channel === tab.value
        return (
          <button
            key={tab.value}
            type="button"
            onClick={() => onChange(tab.value)}
            className={cn(
              'rounded-full px-3 py-2 text-sm font-semibold transition-colors',
              active
                ? 'bg-navy text-gold-3 shadow-sm'
                : 'text-muted hover:text-navy',
            )}
          >
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
