export type RideServiceType =
  | 'City Rides'
  | 'Events Pickups'
  | 'Business Meetings'
  | 'Airport Transfers'
  | 'Family & Group Travel'

export interface RideServiceItem {
  id: string
  title: RideServiceType
  shortDescription: string
  description: string
  icon: string
  imageUrl: string
}

export const RIDE_SERVICE_TYPES: RideServiceType[] = [
  'City Rides',
  'Events Pickups',
  'Business Meetings',
  'Airport Transfers',
  'Family & Group Travel',
]

export const GALAXY_RIDES_CONTENT = {
  brandName: 'Galaxy Rides',
  parentBrand: 'A Chauffeur & Car Rental Service by Galaxy Cottage Suites and Hotel',
  tagline: 'Executive Mobility. Unmatched Punctuality. Pure Luxury.',
  badgeUrl: '/images/galaxy-rides-badge.svg',
  flyerImageUrl: '/images/rides/galaxy-rides-flyer.jpeg',
  heroHeading: 'Galaxy Rides — Executive Car Rental & Chauffeur Service',
  heroSubheading:
    'Travel across Ihiala, Owerri, Awka, Onitsha, and regional airports in sleek comfort with professional chauffeurs dispatched directly from Galaxy Cottage Suites and Hotel.',
  heroImage: '/images/rides/galaxy-rides-hotel-exterior.jpeg',
  promoSection: {
    eyebrow: 'Galaxy Rides • Hotel Car Rental',
    heading: 'Need an Executive Ride During Your Stay?',
    description:
      'From seamless airport transfers and corporate meetings to city errands, weddings, and family travel — reserve a chauffeured vehicle directly through Galaxy Cottage Suites and Hotel.',
    imageUrl: '/images/rides/galaxy-rides-hotel-exterior.jpeg',
  },
  services: [
    {
      id: 'ride-city',
      title: 'City Rides',
      shortDescription: 'Effortless point-to-point rides within Ihiala and neighbouring towns.',
      description:
        'Move smoothly around town for shopping, personal visits, or dining outings in clean, air-conditioned executive SUVs.',
      icon: 'Navigation',
      imageUrl: '/images/rides/galaxy-rides-suv.jpeg',
    },
    {
      id: 'ride-events',
      title: 'Events Pickups',
      shortDescription: 'Stylish arrivals for weddings, galas, traditional ceremonies, and VIP nights.',
      description:
        'Arrive with poise at ceremonies, receptions, and Galaxy Cottage Event Hall celebrations with dedicated chauffeur standby.',
      icon: 'Crown',
      imageUrl: '/images/rides/galaxy-rides-hotel-exterior.jpeg',
    },
    {
      id: 'ride-business',
      title: 'Business Meetings',
      shortDescription: 'Discreet, punctual executive transport tailored for corporate schedules.',
      description:
        'Stay focused on your agenda while an experienced driver ensures timely arrivals for meetings, site visits, and conferences.',
      icon: 'Briefcase',
      imageUrl: '/images/rides/galaxy-rides-suv.jpeg',
    },
    {
      id: 'ride-airport',
      title: 'Airport Transfers',
      shortDescription: 'Reliable pickup and drop-off for Owerri, Asaba, Enugu, and Port Harcourt flights.',
      description:
        'Enjoy stress-free airport meet-and-greet service straight to Galaxy Cottage Suites and Hotel or any destination across Anambra.',
      icon: 'Plane',
      imageUrl: '/images/rides/galaxy-rides-hotel-exterior.jpeg',
    },
    {
      id: 'ride-family',
      title: 'Family & Group Travel',
      shortDescription: 'Spacious SUVs and comfortable multi-passenger travel for families and delegations.',
      description:
        'Travel together comfortably with generous luggage capacity and attentive hospitality on regional and inter-city journeys.',
      icon: 'Users',
      imageUrl: '/images/rides/galaxy-rides-suv.jpeg',
    },
  ] as RideServiceItem[],
  fleetGallery: [
    {
      title: 'Galaxy Rides Executive SUV',
      subtitle: 'Hotel Courtyard Dispatch at Galaxy Cottage Suites',
      imageUrl: '/images/rides/galaxy-rides-hotel-exterior.jpeg',
      isFlyer: false,
    },
    {
      title: 'Luxury Chauffeur SUV',
      subtitle: 'Built for Airport Transfers, Business & VIP Travel',
      imageUrl: '/images/rides/galaxy-rides-suv.jpeg',
      isFlyer: false,
    },
    {
      title: 'Official Galaxy Rides Flyer',
      subtitle: 'City Rides • Events • Business • Airport • Family Travel',
      imageUrl: '/images/rides/galaxy-rides-flyer.jpeg',
      isFlyer: true,
    },
  ],
  standards: [
    {
      title: 'Professional Chauffeurs',
      detail: 'Vetted, courteous drivers familiar with Ihiala, Anambra, Imo, and airport routes.',
      icon: 'ShieldCheck',
    },
    {
      title: '24/7 Dispatch Availability',
      detail: 'Early-morning airport runs and late-night event pickups arranged directly with reception.',
      icon: 'Clock',
    },
    {
      title: 'Clean, Air-Conditioned Fleet',
      detail: 'Well-maintained black executive sedans and spacious SUVs kept spotless for every trip.',
      icon: 'Car',
    },
  ],
}
