import type { Room, RoomCategory } from '../types/hotel'

export const ROOM_CATEGORIES: RoomCategory[] = [
  {
    id: 'cat-standard',
    name: 'Standard',
    slug: 'standard',
    description: 'Comfortable, thoughtfully appointed rooms for solo travellers and couples.',
  },
  {
    id: 'cat-super-standard',
    name: 'Super Standard',
    slug: 'super-standard',
    description: 'Upgraded accommodation with enhanced space, lighting, and refined finishes.',
  },
  {
    id: 'cat-penthouse',
    name: 'Penthouse',
    slug: 'penthouse',
    description: 'Elevated top-floor luxury retreat with sleek modern decor and relaxation seating.',
  },
  {
    id: 'cat-executive',
    name: 'Executive',
    slug: 'executive',
    description: 'Our premier signature suite with spacious layout, lounge chair, and executive comforts.',
  },
  {
    id: 'cat-studio-apartment',
    name: 'Studio Apartment',
    slug: 'studio-apartment',
    description: 'Self-contained studio residence combining a spacious king bedroom, private lounge, and extended-stay comforts.',
  },
]

export const APARTMENT_SHOWCASE = {
  title: 'Apartment Sitting Room',
  subtitle: 'Spacious Private Living Area for Extended Stays & Families',
  description:
    'Designed for guests who value extra living space, our apartment sitting room features plush tufted velvet sofas, checkered marble flooring, warm ambient lighting, and an in-room refrigerator — ideal for hosting guests, family relaxation, or executive work.',
  imageUrl: '/images/hotel/apartment-sitting-room.jpeg',
}

export const ROOMS: Room[] = [
  {
    id: 'room-standard',
    categoryId: 'cat-standard',
    categoryName: 'Standard',
    name: 'Standard Room',
    slug: 'standard-room',
    shortDescription: 'Cozy luxury room with plush king bedding, ambient lighting, and modern conveniences.',
    description:
      'Our Standard Room offers a peaceful sanctuary featuring crisp white linens, branded Galaxy Cottage cushions, a sleek geometric headboard with accent sconces, air conditioning, flat-screen TV, and an en-suite bathroom — ideal for business and short stays.',
    pricePerNight: 40000,
    maxAdults: 2,
    maxChildren: 1,
    maxOccupancy: 2,
    bedConfiguration: '1 Queen / King Bed',
    images: [
      {
        url: '/images/hotel/standard-room-40k.jpeg',
        caption: 'Standard Room — ₦40,000 per night',
      },
    ],
    amenities: [
      { name: '24/7 Free Internet', icon: 'Wifi' },
      { name: 'Air Conditioning', icon: 'Wind' },
      { name: '24/7 Power Supply', icon: 'Zap' },
      { name: 'Flat-Screen Smart TV', icon: 'Tv' },
      { name: 'En-Suite Bathroom', icon: 'Bath' },
      { name: 'Daily Housekeeping', icon: 'Sparkles' },
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    id: 'room-super-standard',
    categoryId: 'cat-super-standard',
    categoryName: 'Super Standard',
    name: 'Super Standard Room',
    slug: 'super-standard-room',
    shortDescription: 'Upgraded suite with tall leather headboard, warm wall sconces, and spacious comfort.',
    description:
      'Step into extra comfort in our Super Standard Room featuring a tall cushioned leather headboard, signature warm ring sconces, mood ceiling lighting, climate control, smart television, and tranquil hospitality touches throughout.',
    pricePerNight: 50000,
    maxAdults: 2,
    maxChildren: 1,
    maxOccupancy: 3,
    bedConfiguration: '1 King Bed',
    images: [
      {
        url: '/images/hotel/super-standard-50k.jpeg',
        caption: 'Super Standard Room — ₦50,000 per night',
      },
    ],
    amenities: [
      { name: '24/7 Free Internet', icon: 'Wifi' },
      { name: 'Air Conditioning', icon: 'Wind' },
      { name: '24/7 Power Supply', icon: 'Zap' },
      { name: 'Flat-Screen Smart TV', icon: 'Tv' },
      { name: 'En-Suite Bathroom', icon: 'Bath' },
      { name: 'Room Service', icon: 'ConciergeBell' },
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    id: 'room-penthouse',
    categoryId: 'cat-penthouse',
    categoryName: 'Penthouse',
    name: 'Penthouse',
    slug: 'penthouse',
    shortDescription: 'Stylish upper-floor suite with warm cove lighting, armchair lounge, and mini fridge.',
    description:
      'Our Penthouse blends bold contemporary paneling with warm golden ceiling lighting, patterned Roman window blinds, a private armchair with marble side table, mini refrigerator, smart TV, and serene marble flooring for an elevated stay.',
    pricePerNight: 60000,
    maxAdults: 2,
    maxChildren: 2,
    maxOccupancy: 3,
    bedConfiguration: '1 King Bed + Lounge Seating',
    images: [
      {
        url: '/images/hotel/penthouse-60k.jpeg',
        caption: 'Penthouse — ₦60,000 per night',
      },
      {
        url: '/images/hotel/apartment-sitting-room.jpeg',
        caption: 'Apartment Sitting Room',
      },
    ],
    amenities: [
      { name: '24/7 Free Internet', icon: 'Wifi' },
      { name: 'Air Conditioning', icon: 'Wind' },
      { name: '24/7 Power Supply', icon: 'Zap' },
      { name: 'Mini Refrigerator', icon: 'Refrigerator' },
      { name: 'Flat-Screen Smart TV', icon: 'Tv' },
      { name: 'Lounge Seating', icon: 'BedDouble' },
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    id: 'room-executive',
    categoryId: 'cat-executive',
    categoryName: 'Executive',
    name: 'Executive Room',
    slug: 'executive-room',
    shortDescription: 'Premier luxury room with golden tray ceiling, mini fridge, leather armchair, and king bed.',
    description:
      'Our flagship Executive Room delivers refined comfort with a slatted warm-wood headboard surrounded by sleek black gloss cabinetry, glowing double-ring ceiling illumination, crisp white bedding with navy accents, twin leather armchairs, mini refrigerator, smart TV, and 24/7 room service.',
    pricePerNight: 65000,
    maxAdults: 2,
    maxChildren: 2,
    maxOccupancy: 4,
    bedConfiguration: '1 King Bed + Executive Chair',
    images: [
      {
        url: '/images/hotel/executive-65k.jpeg',
        caption: 'Executive Room — ₦65,000 per night',
      },
      {
        url: '/images/hotel/apartment-sitting-room.jpeg',
        caption: 'Adjacent Apartment Sitting Room',
      },
    ],
    amenities: [
      { name: '24/7 Free Internet', icon: 'Wifi' },
      { name: 'Air Conditioning', icon: 'Wind' },
      { name: '24/7 Power Supply', icon: 'Zap' },
      { name: 'Mini Refrigerator', icon: 'Refrigerator' },
      { name: 'Flat-Screen Smart TV', icon: 'Tv' },
      { name: 'Room Service', icon: 'ConciergeBell' },
    ],
    isAvailable: true,
    isFeatured: true,
  },
  {
    id: 'room-studio-apartment',
    categoryId: 'cat-studio-apartment',
    categoryName: 'Studio Apartment',
    name: 'Studio Apartment Room',
    slug: 'studio-apartment-room',
    shortDescription:
      'Premium open-plan studio suite featuring a king-size bedroom, dedicated sitting lounge, work desk, mini refrigerator, and 24-hour electricity.',
    description:
      'Designed for executives, couples, and extended-stay guests seeking residential space with hotel hospitality, the Studio Apartment Room pairs a generously proportioned king-size bedroom with a comfortable living and sitting area.\n\nWarm gold-trimmed wall paneling, crisp white linens, a dedicated work desk, mini refrigerator, flat-screen television, private modern bathroom, and reliable 24-hour electricity create a serene home away from home — all supported by attentive room service.',
    pricePerNight: 120000,
    maxAdults: 2,
    maxChildren: 2,
    maxOccupancy: 4,
    bedConfiguration: '1 King-Size Bed + Living Area',
    roomSize: 'Spacious Studio Suite',
    images: [
      {
        url: '/images/hotel/studio-apartment-120k.jpeg',
        caption: 'Studio Apartment Bedroom — ₦120,000 per night',
      },
      {
        url: '/images/hotel/studio-apartment-parlour.jpeg',
        caption: 'Studio Apartment Parlour & Living Lounge',
      },
    ],
    /**
     * PROPOSED WEBSITE CONTENT — NOT YET VERIFIED BY HOTEL MANAGEMENT:
     * Edit or remove any item below once Galaxy Cottage Suites confirms exact studio inclusions.
     */
    amenities: [
      { name: 'Spacious bedroom and living area', icon: 'Sparkles' },
      { name: 'Comfortable king-size bed', icon: 'BedDouble' },
      { name: 'Air conditioning', icon: 'Wind' },
      { name: 'Private bathroom and modern shower', icon: 'Bath' },
      { name: 'Flat-screen television', icon: 'Tv' },
      { name: 'Free Wi-Fi', icon: 'Wifi' },
      { name: 'Wardrobe and storage space', icon: 'Shirt' },
      { name: 'Comfortable sitting area', icon: 'Armchair' },
      { name: 'Work desk', icon: 'Laptop' },
      { name: 'Mini refrigerator', icon: 'Refrigerator' },
      { name: 'Room service', icon: 'ConciergeBell' },
      { name: '24-hour electricity', icon: 'Zap' },
    ],
    amenitiesPendingConfirmation: true,
    isAvailable: true,
    isFeatured: true,
  },
]
