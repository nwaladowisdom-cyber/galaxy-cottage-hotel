import { Outlet } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { Navbar } from './Navbar'
import { Footer } from './Footer'
import { useSiteData } from '../../context/SiteDataContext'
import { buildWhatsAppUrl } from '../../lib/formatters'

export function PublicLayout() {
  const { config } = useSiteData()

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1E2421]">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />

      {/* Floating WhatsApp Concierge Button */}
      <a
        href={buildWhatsAppUrl(
          config.whatsappNumber,
          `Hello ${config.hotelName}, I would like to inquire about a room reservation.`
        )}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white border border-[#C9A227]/60 px-4 py-3 shadow-lg transition-transform hover:scale-105 no-print"
      >
        <MessageCircle className="w-5 h-5 text-[#E6C767]" />
        <span className="hidden sm:inline text-xs font-semibold tracking-wide">
          WhatsApp Concierge
        </span>
      </a>
    </div>
  )
}
