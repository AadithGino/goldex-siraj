import { formatVariantSize } from '@/lib/constants'

export function normalizeWhatsAppDigits(raw) {
  if (raw == null || raw === '') return null
  const digits = String(raw).replace(/\D/g, '')
  return digits || null
}

export function formatVariantEnquiryLine(variant) {
  if (!variant) return null
  const parts = []
  const label = String(variant.variant_label || variant.label || '').trim()
  if (label) parts.push(label)
  const sizePart = formatVariantSize(variant)
  if (sizePart && sizePart !== label) parts.push(sizePart)
  if (variant.weight_grams != null && variant.weight_grams !== '') {
    parts.push(`${variant.weight_grams}g`)
  }
  return parts.length ? parts.join(' · ') : null
}

export function buildWhatsAppEnquiryMessage({
  t,
  productName,
  variant,
  productUrl,
  priceLabel,
}) {
  const lines = [t('product:whatsappEnquiry.intro'), '']
  lines.push(`${t('product:whatsappEnquiry.product')}: ${productName}`)

  const variantLine = formatVariantEnquiryLine(variant)
  if (variantLine) {
    lines.push(`${t('product:whatsappEnquiry.variant')}: ${variantLine}`)
  }
  if (variant?.sku) {
    lines.push(`${t('product:whatsappEnquiry.sku')}: ${variant.sku}`)
  }
  if (priceLabel) {
    lines.push(`${t('product:whatsappEnquiry.price')}: ${priceLabel}`)
  }
  if (productUrl) {
    lines.push(`${t('product:whatsappEnquiry.link')}: ${productUrl}`)
  }
  return lines.join('\n')
}

export function buildWhatsAppChatUrl(phoneDigits, message) {
  const phone = normalizeWhatsAppDigits(phoneDigits)
  if (!phone || !message) return null
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
}
