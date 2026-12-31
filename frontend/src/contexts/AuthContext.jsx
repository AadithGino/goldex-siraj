import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { api, clearAccessToken, setAccessToken } from '@/lib/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const queryClient = useQueryClient()
  const [customer, setCustomer] = useState(null)
  const [loading, setLoading] = useState(true)
  const [otpChallenge, setOtpChallenge] = useState(null)

  const refreshCustomer = useCallback(async () => {
    try {
      const profile = await api.get('/customer/auth/me')
      setCustomer(profile)
      queryClient.setQueryData(['customer-profile'], profile)
      return profile
    } catch (error) {
      if (error.status !== 401) throw error
      setCustomer(null)
      return null
    }
  }, [queryClient])

  useEffect(() => {
    let mounted = true
    refreshCustomer().catch((error) => console.error('Auth init failed', error)).finally(() => mounted && setLoading(false))
    return () => { mounted = false }
  }, [refreshCustomer])

  const primeOtpChallenge = useCallback((challenge) => {
    const channel = challenge?.channel === 'email' ? 'email' : 'phone'
    const email = channel === 'email' ? String(challenge?.email || '').trim().toLowerCase() || null : null
    const phone = channel === 'phone' ? String(challenge?.phone || '').trim() || null : null
    if (!email && !phone) return null
    const next = {
      channel,
      phone,
      email,
      destination: challenge?.destination || email || phone,
    }
    setOtpChallenge(next)
    return next
  }, [])

  const sendOtp = useCallback(async (payload) => {
    const body = typeof payload === 'string'
      ? { channel: 'phone', phone: payload }
      : {
          channel: payload.channel || (payload.email ? 'email' : 'phone'),
          ...(payload.phone ? { phone: payload.phone } : {}),
          ...(payload.email ? { email: payload.email } : {}),
        }
    const result = await api.post('/customer/auth/otp/send', body)
    setOtpChallenge({
      channel: body.channel,
      phone: body.phone || null,
      email: body.email || null,
      destination: result?.destination || body.email || body.phone,
    })
    return result
  }, [])

  const verifyOtp = useCallback(async (payload, codeMaybe) => {
    const body = typeof payload === 'string'
      ? { channel: 'phone', phone: payload, code: String(codeMaybe) }
      : {
          channel: payload.channel || (payload.email ? 'email' : 'phone'),
          ...(payload.phone ? { phone: payload.phone } : {}),
          ...(payload.email ? { email: payload.email } : {}),
          code: String(payload.code ?? codeMaybe),
        }
    const result = await api.post('/customer/auth/otp/verify', body)
    if (result?.access_token) {
      setAccessToken(result.access_token, {
        refreshToken: result.refresh_token,
        portal: 'customer',
      })
    }
    setCustomer(result.user)
    queryClient.setQueryData(['customer-profile'], result.user)
    setOtpChallenge(null)
    return result
  }, [queryClient])

  const logout = useCallback(async () => {
    await api.post('/customer/auth/logout').catch(() => null)
    clearAccessToken('customer')
    setOtpChallenge(null)
    setCustomer(null)
    queryClient.clear()
  }, [queryClient])

  const user = customer ? { id: customer.id, phone: customer.phone, email: customer.email } : null
  const session = customer ? { user } : null
  const otpPhone = otpChallenge?.phone || null
  const value = useMemo(() => ({
    session,
    user,
    customer,
    loading,
    otpPhone,
    otpChallenge,
    primeOtpChallenge,
    sendOtp,
    verifyOtp,
    logout,
    refreshCustomer,
    isLoading: loading,
    isAuthenticated: !!customer,
    requestOtp: sendOtp,
    signOut: logout,
  }), [session, user, customer, loading, otpPhone, otpChallenge, primeOtpChallenge, sendOtp, verifyOtp, logout, refreshCustomer])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
