import type { Facility } from '../types/hotel'

export const FACILITIES: Facility[] = [
  {
    id: 'fac-1',
    name: 'Comfortable Accommodation & Suites',
    slug: 'comfortable-accommodation-suites',
    shortDescription: 'Standard, Super Standard, Penthouse, and Executive suites crafted for serene rest.',
    description:
      'Our private suites combine spacious layouts, plush bedding, climate control, smart TVs, and refined modern interiors to ensure deeply restorative sleep.',
    icon: 'BedDouble',
    imageUrl: '/images/hotel/standard-room-40k.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-2',
    name: 'Hall',
    slug: 'hall',
    shortDescription: 'For your groups hangouts and parties',
    description: 'For your groups hangouts and parties',
    icon: 'Landmark',
    imageUrl: '/images/hotel/hall.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-3',
    name: 'Restaurant',
    slug: 'restaurant',
    shortDescription: 'Freshly prepared Nigerian delicacies and continental dishes served daily.',
    description:
      'Savor authentic local specialties and continental cuisine in our comfortable indoor restaurant featuring woven seating, cool air-conditioned dining, and attentive table service.',
    icon: 'UtensilsCrossed',
    imageUrl: '/images/hotel/restaurant.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-5',
    name: 'Swimming Pool',
    slug: 'swimming-pool',
    shortDescription: 'Crystal-clear tiled indoor swimming pool with stainless safety rails and ambient lighting.',
    description:
      'Take a refreshing swim inside our indoor tiled pool featuring stainless steel handrails, marble deck surrounds, glowing ceiling lighting, and poolside bar service.',
    icon: 'Waves',
    imageUrl: '/images/hotel/swimming-pool.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-6',
    name: 'Bar',
    slug: 'bar',
    shortDescription: 'Well-stocked backlit bar serving wines, spirits, chilled beers, and mixes.',
    description:
      'Our illuminated poolside bar features curated spirits, wines, cocktails, and non-alcoholic refreshments served in a lively, welcoming atmosphere.',
    icon: 'Wine',
    imageUrl: '/images/hotel/bar.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-7',
    name: 'Secure Car Park & Courtyard',
    slug: 'secure-car-park',
    shortDescription: 'Spacious, gated, and well-lit paved courtyard parking within the hotel premises.',
    description:
      'Park with complete peace of mind inside our expansive interlocked courtyard featuring decorative evening lighting, central eagle fountain, and round-the-clock gate security.',
    icon: 'ShieldCheck',
    imageUrl: '/images/hotel/car-park.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-8',
    name: 'Gym & Fitness',
    slug: 'gym-fitness',
    shortDescription: 'Modern indoor gym equipped with treadmills, cable station, stationary bike, and free weights.',
    description:
      'Maintain your daily workout routine in our air-conditioned indoor gym featuring treadmills, a cable multi-gym machine, exercise bike, adjustable bench, and full dumbbell rack.',
    icon: 'Dumbbell',
    imageUrl: '/images/hotel/gym.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-15',
    name: 'Boxing Ring',
    slug: 'boxing-ring',
    shortDescription: 'Dedicated covered outdoor boxing ring and sporting entertainment arena.',
    description:
      'Experience live sparring sessions, athletic training, and energetic spectator boxing events at our covered outdoor boxing ring arena.',
    icon: 'Sparkles',
    imageUrl: '/images/hotel/boxing-ring.jpeg',
    showOnHomepage: false,
  },
  {
    id: 'fac-9',
    name: 'Galaxy Rides',
    slug: 'galaxy-rides',
    shortDescription: 'Executive chauffeur and car rental service for city rides, airport transfers, and events.',
    description:
      'Travel seamlessly across Ihiala, Owerri, Awka, Onitsha, and regional airports with Galaxy Rides — offering City Rides, Events Pickups, Business Meetings, Airport Transfers, and Family & Group Travel.',
    icon: 'Car',
    imageUrl: '/images/rides/galaxy-rides-hotel-exterior.jpeg',
    showOnHomepage: true,
  },
  {
    id: 'fac-10',
    name: 'Laundry Services',
    slug: 'laundry-services',
    shortDescription: 'Prompt, meticulous washing, pressing, and garment care on request.',
    description:
      'Travel light and always look your best with same-day and express laundry, pressing, and delicate garment care handled by our housekeeping team.',
    icon: 'Shirt',
    imageUrl: '/images/hotel/standard-room-40k.jpeg',
    showOnHomepage: false,
  },
  {
    id: 'fac-11',
    name: '24/7 Free Internet',
    slug: '24-7-free-internet',
    shortDescription: 'Complimentary high-speed Wi-Fi across reception, suites, and lounges.',
    description:
      'Stay connected seamlessly with reliable wireless internet throughout the property for remote work, video calls, and streaming.',
    icon: 'Wifi',
    imageUrl: '/images/hotel/hotel-interior-1.jpeg',
    showOnHomepage: false,
  },
  {
    id: 'fac-12',
    name: '24/7 Power Supply',
    slug: '24-7-power-supply',
    shortDescription: 'Uninterrupted electricity supported by dedicated backup power systems.',
    description:
      'Enjoy uninterrupted air conditioning, lighting, and connectivity day and night thanks to our reliable round-the-clock power infrastructure.',
    icon: 'Zap',
    imageUrl: '/images/hotel/power-lighting-detail.jpeg',
    showOnHomepage: false,
  },
  {
    id: 'fac-13',
    name: '24/7 Security',
    slug: 'security',
    shortDescription: 'Trained 24/7 security team, perimeter walls, and gated entry.',
    description:
      'Your safety is paramount. Our perimeter, courtyard car park, and guest wings are safeguarded around the clock by vigilant security personnel.',
    icon: 'ShieldCheck',
    showOnHomepage: false,
  },
  {
    id: 'fac-14',
    name: 'Complimentary',
    slug: 'complimentary-amenities',
    shortDescription: 'Complimentary guest breakfast service alongside free high-speed Wi-Fi and room care.',
    description:
      'Enjoy complimentary morning breakfast service prepared fresh for hotel guests alongside free high-speed wireless internet and attentive hospitality support.',
    icon: 'Coffee',
    imageUrl: '/images/hotel/complimentary.jpeg',
    showOnHomepage: false,
  },
]
