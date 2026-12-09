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
  heroHeading: 'Galaxy Rides — Executive Car Rental & Chauffeur Service',
  heroSubheading:
    'Travel across Ihiala, Owerri, Awka, Onitsha, and regional airports in sleek comfort with professional chauffeurs dispatched directly from Galaxy Cottage Suites and Hotel.',
  heroImage:
    'https://images.pexels.com/photos/16284837/pexels-photo-16284837/free-photo-of-black-mercedes-c-class.jpeg?auto=compress&cs=tinysrgb&w=1600',
  promoSection: {
    eyebrow: 'Galaxy Rides • Hotel Car Rental',
    heading: 'Need an Executive Ride During Your Stay?',
    description:
      'From seamless airport transfers and corporate meetings to city errands, weddings, and family travel — reserve a chauffeured vehicle directly through Galaxy Cottage Suites and Hotel.',
    imageUrl:
      'https://images.pexels.com/photos/18569436/pexels-photo-18569436/free-photo-of-a-mercedes-suv-driving-down-a-city-street.jpeg?auto=compress&cs=tinysrgb&w=1200',
  },
  services: [
    {
      id: 'ride-city',
      title: 'City Rides',
      shortDescription: 'Effortless point-to-point rides within Ihiala and neighbouring towns.',
      description:
        'Move smoothly around town for shopping, personal visits, or dining outings in clean, air-conditioned executive sedans.',
      icon: 'Navigation',
      imageUrl:
        'https://images.pexels.com/photos/16284837/pexels-photo-16284837/free-photo-of-black-mercedes-c-class.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
    {
      id: 'ride-events',
      title: 'Events Pickups',
      shortDescription: 'Stylish arrivals for weddings, galas, traditional ceremonies, and VIP nights.',
      description:
        'Arrive with poise at ceremonies, receptions, and Galaxy Cottage Event Hall celebrations with dedicated chauffeur standby.',
      icon: 'Crown',
      imageUrl:
        'https://images.pexels.com/photos/15774577/pexels-photo-15774577/free-photo-of-man-opening-car-door-for-woman.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
    {
      id: 'ride-business',
      title: 'Business Meetings',
      shortDescription: 'Discreet, punctual executive transport tailored for corporate schedules.',
      description:
        'Stay focused on your agenda while an experienced driver ensures timely arrivals for meetings, site visits, and conferences.',
      icon: 'Briefcase',
      imageUrl:
        'https://images.pexels.com/photos/15264253/pexels-photo-15264253/free-photo-of-a-black-mercedes-benz-w126.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
    {
      id: 'ride-airport',
      title: 'Airport Transfers',
      shortDescription: 'Reliable pickup and drop-off for Owerri, Asaba, Enugu, and Port Harcourt flights.',
      description:
        'Enjoy stress-free airport meet-and-greet service straight to Galaxy Cottage Suites and Hotel or any destination across Anambra.',
      icon: 'Plane',
      imageUrl:
        'https://images.pexels.com/photos/18569436/pexels-photo-18569436/free-photo-of-a-mercedes-suv-driving-down-a-city-street.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
    {
      id: 'ride-family',
      title: 'Family & Group Travel',
      shortDescription: 'Spacious SUVs and comfortable multi-passenger travel for families and delegations.',
      description:
        'Travel together comfortably with generous luggage capacity and attentive hospitality on regional and inter-city journeys.',
      icon: 'Users',
      imageUrl:
        'https://images.pexels.com/photos/7797126/pexels-photo-7797126.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
  ] as RideServiceItem[],
  fleetGallery: [
    {
      title: 'Executive Black Sedan',
      subtitle: 'Ideal for Business Meetings & City Rides',
      imageUrl:
        'https://images.pexels.com/photos/16284837/pexels-photo-16284837/free-photo-of-black-mercedes-c-class.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
    {
      title: 'Luxury Chauffeur SUV',
      subtitle: 'Built for Airport Transfers & VIP Events',
      imageUrl:
        'https://images.pexels.com/photos/10222080/pexels-photo-10222080.jpeg?auto=compress&cs=tinysrgb&w=1200',
    },
    {
      title: 'Dedicated Chauffeur Service',
      subtitle: 'Courteous, Uniformed & Punctual Drivers',
      imageUrl:
        'https://images.pexels.com/photos/15774577/pexels-photo-15774577/free-photo-of-man-opening-car-door-for-woman.jpeg?auto=compress&cs=tinysrgb&w=1200',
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
