import type { ServiceId } from "@/lib/services";
import { BrandingVisual, SearchVisual, WebsitesVisual } from "./BrandVisuals";
import { AIVisual, AppsVisual } from "./ServiceVisuals";

/** The visual used for each service (homepage cards, service pages, the Services menu and the showcase). */
export const SERVICE_ART: Record<ServiceId, React.ComponentType> = {
  websites: WebsitesVisual,
  branding: BrandingVisual,
  apps: AppsVisual,
  search: SearchVisual,
  ai: AIVisual,
};
