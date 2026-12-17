import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BedDouble,
  Calendar,
  CheckCircle2,
  CreditCard,
  Eye,
  Filter,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingUp,
  X,
  XCircle,
} from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import { ROOMS } from '../../data/roomsData'
import {
  fetchAdminBookings,
  fetchAdminRooms,
  fetchAdminSession,
  patchAdminBooking,
  patchAdminRoom,
  type AdminBookingRecord,
  type AdminDashboardSummary,
  type LiveRoomRecord,
} from '../../lib/bookingApi'
import { formatCurrency, formatDisplayDate } from '../../lib/formatters'
import { getSupabaseClient } from '../../lib/supabaseClient'

const BOOKING_BADGE_MAP: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 border-amber-200',
  confirmed: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  checked_in: 'bg-sky-100 text-sky-900 border-sky-200',
  checked_out: 'bg-stone-200 text-stone-800 border-stone-300',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
}

const PAYMENT_BADGE_MAP: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-900 border-amber-200',
  paid: 'bg-[#0B3B24] text-[#E6C767] border-[#0B3B24]',
  failed: 'bg-red-100 text-red-800 border-red-200',
  refunded: 'bg-purple-100 text-purple-900 border-purple-200',
}

const PAYMENT_LABEL_MAP: Record<string, string> = {
  pending: 'Pending Payment',
  paid: 'Payment Confirmed',
  failed: 'Failed',
  refunded: 'Refunded',
}

export function AdminDashboardPage() {
  const { config } = useSiteData()
  const { showToast } = useToast()
  const navigate = useNavigate()

  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [authorized, setAuthorized] = useState(false)
  const [adminEmail, setAdminEmail] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'bookings' | 'rooms'>('bookings')

  const [loading, setLoading] = useState(true)
  const [summary, setSummary] = useState<AdminDashboardSummary>({
    totalBookings: 0,
    todayCheckIns: 0,
    todayCheckOuts: 0,
    upcomingReservations: 0,
    pendingPayments: 0,
    confirmedBookings: 0,
    totalRevenueNgn: 0,
  })
  const [bookings, setBookings] = useState<AdminBookingRecord[]>([])
  const [rooms, setRooms] = useState<LiveRoomRecord[]>([])

  // Filters
  const [search, setSearch] = useState('')
  const [bookingStatusFilter, setBookingStatusFilter] = useState('all')
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all')
  const [roomIdFilter, setRoomIdFilter] = useState('all')
  const [dateFilter, setDateFilter] = useState('')

  // Selected Booking Modal State
  const [selectedBooking, setSelectedBooking] = useState<AdminBookingRecord | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [paymentNoteDraft, setPaymentNoteDraft] = useState('')
  const [adminNotesDraft, setAdminNotesDraft] = useState('')
  const [actionBusy, setActionBusy] = useState(false)

  // Room editing state
  const [roomEdits, setRoomEdits] = useState<
    Record<string, { totalUnits: number; pricePerNight: number; isAvailable: boolean }>
  >({})
  const [savingRoomId, setSavingRoomId] = useState<string | null>(null)

  const loadDashboardData = useCallback(
    async (token: string) => {
      setLoading(true)
      try {
        const [bookingsData, roomsData] = await Promise.all([
          fetchAdminBookings(token, {
            search: search.trim() || undefined,
            bookingStatus: bookingStatusFilter,
            paymentStatus: paymentStatusFilter,
            roomId: roomIdFilter,
            date: dateFilter || undefined,
          }),
          fetchAdminRooms(token),
        ])

        setSummary(bookingsData.summary)
        setBookings(bookingsData.bookings)
        setRooms(roomsData.rooms)

        const draftMap: Record<
          string,
          { totalUnits: number; pricePerNight: number; isAvailable: boolean }
        > = {}
        for (const r of roomsData.rooms) {
          draftMap[r.id] = {
            totalUnits: r.total_units,
            pricePerNight: r.price_per_night,
            isAvailable: r.is_available,
          }
        }
        setRoomEdits(draftMap)

        // Keep open modal synced with latest record
        setSelectedBooking((prev) =>
          prev ? bookingsData.bookings.find((b) => b.id === prev.id) || null : null
        )
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unable to load admin bookings.'
        showToast(msg, 'error')
        if (msg.toLowerCase().includes('authentication') || msg.toLowerCase().includes('denied')) {
          navigate('/admin/login', { replace: true })
        }
      } finally {
        setLoading(false)
      }
    },
    [bookingStatusFilter, dateFilter, navigate, paymentStatusFilter, roomIdFilter, search, showToast]
  )

  useEffect(() => {
    const supabase = getSupabaseClient()
    if (!supabase) {
      navigate('/admin/login', { replace: true })
      return
    }

    let cancelled = false

    const verifyAndActivate = async (token: string | undefined) => {
      if (!token) {
        if (!cancelled) {
          setAccessToken(null)
          setAuthorized(false)
          navigate('/admin/login', { replace: true })
        }
        return
      }

      try {
        const sessionInfo = await fetchAdminSession(token)
        if (!cancelled) {
          setAccessToken(token)
          setAdminEmail(sessionInfo.email)
          setAuthorized(true)
        }
      } catch (err) {
        await supabase.auth.signOut()
        if (!cancelled) {
          setAccessToken(null)
          setAuthorized(false)
          showToast(
            err instanceof Error ? err.message : 'Administrator verification failed.',
            'error'
          )
          navigate('/admin/login', { replace: true })
        }
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      void verifyAndActivate(data.session?.access_token)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      void verifyAndActivate(session?.access_token)
    })

    return () => {
      cancelled = true
      listener.subscription.unsubscribe()
    }
  }, [navigate, showToast])

  useEffect(() => {
    if (!accessToken || !authorized) return
    void loadDashboardData(accessToken)
  }, [accessToken, authorized, loadDashboardData])

  const handleSignOut = async () => {
    const supabase = getSupabaseClient()
    if (supabase) await supabase.auth.signOut()
    navigate('/admin/login', { replace: true })
  }

  const runBookingAction = async (
    action:
      | 'check_in'
      | 'check_out'
      | 'cancel'
      | 'confirm_payment'
      | 'verify_payment'
      | 'update_notes'
  ) => {
    if (!accessToken || !selectedBooking) return
    setActionBusy(true)
    try {
      const res = await patchAdminBooking(accessToken, {
        bookingId: selectedBooking.id,
        action,
        reason: action === 'cancel' ? cancelReason : undefined,
        paymentNote:
          action === 'confirm_payment' && paymentNoteDraft.trim()
            ? paymentNoteDraft.trim()
            : undefined,
        adminNotes: action === 'update_notes' ? adminNotesDraft : undefined,
      })
      showToast(res.message || 'Booking updated successfully.', 'success')
      setCancelReason('')
      setPaymentNoteDraft('')
      await loadDashboardData(accessToken)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Booking update failed.', 'error')
    } finally {
      setActionBusy(false)
    }
  }

  const handleSaveRoom = async (roomId: string) => {
    if (!accessToken) return
    const draft = roomEdits[roomId]
    if (!draft) return
    setSavingRoomId(roomId)
    try {
      await patchAdminRoom(accessToken, {
        roomId,
        totalUnits: draft.totalUnits,
        pricePerNight: draft.pricePerNight,
        isAvailable: draft.isAvailable,
      })
      showToast('Room inventory & pricing updated.', 'success')
      await loadDashboardData(accessToken)
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to update room.', 'error')
    } finally {
      setSavingRoomId(null)
    }
  }

  if (!authorized) {
    return (
      <div className="min-h-screen bg-[#072818] text-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-[#E6C767]" />
        <p className="text-sm font-medium text-white/85">
          Verifying administrator authorization...
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#1E2421]">
      {/* Admin Header */}
      <header className="bg-[#0B3B24] text-white border-b border-[#C9A227]/35 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white p-1 border border-[#C9A227]/60 overflow-hidden shrink-0">
              <img
                src={config.logoUrl}
                alt={config.hotelName}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <p className="font-display text-lg font-semibold leading-tight">
                {config.hotelName}
              </p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#E6C767]">
                Admin Booking Management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-end">
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] text-white/90">
              <ShieldCheck className="w-3.5 h-3.5 text-[#E6C767]" />
              {adminEmail}
            </span>
            <Link
              to="/"
              className="rounded-xl border border-white/25 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              View Website
            </Link>
            <button
              type="button"
              onClick={() => accessToken && void loadDashboardData(accessToken)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 hover:bg-white/20 px-3.5 py-2 text-xs font-semibold cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#E6C767] ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] px-3.5 py-2 text-xs font-bold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* 7 Summary Metrics */}
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Total Bookings
            </p>
            <p className="font-display text-3xl font-bold text-[#0B3B24] mt-1">
              {summary.totalBookings}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Today Check-ins
            </p>
            <p className="font-display text-3xl font-bold text-[#0B3B24] mt-1">
              {summary.todayCheckIns}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Today Check-outs
            </p>
            <p className="font-display text-3xl font-bold text-[#0B3B24] mt-1">
              {summary.todayCheckOuts}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Upcoming
            </p>
            <p className="font-display text-3xl font-bold text-[#0B3B24] mt-1">
              {summary.upcomingReservations}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-amber-200 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-700">
              Pending Payments
            </p>
            <p className="font-display text-3xl font-bold text-amber-700 mt-1">
              {summary.pendingPayments}
            </p>
          </div>

          <div className="rounded-2xl bg-white border border-emerald-200 p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
              Confirmed
            </p>
            <p className="font-display text-3xl font-bold text-emerald-800 mt-1">
              {summary.confirmedBookings}
            </p>
          </div>

          <div className="rounded-2xl bg-[#0B3B24] text-white border border-[#C9A227]/50 p-4 shadow-sm col-span-2 sm:col-span-3 lg:col-span-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E6C767] flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Verified Revenue
            </p>
            <p className="font-display text-2xl font-bold text-white mt-1 truncate">
              {formatCurrency(summary.totalRevenueNgn, config.currencySymbol)}
            </p>
          </div>
        </section>

        {/* Section Tabs */}
        <div className="flex items-center gap-3 border-b border-stone-200">
          <button
            type="button"
            onClick={() => setActiveTab('bookings')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'bookings'
                ? 'border-[#0B3B24] text-[#0B3B24]'
                : 'border-transparent text-stone-500 hover:text-[#0B3B24]'
            }`}
          >
            Reservations &amp; Payments
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('rooms')}
            className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
              activeTab === 'rooms'
                ? 'border-[#0B3B24] text-[#0B3B24]'
                : 'border-transparent text-stone-500 hover:text-[#0B3B24]'
            }`}
          >
            Room Inventory &amp; Rates
          </button>
        </div>

        {activeTab === 'bookings' ? (
          <section className="space-y-5">
            {/* Search & Filters */}
            <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-center">
              <div className="relative lg:col-span-2">
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search guest name, email, or reference..."
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>

              <div>
                <input
                  type="date"
                  aria-label="Filter by stay date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>

              <div>
                <select
                  aria-label="Filter by room"
                  value={roomIdFilter}
                  onChange={(e) => setRoomIdFilter(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                >
                  <option value="all">All Rooms</option>
                  {ROOMS.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <select
                  aria-label="Filter by booking status"
                  value={bookingStatusFilter}
                  onChange={(e) => setBookingStatusFilter(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                >
                  <option value="all">All Booking Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="checked_in">Checked-in</option>
                  <option value="checked_out">Checked-out</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="flex gap-2">
                <select
                  aria-label="Filter by payment status"
                  value={paymentStatusFilter}
                  onChange={(e) => setPaymentStatusFilter(e.target.value)}
                  className="flex-1 rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                >
                  <option value="all">All Payments</option>
                  <option value="pending">Pending Payment</option>
                  <option value="paid">Payment Confirmed</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                </select>
                {(search ||
                  dateFilter ||
                  roomIdFilter !== 'all' ||
                  bookingStatusFilter !== 'all' ||
                  paymentStatusFilter !== 'all') && (
                  <button
                    type="button"
                    title="Reset filters"
                    onClick={() => {
                      setSearch('')
                      setDateFilter('')
                      setRoomIdFilter('all')
                      setBookingStatusFilter('all')
                      setPaymentStatusFilter('all')
                    }}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
                  >
                    <Filter className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Bookings Table */}
            <div className="rounded-2xl bg-white border border-stone-200 shadow-sm overflow-hidden">
              {loading && bookings.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-[#0B3B24] mx-auto" />
                  <p className="text-sm text-stone-500">Loading reservations...</p>
                </div>
              ) : bookings.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <BedDouble className="w-10 h-10 text-[#C9A227] mx-auto" />
                  <p className="font-display text-xl font-semibold text-[#0B3B24]">
                    No Bookings Found
                  </p>
                  <p className="text-sm text-stone-500">
                    Guest reservations and bank transfer verifications will appear here automatically.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#FAF9F6] border-b border-stone-200 text-xs uppercase tracking-wider text-stone-500">
                      <tr>
                        <th className="px-4 py-3.5">Reference</th>
                        <th className="px-4 py-3.5">Guest</th>
                        <th className="px-4 py-3.5">Room</th>
                        <th className="px-4 py-3.5">Stay Dates</th>
                        <th className="px-4 py-3.5">Amount</th>
                        <th className="px-4 py-3.5">Payment</th>
                        <th className="px-4 py-3.5">Booking Status</th>
                        <th className="px-4 py-3.5 text-right">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {bookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#FAF9F6]/80 transition-colors">
                          <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#0B3B24] whitespace-nowrap">
                            {b.bookingReference}
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-semibold text-[#1E2421]">{b.guestName}</p>
                            <p className="text-xs text-stone-500">{b.guestEmail}</p>
                            <p className="text-xs text-stone-500">{b.guestPhone}</p>
                          </td>
                          <td className="px-4 py-3.5">
                            <p className="font-medium text-[#0B3B24]">{b.roomName}</p>
                            <p className="text-xs text-stone-500">
                              {b.roomsCount} {b.roomsCount === 1 ? 'room' : 'rooms'} &bull;{' '}
                              {b.adults + b.children} guests
                            </p>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <p className="text-xs font-medium text-[#1E2421]">
                              {b.checkInDate} &rarr; {b.checkOutDate}
                            </p>
                            <p className="text-xs text-stone-500">
                              {b.nights} {b.nights === 1 ? 'night' : 'nights'}
                            </p>
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-[#0B3B24] whitespace-nowrap">
                            {formatCurrency(b.totalAmountNgn, config.currencySymbol)}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                PAYMENT_BADGE_MAP[b.paymentStatus] || ''
                              }`}
                            >
                              {PAYMENT_LABEL_MAP[b.paymentStatus] || b.paymentStatus}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                                BOOKING_BADGE_MAP[b.bookingStatus] || ''
                              }`}
                            >
                              {b.bookingStatus.replace('_', '-')}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedBooking(b)
                                setAdminNotesDraft(b.adminNotes || '')
                                setCancelReason('')
                                setPaymentNoteDraft('')
                              }}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0B3B24]/25 hover:border-[#0B3B24] px-3 py-1.5 text-xs font-semibold text-[#0B3B24] cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#C9A227]" />
                              Open
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        ) : (
          /* Room Inventory & Pricing Tab */
          <section className="rounded-2xl bg-white border border-stone-200 p-6 shadow-sm space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#0B3B24]">
                Room Inventory &amp; Authoritative Nightly Rates
              </h2>
              <p className="text-xs sm:text-sm text-stone-600">
                Adjust physical unit counts (`total_units`) per suite type to control live overlap availability, or update nightly rates used for online booking summaries.
              </p>
            </div>

            <div className="divide-y divide-stone-200">
              {rooms.map((room) => {
                const draft = roomEdits[room.id] || {
                  totalUnits: room.total_units,
                  pricePerNight: room.price_per_night,
                  isAvailable: room.is_available,
                }

                return (
                  <div
                    key={room.id}
                    className="py-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
                  >
                    <div className="md:col-span-4">
                      <p className="font-display text-xl font-semibold text-[#0B3B24]">
                        {room.name}
                      </p>
                      <p className="text-xs text-stone-500">
                        Category: {room.category_name} &bull; Max {room.max_occupancy} guests
                      </p>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                        Units Available
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={500}
                        value={draft.totalUnits}
                        onChange={(e) =>
                          setRoomEdits((prev) => ({
                            ...prev,
                            [room.id]: { ...draft, totalUnits: Number(e.target.value) },
                          }))
                        }
                        className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="md:col-span-3">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500 mb-1">
                        Price / Night (₦)
                      </label>
                      <input
                        type="number"
                        min={1000}
                        step={500}
                        value={draft.pricePerNight}
                        onChange={(e) =>
                          setRoomEdits((prev) => ({
                            ...prev,
                            [room.id]: { ...draft, pricePerNight: Number(e.target.value) },
                          }))
                        }
                        className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="md:col-span-1 flex items-center gap-2 pt-4 md:pt-0">
                      <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.isAvailable}
                          onChange={(e) =>
                            setRoomEdits((prev) => ({
                              ...prev,
                              [room.id]: { ...draft, isAvailable: e.target.checked },
                            }))
                          }
                          className="rounded border-stone-300 text-[#0B3B24]"
                        />
                        Active
                      </label>
                    </div>

                    <div className="md:col-span-2 text-right">
                      <button
                        type="button"
                        disabled={savingRoomId === room.id}
                        onClick={() => void handleSaveRoom(room.id)}
                        className="rounded-xl bg-[#0B3B24] hover:bg-[#145A38] disabled:opacity-50 text-white font-semibold px-4 py-2 text-xs cursor-pointer"
                      >
                        {savingRoomId === room.id ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </main>

      {/* Booking Details & Payment History Modal */}
      {selectedBooking && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Booking details"
        >
          <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-[#C9A227]/40 p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#C9A227]">
                  Reservation Record
                </p>
                <h2 className="font-mono text-2xl font-bold text-[#0B3B24]">
                  {selectedBooking.bookingReference}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                aria-label="Close booking details"
                className="p-2 rounded-full hover:bg-stone-100 text-stone-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Guest Contact
                </p>
                <p className="font-semibold text-[#0B3B24] text-base">
                  {selectedBooking.guestName}
                </p>
                <p>
                  <a
                    href={`mailto:${selectedBooking.guestEmail}`}
                    className="text-stone-700 hover:underline"
                  >
                    {selectedBooking.guestEmail}
                  </a>
                </p>
                <p>
                  <a
                    href={`tel:${selectedBooking.guestPhone}`}
                    className="text-stone-700 hover:underline"
                  >
                    {selectedBooking.guestPhone}
                  </a>
                </p>
                {selectedBooking.specialRequests && (
                  <p className="pt-2 border-t border-stone-200 text-xs text-stone-600">
                    <strong>Special Requests:</strong> {selectedBooking.specialRequests}
                  </p>
                )}
              </div>

              <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Stay &amp; Pricing
                </p>
                <p className="font-semibold text-[#0B3B24] text-base">
                  {selectedBooking.roomName} ({selectedBooking.roomsCount}{' '}
                  {selectedBooking.roomsCount === 1 ? 'room' : 'rooms'})
                </p>
                <p className="text-stone-700">
                  Check-in: <strong>{formatDisplayDate(selectedBooking.checkInDate)}</strong>
                </p>
                <p className="text-stone-700">
                  Check-out: <strong>{formatDisplayDate(selectedBooking.checkOutDate)}</strong>
                </p>
                <p className="text-stone-700">
                  {selectedBooking.nights} night(s) &bull;{' '}
                  {formatCurrency(selectedBooking.pricePerNightNgn, config.currencySymbol)}/night
                </p>
                <p className="text-lg font-bold text-[#0B3B24] pt-1">
                  Total: {formatCurrency(selectedBooking.totalAmountNgn, config.currencySymbol)}
                </p>
              </div>
            </div>

            {/* Status & Check-in / Check-out Controls */}
            <div className="rounded-2xl border border-stone-200 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${
                      BOOKING_BADGE_MAP[selectedBooking.bookingStatus] || ''
                    }`}
                  >
                    Booking: {selectedBooking.bookingStatus.replace('_', '-')}
                  </span>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold uppercase ${
                      PAYMENT_BADGE_MAP[selectedBooking.paymentStatus] || ''
                    }`}
                  >
                    Payment: {PAYMENT_LABEL_MAP[selectedBooking.paymentStatus] || selectedBooking.paymentStatus}
                  </span>
                </div>
                <span className="text-xs text-stone-500">
                  Created: {new Date(selectedBooking.createdAt).toLocaleString()}
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {selectedBooking.bookingStatus === 'confirmed' &&
                  selectedBooking.paymentStatus === 'paid' && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void runBookingAction('check_in')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-semibold px-4 py-2 text-xs cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Mark Checked-in
                    </button>
                  )}

                {selectedBooking.bookingStatus === 'checked_in' && (
                  <button
                    type="button"
                    disabled={actionBusy}
                    onClick={() => void runBookingAction('check_out')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-semibold px-4 py-2 text-xs cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5 text-[#E6C767]" />
                    Mark Checked-out
                  </button>
                )}

                {selectedBooking.paymentStatus === 'pending' &&
                  selectedBooking.bookingStatus !== 'cancelled' && (
                    <div className="w-full rounded-xl bg-amber-50 border border-amber-200 p-3 space-y-2.5">
                      <p className="text-xs font-semibold text-amber-900">
                        Confirm Bank Transfer Payment (Zenith Bank &ndash; Easy Wallet)
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={paymentNoteDraft}
                          onChange={(e) => setPaymentNoteDraft(e.target.value)}
                          placeholder="Optional transfer receipt / bank reference note..."
                          className="flex-1 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs"
                        />
                        <button
                          type="button"
                          disabled={actionBusy}
                          onClick={() => void runBookingAction('confirm_payment')}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-bold px-4 py-2 text-xs cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#E6C767]" />
                          Mark Payment Confirmed
                        </button>
                      </div>
                    </div>
                  )}

                {selectedBooking.paymentStatus === 'pending' &&
                  selectedBooking.payments[0]?.provider === 'paystack' &&
                  selectedBooking.paystackReference && (
                    <button
                      type="button"
                      disabled={actionBusy}
                      onClick={() => void runBookingAction('verify_payment')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold px-4 py-2 text-xs cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Re-verify Legacy Paystack
                    </button>
                  )}
              </div>

              {selectedBooking.bookingStatus !== 'checked_out' &&
                selectedBooking.bookingStatus !== 'cancelled' && (
                  <div className="pt-3 border-t border-stone-200 flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={cancelReason}
                      onChange={(e) => setCancelReason(e.target.value)}
                      placeholder="Cancellation reason (min 3 characters)..."
                      className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-xs"
                    />
                    <button
                      type="button"
                      disabled={actionBusy || cancelReason.trim().length < 3}
                      onClick={() => void runBookingAction('cancel')}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-semibold px-4 py-2 text-xs cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel Reservation
                    </button>
                  </div>
                )}

              {selectedBooking.cancellationReason && (
                <p className="text-xs text-red-700">
                  <strong>Cancellation Reason:</strong> {selectedBooking.cancellationReason}
                </p>
              )}
            </div>

            {/* Payment History Ledger */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#C9A227]" />
                Payment History
              </h3>
              {selectedBooking.payments.length === 0 ? (
                <p className="text-xs text-stone-500">No payment attempts recorded.</p>
              ) : (
                <div className="space-y-2">
                  {selectedBooking.payments.map((pay) => (
                    <div
                      key={pay.id}
                      className="rounded-xl bg-[#FAF9F6] border border-stone-200 p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-mono font-semibold text-[#0B3B24]">{pay.reference}</p>
                        <p className="text-stone-500">
                          {pay.provider.toUpperCase()} ({pay.paystack_mode})
                          {pay.channel ? ` • ${pay.channel}` : ''}
                          {pay.gateway_response ? ` • ${pay.gateway_response}` : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#0B3B24]">
                          {formatCurrency(pay.amount_ngn, config.currencySymbol)}
                        </p>
                        <span
                          className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${
                            PAYMENT_BADGE_MAP[pay.status] || ''
                          }`}
                        >
                          {pay.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Admin Notes */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
                Internal Reception Notes
              </label>
              <div className="flex gap-2">
                <textarea
                  rows={2}
                  value={adminNotesDraft}
                  onChange={(e) => setAdminNotesDraft(e.target.value)}
                  placeholder="Add reception check-in instructions, room assignment, or refund notes..."
                  className="flex-1 rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => void runBookingAction('update_notes')}
                  className="self-end rounded-xl bg-[#0B3B24] text-white font-semibold px-4 py-2 text-xs cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
