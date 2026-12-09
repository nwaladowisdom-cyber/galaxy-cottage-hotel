# Galaxy Cottage Suites and Hotel — Static Website & WhatsApp Booking System

A modern, responsive static hotel website for **Galaxy Cottage Suites and Hotel** (Ubuluisiuzor by Orlu Road, Ihiala, Anambra State, Nigeria) featuring integrated **WhatsApp booking enquiries** (`BOOK NOW ON WHATSAPP`), central local content files, and zero backend/database dependencies.

## Tech Stack
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide Icons
- **Testing:** Vitest & Testing Library
- **Deployment Target:** Static hosting (Vercel, Netlify, Cloudflare Pages) — no backend or environment variables required

---

## Project Structure & Content Management

All hotel information, text, rooms, facilities, gallery images, and testimonials are cleanly organized in `src/data/` so updates only require editing TypeScript data files:

- `src/data/hotelConfig.ts` — Central hotel contact details, address, email, opening hours, social links, and the single international **`whatsappNumber`** used across all `wa.me` links and booking forms.
- `src/data/homepageContent.ts` — Hero slides, promotional banner, Welcome section, Why Choose Us pillars, CTA copy, and About Us story/mission/vision/commitment.
- `src/data/roomsData.ts` — Central `ROOM_CATEGORIES` and `ROOMS` arrays. *(Official room categories and nightly prices are intentionally not invented; add your official rooms and optional `pricePerNight` values here when ready.)*
- `src/data/facilitiesData.ts` — All 12 signature Galaxy Cottage facilities and services.
- `src/data/galleryData.ts` — Photo gallery items organized into 7 categories.
- `src/data/testimonialsData.ts` — Featured guest testimonials.

---

## Pages & Features
- **Home (`/`):** Hero slider, quick date/guest search, promotional banner, welcome section, featured suites, signature facilities, Why Choose Us pillars, gallery preview, testimonials, and WhatsApp CTA.
- **About Us (`/about`):** Introduction, Our Story, Mission, Vision, Commitment to Hospitality, and hotel photography.
- **Rooms & Suites (`/rooms`, `/rooms/:id`):** Category/guest/search filters, suite detail gallery, amenities, nightly rates (when configured), and WhatsApp enquiry form.
- **Facilities & Services (`/facilities`):** Full showcase of accommodation, event hall & lounge, restaurant, bush bar & breakfast, swimming pool, bar, gym & fitness, games & nightclub, laundry, 24/7 free internet, 24/7 power supply, and security.
- **Photo Gallery (`/gallery`):** Category filter tabs + full-screen keyboard-accessible lightbox.
- **Contact (`/contact`):** Click-to-call (`07016050462` / `09160858366`), clickable email (`galaxycottage6@gmail.com`), WhatsApp & Email inquiry form, and embedded Google Map.
- **WhatsApp Booking Enquiry (`/booking`):** Customers select a room, dates, and guest count, enter contact info and special requests, review estimated nights/total (when rates are supplied), and click **BOOK NOW ON WHATSAPP** to open a pre-filled WhatsApp message (with a copy-message fallback).

---

## Local Development & Build

```bash
npm install
npm run dev      # Start local dev server
npm run test     # Run Vitest unit & page integration tests
npm run lint     # Run oxlint checks
npm run build    # Type-check & build production dist/ bundle
```

### Vercel Deployment
The included `vercel.json` handles SPA routing rewrites automatically. Because this is a pure static frontend with no backend or secret keys, no `.env` file or database setup is required.
