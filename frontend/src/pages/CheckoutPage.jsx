import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import { RequireCustomer } from '@/components/auth/RequireCustomer'
import { AddressSelect } from '@/components/checkout/AddressSelect'
import { CheckoutFlowLayout } from '@/components/checkout/CheckoutFlowLayout'
import { CheckoutOrderSidebar } from '@/components/checkout/CheckoutOrderSidebar'
import { OrderReview } from '@/components/checkout/OrderReview'
import { PaymentConfirm } from '@/components/checkout/PaymentConfirm'
import { useCart } from '@/hooks/useCart'
import { useCartTotals } from '@/hooks/useCartTotals'
import { useAddresses } from '@/hooks/useAddresses'
import { usePlaceOrder } from '@/hooks/useOrders'
import { useTabbyAbandon } from '@/hooks/useTabby'
import { Button } from '@/components/ui/button'
import { formatAED } from '@/lib/pricing'
import { tabbyReasonFromError, tabbyUnavailableMessage } from '@/lib/tabby'
import {
  clearCheckoutAddressId,
  clearCheckoutSession,
  persistCheckoutAddressId,
  persistCheckoutDraft,
  readCheckoutAddressId,
  readCheckoutDraft,
} from '@/lib/checkoutPersist'
import { cn } from '@/lib/utils'

function CheckoutPageContent() {
  const { t } = useTranslation(['checkout', 'common', 'errors'])
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { items, isLoading: cartLoading } = useCart()
  const { addresses, create, isSaving, isLoading: addressesLoading } = useAddresses()
  const { mutateAsync: placeOrder, isPending: isPlacing } = usePlaceOrder()
  const { mutateAsync: abandonTabbyOrder } = useTabbyAbandon()
  const [tabbyNotice, setTabbyNotice] = useState(null)
  const [tabbyRejectionReason, setTabbyRejectionReason] = useState(null)
  const [returningFromTabby, setReturningFromTabby] = useState(false)
  const draft = useMemo(() => readCheckoutDraft(), [])

  const steps = useMemo(
    () => [
      t('checkout:step.address'),
      t('checkout:step.review'),
      t('checkout:step.confirm'),
    ],
    [t]
  )

  const [step, setStep] = useState(() => draft?.step ?? 0)
  const [selectedAddressId, setSelectedAddressId] = useState(() => readCheckoutAddressId())
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState(() => (
    draft?.couponCode ? { code: draft.couponCode } : null
  ))
  const [isGift, setIsGift] = useState(() => Boolean(draft?.isGift))
  const [giftNote, setGiftNote] = useState(() => draft?.giftNote || '')

  const idempotencyKeyRef = useRef(
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `checkout-${Date.now()}-${Math.random().toString(36).slice(2)}`
  )
  const expectedTotalRef = useRef(null)
  const [leavingForPayment, setLeavingForPayment] = useState(false)

  const totals = useCartTotals(items, appliedCoupon?.code || null)

  useEffect(() => {
    if (step === 2 && totals.total > 0) {
      expectedTotalRef.current = totals.total
    }
  }, [step, totals.total])

  // Keep checkout draft across tab switches / soft remounts (not a hard navigation reload).
  useEffect(() => {
    persistCheckoutDraft({
      step,
      isGift,
      giftNote,
      couponCode: appliedCoupon?.code || null,
    })
  }, [step, isGift, giftNote, appliedCoupon?.code])

  const activeAddressId =
    selectedAddressId || addresses.find((a) => a.is_default)?.id || addresses[0]?.id

  // Tabby cancel/failure URLs land here with the bag intact; release the unpaid attempt.
  useEffect(() => {
    const outcome = searchParams.get('tabby')
    const orderId = searchParams.get('order')
    if (!outcome) return
    setSearchParams({}, { replace: true })
    if (outcome !== 'cancelled' && outcome !== 'failed') return
    setTabbyNotice(outcome)
    if (!orderId) return
    setReturningFromTabby(true)
    abandonTabbyOrder(orderId)
      .then((result) => {
        if (result?.outcome === 'paid') {
          setLeavingForPayment(true)
          navigate(`/orders/${orderId}`, { replace: true })
        }
      })
      .catch(() => {})
      .finally(() => setReturningFromTabby(false))
  }, [])

  const resumedFromTabbyRef = useRef(false)
  useEffect(() => {
    if (!tabbyNotice || !activeAddressId || resumedFromTabbyRef.current) return
    resumedFromTabbyRef.current = true
    setStep(2)
  }, [tabbyNotice, activeAddressId])

  const handleSaveAddress = async (form) => {
    try {
      const saved = await create(form)
      setSelectedAddressId(saved.id)
      persistCheckoutAddressId(saved.id)
      setShowAddressForm(false)
      toast.success(t('common:addressSaved'))
    } catch (err) {
      toast.error(err.message || t('errors:checkout.saveAddressFailed'))
    }
  }

  const handlePlaceOrder = async ({
    lang,
    paymentMethod,
    paymentProvider,
    paymentMode,
    walletApply,
    isGift: giftOrder,
    giftNote: note,
  } = {}) => {
    if (!activeAddressId) {
      toast.error(t('errors:checkout.selectAddress'))
      return
    }
    setTabbyNotice(null)
    try {
      const result = await placeOrder({
        lang,
        addressId: activeAddressId,
        couponCode: appliedCoupon?.code,
        paymentMethod: paymentMethod || 'cod',
        paymentProvider: paymentProvider || null,
        paymentMode: paymentMode || (paymentMethod === 'manual' ? 'bank_transfer' : 'cash'),
        walletApply: walletApply || 0,
        isGift: !!giftOrder,
        giftNote: giftOrder ? note?.trim() : null,
        idempotencyKey: idempotencyKeyRef.current,
      })

      const expected = expectedTotalRef.current
      if (
        expected != null &&
        result.total != null &&
        Math.abs(Number(result.total) - expected) > 0.02
      ) {
        toast.warning(t('common:priceUpdatedAtCheckout', { amount: formatAED(result.total) }), {
          duration: 6000,
        })
      }

      if (paymentProvider === 'tabby' && result.checkout_url) {
        persistCheckoutAddressId(activeAddressId)
        persistCheckoutDraft({
          step: 2,
          isGift: !!giftOrder,
          giftNote: giftOrder ? note?.trim() || '' : '',
          couponCode: appliedCoupon?.code || null,
        })
        setLeavingForPayment(true)
        toast.message(t('checkout:tabby.redirecting'))
        window.location.assign(result.checkout_url)
        return
      }

      toast.success((paymentMethod || 'cod') === 'manual'
        ? `Order ${result.order_number} placed. The store will contact you with bank-transfer instructions.`
        : paymentMethod === 'online'
          ? 'Redirecting to secure online payment…'
          : t('common:orderPlaced', { number: result.order_number }))

      if (result.checkout_url) {
        setLeavingForPayment(true)
        navigate(`/orders/${result.order_id}`, { replace: true })
        window.location.assign(result.checkout_url)
        return
      }

      clearCheckoutSession()
      navigate(`/orders/${result.order_id}`, { replace: true })
    } catch (err) {
      setLeavingForPayment(false)
      const tabbyReason = paymentProvider === 'tabby' ? tabbyReasonFromError(err) : null
      if (tabbyReason) {
        setTabbyRejectionReason(tabbyReason)
        toast.error(tabbyUnavailableMessage(tabbyReason, t))
        return
      }
      toast.error(err.message || t('errors:checkout.placeOrderFailed'))
    }
  }

  if (!cartLoading && !items.length && !isPlacing && !leavingForPayment) {
    navigate('/cart', { replace: true })
    return null
  }

  const sidebar = (
    <CheckoutOrderSidebar
      linePrices={totals.linePrices}
      totals={totals}
      isLoading={totals.isLoading || cartLoading}
      showCheckout={false}
    />
  )

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-xs font-black uppercase tracking-[.12em] text-gold">{t('checkout:checkoutEyebrow')}</p>
        <h1 className="font-display text-[clamp(28px,3.3vw,46px)] text-navy">{t('checkout:checkoutTitle')}</h1>
      </div>

      <div className="mb-8 flex gap-2">
        {steps.map((label, index) => (
          <div
            key={label}
            className={cn(
              'flex flex-1 items-center justify-center rounded-full border py-2 text-xs font-semibold sm:text-sm',
              index === step
                ? 'border-navy bg-navy text-gold-3'
                : index < step
                  ? 'border-gold/30 bg-ivory-3 text-gold'
                  : 'border-gold/20 text-muted'
            )}
          >
            {index + 1}. {label}
          </div>
        ))}
      </div>

      {tabbyNotice && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{tabbyNotice === 'cancelled' ? t('checkout:tabby.cancelled') : t('checkout:tabby.failed')}</p>
        </div>
      )}

      <CheckoutFlowLayout
        sidebar={sidebar}
        main={
          <>
            {step === 0 && (
              <div>
                <h2 className="mb-4 font-display text-xl text-navy sm:text-2xl">{t('checkout:deliveryAddress')}</h2>
                {addressesLoading ? (
                  <p className="text-sm text-muted">{t('common:loadingAddresses')}</p>
                ) : (
                  <AddressSelect
                    addresses={addresses}
                    selectedId={activeAddressId}
                    onSelect={(id) => {
                      setSelectedAddressId(id)
                      persistCheckoutAddressId(id)
                    }}
                    showForm={showAddressForm}
                    onToggleForm={() => setShowAddressForm((v) => !v)}
                    onSaveAddress={handleSaveAddress}
                    isSaving={isSaving}
                  />
                )}
                <div className="mt-6 flex justify-end">
                  <Button disabled={!activeAddressId} onClick={() => setStep(1)}>
                    {t('common:continue')}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="mb-4 font-display text-xl text-navy sm:text-2xl">{t('checkout:reviewOrder')}</h2>
                <OrderReview
                  totals={totals}
                  appliedCoupon={appliedCoupon}
                  onApplyCoupon={setAppliedCoupon}
                  onRemoveCoupon={() => setAppliedCoupon(null)}
                />
                <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                  <Button variant="outline" onClick={() => setStep(0)}>
                    <ChevronLeft className="h-4 w-4" />
                    {t('common:back')}
                  </Button>
                  <Button
                    disabled={totals.isLoading || !!totals.error || !(totals.total > 0)}
                    onClick={() => setStep(2)}
                  >
                    {t('common:continue')}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
                {totals.error && (
                  <div className="mt-3 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    <p>Could not load an authoritative quote. Order placement is blocked until the quote succeeds.</p>
                    <Button
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onClick={() => totals.refetch?.()}
                    >
                      Retry quote
                    </Button>
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="mb-4 font-display text-xl text-navy sm:text-2xl">{t('checkout:payment')}</h2>
                {totals.error || totals.isLoading || !(totals.total > 0) ? (
                  <div className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-3 text-sm text-destructive">
                    {totals.isLoading
                      ? 'Loading locked checkout total…'
                      : 'Quote failed. AED 0.00 is not a valid total. Retry before placing the order.'}
                    {!totals.isLoading && (
                      <Button size="sm" variant="outline" className="mt-2" onClick={() => totals.refetch?.()}>
                        Retry quote
                      </Button>
                    )}
                  </div>
                ) : (
                  <PaymentConfirm
                    total={totals.total}
                    addressId={activeAddressId}
                    tabbyRejectionReason={tabbyRejectionReason}
                    onConfirm={handlePlaceOrder}
                    isPlacing={isPlacing || returningFromTabby}
                    isGift={isGift}
                    giftNote={giftNote}
                    onIsGiftChange={setIsGift}
                    onGiftNoteChange={setGiftNote}
                  />
                )}
                <div className="mt-4">
                  <Button variant="outline" onClick={() => setStep(1)}>
                    <ChevronLeft className="h-4 w-4" />
                    {t('common:backToReview')}
                  </Button>
                </div>
              </div>
            )}
          </>
        }
      />
    </div>
  )
}

export function CheckoutPage() {
  return (
    <RequireCustomer>
      <CheckoutPageContent />
    </RequireCustomer>
  )
}
