import { describe, expect, it } from 'vitest'
import {
  addDaysISO,
  buildWhatsAppReservationMessage,
  buildWhatsAppRideEnquiryMessage,
  buildWhatsAppUrl,
  calculateNights,
  formatCurrency,
} from '../lib/formatters'

describe('Hotel Booking & Currency Formatters', () => {
  it('formats Nigerian Naira currency cleanly', () => {
    expect(formatCurrency(45000, '₦')).toBe('₦45,000')
    expect(formatCurrency('125000', '₦')).toBe('₦125,000')
  })

  it('calculates stay nights accurately and rejects reversed dates', () => {
    expect(calculateNights('2026-12-10', '2026-12-13')).toBe(3)
    expect(calculateNights('2026-12-10', '2026-12-10')).toBe(0)
    expect(calculateNights('2026-12-12', '2026-12-10')).toBe(0)
  })

  it('adds days in ISO format', () => {
    expect(addDaysISO('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('normalizes Nigerian local phone number for WhatsApp links', () => {
    const url = buildWhatsAppUrl('07016050462', 'Hello')
    expect(url).toBe('https://wa.me/2347016050462?text=Hello')
  })

  it('builds formatted WhatsApp message with booking reference, total payable, and bank details', () => {
    const msg = buildWhatsAppReservationMessage({
      bookingReference: 'GC-20261215-TEST01',
      customerName: 'Chidi Obi',
      customerPhone: '08031234567',
      customerEmail: 'chidi@example.com',
      roomName: 'Royal Garden Cottage',
      checkInDate: '2026-12-15',
      checkOutDate: '2026-12-17',
      adults: 2,
      children: 1,
      nights: 2,
      estimatedTotal: 110000,
      currencySymbol: '₦',
      specialRequests: 'Early check-in',
    })

    expect(msg).toContain('Booking Reference: GC-20261215-TEST01')
    expect(msg).toContain('Customer Name: Chidi Obi')
    expect(msg).toContain('Phone Number: 08031234567')
    expect(msg).toContain('Room Booked: Royal Garden Cottage')
    expect(msg).toContain('Check-in Date: 2026-12-15')
    expect(msg).toContain('Check-out Date: 2026-12-17')
    expect(msg).toContain('Number of Guests: 2 Adults, 1 Child (3 Total)')
    expect(msg).toContain('Number of Nights: 2')
    expect(msg).toContain('Total Amount Payable: ₦110,000')
    expect(msg).toContain('Special Requests: Early check-in')
    expect(msg).toContain('Bank: Zenith Bank – Easy Wallet')
    expect(msg).toContain('Account Number: 1990237784')
    expect(msg).toContain('Account Name: Galaxy Cottage Hotel')

    const url = buildWhatsAppUrl('2347016050462', msg)
    expect(url.startsWith('https://wa.me/2347016050462?text=')).toBe(true)
  })

  it('builds formatted WhatsApp message cleanly when room pricing is not supplied', () => {
    const msg = buildWhatsAppReservationMessage({
      customerName: 'Ada Eze',
      customerPhone: '08090001111',
      roomName: 'Suite Enquiry',
      checkInDate: '2026-12-20',
      checkOutDate: '2026-12-22',
      adults: 2,
      children: 0,
      nights: 2,
      estimatedTotal: null,
    })

    expect(msg).toContain('Total Amount Payable: To be confirmed by hotel')
    expect(msg).toContain('Special Requests: None')
    expect(msg).toContain('Account Number: 1990237784')
  })

  it('builds formatted WhatsApp ride enquiry message for Galaxy Rides', () => {
    const msg = buildWhatsAppRideEnquiryMessage({
      customerName: 'Emeka Udeh',
      customerPhone: '08061112222',
      serviceType: 'Airport Transfers',
      pickupLocation: 'Sam Mbakwe Airport, Owerri',
      destination: 'Galaxy Cottage Suites, Ihiala',
      travelDate: '2026-12-22',
      pickupTime: '14:30',
      passengers: 3,
      notes: 'Flight arrives at 2pm',
    })

    expect(msg).toContain('Customer Name: Emeka Udeh')
    expect(msg).toContain('Phone Number: 08061112222')
    expect(msg).toContain('Service Type: Airport Transfers')
    expect(msg).toContain('Pickup Location: Sam Mbakwe Airport, Owerri')
    expect(msg).toContain('Destination: Galaxy Cottage Suites, Ihiala')
    expect(msg).toContain('Travel Date: 2026-12-22')
    expect(msg).toContain('Pickup Time: 14:30')
    expect(msg).toContain('Number of Passengers: 3')
    expect(msg).toContain('Additional Notes: Flight arrives at 2pm')
  })
})
