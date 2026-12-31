import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export function EmailLogin({ onSubmit, isLoading, initialEmail = '' }) {
  const { t } = useTranslation(['auth', 'common'])
  const [email, setEmail] = useState(initialEmail || '')

  const handleSubmit = (e) => {
    e.preventDefault()
    const normalized = String(email || '').trim().toLowerCase()
    if (!normalized || !normalized.includes('@')) return
    onSubmit(normalized)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="login-email" className="mb-2 block text-sm font-medium text-navy">
          {t('auth:emailLabel')}
        </label>
        <Input
          id="login-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={t('auth:emailPlaceholder')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <p className="mt-1 text-xs text-muted">{t('auth:emailHelper')}</p>
      </div>
      <Button type="submit" className="w-full" disabled={isLoading || !email.trim()}>
        {isLoading ? t('common:sending') : t('auth:sendOtp')}
      </Button>
    </form>
  )
}
