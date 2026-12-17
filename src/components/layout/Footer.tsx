import { Link } from 'react-router-dom'
import { MapPin, Phone, Mail, Globe } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { buildWhatsAppUrl } from '../../lib/formatters'

export function Footer() {
  const { config } = useSiteData()
  const year = new Date().getFullYear()
  const socials = config.socialLinks || {}

  return (
    <footer className="bg-[#072818] text-white border-t border-[#C9A227]/30 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-white p-1 border border-[#C9A227]/60 flex items-center justify-center overflow-hidden shrink-0">
                <img
                  src={config.logoUrl}
                  alt={config.hotelName}
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h3 className="font-display text-xl font-semibold text-white">
                  {config.hotelName}
                </h3>
                <p className="text-xs uppercase tracking-[0.2em] text-[#E6C767]">
                  {config.tagline}
                </p>
              </div>
            </div>
            <p className="text-sm text-white/75 leading-relaxed">
              Your tranquil destination in Ihiala for comfortable suites, culinary warmth, poolside leisure, and memorable events.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              {socials.facebook && (
                <a
                  href={socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="p-2 rounded-full bg-white/10 hover:bg-[#C9A227] hover:text-[#072818] transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M13.5 9H16V6h-2.5C11.57 6 10 7.57 10 9.5V11H8v3h2v7h3v-7h2.25l.75-3H13v-1.5c0-.28.22-.5.5-.5z" />
                  </svg>
                </a>
              )}
              {socials.instagram && (
                <a
                  href={socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="p-2 rounded-full bg-white/10 hover:bg-[#C9A227] hover:text-[#072818] transition-colors"
                >
                  <svg className="w-4 h-4 stroke-current fill-none" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" className="fill-current stroke-none" />
                  </svg>
                </a>
              )}
              {socials.twitter && (
                <a
                  href={socials.twitter}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="X / Twitter"
                  className="p-2 rounded-full bg-white/10 hover:bg-[#C9A227] hover:text-[#072818] transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              )}
              {socials.youtube && (
                <a
                  href={socials.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="p-2 rounded-full bg-white/10 hover:bg-[#C9A227] hover:text-[#072818] transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.94C17.93 4.8 12 4.8 12 4.8s-5.93 0-7.64.45A2.75 2.75 0 0 0 2.42 7.19 28.9 28.9 0 0 0 2 12a28.9 28.9 0 0 0 .42 4.81 2.75 2.75 0 0 0 1.94 1.94c1.71.45 7.64.45 7.64.45s5.93 0 7.64-.45a2.75 2.75 0 0 0 1.94-1.94A28.9 28.9 0 0 0 22 12a28.9 28.9 0 0 0-.42-4.81zM10 15.2V8.8l5.5 3.2-5.5 3.2z" />
                  </svg>
                </a>
              )}
              {socials.tiktok && (
                <a
                  href={socials.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok"
                  className="p-2 rounded-full bg-white/10 hover:bg-[#C9A227] hover:text-[#072818] transition-colors"
                >
                  <Globe className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#E6C767] mb-4">Explore</h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li><Link to="/" className="hover:text-[#E6C767] transition-colors">Home</Link></li>
              <li><Link to="/about" className="hover:text-[#E6C767] transition-colors">About Us</Link></li>
              <li><Link to="/rooms" className="hover:text-[#E6C767] transition-colors">Rooms & Suites</Link></li>
              <li><Link to="/facilities" className="hover:text-[#E6C767] transition-colors">Our Facilities</Link></li>
              <li><Link to="/car-rental" className="hover:text-[#E6C767] transition-colors">Car Rental (Galaxy Rides)</Link></li>
              <li><Link to="/gallery" className="hover:text-[#E6C767] transition-colors">Photo Gallery</Link></li>
              <li><Link to="/contact" className="hover:text-[#E6C767] transition-colors">Contact Us</Link></li>
            </ul>
          </div>

          {/* Reservations */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#E6C767] mb-4">Reservations</h4>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/booking" className="hover:text-[#E6C767] transition-colors font-semibold">
                  BOOK NOW
                </Link>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl(
                    config.whatsappNumber,
                    `Hello ${config.hotelName}! I would like to inquire about room availability.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#E6C767] transition-colors"
                >
                  Chat Directly on WhatsApp
                </a>
              </li>
              <li className="text-white/65 text-xs pt-2 leading-relaxed">
                Check-in: {config.checkInTime} &bull; Check-out: {config.checkOutTime}
              </li>
              <li className="text-[#E6C767] text-xs font-medium">
                Bank Transfer &amp; WhatsApp Confirmation
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h4 className="font-display text-lg font-semibold text-[#E6C767] mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A227] shrink-0 mt-1" />
                <span>{config.address}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A227] shrink-0 mt-1" />
                <div className="flex flex-col">
                  <a href={`tel:${config.phonePrimary}`} className="hover:text-[#E6C767]">
                    {config.phonePrimary}
                  </a>
                  {config.phoneSecondary && (
                    <a href={`tel:${config.phoneSecondary}`} className="hover:text-[#E6C767]">
                      {config.phoneSecondary}
                    </a>
                  )}
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C9A227] shrink-0" />
                <a href={`mailto:${config.email}`} className="hover:text-[#E6C767] break-all">
                  {config.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            &copy; {year} {config.copyrightText}
          </p>
          <div className="flex items-center gap-4">
            <span className="text-[#E6C767]/80">{config.address}</span>
            <Link to="/admin/login" className="text-white/50 hover:text-[#E6C767] transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
