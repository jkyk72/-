import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Demo user ID for MVP (no auth required)
export const DEMO_USER_ID = "demo-user-001";

export function getProviderUrl(provider: string, handle: string): string {
  switch (provider) {
    case "x":
      return `https://x.com/${handle}`;
    case "instagram":
      return `https://instagram.com/${handle}`;
    case "tiktok":
      return `https://tiktok.com/@${handle}`;
    case "linkedin":
      return `https://linkedin.com/in/${handle}`;
    default:
      return "#";
  }
}
