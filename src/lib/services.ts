/**
 * Cycle 365 workshop service chart — packages and individual services.
 * Prices are in BDT. When OFFER_ACTIVE is false, only the regular price
 * is shown anywhere on the site; offer prices stay in the data for
 * future promotions and are rendered only when OFFER_ACTIVE is true.
 */

export const OFFER_ACTIVE = false;

export type ServicePackage = {
  name: string;
  regularPrice: number;
  offerPrice: number;
  features: string[];
  popular?: boolean;
};

/** The price customers see (and the price used in booking messages). */
export function activePrice(pkg: ServicePackage): number {
  return OFFER_ACTIVE ? pkg.offerPrice : pkg.regularPrice;
}

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    name: "Package 1 — Full Master Service",
    regularPrice: 1000,
    offerPrice: 800,
    popular: true,
    features: [
      "Both hubs greasing",
      "Both wheel tuning",
      "Bottom bracket (BB) greasing",
      "Suspension full wash",
      "Headset greasing",
      "Shifting & brake cable greasing and tuning",
      "Brake alignment",
      "Cycle wash and lube",
    ],
  },
  {
    name: "Package 2 — Service",
    regularPrice: 650,
    offerPrice: 500,
    features: [
      "Both hubs greasing",
      "Bottom bracket (BB) greasing",
      "Wheel tuning",
      "Suspension half wash",
      "Shifting & brake cable greasing and tuning",
      "Brake alignment",
      "Cycle wash and lube",
    ],
  },
  {
    name: "Package 3 — Basic Service",
    regularPrice: 450,
    offerPrice: 300,
    features: [
      "Both hubs greasing",
      "Wheel tuning",
      "Suspension half greasing",
      "Shifting & brake cable greasing and tuning",
      "Cycle wash and lube",
    ],
  },
];

export type IndividualService = {
  name: string;
  price: number;
  note?: string;
};

export const INDIVIDUAL_SERVICES: IndividualService[] = [
  { name: "Suspension Wash (Full)", price: 250 },
  { name: "Suspension Wash (Half)", price: 150 },
  { name: "Wheel Tuning (Single)", price: 150 },
  { name: "Wheel Tuning (Both)", price: 250 },
  { name: "Wheel Build (Single)", price: 250 },
  { name: "Gear Tuning (Both)", price: 120 },
  { name: "Hub Greasing (Single)", price: 100 },
  { name: "Hub Greasing (Both)", price: 200 },
  { name: "Cycle Build (Full)", price: 1200 },
  { name: "Bottom Bracket Service", price: 100 },
  { name: "Headset Greasing", price: 100 },
  { name: "Brake Oil Bleeding (Both)", price: 500 },
  { name: "Brake Oil Bleeding (Single)", price: 250 },
  { name: "Tire Changing", price: 100, note: "50 + 50" },
  { name: "Leak Repair", price: 50 },
  { name: "Normal Wash & Lube", price: 150, note: "Chain and cassette cleaned separately" },
  { name: "Special Wash & Lube", price: 200, note: "Muc-Off products used" },
];
