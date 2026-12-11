// src/lib/hotelDemoStore.ts
import { DEMO_ROOMS } from "@/lib/hotelDemoData";

export type StayStatus =
  | "Confirmed"
  | "Checked In"
  | "Checked Out"
  | "Cancelled";

export interface HotelReservation {
  id: string;
  guestName: string;
  phone: string;
  email: string;
  roomId: string;
  roomName: string;
  roomNumber: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  nights: number;
  guests: number;
  mealPlan: "CP" | "MAP" | "AP";
  addOns: string[];
  totalAmount: number;
  otaCommissionSaved: number;
  specialRequests: string;
  status: StayStatus;
  createdAt: string;
}

export interface GuestConciergeTicket {
  id: string;
  reservationId: string;
  guestName: string;
  roomNumber: string;
  category:
    | "Airport / Station Pickup"
    | "Dining & Candlelight"
    | "Housekeeping & Pillows"
    | "Spa & Wellness"
    | "Late Check-Out";
  note: string;
  status: "Pending" | "Completed";
  createdAt: string;
}

export interface RoomControlOverride {
  paused: boolean;
  directRate: number;
}

export interface HotelPMSState {
  reservations: HotelReservation[];
  conciergeTickets: GuestConciergeTicket[];
  roomControls: Record<string, RoomControlOverride>;
}

export const HOTEL_PMS_STORAGE_KEY = "tapecut_white_label_hotel_pms_v1";

export const HOTEL_ADMIN_DEMO_CREDS = {
  staffId: "manager",
  pin: "2026",
} as const;

export const HOTEL_GUEST_DEMO_SAMPLE = {
  voucherId: "YH-804",
  phone: "9811000804",
} as const;

export function getOffsetDate(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().split("T")[0];
}

export function formatDisplayDate(iso: string): string {
  if (!iso) return "Flexible";
  try {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export function computeNights(checkIn: string, checkOut: string): number {
  if (!checkIn || !checkOut) return 1;
  const start = new Date(checkIn + "T00:00:00").getTime();
  const end = new Date(checkOut + "T00:00:00").getTime();
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? Math.min(diff, 30) : 1;
}

export function getInitialHotelPMS(): HotelPMSState {
  const controls: Record<string, RoomControlOverride> = {};
  DEMO_ROOMS.forEach((r) => {
    controls[r.id] = { paused: false, directRate: r.baseDirectRate };
  });

  return {
    reservations: [
      {
        id: "YH-805",
        guestName: "Vikram & Meera Kapoor (Sample)",
        phone: "9871000805",
        email: "vikram.sample@example.com",
        roomId: "plunge-villa",
        roomName: "Private Courtyard Pool Villa",
        roomNumber: "Villa 01",
        checkIn: getOffsetDate(0),
        checkOut: getOffsetDate(2),
        nights: 2,
        guests: 2,
        mealPlan: "MAP",
        addOns: ["Private Courtyard Candlelight Dinner"],
        totalAmount: 48624,
        otaCommissionSaved: 8752,
        specialRequests: "Anniversary celebration — heated pool ready by 6 PM.",
        status: "Checked In",
        createdAt: "Today, 10:45 AM",
      },
      {
        id: "YH-804",
        guestName: "Aditi Verma (Sample Guest)",
        phone: "9811000804",
        email: "aditi.sample@example.com",
        roomId: "panoramic-suite",
        roomName: "Panoramic Horizon Suite",
        roomNumber: "Suite 204",
        checkIn: getOffsetDate(1),
        checkOut: getOffsetDate(3),
        nights: 2,
        guests: 2,
        mealPlan: "CP",
        addOns: ["Chauffeur Airport / Station Pickup"],
        totalAmount: 21280,
        otaCommissionSaved: 3830,
        specialRequests: "Prefer high-floor quiet room with extra feather pillows.",
        status: "Confirmed",
        createdAt: "3 hrs ago",
      },
      {
        id: "YH-803",
        guestName: "Siddharth Nair (Sample)",
        phone: "9837000803",
        email: "siddharth.sample@example.com",
        roomId: "family-loft",
        roomName: "Grand Family Residence Suite",
        roomNumber: "Suite 302",
        checkIn: getOffsetDate(3),
        checkOut: getOffsetDate(6),
        nights: 3,
        guests: 4,
        mealPlan: "MAP",
        addOns: [],
        totalAmount: 55188,
        otaCommissionSaved: 9934,
        specialRequests: "Family trip with parents; elevator-access wing preferred.",
        status: "Confirmed",
        createdAt: "Yesterday",
      },
    ],
    conciergeTickets: [
      {
        id: "CQ-102",
        reservationId: "YH-805",
        guestName: "Vikram & Meera Kapoor (Sample)",
        roomNumber: "Villa 01",
        category: "Dining & Candlelight",
        note: "Set up vegetarian 5-course tasting dinner by the plunge pool at 8:00 PM.",
        status: "Pending",
        createdAt: "45 mins ago",
      },
      {
        id: "CQ-101",
        reservationId: "YH-804",
        guestName: "Aditi Verma (Sample Guest)",
        roomNumber: "Suite 204",
        category: "Airport / Station Pickup",
        note: "Chauffeur pickup from Example City Terminal at 11:30 AM tomorrow.",
        status: "Pending",
        createdAt: "2 hrs ago",
      },
    ],
    roomControls: controls,
  };
}

export function loadHotelPMS(): HotelPMSState {
  if (typeof window === "undefined") return getInitialHotelPMS();
  try {
    const raw = localStorage.getItem(HOTEL_PMS_STORAGE_KEY);
    if (!raw) return getInitialHotelPMS();
    const parsed = JSON.parse(raw) as Partial<HotelPMSState>;
    const initial = getInitialHotelPMS();
    return {
      reservations: Array.isArray(parsed.reservations)
        ? parsed.reservations
        : initial.reservations,
      conciergeTickets: Array.isArray(parsed.conciergeTickets)
        ? parsed.conciergeTickets
        : initial.conciergeTickets,
      roomControls: {
        ...initial.roomControls,
        ...(parsed.roomControls || {}),
      },
    };
  } catch {
    return getInitialHotelPMS();
  }
}

export function saveHotelPMS(state: HotelPMSState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(HOTEL_PMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}