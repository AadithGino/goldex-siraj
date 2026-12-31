import { describe, expect, it } from 'vitest'
import {
  buildWhatsAppChatUrl,
  buildWhatsAppEnquiryMessage,
} from './whatsappEnquiry'

const t = (key) =>
  ({
    'product:whatsappEnquiry.intro': 'Hello enquiry',
    'product:whatsappEnquiry.product': 'Product',
    'product:whatsappEnquiry.variant': 'Variant',
    'product:whatsappEnquiry.sku': 'SKU',
    'product:whatsappEnquiry.price': 'Price',
    'product:whatsappEnquiry.link': 'Link',
  })[key] ?? key

describe('whatsappEnquiry', () => {
  it('builds message with product, variant, sku, and product page link only', () => {
    const message = buildWhatsAppEnquiryMessage({
      t,
      productName: 'Gold Ring',
      variant: { variant_label: 'Size 16', sku: 'GR-16', weight_grams: 4.2 },
      productUrl: 'https://www.goldexjewellery.ae/product/ring',
      priceLabel: 'AED 1,200',
    })
    expect(message).toContain('Gold Ring')
    expect(message).toContain('Size 16')
    expect(message).toContain('GR-16')
    expect(message).toContain('https://www.goldexjewellery.ae/product/ring')
    expect(message).toContain('AED 1,200')
    expect(message).not.toMatch(/https:\/\/cdn\//)
    expect(message).not.toContain('Image')
  })

  it('buildWhatsAppChatUrl encodes text', () => {
    const url = buildWhatsAppChatUrl('971565084747', 'Hello & test')
    expect(url).toBe('https://wa.me/971565084747?text=Hello%20%26%20test')
  })
})
