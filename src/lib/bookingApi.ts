export type BookingStatus =
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export interface LiveRoomRecord {
  id: string
  category_id: string
  category_name: string
  name: string
  slug: string
  price_per_night: number
  max_adults: number
  max_children: number
  max_occupancy: number
  total_units: number
  is_available: boolean
}

export interface AvailabilityResult {
  roomId: string
  roomName: string
  available: boolean
  totalUnits: number
  bookedUnits: number
  remainingUnits: number
  reason: string
  nights: number
  roomsCount: number
  maxOccupancyPerRoom: number
  pricePerNightNgn: number
  totalAmountNgn: number
}

export interface BookingSummaryDto {
  id: string
  bookingReference: string
  roomId: string
  roomName: string
  categoryName: string
  roomsCount: number
  checkInDate: string
  checkOutDate: string
  nights: number
  adults: number
  children: number
  guestName: string
  guestEmail: string
  guestPhone: string
  specialRequests: string | null
  pricePerNightNgn: number
  totalAmountNgn: number
  currency: string
  bookingStatus: BookingStatus
  paymentStatus: PaymentStatus
  paystackReference: string | null
  paidAt: string | null
  confirmedAt: string | null
  createdAt: string
}

export interface PaymentHistoryRecord {
  id: string
  booking_id: string
  booking_reference: string
  provider: string
  reference: string
  amount_kobo: number
  amount_ngn: number
  currency: string
  status: PaymentStatus
  channel: string | null
  gateway_response: string | null
  paystack_transaction_id: string | null
  paystack_mode: 'test' | 'live'
  paid_at: string | null
  verified_at: string | null
  created_at: string
}

export interface AdminBookingRecord extends BookingSummaryDto {
  cancellationReason: string | null
  adminNotes: string | null
  checkedInAt: string | null
  checkedOutAt: string | null
  cancelledAt: string | null
  payments: PaymentHistoryRecord[]
}

export interface AdminDashboardSummary {
  totalBookings: number
  todayCheckIns: number
  todayCheckOuts: number
  upcomingReservations: number
  pendingPayments: number
  confirmedBookings: number
  totalRevenueNgn: number
}

async function parseApiJson<T>(res: Response): Promise<T> {
  const payload = (await res.json().catch(() => null)) as (T & { error?: string }) | null
  if (!res.ok) {
    throw new Error(payload?.error || `Request failed with status ${res.status}.`)
  }
  if (!payload) {
    throw new Error('Server returned an empty response.')
  }
  return payload
}

export async function fetchHealthStatus(): Promise<{
  ok: boolean
  supabaseConfigured: boolean
  paystackConfigured: boolean
  paystackMode: 'test' | 'live'
  allowLive: boolean
}> {
  const res = await fetch('/api/health')
  return parseApiJson(res)
}

export async function fetchLiveRooms(): Promise<{
  configured: boolean
  rooms: LiveRoomRecord[]
}> {
  const res = await fetch('/api/rooms')
  return parseApiJson(res)
}

export async function checkRoomAvailability(params: {
  roomId: string
  checkIn: string
  checkOut: string
  roomsCount: number
}): Promise<AvailabilityResult> {
  const qs = new URLSearchParams({
    roomId: params.roomId,
    checkIn: params.checkIn,
    checkOut: params.checkOut,
    roomsCount: String(params.roomsCount),
  })
  const res = await fetch(`/api/availability?${qs.toString()}`)
  return parseApiJson(res)
}

export async function initializeBookingPayment(body: {
  roomId: string
  roomsCount: number
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  guestName: string
  guestEmail: string
  guestPhone: string
  specialRequests?: string
}): Promise<{
  authorizationUrl: string
  accessCode: string
  reference: string
  bookingReference: string
  paystackMode: 'test' | 'live'
  booking: BookingSummaryDto | null
}> {
  const res = await fetch('/api/bookings/initialize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  return parseApiJson(res)
}

export async function verifyPaystackPayment(params: {
  reference?: string
  bookingReference?: string
}): Promise<{
  outcome: 'paid' | 'pending' | 'failed'
  message: string
  booking: BookingSummaryDto | null
  paystackMode: 'test' | 'live'
  alreadySettled: boolean
  conflictOverbooked: boolean
}> {
  const qs = new URLSearchParams()
  if (params.reference) qs.set('reference', params.reference)
  if (params.bookingReference) qs.set('bookingReference', params.bookingReference)
  const res = await fetch(`/api/payments/verify?${qs.toString()}`)
  return parseApiJson(res)
}

export async function fetchAdminSession(accessToken: string): Promise<{
  authorized: boolean
  userId: string
  email: string
  fullName: string | null
}> {
  const res = await fetch('/api/admin/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseApiJson(res)
}

export async function fetchAdminBookings(
  accessToken: string,
  filters?: {
    search?: string
    bookingStatus?: string
    paymentStatus?: string
    roomId?: string
    date?: string
  }
): Promise<{
  summary: AdminDashboardSummary
  bookings: AdminBookingRecord[]
}> {
  const qs = new URLSearchParams()
  if (filters?.search) qs.set('search', filters.search)
  if (filters?.bookingStatus && filters.bookingStatus !== 'all') {
    qs.set('bookingStatus', filters.bookingStatus)
  }
  if (filters?.paymentStatus && filters.paymentStatus !== 'all') {
    qs.set('paymentStatus', filters.paymentStatus)
  }
  if (filters?.roomId && filters.roomId !== 'all') qs.set('roomId', filters.roomId)
  if (filters?.date) qs.set('date', filters.date)

  const res = await fetch(`/api/admin/bookings?${qs.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseApiJson(res)
}

export async function patchAdminBooking(
  accessToken: string,
  body: {
    bookingId: string
    action: 'check_in' | 'check_out' | 'cancel' | 'verify_payment' | 'update_notes'
    reason?: string
    adminNotes?: string
  }
): Promise<{
  ok?: boolean
  message?: string
  outcome?: string
  booking?: BookingSummaryDto | null
}> {
  const res = await fetch('/api/admin/bookings', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  })
  return parseApiJson(res)
}

export async function fetchAdminRooms(
  accessToken: string
): Promise<{ rooms: LiveRoomRecord[] }> {
  const res = await fetch('/api/admin/rooms', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseApiJson(res)
}

export async function patchAdminRoom(
  accessToken: string,
  body: {
    roomId: string
    totalUnits?: number
    pricePerNight?: number
    isAvailable?: boolean
  }
): Promise<{ ok: boolean; room: LiveRoomRecord }> {
  const res = await fetch('/api/admin/rooms', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(body),
  })
  return parseApiJson(res)
}
