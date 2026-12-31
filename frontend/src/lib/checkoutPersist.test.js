import { afterEach, describe, expect, it } from 'vitest'
import {
  clearCheckoutAddressId,
  clearCheckoutDraft,
  clearCheckoutSession,
  persistCheckoutAddressId,
  persistCheckoutDraft,
  readCheckoutAddressId,
  readCheckoutDraft,
} from './checkoutPersist'

afterEach(() => {
  clearCheckoutSession()
})

describe('checkoutPersist', () => {
  it('persists and reads address id in sessionStorage', () => {
    persistCheckoutAddressId('addr-123')
    expect(readCheckoutAddressId()).toBe('addr-123')
    clearCheckoutAddressId()
    expect(readCheckoutAddressId()).toBeNull()
  })

  it('persists checkout draft step and gift fields', () => {
    persistCheckoutDraft({
      step: 2,
      isGift: true,
      giftNote: 'Happy birthday',
      couponCode: 'GOLD10',
    })
    expect(readCheckoutDraft()).toEqual({
      step: 2,
      isGift: true,
      giftNote: 'Happy birthday',
      couponCode: 'GOLD10',
    })
    clearCheckoutDraft()
    expect(readCheckoutDraft()).toBeNull()
  })
})
