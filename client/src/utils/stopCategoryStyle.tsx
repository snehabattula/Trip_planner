import {
  Landmark,
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Sparkles,
  BedDouble,
  Waves,
  PartyPopper,
  type LucideIcon,
} from "lucide-react";

interface CategoryStyle {
  icon: LucideIcon;
  badgeClass: string;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  Sightseeing: { icon: Landmark, badgeClass: "bg-brand-100 text-brand-700" },
  Food: { icon: UtensilsCrossed, badgeClass: "bg-sunset-100 text-sunset-700" },
  Travel: { icon: Car, badgeClass: "bg-slate-100 text-slate-600" },
  Shopping: { icon: ShoppingBag, badgeClass: "bg-pink-100 text-pink-700" },
  Activity: { icon: Sparkles, badgeClass: "bg-violet-100 text-violet-700" },
  Hotel: { icon: BedDouble, badgeClass: "bg-indigo-100 text-indigo-700" },
  Relaxation: { icon: Waves, badgeClass: "bg-cyan-100 text-cyan-700" },
  Nightlife: { icon: PartyPopper, badgeClass: "bg-fuchsia-100 text-fuchsia-700" },
};

const DEFAULT_STYLE: CategoryStyle = { icon: Sparkles, badgeClass: "bg-slate-100 text-slate-600" };

export function getCategoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLES[category] ?? DEFAULT_STYLE;
}
