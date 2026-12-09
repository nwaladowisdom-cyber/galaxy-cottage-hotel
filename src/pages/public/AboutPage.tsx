import { Link } from 'react-router-dom'
import { Award, Compass, HeartHandshake, MessageCircle, Sparkles } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'

export function AboutPage() {
  const { config, homepage } = useSiteData()
  const about = homepage.aboutPage

  return (
    <div className="pt-20">
      {/* Hero Banner */}
      <section className="relative py-24 px-4 sm:px-6 lg:px-8 bg-[#0B3B24] text-white overflow-hidden">
        <img
          src={about.heroImage}
          alt={config.hotelName}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#072818]/80 to-[#0B3B24]/95" />
        <div className="relative z-10 max-w-4xl mx-auto text-center space-y-4">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">About Us</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-white leading-tight">
            {about.heroHeading}
          </h1>
          <p className="text-base sm:text-lg text-white/85 max-w-2xl mx-auto">
            {about.heroSubheading}
          </p>
        </div>
      </section>

      {/* Introduction & Our Story */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227] mb-2">
                Introduction
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#0B3B24]">
                Welcome to {config.hotelName}
              </h2>
              <p className="mt-4 text-stone-600 leading-relaxed">{about.introduction}</p>
            </div>

            <div className="pt-4 border-t border-stone-200">
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#C9A227] mb-2">
                Our Story
              </p>
              <p className="text-stone-600 leading-relaxed">{about.ourStory}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {about.galleryImages.slice(0, 3).map((url, idx) => (
              <div
                key={idx}
                className={`rounded-2xl overflow-hidden shadow-md border border-stone-200 ${
                  idx === 0 ? 'col-span-2 aspect-[16/9]' : 'aspect-[4/3]'
                }`}
              >
                <img
                  src={url}
                  alt={`${config.hotelName} view ${idx + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Mission, Vision & Commitment */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          <div className="rounded-2xl bg-white border border-stone-200 p-8 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#0B3B24] text-[#E6C767] flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#0B3B24]">Our Mission</h3>
            <p className="text-sm text-stone-600 leading-relaxed">{about.ourMission}</p>
          </div>

          <div className="rounded-2xl bg-white border border-stone-200 p-8 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#0B3B24] text-[#E6C767] flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#0B3B24]">Our Vision</h3>
            <p className="text-sm text-stone-600 leading-relaxed">{about.ourVision}</p>
          </div>

          <div className="rounded-2xl bg-[#0B3B24] text-white border border-[#C9A227]/40 p-8 shadow-sm space-y-3">
            <div className="w-11 h-11 rounded-xl bg-[#C9A227]/20 text-[#E6C767] flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-white">
              Commitment to Hospitality
            </h3>
            <p className="text-sm text-white/80 leading-relaxed">{about.ourCommitment}</p>
          </div>
        </div>

        {/* Bottom CTA */}
        <div className="rounded-3xl bg-white border border-[#C9A227]/35 p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-[#F5EED8] text-[#0B3B24] shrink-0">
              <Award className="w-7 h-7 text-[#C9A227]" />
            </div>
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#0B3B24]">
                Experience {config.tagline} in Person
              </h3>
              <p className="text-sm text-stone-600 mt-1">Located at {config.address}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/rooms"
              className="rounded-full border border-[#0B3B24]/30 px-6 py-3 text-sm font-semibold text-[#0B3B24] hover:bg-[#0B3B24]/5 transition-colors"
            >
              Explore Rooms
            </Link>
            <Link
              to="/booking"
              className="inline-flex items-center gap-2 rounded-full bg-[#0B3B24] hover:bg-[#145A38] text-white px-6 py-3 text-xs font-bold tracking-wide transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#E6C767]" />
              <span>BOOK NOW ON WHATSAPP</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
