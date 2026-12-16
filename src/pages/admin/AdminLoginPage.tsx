import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowLeft, Loader2, Lock, Mail, ShieldCheck } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import { fetchAdminSession } from '../../lib/bookingApi'
import { getSupabaseClient, isClientSupabaseConfigured } from '../../lib/supabaseClient'

export function AdminLoginPage() {
  const { config } = useSiteData()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    supabase.auth.getSession().then(async ({ data }) => {
      const token = data.session?.access_token
      if (!token) return
      try {
        await fetchAdminSession(token)
        navigate('/admin', { replace: true })
      } catch {
        // Not an authorized admin session — clear stale non-admin session cleanly
        await supabase.auth.signOut()
      }
    })
  }, [navigate])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    const supabase = getSupabaseClient()
    if (!supabase) {
      setErrorMsg(
        'Supabase authentication is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your environment variables.'
      )
      return
    }

    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error || !data.session?.access_token) {
        throw new Error(error?.message || 'Invalid login credentials.')
      }

      // Verify this authenticated user's ID matches an active public.admin_users record
      try {
        await fetchAdminSession(data.session.access_token)
      } catch (adminCheckErr) {
        await supabase.auth.signOut()
        throw adminCheckErr
      }

      showToast('Signed in to Galaxy Cottage Admin Dashboard.', 'success')
      navigate('/admin', { replace: true })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordReset = async () => {
    const supabase = getSupabaseClient()
    if (!supabase) return
    if (!email.trim()) {
      showToast('Enter your administrator email address first.', 'error')
      return
    }
    setResetting(true)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/admin/login`,
      })
      if (error) throw error
      showToast('Password reset link sent to your email address.', 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send reset email.', 'error')
    } finally {
      setResetting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#072818] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-white p-1.5 border-2 border-[#C9A227] mx-auto shadow-lg overflow-hidden">
            <img
              src={config.logoUrl}
              alt={`${config.hotelName} Logo`}
              className="w-full h-full object-contain"
            />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#E6C767]">
            Private Hotel Management
          </p>
          <h1 className="font-display text-3xl font-semibold text-white">
            Administrator Sign In
          </h1>
          <p className="text-xs text-white/70">
            Authorized Galaxy Cottage Suites &amp; Hotel personnel only.
          </p>
        </div>

        <form
          onSubmit={handleLogin}
          className="rounded-3xl bg-white p-7 sm:p-8 shadow-2xl border border-[#C9A227]/40 space-y-5"
        >
          {!isClientSupabaseConfigured && (
            <div className="rounded-xl bg-amber-50 border border-amber-300 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                Configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> to enable administrator login.
              </span>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
            >
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#C9A227] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@galaxycottage.com"
                className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#C9A227] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !isClientSupabaseConfigured}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] disabled:opacity-50 text-white font-bold py-3.5 text-xs tracking-wide shadow-md transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Access...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-[#E6C767]" />
                <span>SIGN IN TO DASHBOARD</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-between pt-2 text-xs text-stone-500">
            <Link
              to="/"
              className="inline-flex items-center gap-1 text-[#0B3B24] font-semibold hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#C9A227]" />
              Public Website
            </Link>
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={resetting || !isClientSupabaseConfigured}
              className="text-stone-600 hover:text-[#0B3B24] underline cursor-pointer disabled:opacity-50"
            >
              {resetting ? 'Sending...' : 'Reset password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
