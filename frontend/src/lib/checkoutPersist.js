const ADDRESS_KEY = 'goldex:checkout:addressId'
const DRAFT_KEY = 'goldex:checkout:draft'

export function readCheckoutAddressId() {
  try {
    const id = sessionStorage.getItem(ADDRESS_KEY)
    return id && String(id).trim() ? id : null
  } catch {
    return null
  }
}

export function persistCheckoutAddressId(id) {
  try {
    if (id) sessionStorage.setItem(ADDRESS_KEY, String(id))
    else sessionStorage.removeItem(ADDRESS_KEY)
  } catch {
    /* private mode */
  }
}

export function clearCheckoutAddressId() {
  try {
    sessionStorage.removeItem(ADDRESS_KEY)
  } catch {
    /* ignore */
  }
}

/** Persist checkout UI draft so tab blur / soft remounts do not reset the flow. */
export function readCheckoutDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return null
    return {
      step: Number.isInteger(parsed.step) ? Math.min(2, Math.max(0, parsed.step)) : 0,
      isGift: Boolean(parsed.isGift),
      giftNote: typeof parsed.giftNote === 'string' ? parsed.giftNote : '',
      couponCode: typeof parsed.couponCode === 'string' ? parsed.couponCode : null,
    }
  } catch {
    return null
  }
}

export function persistCheckoutDraft(draft) {
  try {
    if (!draft) {
      sessionStorage.removeItem(DRAFT_KEY)
      return
    }
    sessionStorage.setItem(
      DRAFT_KEY,
      JSON.stringify({
        step: Number.isInteger(draft.step) ? draft.step : 0,
        isGift: Boolean(draft.isGift),
        giftNote: typeof draft.giftNote === 'string' ? draft.giftNote : '',
        couponCode: draft.couponCode || null,
      }),
    )
  } catch {
    /* private mode */
  }
}

export function clearCheckoutDraft() {
  try {
    sessionStorage.removeItem(DRAFT_KEY)
  } catch {
    /* ignore */
  }
}

export function clearCheckoutSession() {
  clearCheckoutAddressId()
  clearCheckoutDraft()
}
