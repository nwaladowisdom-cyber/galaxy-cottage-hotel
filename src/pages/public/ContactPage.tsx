import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSiteData } from '../../context/SiteDataContext'
import { useToast } from '../../context/ToastContext'
import { buildWhatsAppUrl } from '../../lib/formatters'

export function ContactPage() {
  const { config } = useSiteData()
  const { showToast } = useToast()

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSendViaWhatsApp = (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim() || !message.trim()) {
      showToast('Please enter your name and message.', 'error')
      return
    }
    const text = [
      `Hello ${config.hotelName}!`,
      '',
      'CONTACT ENQUIRY',
      `Name: ${fullName.trim()}`,
      ...(phone.trim() ? [`Phone: ${phone.trim()}`] : []),
      ...(email.trim() ? [`Email: ${email.trim()}`] : []),
      ...(subject.trim() ? [`Subject: ${subject.trim()}`] : []),
      `Message: ${message.trim()}`,
    ].join('\n')

    const url = buildWhatsAppUrl(config.whatsappNumber, text)
    window.open(url, '_blank', 'noopener,noreferrer')
    setSubmitted(true)
    showToast('Opening WhatsApp with your message...', 'success')
  }

  const buildMailtoLink = () => {
    const mailSubject = encodeURIComponent(subject.trim() || `Enquiry for ${config.hotelName}`)
    const mailBody = encodeURIComponent(
      `Name: ${fullName}\nPhone: ${phone}\nEmail: ${email}\n\n${message}`
    )
    return `mailto:${config.email}?subject=${mailSubject}&body=${mailBody}`
  }

  return (
    <div className="pt-20">
      <section className="bg-[#0B3B24] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#C9A227]/30">
        <div className="max-w-7xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">Contact Us</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold">
            We Are Ready to Welcome You
          </h1>
          <p className="text-white/80 max-w-2xl mx-auto text-sm sm:text-base">
            Reach our reception desk for room inquiries, event hall bookings, airport directions, or special arrangements.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Contact Card */}
          <div className="lg:col-span-2 space-y-5">
            <div className="rounded-3xl bg-[#0B3B24] text-white p-7 space-y-6 shadow-md border border-[#C9A227]/35">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#E6C767]">
                  {config.tagline}
                </p>
                <h2 className="font-display text-2xl font-semibold mt-1">{config.hotelName}</h2>
              </div>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#E6C767] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Hotel Address</p>
                    <p className="text-white/80">{config.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#E6C767] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Phone Numbers</p>
                    <div className="flex flex-col space-y-0.5 text-white/85">
                      <a href={`tel:${config.phonePrimary}`} className="hover:text-[#E6C767]">
                        {config.phonePrimary}
                      </a>
                      {config.phoneSecondary && (
                        <a href={`tel:${config.phoneSecondary}`} className="hover:text-[#E6C767]">
                          {config.phoneSecondary}
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#E6C767] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Email Address</p>
                    <a
                      href={`mailto:${config.email}`}
                      className="text-white/85 hover:text-[#E6C767] break-all"
                    >
                      {config.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#E6C767] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Opening Hours</p>
                    <p className="text-white/80">{config.openingHours}</p>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2.5">
                <div className="flex flex-wrap gap-3">
                  <a
                    href={`tel:${config.phonePrimary}`}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold py-2.5 px-4 text-xs transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#E6C767]" />
                    Call Reception
                  </a>
                  <a
                    href={buildWhatsAppUrl(
                      config.whatsappNumber,
                      `Hello ${config.hotelName}, I have an inquiry.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9A227] hover:bg-[#b5901f] text-[#072818] font-semibold py-2.5 px-4 text-xs transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    WhatsApp Us
                  </a>
                </div>
                <Link
                  to="/booking"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#C9A227]/60 bg-[#072818]/60 hover:bg-[#072818] text-[#E6C767] font-bold py-2.5 px-4 text-xs tracking-wide transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  BOOK NOW ON WHATSAPP
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form (routes directly to WhatsApp or Email) */}
          <div className="lg:col-span-3 rounded-3xl bg-white border border-stone-200 p-7 sm:p-9 shadow-sm">
            <h2 className="font-display text-3xl font-semibold text-[#0B3B24] mb-2">
              Send Us a Message
            </h2>
            <p className="text-sm text-stone-600 mb-6">
              Have a question about group bookings, our event hall, or suite availability? Send your inquiry directly to our team on WhatsApp or via email.
            </p>

            {submitted && (
              <div className="mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-sm text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">WhatsApp Opened</p>
                  <p>
                    Your message is pre-filled in WhatsApp. You can also send it via email or call{' '}
                    {config.phonePrimary} anytime.
                  </p>
                </div>
              </div>
            )}

            <form onSubmit={handleSendViaWhatsApp} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0803 000 0000"
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Subject *
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Room Inquiry / Event Hall / General"
                    className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Message *
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can assist you..."
                  className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B3B24]"
                />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B3B24] hover:bg-[#145A38] text-white font-semibold px-6 py-3 text-sm shadow-sm transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#E6C767]" />
                  <span>Send via WhatsApp</span>
                </button>
                <a
                  href={buildMailtoLink()}
                  className="inline-flex items-center gap-2 rounded-xl border border-[#0B3B24]/30 hover:border-[#0B3B24] text-[#0B3B24] font-semibold px-6 py-3 text-sm transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#C9A227]" />
                  <span>Send via Email</span>
                </a>
              </div>
            </form>
          </div>
        </div>

        {/* Google Maps Location Embed */}
        <div className="rounded-3xl overflow-hidden border border-stone-200 shadow-sm bg-white">
          <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C9A227]" />
              <h2 className="font-display text-xl font-semibold text-[#0B3B24]">
                Find Us on the Map
              </h2>
            </div>
            <span className="text-xs text-stone-500 hidden sm:inline">{config.address}</span>
          </div>
          <iframe
            title={`${config.hotelName} Location Map`}
            src={config.googleMapsEmbedUrl}
            className="w-full h-96 border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </div>
  )
}
