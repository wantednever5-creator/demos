// src/lib/hotelDemoData.ts
import type React from "react";

export const HOTEL_BRAND = {
  name: "Your Hotel Name",
  shortName: "YOUR HOTEL",
  tagline: "Boutique Hotel & Sanctuary • Example Location",
  address:
    "123 Example Boulevard, Scenic View District, Example City, State 000000 (Example Location)",
  shortAddress: "123 Example Blvd, Example City (Example Location)",
  landmark: "15 mins from Example City Airport & Central Station (Example)",
  phoneDisplay: "+91 00000 00000 (Example)",
  phoneRaw: "0000000000",
  telHref: "tel:+910000000000",
  whatsappNumber: "910000000000",
  email: "reservations@yourhotel-example.com",
  mapsUrl: "https://maps.google.com/?q=India",
  rating: "4.9",
  reviewCount: 312,
  checkInTime: "2:00 PM",
  checkOutTime: "11:00 AM",
  directBenefits: [
    "15–20% Lower Than Travel Portals (OTAs)",
    "Complimentary Artisanal Breakfast Included",
    "Priority Early Check-In & Room Upgrade Requests",
    "Flexible Cancellation up to 48 Hours Prior",
  ],
  agency: {
    name: "Tapecut Studios",
    site: "https://tapecut.info",
    siteDisplay: "tapecut.info",
    whatsapp: "917983115325",
  },
} as const;

export const HOTEL_MEDIA = {
  hero: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1920&q=85",
  heroFallback:
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=85",
  lobby:
    "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1600&q=85",
  dining:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=85",
  cafe: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=85",
  spa: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1600&q=85",
  pool: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=85",
  conference:
    "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1600&q=85",
  courtyard:
    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1600&q=85",
} as const;

export interface DemoHotelRoom {
  id: string;
  category: "Rooms" | "Suites" | "Villas";
  name: string;
  tagline: string;
  sizeSqFt: string;
  view: string;
  maxGuests: number;
  bedType: string;
  baseDirectRate: number;
  otaMarkupPct: number;
  totalUnits: number;
  description: string;
  amenities: string[];
  image: string;
  fallbackImage: string;
}

export const DEMO_ROOMS: DemoHotelRoom[] = [
  {
    id: "deluxe-terrace",
    category: "Rooms",
    name: "Signature Terrace Room",
    tagline: "Calm timber & natural stone interiors opening to a private balcony",
    sizeSqFt: "420 sq. ft.",
    view: "Courtyard & Garden Canopy",
    maxGuests: 2,
    bedType: "1 King Bed",
    baseDirectRate: 5600,
    otaMarkupPct: 18,
    totalUnits: 14,
    description:
      "Tailored for weekend escapes and executive stays. Combines floor-to-ceiling daylight, bespoke organic linens, a rain shower, high-speed fiber Wi-Fi, and a quiet reading alcove.",
    amenities: [
      "Private Sit-Out Balcony",
      "High-Speed Fiber Wi-Fi & Desk",
      "Artisanal Tea & Pour-Over Coffee Bar",
      "Walk-In Rain Shower & Botanical Amenities",
    ],
    image:
      "https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1400&q=85",
    fallbackImage: HOTEL_MEDIA.heroFallback,
  },
  {
    id: "panoramic-suite",
    category: "Suites",
    name: "Panoramic Horizon Suite",
    tagline: "Expansive corner suite with sunlit lounge and freestanding soaking tub",
    sizeSqFt: "690 sq. ft.",
    view: "Scenic Skyline & Terrace View",
    maxGuests: 3,
    bedType: "1 King Bed + Lounge Sofa",
    baseDirectRate: 8800,
    otaMarkupPct: 20,
    totalUnits: 8,
    description:
      "An elevated architectural sanctuary featuring warm limestone finishes, a separate living salon, deep soaking tub, and complimentary evening refreshments served on your private deck.",
    amenities: [
      "Corner Panoramic Deck",
      "Freestanding Soaking Tub",
      "Separate Living & Dining Lounge",
      "Complimentary Evening Hi-Tea",
    ],
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85",
    fallbackImage: HOTEL_MEDIA.heroFallback,
  },
  {
    id: "family-loft",
    category: "Suites",
    name: "Grand Family Residence Suite",
    tagline: "Two interconnected sleeping zones built for effortless family stays",
    sizeSqFt: "940 sq. ft.",
    view: "Pool & Landscaped Gardens",
    maxGuests: 4,
    bedType: "1 Master King + 2 Twin Beds",
    baseDirectRate: 11900,
    otaMarkupPct: 18,
    totalUnits: 4,
    description:
      "Spacious comfort for multi-generational vacations without splitting across separate floors. Features dual en-suite bathrooms, curated family board games, and private dining seating.",
    amenities: [
      "Two Independent Sleeping Zones",
      "Dual En-Suite Bathrooms",
      "Private Family Dining Table",
      "Complimentary Local Station Transfer",
    ],
    image:
      "https://images.unsplash.com/photo-1596394516093-501ba68a0ba6?auto=format&fit=crop&w=1400&q=85",
    fallbackImage: HOTEL_MEDIA.heroFallback,
  },
  {
    id: "plunge-villa",
    category: "Villas",
    name: "Private Courtyard Pool Villa",
    tagline: "Secluded standalone sanctuary with heated plunge pool & lantern deck",
    sizeSqFt: "1,380 sq. ft.",
    view: "Private Walled Garden & Pool",
    maxGuests: 4,
    bedType: "1 Master King + Private Deck",
    baseDirectRate: 17800,
    otaMarkupPct: 22,
    totalUnits: 2,
    description:
      "Uninterrupted stillness and bespoke hospitality. Enjoy a temperature-controlled plunge pool, private alfresco dining deck, dedicated butler service, and complimentary spa credits.",
    amenities: [
      "Heated Private Plunge Pool",
      "Alfresco Lantern Dining Deck",
      "Dedicated Personal Butler",
      "45-Min Couples Spa Credit Included",
    ],
    image:
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1400&q=85",
    fallbackImage: HOTEL_MEDIA.heroFallback,
  },
];

export const MEAL_PLANS = [
  {
    id: "CP",
    name: "Bed & Breakfast (CP)",
    perNightPerGuest: 0,
    badge: "Free Direct Perk",
    desc: "Complimentary artisanal breakfast buffet & made-to-order kitchen plates.",
  },
  {
    id: "MAP",
    name: "Half Board (Breakfast + Dinner)",
    perNightPerGuest: 1200,
    badge: "Guest Favorite",
    desc: "Morning breakfast plus curated 3-course dinner at the signature restaurant.",
  },
  {
    id: "AP",
    name: "Full Board (All Meals)",
    perNightPerGuest: 2100,
    badge: "All-Inclusive",
    desc: "Breakfast, chef's lunch, sunset hi-tea, and dinner throughout your stay.",
  },
] as const;

export const STAY_ADDONS = [
  {
    id: "airport-transfer",
    name: "Chauffeur Airport / Station Pickup",
    price: 1400,
    desc: "Private sedan or SUV waiting at Example City terminal on arrival.",
  },
  {
    id: "candlelight-dinner",
    name: "Private Courtyard Candlelight Dinner",
    price: 3500,
    desc: "Lantern-lit table styling and 5-course chef's tasting menu for two.",
  },
  {
    id: "signature-spa",
    name: "60-Min Signature Aromatherapy Spa Ritual",
    price: 2900,
    desc: "Warm botanical oil massage and steam therapy at our Wellness Sanctuary.",
  },
  {
    id: "early-checkin",
    name: "Guaranteed 10:00 AM Early Check-In",
    price: 1500,
    desc: "Immediate room access after early morning flights or overnight travel.",
  },
] as const;

export const DINING_VENUES = [
  {
    id: "kitchen",
    name: "The Courtyard Kitchen",
    subtitle: "All-Day Regional & Contemporary Fine Dining",
    hours: "7:00 AM – 11:00 PM",
    image: HOTEL_MEDIA.dining,
    dishes: [
      {
        name: "Heirloom Slow-Simmered Dal & Smoked Garlic Naan",
        price: "₹620",
        note: "Overnight-simmered lentils finished with cultured white butter",
      },
      {
        name: "Charcoal-Roasted Herb Paneer & Saffron Reduction",
        price: "₹680",
        note: "Clay-oven cottage cheese paired with house-spiced microgreens",
      },
      {
        name: "Pan-Seared Seasonal River Fillet & Citrus Emulsion",
        price: "₹940",
        note: "Locally sourced catch served with roasted baby potatoes and thyme",
      },
      {
        name: "Warm Cardamom & Pistachio Almond Tart",
        price: "₹420",
        note: "Served tableside with house-churned Madagascar vanilla bean gelato",
      },
    ],
  },
  {
    id: "roastery",
    name: "The Terrace Lounge & Bakehouse",
    subtitle: "Specialty Coffee, Sourdough & Sunset Small Plates",
    hours: "8:00 AM – 9:30 PM",
    image: HOTEL_MEDIA.cafe,
    dishes: [
      {
        name: "Single-Origin Pour-Over Coffee Flight",
        price: "₹320",
        note: "Freshly roasted medium-light estate beans brewed tableside",
      },
      {
        name: "Wild Mushroom & Truffle Sourdough Tartine",
        price: "₹540",
        note: "House-fermented levain layered with whipped ricotta and thyme",
      },
      {
        name: "Botanical Hibiscus & Lime Sparkling Cooler",
        price: "₹280",
        note: "Cold-steeped floral infusion with crushed mint and ginger zest",
      },
      {
        name: "Artisanal Cheese & Orchard Preserve Board",
        price: "₹790",
        note: "Aged cheeses, warm focaccia, honeycomb, and roasted walnuts",
      },
    ],
  },
] as const;

export const SPA_RITUALS = [
  {
    name: "Warm Basalt Stone & Cedarwood Therapy",
    duration: "60 Mins",
    price: "₹2,900",
    detail:
      "Heated river stones and aromatic essential oils dissolve travel fatigue and restore deep sleep.",
  },
  {
    name: "Botanical Radiance Facial Ritual",
    duration: "50 Mins",
    price: "₹2,500",
    detail:
      "Cold-pressed botanical serums, rose hydrosol, and lymphatic massage for refreshed skin.",
  },
  {
    name: "Sunrise Guided Breathwork & Sound Bath",
    duration: "45 Mins",
    price: "Complimentary for Guests",
    detail:
      "Morning stillness session held daily on our open-air garden pavilion.",
  },
] as const;

export const EVENT_SPACES = [
  {
    name: "The Executive Cedar Boardroom",
    capacity: "16 – 40 Guests",
    area: "850 sq. ft.",
    idealFor: "Leadership Offsites, Strategy Meetings & Investor Briefings",
    features: [
      "4K Presentation Wall & Spatial Audio Conferencing",
      "Dedicated Fiber Line & Espresso Break Station",
      "Customizable Working Lunch & Hi-Tea Menus",
    ],
    image: HOTEL_MEDIA.conference,
  },
  {
    name: "The Limestone Pavilion & Lawn",
    capacity: "60 – 250 Guests",
    area: "4,200 sq. ft.",
    idealFor: "Intimate Destination Weddings, Anniversaries & Cocktail Evenings",
    features: [
      "Indoor-Outdoor Architectural Flow With Warm Uplighting",
      "Full Property Room-Block Packages Available",
      "Bespoke Multi-Course Banqueting & Live Stations",
    ],
    image: HOTEL_MEDIA.courtyard,
  },
] as const;

export const HOTEL_REVIEWS = [
  {
    author: "Rohan & Priya Mehta",
    stayType: "Panoramic Horizon Suite",
    rating: 5,
    quote:
      "Effortless luxury from the moment we booked. Reserving direct on the website saved us over ₹3,600 compared to travel portals and our station pickup was ready on arrival.",
  },
  {
    author: "Devika Sen",
    stayType: "Private Courtyard Pool Villa",
    rating: 5,
    quote:
      "The Guest Concierge Portal made our stay seamless—we scheduled a candlelight dinner and late check-out right from our phone without calling reception once.",
  },
  {
    author: "Arjun Malhotra",
    stayType: "Executive Offsite & Terrace Room",
    rating: 5,
    quote:
      "Hosted a 24-person leadership retreat here. Crisp boardroom AV, calm rooms, and standout food at The Courtyard Kitchen.",
  },
] as const;

export const HOTEL_FAQS = [
  {
    q: "Why should guests book directly on Your Hotel Name's website instead of travel apps?",
    a: "Direct bookings bypass 15–22% third-party OTA commissions. We pass those savings straight to guests with guaranteed lower nightly rates, complimentary breakfast, and priority room upgrade requests.",
  },
  {
    q: "What are the standard check-in and check-out times?",
    a: "Standard check-in begins at 2:00 PM and check-out is at 11:00 AM. Guests can reserve guaranteed 10:00 AM early check-in during booking or request late check-out inside the Guest Portal.",
  },
  {
    q: "How does the Pre-Arrival Guest Concierge Portal work?",
    a: "As soon as you complete a direct booking, you receive a digital voucher code (e.g., YH-804). Use that code in the Guest Portal to check room readiness or request airport transfers, extra pillows, spa slots, and dining setups.",
  },
  {
    q: "Are pets, families, and corporate group bookings accommodated?",
    a: "Yes. Our Grand Family Residence Suites comfortably sleep up to four guests, and our Events team coordinates full room-blocks for corporate offsites and intimate destination celebrations.",
  },
] as const;

export const OWNER_ROI_HIGHLIGHTS = [
  {
    title: "Save 18–22% OTA Commission on Every Booking",
    detail:
      "Shift repeat guests and Google searchers away from MakeMyTrip & Booking.com into your own zero-commission reservation engine.",
  },
  {
    title: "1-Tap Room Rate & Availability Control",
    detail:
      "Adjust weekend surge rates or pause sold-out room categories instantly from the private Owner PMS without calling a developer.",
  },
  {
    title: "Automatic Pre-Arrival Upsells",
    detail:
      "Increase average revenue per stay as guests add airport transfers, spa sessions, and candlelight dinners during checkout.",
  },
  {
    title: "Unified Front-Desk & Concierge Workflow",
    detail:
      "Track Check-Ins, Check-Outs, guest requests, and WhatsApp confirmations in one uncluttered dashboard hidden from public guests.",
  },
] as const;

export function applyHotelFallback(
  e: React.SyntheticEvent<HTMLImageElement>,
  fallbackUrl: string
) {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === "1") return;
  img.dataset.fallbackApplied = "1";
  img.src = fallbackUrl;
}

export function buildHotelWhatsAppUrl(message: string): string {
  return `https://wa.me/${HOTEL_BRAND.whatsappNumber}?text=${encodeURIComponent(
    message
  )}`;
}