import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { PublicLayout } from './components/layout/PublicLayout'
import { SiteDataProvider } from './context/SiteDataContext'
import { ToastProvider } from './context/ToastContext'
import { AboutPage } from './pages/public/AboutPage'
import { BookingConfirmationPage } from './pages/public/BookingConfirmationPage'
import { BookingPage } from './pages/public/BookingPage'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { CarRentalPage } from './pages/public/CarRentalPage'
import { ContactPage } from './pages/public/ContactPage'
import { FacilitiesPage } from './pages/public/FacilitiesPage'
import { GalleryPage } from './pages/public/GalleryPage'
import { HomePage } from './pages/public/HomePage'
import { RoomDetailPage } from './pages/public/RoomDetailPage'
import { RoomsPage } from './pages/public/RoomsPage'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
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

            {/* Private Administrator Routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />

            {/* Redirect unknown public routes to homepage */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SiteDataProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}

export default App
