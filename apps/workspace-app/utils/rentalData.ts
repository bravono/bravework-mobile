/**
 * Rental data models, normalizers, and calculation helpers.
 * Adheres to standard Naira/kobo conversion and backend API schema.
 */

import { KOBO_PER_NAIRA } from "./formatters";

export type RentalCategory = "All" | "Laptop" | "PC" | "Workstation" | "iPad" | "Studio Space";

export type RentalTypeFilter = "all" | "hub" | "p2p";

export interface RentalDevice {
  id: number;
  userId?: number;
  deviceName: string;
  deviceType: string;
  category: "Laptop" | "PC" | "Workstation" | "iPad" | "Studio Space";
  description: string;
  specs: string;
  processor: string;
  ram: string;
  storage: string;
  systemType: string;
  hourlyRateKobo: number;
  hourlyRateNaira: number;
  hourlyRateFormatted: string;
  locationCity: string;
  locationAddress: string;
  locationLat?: number;
  locationLng?: number;
  hasInternet: boolean;
  hasBackupPower: boolean;
  isPartner: boolean;
  isOffice: boolean;
  ownerVerified: boolean;
  images: string[];
  rentalType: "hub" | "p2p";
  createdAt?: string;
  status?: string;
}

export interface RentalFilterOptions {
  query?: string;
  category?: string;
  rentalType?: RentalTypeFilter;
  city?: string;
  partnerOnly?: boolean;
}

export interface RentalCostCalculation {
  durationHours: number;
  hourlyRateKobo: number;
  hourlyRateNaira: number;
  subtotalKobo: number;
  subtotalNaira: number;
  discountKobo: number;
  discountNaira: number;
  totalKobo: number;
  totalNaira: number;
  hasStudentDiscount: boolean;
  formattedSubtotal: string;
  formattedDiscount: string;
  formattedTotal: string;
}

export const RENTAL_CATEGORIES: RentalCategory[] = [
  "All",
  "Laptop",
  "PC",
  "Workstation",
  "iPad",
  "Studio Space",
];

const DEFAULT_RENTAL_IMAGE =
  "https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&q=80&w=600";

/**
 * Maps raw backend category string to a normalized UI category.
 */
export function normalizeRentalCategory(
  deviceType?: string,
  systemType?: string
): "Laptop" | "PC" | "Workstation" | "iPad" | "Studio Space" {
  const typeStr = (deviceType || "").toLowerCase();
  const sysStr = (systemType || "").toLowerCase();

  if (typeStr.includes("ipad") || typeStr.includes("tablet") || sysStr.includes("ipad") || sysStr.includes("tablet")) {
    return "iPad";
  }
  if (typeStr.includes("laptop") || typeStr.includes("macbook") || sysStr.includes("macbook")) {
    return "Laptop";
  }
  if (
    typeStr.includes("space") ||
    typeStr.includes("studio") ||
    typeStr.includes("booth") ||
    typeStr.includes("room") ||
    typeStr.includes("audio") ||
    sysStr.includes("acoustic") ||
    sysStr.includes("booth") ||
    sysStr.includes("studio")
  ) {
    return "Studio Space";
  }
  if (typeStr.includes("workstation") || sysStr.includes("workstation") || sysStr.includes("threadripper")) {
    return "Workstation";
  }
  if (typeStr.includes("pc") || typeStr.includes("desktop") || sysStr.includes("desktop")) {
    return "PC";
  }

  return "Laptop";
}

/**
 * Normalizes raw backend rental record from GET /api/rentals.
 */
export function normalizeBackendRental(raw: any): RentalDevice {
  const rawId = Number(raw.id ?? raw.rental_id ?? 0);
  const rawRateKobo = Number(raw.hourlyRate ?? raw.hourly_rate_kobo ?? 0);
  const hourlyRateNaira = Math.floor(rawRateKobo / KOBO_PER_NAIRA);

  let images: string[] = [];
  if (Array.isArray(raw.imagesArray) && raw.imagesArray.length > 0) {
    images = raw.imagesArray.filter(Boolean);
  } else if (Array.isArray(raw.images) && raw.images.length > 0) {
    images = raw.images.filter(Boolean);
  } else if (raw.image_url) {
    images = [raw.image_url];
  }
  if (images.length === 0) {
    images = [DEFAULT_RENTAL_IMAGE];
  }

  const category = normalizeRentalCategory(raw.deviceType || raw.device_type, raw.systemType || raw.system_type);
  const rentalType: "hub" | "p2p" =
    raw.rentalType === "hub" || raw.rental_type === "hub" || raw.isPartner || raw.is_partner
      ? "hub"
      : "p2p";

  return {
    id: rawId,
    userId: raw.userId ?? raw.user_id,
    deviceName: raw.deviceName || raw.device_name || "Creative Hardware",
    deviceType: raw.deviceType || raw.device_type || category,
    category,
    description: raw.description || "High-performance creative hardware suitable for production.",
    specs: raw.specs || "",
    processor: raw.processor || "High-Performance CPU",
    ram: raw.ram || "16GB RAM",
    storage: raw.storage || "512GB SSD",
    systemType: raw.systemType || raw.system_type || "Workstation",
    hourlyRateKobo: rawRateKobo,
    hourlyRateNaira,
    hourlyRateFormatted: `NGN ${hourlyRateNaira.toLocaleString()}/hr`,
    locationCity: raw.locationCity || raw.location_city || "Lagos",
    locationAddress: raw.locationAddress || raw.location_address || "Bravework Studio Hub",
    locationLat: raw.locationLat || raw.location_lat,
    locationLng: raw.locationLng || raw.location_lng,
    hasInternet: Boolean(raw.hasInternet ?? raw.has_internet ?? true),
    hasBackupPower: Boolean(raw.hasBackupPower ?? raw.has_backup_power ?? true),
    isPartner: Boolean(raw.isPartner ?? raw.is_partner),
    isOffice: Boolean(raw.isOffice ?? raw.is_office),
    ownerVerified: Boolean(raw.ownerVerified ?? raw.owner_verified ?? raw.isVerified),
    images,
    rentalType,
    createdAt: raw.createdAt || raw.created_at,
    status: raw.approval_status || raw.status || "approved",
  };
}

/**
 * Calculates rental cost, subtotal, 10% student discount (if eligible), and total.
 */
export function calculateRentalCost(
  hourlyRateKobo: number,
  durationHours: number,
  hasStudentDiscount: boolean = false
): RentalCostCalculation {
  const hours = Math.max(1, Math.floor(durationHours || 1));
  const rateKobo = Math.max(0, Math.floor(hourlyRateKobo || 0));
  const hourlyRateNaira = Math.floor(rateKobo / KOBO_PER_NAIRA);

  const subtotalKobo = rateKobo * hours;
  const subtotalNaira = Math.floor(subtotalKobo / KOBO_PER_NAIRA);

  const discountKobo = hasStudentDiscount ? Math.floor(subtotalKobo * 0.1) : 0;
  const discountNaira = Math.floor(discountKobo / KOBO_PER_NAIRA);

  const totalKobo = subtotalKobo - discountKobo;
  const totalNaira = Math.floor(totalKobo / KOBO_PER_NAIRA);

  return {
    durationHours: hours,
    hourlyRateKobo: rateKobo,
    hourlyRateNaira,
    subtotalKobo,
    subtotalNaira,
    discountKobo,
    discountNaira,
    totalKobo,
    totalNaira,
    hasStudentDiscount,
    formattedSubtotal: `NGN ${subtotalNaira.toLocaleString()}`,
    formattedDiscount: `NGN ${discountNaira.toLocaleString()}`,
    formattedTotal: `NGN ${totalNaira.toLocaleString()}`,
  };
}

/**
 * Filters inventory by search query, category, partner hub status, and city.
 */
export function filterRentals(
  rentals: RentalDevice[],
  options: RentalFilterOptions
): RentalDevice[] {
  const query = (options.query || "").trim().toLowerCase();
  const category = options.category || "All";
  const rentalType = options.rentalType || "all";
  const city = (options.city || "").trim().toLowerCase();
  const partnerOnly = Boolean(options.partnerOnly);

  return rentals.filter((rental) => {
    // Search query matching
    if (query) {
      const matchName = rental.deviceName.toLowerCase().includes(query);
      const matchProcessor = rental.processor.toLowerCase().includes(query);
      const matchSpecs = rental.specs.toLowerCase().includes(query);
      const matchDescription = rental.description.toLowerCase().includes(query);
      const matchCity = rental.locationCity.toLowerCase().includes(query);
      const matchAddress = rental.locationAddress.toLowerCase().includes(query);
      const matchSystem = rental.systemType.toLowerCase().includes(query);

      if (!matchName && !matchProcessor && !matchSpecs && !matchDescription && !matchCity && !matchAddress && !matchSystem) {
        return false;
      }
    }

    // Category matching
    if (category !== "All") {
      if (rental.category !== category && rental.deviceType !== category) {
        return false;
      }
    }

    // Rental type (all, hub, p2p)
    if (rentalType === "hub" && rental.rentalType !== "hub") {
      return false;
    }
    if (rentalType === "p2p" && rental.rentalType !== "p2p") {
      return false;
    }

    // Partner only flag
    if (partnerOnly && !rental.isPartner) {
      return false;
    }

    // City matching
    if (city && !rental.locationCity.toLowerCase().includes(city)) {
      return false;
    }

    return true;
  });
}

/**
 * Generates ISO start time and end time strings for booking payload.
 */
export function calculateBookingInterval(
  dateString: string,
  startTimeOfDay: string,
  durationHours: number
): { startTime: string; endTime: string; duration: number } {
  const hours = Math.max(1, parseInt(String(durationHours), 10) || 1);

  // Parse date and time: date format YYYY-MM-DD, time format HH:mm
  const [year, month, day] = (dateString || "").split("-").map(Number);
  const [hourStr, minStr] = (startTimeOfDay || "09:00").split(":");
  const hour = parseInt(hourStr || "9", 10);
  const minute = parseInt(minStr || "0", 10);

  const startDate = new Date(
    year || new Date().getFullYear(),
    (month ? month - 1 : new Date().getMonth()),
    day || new Date().getDate(),
    hour,
    minute,
    0,
    0
  );

  const endDate = new Date(startDate.getTime() + hours * 60 * 60 * 1000);

  return {
    startTime: startDate.toISOString(),
    endTime: endDate.toISOString(),
    duration: hours,
  };
}

/**
 * Fallback rental devices for offline support and initial hydration.
 */
export const FALLBACK_RENTAL_CATALOG: RentalDevice[] = [
  {
    id: 1,
    deviceName: "Dell XPS 15 (RTX 4070 / 32GB RAM)",
    deviceType: "Laptop",
    category: "Laptop",
    description: "Pre-installed with Blender 4.2, Unreal Engine 5.4, Adobe Creative Cloud, and DaVinci Resolve.",
    specs: "Intel i7-13700H, 32GB DDR5 RAM, 1TB NVMe SSD, NVIDIA RTX 4070 8GB",
    processor: "Intel Core i7-13700H",
    ram: "32GB DDR5",
    storage: "1TB NVMe SSD",
    systemType: "Mobile Workstation",
    hourlyRateKobo: 350000,
    hourlyRateNaira: 3500,
    hourlyRateFormatted: "NGN 3,500/hr",
    locationCity: "Lagos",
    locationAddress: "Bravework Studio Hub (Desk 04), Ikeja",
    hasInternet: true,
    hasBackupPower: true,
    isPartner: true,
    isOffice: false,
    ownerVerified: true,
    images: ["https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&q=80&w=600"],
    rentalType: "hub",
  },
  {
    id: 2,
    deviceName: "Custom Threadripper Pro Render Station",
    deviceType: "Workstation",
    category: "Workstation",
    description: "Ultra heavy render node for complex Houdini fluid dynamics, Unreal baking, and 8K video exports.",
    specs: "AMD Threadripper 5975WX, 128GB ECC RAM, 4TB NVMe Raid, Dual RTX 4090 24GB",
    processor: "AMD Threadripper 5975WX",
    ram: "128GB ECC RAM",
    storage: "4TB NVMe Raid",
    systemType: "Render Node",
    hourlyRateKobo: 600000,
    hourlyRateNaira: 6000,
    hourlyRateFormatted: "NGN 6,000/hr",
    locationCity: "Lagos",
    locationAddress: "Studio Render Suite 01, Victoria Island",
    hasInternet: true,
    hasBackupPower: true,
    isPartner: false,
    isOffice: false,
    ownerVerified: true,
    images: ["https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=600"],
    rentalType: "p2p",
  },
  {
    id: 3,
    deviceName: "Acoustic Audio & Motion Capture Studio",
    deviceType: "Studio Space",
    category: "Studio Space",
    description: "Treated sound isolation booth with Shure SM7B mics, 4K cameras, and green screen backdrop.",
    specs: "M2 Max Mac Studio, 64GB RAM, 2TB SSD, Acoustically Treated Suite",
    processor: "Apple M2 Max",
    ram: "64GB RAM",
    storage: "2TB SSD",
    systemType: "Studio Suite",
    hourlyRateKobo: 1250000,
    hourlyRateNaira: 12500,
    hourlyRateFormatted: "NGN 12,500/hr",
    locationCity: "Abuja",
    locationAddress: "Bravework Hub - Studio A, Maitama",
    hasInternet: true,
    hasBackupPower: true,
    isPartner: true,
    isOffice: true,
    ownerVerified: true,
    images: ["https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=600"],
    rentalType: "hub",
  },
];
