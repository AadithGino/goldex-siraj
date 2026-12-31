import { useEffect, useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { PhoneLogin } from '@/components/auth/PhoneLogin'
import { EmailLogin } from '@/components/auth/EmailLogin'
import { LoginChannelTabs } from '@/components/auth/LoginChannelTabs'
import { OtpInput } from '@/components/auth/OtpInput'
import { useCustomerAuth } from '@/contexts/CustomerAuthContext'
import { PolicyLinks } from '@/components/legal/PolicyLinks'

const PHONE_LOGIN_ENABLED = false
const SHOW_TEST_OTP = false

function parseLoginDeepLink(search) {
  const params = new URLSearchParams(search)
  const channelRaw = String(params.get('channel') || '').toLowerCase()
  const email = String(params.get('email') || '').trim().toLowerCase()
  const phone = String(params.get('phone') || '').trim()
  const step = String(params.get('step') || '').toLowerCase()

  if (channelRaw === 'email' || email) {
    if (!email || !email.includes('@')) return null
    return {
      channel: 'email',
      email,
      phone: null,
      goToOtp: step !== 'identify',
    }
  }

  if (channelRaw === 'phone' || phone) {
    if (!phone) return null
    return {
      channel: 'phone',
      email: null,
      phone,
      goToOtp: step !== 'identify',
    }
  }

  return null
}

export function LoginPage() {
  const { t } = useTranslation(['auth', 'common', 'errors'])
  const navigate = useNavigate()
  const location = useLocation()
  const { otpChallenge, requestOtp, verifyOtp, primeOtpChallenge } = useCustomerAuth()
  const [channel, setChannel] = useState(PHONE_LOGIN_ENABLED ? 'phone' : 'email')
  const [step, setStep] = useState('identify')
  const [isRequestingOtp, setIsRequestingOtp] = useState(false)
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)
  const [testOtp, setTestOtp] = useState(null)
  const [prefillEmail, setPrefillEmail] = useState('')
  const [prefillPhone, setPrefillPhone] = useState('')

  const from = location.state?.from || '/'

  useEffect(() => () => setTestOtp(null), [])

  useEffect(() => {
    const deepLink = parseLoginDeepLink(location.search)
    if (!deepLink) return

    navigate(
      { pathname: '/login', search: '', hash: location.hash },
      { replace: true, state: location.state },
    )

    if (!PHONE_LOGIN_ENABLED && deepLink.channel === 'phone') return

    setChannel(deepLink.channel)
    if (deepLink.email) setPrefillEmail(deepLink.email)
    if (deepLink.phone) setPrefillPhone(deepLink.phone)

    if (deepLink.goToOtp) {
      primeOtpChallenge({
        channel: deepLink.channel,
        email: deepLink.email,
        phone: deepLink.phone,
        destination: deepLink.email || deepLink.phone,
      })
      setStep('otp')
    }
  }, [location.search, location.hash, location.state, navigate, primeOtpChallenge])

  const clearTestOtp = () => setTestOtp(null)

  const handleChannelChange = (next) => {
    setChannel(next)
    clearTestOtp()
    setStep('identify')
  }

  const handleIdentifySubmit = async (value) => {
    try {
      setIsRequestingOtp(true)
      clearTestOtp()
      const payload = channel === 'email'
        ? { channel: 'email', email: value }
        : { channel: 'phone', phone: value }
      if (channel === 'email') setPrefillEmail(value)
      else setPrefillPhone(value)
      const result = await requestOtp(payload)
      if (SHOW_TEST_OTP) {
        setTestOtp(result?.test_otp ?? null)
      }
      setStep('otp')
      toast.success(
        channel === 'email' ? t('common:otpSentEmail') : t('common:otpSentDemo'),
      )
    } catch (err) {
      clearTestOtp()
      toast.error(err.message || t('errors:auth.sendOtpFailed'))
    } finally {
      setIsRequestingOtp(false)
    }
  }

  const handleOtpSubmit = async (code) => {
    try {
      setIsVerifyingOtp(true)
      await verifyOtp({
        channel: otpChallenge?.channel || channel,
        phone: otpChallenge?.phone,
        email: otpChallenge?.email,
        code,
      })
      clearTestOtp()
      toast.success(t('common:welcomeBack'))
      navigate(from, { replace: true })
    } catch (err) {
      toast.error(err.message || t('errors:auth.invalidOtp'))
    } finally {
      setIsVerifyingOtp(false)
    }
  }

  const handleBack = () => {
    clearTestOtp()
    setStep('identify')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:px-6 sm:py-16">
      <div className="text-center">
        <p className="text-xs font-black uppercase tracking-[.12em] text-gold">{t('auth:accountEyebrow')}</p>
        <h1 className="mt-2 font-display text-3xl text-navy">{t('auth:title')}</h1>
        <p className="mt-2 text-sm text-muted">
          {channel === 'email' ? t('auth:subtitleEmail') : t('auth:subtitle')}
        </p>
      </div>

      <div className="mt-8 rounded-[28px] border border-gold/20 bg-ivory-2 p-6 shadow-[0_14px_34px_rgba(7,21,37,.09)]">
        {step === 'identify' ? (
          <>
            {PHONE_LOGIN_ENABLED && (
              <LoginChannelTabs channel={channel} onChange={handleChannelChange} />
            )}
            {channel === 'email' ? (
              <EmailLogin
                key={`email-${prefillEmail}`}
                initialEmail={prefillEmail}
                onSubmit={handleIdentifySubmit}
                isLoading={isRequestingOtp}
              />
            ) : (
              <PhoneLogin
                key={`phone-${prefillPhone}`}
                initialPhone={prefillPhone}
                onSubmit={handleIdentifySubmit}
                isLoading={isRequestingOtp}
              />
            )}
          </>
        ) : (
          <OtpInput
            destination={otpChallenge?.destination || otpChallenge?.email || otpChallenge?.phone}
            channel={otpChallenge?.channel || channel}
            onSubmit={handleOtpSubmit}
            onBack={handleBack}
            isLoading={isVerifyingOtp}
            testOtp={testOtp}
          />
        )}
      </div>

      <div className="mt-6 text-center">
        <p className="text-xs leading-relaxed text-muted">{t('auth:policiesNotice')}</p>
        <PolicyLinks className="mt-3" />
      </div>
    </div>
  )
}
