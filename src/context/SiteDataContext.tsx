import React, { createContext, useContext } from 'react'
import { HOTEL_CONFIG } from '../data/hotelConfig'
import { HOMEPAGE_CONTENT } from '../data/homepageContent'
import type { HotelConfig } from '../types/hotel'

interface SiteDataContextValue {
  config: HotelConfig
  homepage: typeof HOMEPAGE_CONTENT
}

const SiteDataContext = createContext<SiteDataContextValue>({
  config: HOTEL_CONFIG,
  homepage: HOMEPAGE_CONTENT,
})

export function SiteDataProvider({ children }: { children: React.ReactNode }) {
  return (
    <SiteDataContext.Provider value={{ config: HOTEL_CONFIG, homepage: HOMEPAGE_CONTENT }}>
      {children}
    </SiteDataContext.Provider>
  )
}

export function useSiteData() {
  return useContext(SiteDataContext)
}
