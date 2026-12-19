import { Link } from 'react-router-dom'
import { MessageCircle } from 'lucide-react'
import { FACILITIES } from '../../data/facilitiesData'
import { DynamicIcon } from '../../lib/icons'

export function FacilitiesPage() {
  return (
    <div className="pt-20">
      <section className="bg-[#0B3B24] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#C9A227]/30">
        <div className="max-w-7xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">
            Facilities &amp; Services
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold">
            Every Amenity for Comfort, Dining &amp; Leisure
          </h1>
          <p className="text-white/80 max-w-2xl mx-auto text-sm sm:text-base">
            From our hall, indoor swimming pool, restaurant, and bar to our gym, boxing ring, Galaxy Rides, complimentary service, 24/7 power, internet, and security.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {FACILITIES.map((facility, idx) => {
          const reversed = idx % 2 === 1
          return (
            <article
              key={facility.id}
              className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center rounded-3xl bg-white border border-stone-200 p-6 sm:p-8 shadow-sm"
            >
              <div className={reversed ? 'lg:order-2' : ''}>
                <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#072818]">
                  {facility.imageUrl ? (
                    <img
                      src={facility.imageUrl}
                      alt={facility.name}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#0B3B24] to-[#072818] border border-[#C9A227]/35 rounded-2xl flex flex-col items-center justify-center p-8 text-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#C9A227]/15 border border-[#C9A227]/50 flex items-center justify-center text-[#E6C767]">
                        <DynamicIcon name={facility.icon} className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E6C767]">
                          Included Guest Service
                        </p>
                        <p className="font-display text-2xl font-semibold text-white">
                          {facility.name}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className={`space-y-4 ${reversed ? 'lg:order-1' : ''}`}>
                <div className="inline-flex items-center gap-2.5 rounded-xl bg-[#0B3B24] text-[#E6C767] px-3.5 py-2">
                  <DynamicIcon name={facility.icon} className="w-5 h-5" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-white">
                    Signature Facility
                  </span>
                </div>
                <h2 className="font-display text-3xl font-semibold text-[#0B3B24]">
                  {facility.name}
                </h2>
                {facility.shortDescription !== facility.description && (
                  <p className="text-sm font-medium text-[#C9A227]">{facility.shortDescription}</p>
                )}
                <p className="text-stone-600 leading-relaxed text-sm sm:text-base">
                  {facility.description}
                </p>
              </div>
            </article>
          )
        })}

        <div className="rounded-3xl bg-[#0B3B24] text-white p-8 sm:p-12 text-center space-y-5">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold">
            Plan Your Stay or Private Event With Us
          </h2>
          <p className="text-white/80 max-w-xl mx-auto text-sm sm:text-base">
            Send your room enquiry on WhatsApp or reach our hospitality desk for event hall bookings and group arrangements.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-1">
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-bold px-7 py-3 text-xs tracking-wide"
            >
              <MessageCircle className="w-4 h-4" />
              <span>BOOK NOW ON WHATSAPP</span>
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 text-white font-semibold px-7 py-3 text-sm hover:bg-white/10"
            >
              Contact Events Desk
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
