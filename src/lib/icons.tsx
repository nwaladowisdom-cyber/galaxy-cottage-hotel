import {
  Armchair,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  Clock,
  Coffee,
  ConciergeBell,
  Crown,
  Dumbbell,
  HeartHandshake,
  Landmark,
  Laptop,
  Lock,
  Music,
  Navigation,
  Plane,
  Refrigerator,
  ShieldCheck,
  Shirt,
  Sparkles,
  Tv,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wind,
  Wine,
  Zap,
  type LucideIcon,
} from 'lucide-react'

const ICON_MAP: Record<string, LucideIcon> = {
  Armchair,
  Bath,
  BedDouble,
  Briefcase,
  Car,
  Check,
  Clock,
  Coffee,
  ConciergeBell,
  Crown,
  Dumbbell,
  HeartHandshake,
  Landmark,
  Laptop,
  Lock,
  Music,
  Navigation,
  Plane,
  Refrigerator,
  ShieldCheck,
  Shirt,
  Sparkles,
  Tv,
  Users,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wind,
  Wine,
  Zap,
}

export const ICON_OPTIONS = Object.keys(ICON_MAP)

export function DynamicIcon({
  name,
  className = 'w-5 h-5',
}: {
  name?: string | null
  className?: string
}) {
  const Icon = (name && ICON_MAP[name]) || Sparkles
  return <Icon className={className} aria-hidden="true" />
}
