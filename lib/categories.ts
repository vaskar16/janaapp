import {
  Building2,
  Landmark,
  Smartphone,
  BadgeIndianRupee,
  Sparkles,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { ArticleCategory } from "./types";

export type CategoryInfo = {
  slug: ArticleCategory;
  icon: LucideIcon;
};

export const categories: CategoryInfo[] = [
  { slug: "government-services", icon: Building2 },
  { slug: "west-bengal-services", icon: Landmark },
  { slug: "mobile-tips", icon: Smartphone },
  { slug: "government-schemes", icon: BadgeIndianRupee },
  { slug: "ai-tools", icon: Sparkles },
  { slug: "cyber-awareness", icon: ShieldCheck },
];

export function getCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}
