export type SiteSettings = {
  id: number;
  announcement_text: string;
  hero_badge: string;
  hero_title_line1: string;
  hero_title_highlight: string;
  hero_title_line2: string;
  hero_title_line3: string;
  hero_subtitle: string;
  hero_image: string | null;
  about_title_line1: string;
  about_title_highlight: string;
  about_text: string;
  contact_address: string;
  contact_phone: string;
  whatsapp_number: string;
  facebook_url: string;
  instagram_url: string;
  footer_text: string;
  updated_at?: string;
};

/** Current hardcoded homepage values — used as fallback when DB is not set up. */
export const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  announcement_text: "PREMIUM BIKES · PRE-ORDER AVAILABLE · BANGLADESH",
  hero_badge: "Find your next ride",
  hero_title_line1: "Built for",
  hero_title_highlight: "the ride.",
  hero_title_line2: "Ready for",
  hero_title_line3: "the journey.",
  hero_subtitle:
    "Discover road bikes, gravel bikes and premium cycling machines. Find your next ride with Cycle 365.",
  hero_image: "/images/sabbir.shop.png",
  about_title_line1: "Every ride has",
  about_title_highlight: "a story.",
  about_text:
    "Welcome to Cycle 365. Explore bicycles and cycling products for your next adventure. Our team can help you learn more about product details, prices and pre-order options.",
  contact_address: "20/A Mohammadi Rd, Dhaka 1207, Bangladesh",
  contact_phone: "01757-037911",
  whatsapp_number: "8801757037911",
  facebook_url: "https://www.facebook.com/profile.php?id=61566738209194",
  instagram_url: "https://www.instagram.com/Cycle365bd/",
  footer_text: "© 2026 Cycle 365. All rights reserved.",
};

export type Preorder = {
  id: number;
  bike_id: number | null;
  bike_name: string;
  customer_name: string;
  phone: string;
  message: string | null;
  status: "NEW" | "CONTACTED" | "CONFIRMED" | "CANCELLED";
  created_at?: string;
};
