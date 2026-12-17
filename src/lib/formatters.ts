import { HOTEL_CONFIG } from '../data/hotelConfig'

export function formatCurrency(amount: number | string, symbol = HOTEL_CONFIG.currencySymbol): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount
  if (Number.isNaN(num)) return `${symbol}0`
  const formatted = new Intl.NumberFormat('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num)
  return `${symbol}${formatted}`
}

export function calculateNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 0
  const start = new Date(`${checkIn}T00:00:00`)
  const end = new Date(`${checkOut}T00:00:00`)
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0
  const diffMs = end.getTime() - start.getTime()
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24))
  return nights > 0 ? nights : 0
}

export function formatDisplayDate(dateString: string): string {
  if (!dateString) return '—'
  const date = new Date(dateString.includes('T') ? dateString : `${dateString}T00:00:00`)
  if (Number.isNaN(date.getTime())) return dateString
  return new Intl.DateTimeFormat('en-NG', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function todayISO(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function addDaysISO(baseDate: string, days: number): string {
  const date = new Date(`${baseDate}T00:00:00`)
  date.setDate(date.getDate() + days)
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function normalizeWhatsAppNumber(phone?: string | null): string {
  const clean = (phone || HOTEL_CONFIG.whatsappNumber).replace(/\D/g, '')
  if (!clean) return HOTEL_CONFIG.whatsappNumber
  return clean.startsWith('0') ? `234${clean.slice(1)}` : clean
}

export function buildWhatsAppUrl(whatsappNumber: string | null | undefined, message: string): string {
  const normalized = normalizeWhatsAppNumber(whatsappNumber)
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`
}

export function buildWhatsAppReservationMessage(params: {
  bookingReference?: string
  customerName: string
  customerPhone: string
  customerEmail?: string
  roomName: string
  roomsCount?: number
  checkInDate: string
  checkOutDate: string
  adults: number
  children: number
  nights: number
  estimatedTotal?: number | null
  currencySymbol?: string
  specialRequests?: string | null
}): string {
  const guestSummary = `${params.adults} Adult${params.adults === 1 ? '' : 's'}${
    params.children > 0
      ? `, ${params.children} Child${params.children === 1 ? '' : 'ren'}`
      : ''
  } (${params.adults + params.children} Total)`

  const special = params.specialRequests?.trim() ? params.specialRequests.trim() : 'None'
  const roomLine =
    params.roomsCount && params.roomsCount > 1
      ? `${params.roomName} (${params.roomsCount} Rooms)`
      : params.roomName

  const totalFormatted =
    params.estimatedTotal != null && params.estimatedTotal > 0
      ? formatCurrency(
          params.estimatedTotal,
          params.currencySymbol || HOTEL_CONFIG.currencySymbol
        )
      : 'To be confirmed by hotel'

  const lines = [
    `Hello ${HOTEL_CONFIG.hotelName}!`,
    '',
    'I would like to complete my room reservation.',
    '',
    'BOOKING DETAILS',
    ...(params.bookingReference ? [`Booking Reference: ${params.bookingReference}`] : []),
    `Customer Name: ${params.customerName}`,
    `Phone Number: ${params.customerPhone}`,
    ...(params.customerEmail?.trim() ? [`Email Address: ${params.customerEmail.trim()}`] : []),
    `Room Booked: ${roomLine}`,
    `Check-in Date: ${params.checkInDate}`,
    `Check-out Date: ${params.checkOutDate}`,
    `Number of Guests: ${guestSummary}`,
    `Number of Nights: ${params.nights}`,
    `Total Amount Payable: ${totalFormatted}`,
    `Special Requests: ${special}`,
    '',
    'BANK TRANSFER DETAILS',
    `Bank: ${HOTEL_CONFIG.bankDetails.bankName}`,
    `Account Number: ${HOTEL_CONFIG.bankDetails.accountNumber}`,
    `Account Name: ${HOTEL_CONFIG.bankDetails.accountName}`,
    '',
    'I will transfer the exact booking amount and share my payment proof here for confirmation.',
    '',
    'Thank you.',
  ]

  return lines.join('\n')
}

export function buildWhatsAppRideEnquiryMessage(params: {
  customerName: string
  customerPhone: string
  serviceType: string
  pickupLocation: string
  destination: string
  travelDate: string
  pickupTime: string
  passengers: number
  notes?: string
}): string {
  const extraNotes = params.notes?.trim() ? params.notes.trim() : 'None'

  return [
    `Hello ${HOTEL_CONFIG.hotelName} (Galaxy Rides)!`,
    '',
    'I would like to book a car rental / chauffeur ride.',
    '',
    'RIDE ENQUIRY DETAILS',
    `Customer Name: ${params.customerName}`,
    `Phone Number: ${params.customerPhone}`,
    `Service Type: ${params.serviceType}`,
    `Pickup Location: ${params.pickupLocation}`,
    `Destination: ${params.destination}`,
    `Travel Date: ${params.travelDate}`,
    `Pickup Time: ${params.pickupTime}`,
    `Number of Passengers: ${params.passengers}`,
    `Additional Notes: ${extraNotes}`,
    '',
    'Please confirm vehicle availability and rate details.',
    '',
    'Thank you.',
  ].join('\n')
}
