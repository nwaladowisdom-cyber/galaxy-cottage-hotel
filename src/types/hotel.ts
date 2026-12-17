export type GalleryCategory =
  | 'Hotel exterior'
  | 'Rooms and suites'
  | 'Swimming pool'
  | 'Restaurant'
  | 'Event hall'
  | 'Bar and lounge'
  | 'Other facilities'

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Hotel exterior',
  'Rooms and suites',
  'Swimming pool',
  'Restaurant',
  'Event hall',
  'Bar and lounge',
  'Other facilities',
]

export interface HotelConfig {
  hotelName: string
  tagline: string
  logoUrl: string
  address: string
  phonePrimary: string
  phoneSecondary: string
  /**
   * International WhatsApp number without "+" or spaces (e.g. "2347016050462").
   * Change this single value to route all website WhatsApp buttons and booking enquiries.
   */
  whatsappNumber: string
  email: string
  openingHours: string
  googleMapsEmbedUrl: string
  socialLinks: {
    facebook?: string
    instagram?: string
    twitter?: string
    tiktok?: string
    youtube?: string
  }
  currencySymbol: string
  checkInTime: string
  checkOutTime: string
  bookingPolicy: string
  bankDetails: {
    bankName: string
    accountNumber: string
    accountName: string
  }
  copyrightText: string
}

export interface RoomCategory {
  id: string
  name: string
  slug: string
  description?: string
}

export interface RoomAmenity {
  name: string
  icon: string
}

export interface Room {
  id: string
  categoryId: string
  categoryName: string
  name: string
  slug: string
  shortDescription: string
  description: string
  /** Optional nightly price in Naira. Omit or leave undefined if rates are shared via WhatsApp. */
  pricePerNight?: number
  maxAdults: number
  maxChildren: number
  maxOccupancy: number
  bedConfiguration: string
  roomSize?: string
  images: Array<{ url: string; caption?: string }>
  amenities: RoomAmenity[]
  /** Set true when listed amenities are proposed website copy awaiting hotel confirmation. */
  amenitiesPendingConfirmation?: boolean
  isAvailable: boolean
  isFeatured: boolean
}

export interface Facility {
  id: string
  name: string
  slug: string
  shortDescription: string
  description: string
  icon: string
  imageUrl?: string
  showOnHomepage: boolean
}

export interface GalleryImage {
  id: string
  title: string
  caption?: string
  category: GalleryCategory
  imageUrl: string
}

export interface Testimonial {
  id: string
  guestName: string
  guestTitle?: string
  rating: number
  content: string
}
