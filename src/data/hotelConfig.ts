import type { HotelConfig } from '../types/hotel'

/**
 * Central Hotel & WhatsApp Configuration
 * Update phone numbers, email, address, social links, or the WhatsApp destination
 * number here — changes automatically apply across the entire website.
 */
export const HOTEL_CONFIG: HotelConfig = {
  hotelName: 'Galaxy Cottage Suites and Hotel',
  tagline: 'Luxury and Comfort',
  logoUrl: '/images/hotel/logo.jpeg',
  address: 'Ubuluisiuzor by Orlu Road, Ihiala, Anambra State, Nigeria.',
  phonePrimary: '07016050462',
  phoneSecondary: '09160858366',
  // International format (Nigeria +234) without "+" or spaces for https://wa.me/ links
  whatsappNumber: '2347016050462',
  email: 'galaxycottage6@gmail.com',
  openingHours: 'Open 24 Hours Daily — Reception, Check-in & Reservations',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=Ubuluisiuzor+Orlu+Road+Ihiala+Anambra+State+Nigeria&output=embed',
  socialLinks: {
    facebook: 'https://facebook.com',
    instagram: 'https://instagram.com',
    twitter: '',
    tiktok: '',
    youtube: '',
  },
  currencySymbol: '₦',
  checkInTime: '14:00',
  checkOutTime: '12:00',
  bookingPolicy:
    'Reservations are confirmed immediately upon successful online payment verification via Paystack. Select your dates and room first to check live availability before payment.',
  copyrightText: 'Galaxy Cottage Suites and Hotel. All rights reserved.',
}
