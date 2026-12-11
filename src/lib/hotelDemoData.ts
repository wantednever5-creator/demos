// src/lib/hotelDemoData.ts
import type React from "react";

export const HOTEL_BRAND = {
  name: "Your Hotel Name",
  shortName: "YOUR HOTEL",
  monogram: "YH",
  tagline: "Palatial Boutique Hotel & Sanctuary • Example Location",
  address:
    "123 Example Boulevard, Heritage View District, Example City, State 000000 (Example Location)",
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
    "15–20% Lower Than Travel Portals",
    "Complimentary Artisanal Breakfast",
    "Priority Suite Upgrade Requests",
    "Flexible 48-Hour Cancellation",
  ],
  agency: {
    name: "Tapecut Studios",
    site: "https://tapecut.info",
    siteDisplay: "tapecut.info",
    whatsapp: "917983115325",
  },
} as const;

export const HOTEL_MEDIA = {
  // Royalty-free ambient clips (silently falls back to 60fps Ken Burns cinema reel if blocked/offline)
  // You can also drop your own .mp4 into /public/videos/hotel-hero.mp4 and swap this path
  heroVideo:
    "https://assets.mixkit.co/videos/41645/41645-720.mp4",
  wellnessVideo:
    "https://assets.mixkit.co/videos/42646/42646-720.mp4",
  hero: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1920&q=85",
  heroFallback:
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1920&q=85",
  facade:
    "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=85",
  lobby:
    "https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1600&q=85",
  dining:
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=85",
  cafe: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1400&q=85",
  spa: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1600&q=85",
  spaCandle:
    "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1600&q=85",
  pool: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=85",
  conference:
    "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1600&q=85",
  courtyard:
    "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1600&q=85",
  wedding:
    "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=85",
} as const;

export interface CinemaScene {
  id: string;
  image: string;
  fallback: string;
  eyebrow: string;
  caption: string;
}

export const HERO_CINEMA_SCENES: CinemaScene[] = [
  {
    id: "pool-dusk",
    image: HOTEL_MEDIA.hero,
    fallback: HOTEL_MEDIA.heroFallback,
    eyebrow: "Courtyard & Pool",
    caption: "Golden-hour stillness across reflecting waters",
  },
  {
    id: "grand-arrival",
    image: HOTEL_MEDIA.facade,
    fallback: HOTEL_MEDIA.heroFallback,
    eyebrow: "Grand Arrival",
    caption: "Timeless limestone architecture & bespoke hospitality",
  },
  {
    id: "private-villa",
    image: HOTEL_MEDIA.pool,
    fallback: HOTEL_MEDIA.heroFallback,
    eyebrow: "Private Sanctuaries",
    caption: "Secluded plunge-pool villas crafted for unhurried stays",
  },
];

export interface CuratedOffer {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  perk: string;
  ctaLabel: string;
  href: string;
  image: string;
  fallback: string;
}

export const CURATED_OFFERS: CuratedOffer[] = [
  {
    id: "advance-purchase",
    tag: "Direct Exclusive",
    title: "Advance Purchase Privilege",
    subtitle:
      "Reserve 21 days ahead directly on our website and enjoy up to 20% savings with artisanal breakfast included every morning.",
    perk: "Save up to 20% Direct",
    ctaLabel: "Reserve Offer",
    href: "/hotel-demo/book?room=deluxe-terrace",
    image: HOTEL_MEDIA.facade,
    fallback: HOTEL_MEDIA.heroFallback,
  },
  {
    id: "suite-surprises",
    tag: "Suites & Villas",
    title: "Suite Surprises",
    subtitle:
      "Elevate your escape with private lounge access, complimentary chauffeur station transfers, and sunset hi-tea on your deck.",
    perk: "Complimentary Transfers",
    ctaLabel: "Explore Suites",
    href: "/hotel-demo/rooms",
    image:
      "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1400&q=85",
    fallback: HOTEL_MEDIA.heroFallback,
  },
  {
    id: "stay-longer",
    tag: "Extended Retreat",
    title: "Stay A Bit Longer",
    subtitle:
      "Linger for three nights or more to unlock preferential nightly tariffs, dining credits at The Courtyard Kitchen, and late check-out.",
    perk: "3+ Nights Privilege",
    ctaLabel: "Check Dates",
    href: "/hotel-demo/book?room=plunge-villa",
    image: HOTEL_MEDIA.pool,
    fallback: HOTEL_MEDIA.heroFallback,
  },
  {
    id: "timeless-celebrations",
    tag: "Bespoke Gatherings",
    title: "Timeless Celebrations",
    subtitle:
      "From intimate lantern-lit courtyard weddings to executive leadership retreats with full property room-blocks.",
    perk: "Dedicated Planners",
    ctaLabel: "Plan Event",
    href: "/hotel-demo/events",
    image: HOTEL_MEDIA.wedding,
    fallback: HOTEL_MEDIA.courtyard,
  },
];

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
    tagline:
      "Warm timber & natural limestone interiors opening onto a private balcony",
    sizeSqFt: "420 sq. ft.",
    view: "Courtyard & Garden Canopy",
    maxGuests: 2,
    bedType: "1 King Bed",
    baseDirectRate: 5600,
    otaMarkupPct: 18,
    totalUnits: 14,
    description:
      "Tailored for restorative escapes and executive stays. Combines floor-to-ceiling daylight, bespoke organic linens, a rain shower, high-speed fiber Wi-Fi, and a quiet reading alcove.",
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
    tagline:
      "Expansive corner sanctuary with sunlit salon and freestanding soaking tub",
    sizeSqFt: "690 sq. ft.",
    view: "Scenic Skyline & Terrace View",
    maxGuests: 3,
    bedType: "1 King Bed + Lounge Sofa",
    baseDirectRate: 8800,
    otaMarkupPct: 20,
    totalUnits: 8,
    description:
      "An elevated architectural sanctuary featuring warm stone finishes, a separate living salon, deep soaking tub, and complimentary evening refreshments served on your private deck.",
    amenities: [
      "Corner Panoramic Deck",
      "Freestanding Soaking Tub",
      "Separate Living & Dining Salon",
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
    tagline:
      "Two interconnected sleeping wings crafted for effortless family stays",
    sizeSqFt: "940 sq. ft.",
    view: "Pool & Landscaped Gardens",
    maxGuests: 4,
    bedType: "1 Master King + 2 Twin Beds",
    baseDirectRate: 11900,
    otaMarkupPct: 18,
    totalUnits: 4,
    description:
      "Spacious comfort for multi-generational vacations without splitting across separate floors. Features dual en-suite bathrooms, curated board games, and a private dining salon.",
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
    tagline:
      "Secluded standalone sanctuary with heated plunge pool & lantern deck",
    sizeSqFt: "1,380 sq. ft.",
    view: "Private Walled Garden & Pool",
    maxGuests: 4,
    bedType: "1 Master King + Private Deck",
    baseDirectRate: 17800,
    otaMarkupPct: 22,
    totalUnits: 2,
    description:
      "Uninterrupted stillness and bespoke butler hospitality. Enjoy a temperature-controlled plunge pool, private alfresco dining deck, dedicated butler service, and complimentary spa credits.",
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
    desc: "Complimentary artisanal breakfast spread & made-to-order kitchen plates.",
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
    cuisine: "Regional Heirloom & Fine Dining",
    subtitle: "Slow-simmered regional recipes, wood-fired breads, and candlelit courtyard service",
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
    cuisine: "Artisanal Coffee, Sourdough & High Tea",
    subtitle: "Estate single-origin pour-overs, botanical infusions, and sunset small plates",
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
    name: "Royal Saffron & Rose Radiance Ritual",
    duration: "50 Mins",
    price: "₹2,500",
    detail:
      "Cold-pressed botanical serums, rose hydrosol, and gentle lymphatic massage for luminous skin.",
  },
  {
    name: "Sunrise Guided Breathwork & Sound Bath",
    duration: "45 Mins",
    price: "Complimentary for Guests",
    detail:
      "Morning stillness ritual held daily on our open-air limestone garden pavilion.",
  },
] as const;

export const EVENT_SPACES = [
  {
    id: "boardroom",
    tag: "Meetings & Conferences",
    name: "The Executive Cedar Boardroom",
    capacity: "16 – 40 Guests",
    area: "850 sq. ft.",
    idealFor: "Leadership Offsites, Strategy Summits & Investor Briefings",
    features: [
      "4K Presentation Wall & Spatial Audio Conferencing",
      "Dedicated Fiber Line & Artisanal Espresso Break Station",
      "Customizable Working Lunch & Sunset Hi-Tea Menus",
    ],
    image: HOTEL_MEDIA.conference,
  },
  {
    id: "pavilion",
    tag: "Timeless Weddings & Soirées",
    name: "The Limestone Pavilion & Lawn",
    capacity: "60 – 250 Guests",
    area: "4,200 sq. ft.",
    idealFor: "Intimate Destination Weddings, Anniversaries & Cocktail Evenings",
    features: [
      "Indoor-Outdoor Architectural Flow With Warm Architectural Uplighting",
      "Full Property Room-Block & Bridal Suite Packages",
      "Bespoke Multi-Course Banqueting & Live Culinary Theatres",
    ],
    image: HOTEL_MEDIA.wedding,
  },
  {
    id: "courtyard-lawn",
    tag: "Private Celebrations",
    name: "The Starlight Courtyard",
    capacity: "25 – 90 Guests",
    area: "2,100 sq. ft.",
    idealFor: "Milestone Dinners, Rehearsal Evenings & Private Acoustic Nights",
    features: [
      "Lantern-Lit Reflecting Pool Backdrop",
      "Bespoke 5-Course Plated Tasting Menus",
      "Dedicated Butler & Floral Styling Coordination",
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
      "Effortless warmth from the moment we arrived. Booking direct on the website saved us over ₹3,600 compared to travel portals and our station chauffeur was already waiting.",
  },
  {
    author: "Devika Sen",
    stayType: "Private Courtyard Pool Villa",
    rating: 5,
    quote:
      "The Guest Concierge Portal made our stay effortless—we scheduled a candlelight dinner and late check-out right from our phone without calling reception once.",
  },
  {
    author: "Arjun Malhotra",
    stayType: "Executive Offsite & Terrace Room",
    rating: 5,
    quote:
      "Hosted a 24-person leadership retreat here. Impeccable boardroom AV, serene rooms, and unforgettable regional flavours at The Courtyard Kitchen.",
  },
] as const;

export const HOTEL_FAQS = [
  {
    q: "Why book directly on Your Hotel Name's website instead of travel apps?",
    a: "Direct bookings bypass 15–22% third-party OTA commissions. We pass those savings straight to guests with guaranteed lower nightly tariffs, complimentary artisanal breakfast, and priority room upgrade requests.",
  },
  {
    q: "What are the check-in and check-out timings?",
    a: "Standard check-in begins at 2:00 PM and check-out is at 11:00 AM. Guests can reserve guaranteed 10:00 AM early check-in during booking or request late check-out inside the Guest Portal.",
  },
  {
    q: "How does the Pre-Arrival Guest Concierge Portal work?",
    a: "As soon as you complete a direct reservation, you receive a digital voucher code (e.g., YH-804). Sign into the Guest Portal with that code to view stay status or request airport transfers, extra pillows, spa rituals, and dining reservations.",
  },
  {
    q: "Do you host corporate retreats and intimate destination weddings?",
    a: "Yes. Our Events team coordinates full property room-blocks, bespoke culinary menus, executive boardroom AV, and lantern-lit courtyard celebrations.",
  },
] as const;

export const OWNER_ROI_HIGHLIGHTS = [
  {
    title: "Save 18–22% OTA Commission",
    detail:
      "Convert direct search visitors and repeat guests into zero-commission reservations instead of losing margin to third-party portals.",
  },
  {
    title: "Live 1-Tap Tariff & Inventory Control",
    detail:
      "Raise weekend rates or pause sold-out suites instantly from your private Owner PMS—changes publish across the site immediately.",
  },
  {
    title: "Pre-Arrival Upsell Engine",
    detail:
      "Boost average revenue per room as guests add chauffeur pickups, candlelight dinners, and spa therapies during checkout.",
  },
  {
    title: "Private Front-Desk & Concierge Desk",
    detail:
      "Manage check-ins, check-outs, guest requests, and WhatsApp arrival guides in one uncluttered console hidden from public visitors.",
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