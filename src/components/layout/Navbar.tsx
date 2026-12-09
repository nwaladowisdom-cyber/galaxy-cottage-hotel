import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Phone, MessageCircle } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'About Us', to: '/about' },
  { label: 'Rooms & Suites', to: '/rooms' },
  { label: 'Our Facilities', to: '/facilities' },
  { label: 'Car Rental', to: '/car-rental' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
]

export function Navbar() {
  const { config } = useSiteData()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const isHome = location.pathname === '/'

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const solidHeader = !isHome || scrolled || mobileOpen

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 no-print ${
        solidHeader
          ? 'bg-[#0B3B24]/95 backdrop-blur-md shadow-md border-b border-[#C9A227]/25'
          : 'bg-gradient-to-b from-[#072818]/85 via-[#072818]/45 to-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="w-12 h-12 rounded-xl bg-white p-1 border border-[#C9A227]/60 shadow-sm flex items-center justify-center overflow-hidden transition-transform group-hover:scale-105">
              <img
                src={config.logoUrl}
                alt={`${config.hotelName} Logo`}
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-display text-lg sm:text-xl font-semibold tracking-wide text-white block leading-tight">
                {config.hotelName}
              </span>
              <span className="text-[11px] uppercase tracking-[0.22em] text-[#E6C767] block">
                {config.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#E6C767] bg-white/10'
                      : 'text-white/90 hover:text-[#E6C767] hover:bg-white/5'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href={`tel:${config.phonePrimary}`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-[#E6C767] transition-colors px-2 py-1"
            >
              <Phone className="w-3.5 h-3.5 text-[#C9A227]" />
              <span>{config.phonePrimary}</span>
            </a>
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold text-xs tracking-wide px-4 py-2.5 shadow-sm transition-all hover:shadow-md whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>BOOK NOW ON WHATSAPP</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#0B3B24] border-t border-[#C9A227]/20 px-4 pb-6 pt-3 shadow-xl">
          <nav className="flex flex-col space-y-1" aria-label="Mobile navigation">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[#145A38] text-[#E6C767]'
                      : 'text-white/90 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-white/10 flex flex-col gap-2.5">
              <Link
                to="/booking"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] text-[#072818] font-bold py-3 text-xs tracking-wide"
              >
                <MessageCircle className="w-4 h-4" />
                BOOK NOW ON WHATSAPP
              </Link>
              <a
                href={`tel:${config.phonePrimary}`}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A227]/50 text-[#E6C767] font-medium py-2.5 text-sm"
              >
                <Phone className="w-4 h-4" />
                Call {config.phonePrimary}
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}
