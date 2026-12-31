import { useTranslation } from 'react-i18next'

const ROWS = [
  ['accountName', 'THE GOLDEX JEWELLERY LLC'],
  ['bankName', 'MASHREQ BANK'],
  ['accountNumber', '019102195162'],
  ['iban', 'AE300330000019102195162'],
  ['swift', 'BOMLAEAD'],
  ['branch', 'DIC'],
]

/** Mashreq account shown when the customer chooses bank transfer. */
export function BankTransferDetails({ className = '' }) {
  const { t } = useTranslation('checkout')

  return (
    <div className={`rounded-lg border border-line bg-white p-3 ${className}`}>
      <p className="text-sm font-semibold text-navy">{t('bankTransfer.title')}</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">{t('bankTransfer.note')}</p>
      <dl className="mt-3 space-y-2 text-sm">
        {ROWS.map(([key, value]) => (
          <div key={key} className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-4">
            <dt className="text-xs font-medium uppercase tracking-wide text-muted">{t(`bankTransfer.${key}`)}</dt>
            <dd className="font-medium text-navy sm:text-right">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
