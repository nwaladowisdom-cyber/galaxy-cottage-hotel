import { useCallback, useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Image as ImageIcon, X, ZoomIn } from 'lucide-react'
import { GALLERY_IMAGES } from '../../data/galleryData'
import { GALLERY_CATEGORIES, type GalleryCategory } from '../../types/hotel'

export function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<'All' | GalleryCategory>('All')
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return GALLERY_IMAGES
    return GALLERY_IMAGES.filter((img) => img.category === activeCategory)
  }, [activeCategory])

  const closeLightbox = useCallback(() => setLightboxIdx(null), [])
  const prevPhoto = useCallback(() => {
    setLightboxIdx((idx) => (idx === null ? null : (idx - 1 + filtered.length) % filtered.length))
  }, [filtered.length])
  const nextPhoto = useCallback(() => {
    setLightboxIdx((idx) => (idx === null ? null : (idx + 1) % filtered.length))
  }, [filtered.length])

  useEffect(() => {
    if (lightboxIdx === null) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox()
      if (e.key === 'ArrowLeft') prevPhoto()
      if (e.key === 'ArrowRight') nextPhoto()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxIdx, closeLightbox, prevPhoto, nextPhoto])

  const activePhoto = lightboxIdx !== null ? filtered[lightboxIdx] : null

  return (
    <div className="pt-20">
      <section className="bg-[#0B3B24] text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-[#C9A227]/30">
        <div className="max-w-7xl mx-auto text-center space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#E6C767]">Photo Gallery</p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold">
            Discover Galaxy Cottage in Pictures
          </h1>
          <p className="text-white/80 max-w-2xl mx-auto text-sm sm:text-base">
            Browse photographs across our hotel exterior, suites, swimming pool, restaurant, event hall, and lounges.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All')
              setLightboxIdx(null)
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
              activeCategory === 'All'
                ? 'bg-[#0B3B24] text-white shadow-sm'
                : 'bg-white border border-stone-200 text-stone-700 hover:border-[#0B3B24]'
            }`}
          >
            All Photos
          </button>
          {GALLERY_CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => {
                setActiveCategory(category)
                setLightboxIdx(null)
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                activeCategory === category
                  ? 'bg-[#0B3B24] text-white shadow-sm'
                  : 'bg-white border border-stone-200 text-stone-700 hover:border-[#0B3B24]'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Image Grid */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-white border border-stone-200 p-12 text-center space-y-3">
            <ImageIcon className="w-10 h-10 text-[#C9A227] mx-auto" />
            <p className="font-display text-2xl text-[#0B3B24] font-semibold">
              No photographs in this category yet
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filtered.map((img, idx) => (
              <button
                key={img.id}
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="group relative w-full break-inside-avoid rounded-2xl overflow-hidden bg-stone-200 shadow-sm hover:shadow-xl transition-all text-left cursor-pointer block"
              >
                <img
                  src={img.imageUrl}
                  alt={img.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#072818]/90 via-[#072818]/15 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                <div className="absolute top-3 right-3 p-2 rounded-full bg-black/45 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="w-4 h-4" />
                </div>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <span className="text-[11px] uppercase tracking-wider text-[#E6C767] font-semibold">
                    {img.category}
                  </span>
                  <h2 className="font-display text-xl font-semibold leading-snug">{img.title}</h2>
                  {img.caption && (
                    <p className="text-xs text-white/80 line-clamp-1 mt-0.5">{img.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute top-5 right-5 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
            aria-label="Close lightbox"
          >
            <X className="w-6 h-6" />
          </button>

          {filtered.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                className="absolute left-4 sm:left-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                className="absolute right-4 sm:right-8 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="max-w-5xl w-full space-y-4 text-center">
            <img
              src={activePhoto.imageUrl}
              alt={activePhoto.title}
              className="max-h-[76vh] mx-auto rounded-2xl object-contain shadow-2xl"
            />
            <div className="text-white space-y-1">
              <span className="text-xs uppercase tracking-widest text-[#E6C767]">
                {activePhoto.category} &bull; {lightboxIdx + 1} / {filtered.length}
              </span>
              <h3 className="font-display text-2xl font-semibold">{activePhoto.title}</h3>
              {activePhoto.caption && (
                <p className="text-sm text-white/75 max-w-2xl mx-auto">{activePhoto.caption}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
