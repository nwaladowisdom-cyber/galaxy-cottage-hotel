import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PublicLayout } from '../components/layout/PublicLayout'
import { SiteDataProvider } from '../context/SiteDataContext'
import { ToastProvider } from '../context/ToastContext'
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage'
import { AdminLoginPage } from '../pages/admin/AdminLoginPage'
import { AboutPage } from '../pages/public/AboutPage'
import { BookingConfirmationPage } from '../pages/public/BookingConfirmationPage'
import { BookingPage } from '../pages/public/BookingPage'
import { CarRentalPage } from '../pages/public/CarRentalPage'
import { ContactPage } from '../pages/public/ContactPage'
import { FacilitiesPage } from '../pages/public/FacilitiesPage'
import { GalleryPage } from '../pages/public/GalleryPage'
import { HomePage } from '../pages/public/HomePage'
import { RoomDetailPage } from '../pages/public/RoomDetailPage'
import { RoomsPage } from '../pages/public/RoomsPage'
import { GALAXY_RIDES_CONTENT } from '../data/carRentalData'
import { FACILITIES } from '../data/facilitiesData'
import { APARTMENT_SHOWCASE, ROOMS } from '../data/roomsData'

function renderRoute(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <ToastProvider>
        <SiteDataProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/rooms" element={<RoomsPage />} />
              <Route path="/rooms/:id" element={<RoomDetailPage />} />
              <Route path="/facilities" element={<FacilitiesPage />} />
              <Route path="/car-rental" element={<CarRentalPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/booking" element={<BookingPage />} />
              <Route path="/booking/confirmation" element={<BookingConfirmationPage />} />
            </Route>
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SiteDataProvider>
      </ToastProvider>
    </MemoryRouter>
  )
}

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

afterEach(() => {
  vi.restoreAllMocks()
})

describe('Galaxy Cottage Suites & Hotel Website + Reservation System', () => {
  it('renders homepage with brand details, navigation links, and BOOK NOW CTAs (never PAY NOW)', () => {
    renderRoute('/')
    expect(
      screen.getByText('Experience Luxury, Comfort and Exceptional Hospitality.')
    ).toBeInTheDocument()
    expect(screen.getAllByText('BOOK NOW').length).toBeGreaterThanOrEqual(2)
    expect(screen.queryByText(/PAY NOW/i)).not.toBeInTheDocument()
    expect(screen.getByText('Search Available Rooms')).toBeInTheDocument()
    const nav = within(screen.getByRole('navigation', { name: 'Main navigation' }))
    expect(nav.getByRole('link', { name: 'Home' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'About Us' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Rooms & Suites' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Our Facilities' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Car Rental' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Gallery' })).toBeInTheDocument()
    expect(nav.getByRole('link', { name: 'Contact' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Explore Car Rental/i })).toBeInTheDocument()
  })

  it('renders About Us, Rooms, Facilities, Gallery, and Contact public pages cleanly', () => {
    renderRoute('/about')
    expect(screen.getByText('Our Mission')).toBeInTheDocument()
    expect(screen.getByText('Our Vision')).toBeInTheDocument()

    renderRoute('/rooms')
    expect(screen.getByRole('heading', { name: /Rooms & Suites/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Standard Room' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Super Standard Room' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Penthouse' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Executive Room' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Studio Apartment Room' })).toBeInTheDocument()
    expect(screen.getByText('₦40,000')).toBeInTheDocument()
    expect(screen.getByText('₦50,000')).toBeInTheDocument()
    expect(screen.getByText('₦60,000')).toBeInTheDocument()
    expect(screen.getByText('₦65,000')).toBeInTheDocument()
    expect(screen.getByText('₦120,000')).toBeInTheDocument()

    renderRoute('/facilities')
    expect(screen.getByRole('heading', { name: 'Hall' })).toBeInTheDocument()
    expect(screen.getByText('For your groups hangouts and parties')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '24/7 Power Supply' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Secure Car Park & Courtyard' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Bush Bar & Breakfast' })).not.toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Games & Nightclub' })).not.toBeInTheDocument()

    renderRoute('/gallery')
    expect(screen.getByText('Discover Galaxy Cottage in Pictures')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Swimming pool' })).toBeInTheDocument()

    renderRoute('/contact')
    expect(screen.getAllByText(/Ubuluisiuzor by Orlu Road/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('07016050462').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('09160858366').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('galaxycottage6@gmail.com').length).toBeGreaterThanOrEqual(1)
  })

  it('redirects unauthenticated /admin visits to /admin/login', async () => {
    renderRoute('/admin')
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Administrator Sign In' })).toBeInTheDocument()
    })
  })

  it('saves reservation as Pending Payment, displays bank transfer details, and opens WhatsApp on /booking', async () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.startsWith('/api/health')) {
        return jsonResponse({
          ok: true,
          supabaseConfigured: true,
          paystackConfigured: false,
          paystackMode: 'test',
          allowLive: false,
        })
      }
      if (url.startsWith('/api/rooms')) {
        return jsonResponse({ configured: false, rooms: [] })
      }
      if (url.startsWith('/api/availability')) {
        return jsonResponse({
          roomId: 'room-standard',
          roomName: 'Standard Room',
          available: true,
          totalUnits: 1,
          bookedUnits: 0,
          remainingUnits: 1,
          reason: 'Available',
          nights: 1,
          roomsCount: 1,
          maxOccupancyPerRoom: 2,
          pricePerNightNgn: 40000,
          totalAmountNgn: 40000,
        })
      }
      if (url.startsWith('/api/bookings/initialize')) {
        return jsonResponse({
          bookingReference: 'GC-20261220-ABCDEF',
          reference: 'GCPAY-20261220-ABCD1234',
          booking: {
            id: 'b-std-1',
            bookingReference: 'GC-20261220-ABCDEF',
            roomId: 'room-standard',
            roomName: 'Standard Room',
            categoryName: 'Standard',
            roomsCount: 1,
            checkInDate: '2026-12-20',
            checkOutDate: '2026-12-21',
            nights: 1,
            adults: 2,
            children: 0,
            guestName: 'Ngozi Okafor',
            guestEmail: 'ngozi@example.com',
            guestPhone: '08035554444',
            specialRequests: null,
            pricePerNightNgn: 40000,
            totalAmountNgn: 40000,
            currency: 'NGN',
            bookingStatus: 'pending',
            paymentStatus: 'pending',
            paystackReference: 'GCPAY-20261220-ABCD1234',
            paidAt: null,
            confirmedAt: null,
            createdAt: '2026-12-17T12:00:00Z',
          },
        })
      }
      return jsonResponse({}, 404)
    })

    renderRoute('/booking?room=room-standard')

    // Stage 1: Continue to WhatsApp and PAY NOW must not appear before completing summary
    expect(screen.queryByRole('button', { name: /Continue to WhatsApp/i })).not.toBeInTheDocument()
    expect(screen.queryByText(/Paystack/i)).not.toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText(/Available: 1 of 1 unit\(s\) open/i)).toBeInTheDocument()
    })

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Ngozi Okafor' },
    })
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'ngozi@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '08035554444' },
    })

    fireEvent.click(screen.getByRole('button', { name: /Continue to Booking Summary/i }))

    // Stage 2: Bank transfer details + Continue to WhatsApp
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Continue to WhatsApp/i })).toBeInTheDocument()
    })
    expect(screen.getByText('Zenith Bank – Easy Wallet')).toBeInTheDocument()
    expect(screen.getByText('1990237784')).toBeInTheDocument()
    expect(screen.getByText('Galaxy Cottage Hotel')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Continue to WhatsApp/i }))

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledTimes(1)
    })
    const waUrl = String(openSpy.mock.calls[0][0])
    expect(waUrl.startsWith('https://wa.me/2347016050462?text=')).toBe(true)
    const decoded = decodeURIComponent(waUrl.split('text=')[1])
    expect(decoded).toContain('Booking Reference: GC-20261220-ABCDEF')
    expect(decoded).toContain('Customer Name: Ngozi Okafor')
    expect(decoded).toContain('Room Booked: Standard Room')
    expect(decoded).toContain('Total Amount Payable: ₦40,000')
    expect(decoded).toContain('Bank: Zenith Bank – Easy Wallet')
    expect(decoded).toContain('Account Number: 1990237784')
    expect(decoded).toContain('Account Name: Galaxy Cottage Hotel')

    expect(fetchMock).toHaveBeenCalled()
    openSpy.mockRestore()
  })

  it('prevents proceeding to payment when selected dates are unavailable', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.startsWith('/api/health')) {
        return jsonResponse({
          ok: true,
          supabaseConfigured: true,
          paystackConfigured: true,
          paystackMode: 'test',
          allowLive: false,
        })
      }
      if (url.startsWith('/api/rooms')) {
        return jsonResponse({ configured: false, rooms: [] })
      }
      if (url.startsWith('/api/availability')) {
        return jsonResponse({
          roomId: 'room-executive',
          roomName: 'Executive Room',
          available: false,
          totalUnits: 1,
          bookedUnits: 1,
          remainingUnits: 0,
          reason: 'No units remain for the selected dates. Please choose different dates or another suite.',
          nights: 1,
          roomsCount: 1,
          maxOccupancyPerRoom: 4,
          pricePerNightNgn: 65000,
          totalAmountNgn: 65000,
        })
      }
      return jsonResponse({}, 404)
    })

    renderRoute('/booking?room=room-executive')

    await waitFor(() => {
      expect(screen.getByText('Unavailable for Selected Dates')).toBeInTheDocument()
    })

    expect(screen.getByRole('button', { name: /Continue to Booking Summary/i })).toBeDisabled()
    expect(screen.queryByRole('button', { name: /PAY NOW/i })).not.toBeInTheDocument()
  })

  it('renders Booking Confirmation Page accurately for Payment Confirmed and Pending Payment + bank transfer details', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input)
      if (url.includes('GC-20261220-AAAAAA')) {
        return jsonResponse({
          outcome: 'paid',
          message: 'Payment confirmed by Galaxy Cottage Suites and Hotel. Your reservation is confirmed!',
          booking: {
            id: 'b1',
            bookingReference: 'GC-20261220-AAAAAA',
            roomId: 'room-studio-apartment',
            roomName: 'Studio Apartment Room',
            categoryName: 'Studio Apartment',
            roomsCount: 1,
            checkInDate: '2026-12-20',
            checkOutDate: '2026-12-22',
            nights: 2,
            adults: 2,
            children: 0,
            guestName: 'Adaeze Obi',
            guestEmail: 'adaeze@example.com',
            guestPhone: '08031112222',
            specialRequests: null,
            pricePerNightNgn: 120000,
            totalAmountNgn: 240000,
            currency: 'NGN',
            bookingStatus: 'confirmed',
            paymentStatus: 'paid',
            paystackReference: 'GCPAY-PAID',
            paidAt: '2026-12-14T10:00:00Z',
            confirmedAt: '2026-12-14T10:00:00Z',
            createdAt: '2026-12-14T09:58:00Z',
          },
        })
      }

      return jsonResponse({
        outcome: 'pending',
        message: 'Your reservation is saved with status Pending Payment.',
        booking: {
          id: 'b2',
          bookingReference: 'GC-20261220-BBBBBB',
          roomId: 'room-standard',
          roomName: 'Standard Room',
          categoryName: 'Standard',
          roomsCount: 1,
          checkInDate: '2026-12-20',
          checkOutDate: '2026-12-21',
          nights: 1,
          adults: 1,
          children: 0,
          guestName: 'Chidi Eze',
          guestEmail: 'chidi@example.com',
          guestPhone: '08050009999',
          specialRequests: null,
          pricePerNightNgn: 40000,
          totalAmountNgn: 40000,
          currency: 'NGN',
          bookingStatus: 'pending',
          paymentStatus: 'pending',
          paystackReference: 'GCPAY-PENDING',
          paidAt: null,
          confirmedAt: null,
          createdAt: '2026-12-14T09:58:00Z',
        },
      })
    })

    const first = renderRoute('/booking/confirmation?bookingReference=GC-20261220-AAAAAA')
    await waitFor(() => {
      expect(screen.getByText('Your Stay Is Confirmed!')).toBeInTheDocument()
    })
    expect(screen.getByText('GC-20261220-AAAAAA')).toBeInTheDocument()
    expect(screen.getByText('₦240,000')).toBeInTheDocument()
    expect(screen.getByText('Payment: Payment Confirmed')).toBeInTheDocument()
    first.unmount()

    renderRoute('/booking/confirmation?bookingReference=GC-20261220-BBBBBB')
    await waitFor(() => {
      expect(screen.getByText('Complete Your Bank Transfer & Send Proof on WhatsApp')).toBeInTheDocument()
    })
    expect(screen.getByText('Payment: Pending Payment')).toBeInTheDocument()
    expect(screen.getByText('Zenith Bank – Easy Wallet')).toBeInTheDocument()
    expect(screen.getByText('1990237784')).toBeInTheDocument()
    expect(screen.getByText('Galaxy Cottage Hotel')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Send Payment Proof on WhatsApp/i })).toBeInTheDocument()
    expect(screen.queryByText('Your Stay Is Confirmed!')).not.toBeInTheDocument()
  })

  it('renders Car Rental (Galaxy Rides) subsection with all 5 services and WhatsApp ride enquiry', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderRoute('/car-rental')

    expect(
      screen.getByRole('heading', { name: /Galaxy Rides — Executive Car Rental/i })
    ).toBeInTheDocument()
    expect(screen.getAllByText('City Rides').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Events Pickups').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Business Meetings').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Airport Transfers').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('Family & Group Travel').length).toBeGreaterThanOrEqual(1)

    fireEvent.change(screen.getByLabelText(/Customer Name/i), {
      target: { value: 'Chinedu Okeke' },
    })
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '08051234567' },
    })
    fireEvent.change(screen.getByLabelText(/Pickup Location/i), {
      target: { value: 'Galaxy Cottage Hotel, Ihiala' },
    })
    fireEvent.change(screen.getByLabelText(/Destination/i), {
      target: { value: 'Awka Government House' },
    })

    const btn = screen.getByRole('button', { name: /Book Your Ride on WhatsApp/i })
    fireEvent.click(btn)

    expect(openSpy).toHaveBeenCalledTimes(1)
    const calledUrl = String(openSpy.mock.calls[0][0])
    expect(calledUrl.startsWith('https://wa.me/2347016050462?text=')).toBe(true)
    const decoded = decodeURIComponent(calledUrl.split('text=')[1])
    expect(decoded).toContain('Customer Name: Chinedu Okeke')
    expect(decoded).toContain('Pickup Location: Galaxy Cottage Hotel, Ihiala')
    expect(decoded).toContain('Destination: Awka Government House')
    expect(decoded).toContain('Service Type: Airport Transfers')

    expect(screen.getByText('Ride Enquiry Ready')).toBeInTheDocument()
    openSpy.mockRestore()
  })

  it('renders Studio Apartment Room detail page with ₦120,000 per night, proposed amenities, and BOOK NOW button', () => {
    renderRoute('/rooms/studio-apartment-room')

    expect(screen.getByRole('heading', { name: 'Studio Apartment Room' })).toBeInTheDocument()
    expect(screen.getAllByText('₦120,000').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('Spacious bedroom and living area')).toBeInTheDocument()
    expect(screen.getByText('Comfortable king-size bed')).toBeInTheDocument()
    expect(screen.getByText('24-hour electricity')).toBeInTheDocument()
    expect(screen.getByText(/Proposed suite amenities listed below/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^BOOK NOW$/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /PAY NOW/i })).not.toBeInTheDocument()
  })

  it('uses only supplied local images for rooms, Galaxy Rides, and updated facilities', () => {
    const studio = ROOMS.find((room) => room.id === 'room-studio-apartment')
    expect(studio?.pricePerNight).toBe(120000)
    expect(studio?.images.map((img) => img.url)).toEqual([
      '/images/hotel/studio-apartment-120k.jpeg',
      '/images/hotel/studio-apartment-parlour.jpeg',
    ])

    const allRideUrls = [
      GALAXY_RIDES_CONTENT.heroImage,
      GALAXY_RIDES_CONTENT.flyerImageUrl,
      GALAXY_RIDES_CONTENT.promoSection.imageUrl,
      ...GALAXY_RIDES_CONTENT.services.map((s) => s.imageUrl),
      ...GALAXY_RIDES_CONTENT.fleetGallery.map((g) => g.imageUrl),
    ]
    expect(allRideUrls.every((url) => url.startsWith('/images/rides/'))).toBe(true)

    expect(FACILITIES.find((f) => f.id === 'fac-1')?.imageUrl).toBe(
      '/images/hotel/standard-room-40k.jpeg'
    )
    expect(FACILITIES.find((f) => f.id === 'fac-2')?.name).toBe('Hall')
    expect(FACILITIES.find((f) => f.id === 'fac-2')?.description).toBe(
      'For your groups hangouts and parties'
    )
    expect(FACILITIES.find((f) => f.id === 'fac-2')?.imageUrl).toBe('/images/hotel/hall.jpeg')
    expect(FACILITIES.find((f) => f.id === 'fac-5')?.imageUrl).toBe('/images/hotel/swimming-pool.jpeg')
    expect(FACILITIES.find((f) => f.id === 'fac-8')?.name).toBe('Gym & Fitness')
    expect(FACILITIES.find((f) => f.id === 'fac-8')?.imageUrl).toBe('/images/hotel/gym.jpeg')
    expect(FACILITIES.find((f) => f.id === 'fac-15')?.name).toBe('Boxing Ring')
    expect(FACILITIES.find((f) => f.id === 'fac-15')?.imageUrl).toBe('/images/hotel/boxing-ring.jpeg')
    expect(FACILITIES.find((f) => f.id === 'fac-9')?.name).toBe('Galaxy Rides')
    expect(FACILITIES.find((f) => f.id === 'fac-9')?.imageUrl).toBe(
      '/images/rides/galaxy-rides-hotel-exterior.jpeg'
    )
    expect(FACILITIES.find((f) => f.id === 'fac-12')?.imageUrl).toBe(
      '/images/hotel/power-lighting-detail.jpeg'
    )
    expect(FACILITIES.find((f) => f.id === 'fac-13')?.imageUrl).toBeUndefined()
    expect(FACILITIES.find((f) => f.id === 'fac-14')?.imageUrl).toBe(
      '/images/hotel/complimentary.jpeg'
    )

    const executive = ROOMS.find((room) => room.id === 'room-executive')
    expect(executive?.pricePerNight).toBe(65000)
    expect(executive?.images[0]?.url).toBe('/images/hotel/executive-65k.jpeg')
    expect(APARTMENT_SHOWCASE.title).toBe('Apartment Sitting Room')
    expect(APARTMENT_SHOWCASE.imageUrl).toBe('/images/hotel/apartment-sitting-room.jpeg')

    renderRoute('/facilities')
    expect(screen.getByRole('heading', { name: 'Gym & Fitness' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Boxing Ring' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Galaxy Rides' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '24/7 Power Supply' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Complimentary' })).toBeInTheDocument()
    expect(screen.getAllByText('24/7 Security').length).toBeGreaterThanOrEqual(2)
  })
})
