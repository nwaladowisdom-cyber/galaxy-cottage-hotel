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
    'Reservations are saved with Pending Payment status. Please transfer the exact booking amount to our Zenith Bank – Easy Wallet account and send your payment proof to reception on WhatsApp to confirm your stay.',
  bankDetails: {
    bankName: 'Zenith Bank – Easy Wallet',
    accountNumber: '1990237784',
    accountName: 'Galaxy Cottage Hotel',
  },
  copyrightText: 'Galaxy Cottage Suites and Hotel. All rights reserved.',
}
