import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes, Navigate } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { PublicLayout } from '../components/layout/PublicLayout'
import { SiteDataProvider } from '../context/SiteDataContext'
import { ToastProvider } from '../context/ToastContext'
import { AboutPage } from '../pages/public/AboutPage'
import { BookingPage } from '../pages/public/BookingPage'
import { CarRentalPage } from '../pages/public/CarRentalPage'
import { ContactPage } from '../pages/public/ContactPage'
import { FacilitiesPage } from '../pages/public/FacilitiesPage'
import { GalleryPage } from '../pages/public/GalleryPage'
import { HomePage } from '../pages/public/HomePage'
import { RoomDetailPage } from '../pages/public/RoomDetailPage'
import { RoomsPage } from '../pages/public/RoomsPage'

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
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SiteDataProvider>
      </ToastProvider>
    </MemoryRouter>
  )
}

describe('Static Galaxy Cottage Suites & Hotel Website', () => {
  it('renders homepage with brand details, navigation links, and BOOK NOW ON WHATSAPP CTAs', () => {
    renderRoute('/')
    expect(
      screen.getByText('Experience Luxury, Comfort and Exceptional Hospitality.')
    ).toBeInTheDocument()
    expect(screen.getAllByText('BOOK NOW ON WHATSAPP').length).toBeGreaterThanOrEqual(2)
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
    expect(screen.getByText('Apartment Sitting Room & Lounge')).toBeInTheDocument()

    renderRoute('/facilities')
    expect(screen.getByRole('heading', { name: 'Bush Bar & Breakfast' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '24/7 Power Supply' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Secure Car Park & Courtyard' })).toBeInTheDocument()

    renderRoute('/gallery')
    expect(screen.getByText('Discover Galaxy Cottage in Pictures')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Swimming pool' })).toBeInTheDocument()

    renderRoute('/contact')
    expect(screen.getAllByText(/Ubuluisiuzor by Orlu Road/i).length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('07016050462').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('09160858366').length).toBeGreaterThanOrEqual(1)
    expect(screen.getAllByText('galaxycottage6@gmail.com').length).toBeGreaterThanOrEqual(1)
  })

  it('redirects /admin and /admin/login to the public homepage with no admin interface', () => {
    renderRoute('/admin/login')
    expect(
      screen.getByText('Experience Luxury, Comfort and Exceptional Hospitality.')
    ).toBeInTheDocument()
    expect(screen.queryByText(/Administrator Sign In/i)).not.toBeInTheDocument()
  })

  it('submits WhatsApp booking enquiry with pre-filled details and opens wa.me link', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderRoute('/booking')

    fireEvent.change(screen.getByLabelText(/Full Name/i), {
      target: { value: 'Ngozi Okafor' },
    })
    fireEvent.change(screen.getByLabelText(/Phone Number/i), {
      target: { value: '08035554444' },
    })
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: 'ngozi@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/Check-in Date/i), {
      target: { value: '2026-12-20' },
    })
    fireEvent.change(screen.getByLabelText(/Check-out Date/i), {
      target: { value: '2026-12-23' },
    })
    fireEvent.change(screen.getByLabelText(/Special Requests/i), {
      target: { value: 'Ground floor suite please' },
    })

    const submitBtn = screen.getByRole('button', { name: /BOOK NOW ON WHATSAPP/i })
    fireEvent.click(submitBtn)

    expect(openSpy).toHaveBeenCalledTimes(1)
    const calledUrl = String(openSpy.mock.calls[0][0])
    expect(calledUrl.startsWith('https://wa.me/2347016050462?text=')).toBe(true)

    const decoded = decodeURIComponent(calledUrl.split('text=')[1])
    expect(decoded).toContain('Customer Name: Ngozi Okafor')
    expect(decoded).toContain('Phone Number: 08035554444')
    expect(decoded).toContain('Selected Room: Standard Room')
    expect(decoded).toContain('Check-in Date: 2026-12-20')
    expect(decoded).toContain('Check-out Date: 2026-12-23')
    expect(decoded).toContain('Number of Nights: 3')
    expect(decoded).toContain('Estimated Booking Amount: ₦120,000')
    expect(decoded).toContain('Special Requests: Ground floor suite please')

    expect(screen.getByText('WhatsApp Enquiry Ready')).toBeInTheDocument()
    expect(screen.getByText('Copy Booking Message')).toBeInTheDocument()

    openSpy.mockRestore()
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

  it('renders Studio Apartment Room detail page with ₦120,000 per night, proposed amenities, and WhatsApp booking CTA', () => {
    renderRoute('/rooms/studio-apartment-room')

    expect(screen.getByRole('heading', { name: 'Studio Apartment Room' })).toBeInTheDocument()
    expect(screen.getAllByText('₦120,000').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('Spacious bedroom and living area')).toBeInTheDocument()
    expect(screen.getByText('Comfortable king-size bed')).toBeInTheDocument()
    expect(screen.getByText('24-hour electricity')).toBeInTheDocument()
    expect(screen.getByText(/Proposed suite amenities listed below/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /BOOK NOW ON WHATSAPP/i })).toBeInTheDocument()
  })
})
