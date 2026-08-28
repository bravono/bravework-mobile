/**
 * Kids rental data models, normalizers, and calculation helpers.
 */

export const KOBO_PER_NAIRA = 100;

export type KidsRentalCategory = "All" | "Laptop" | "PC" | "Workstation" | "iPad" | "Studio Space";

export interface KidsRentalDevice {
  id: number;
  deviceName: string;
  deviceType: string;
  category: "Laptop" | "PC" | "Workstation" | "iPad" | "Studio Space";
  description: string;
  specs: string;
  processor: string;
  ram: string;
  storage: string;
  hourlyRateKobo: number;
  hourlyRateNaira: number;
  hourlyRateFormatted: string;
  locationCity: string;
  locationAddress: string;
  hasInternet: boolean;
  hasBackupPower: boolean;
  isPartner: boolean;
  ownerVerified: boolean;
  images: string[];
}

export const KIDS_RENTAL_CATEGORIES: KidsRentalCategory[] = [
  "All",
  "Laptop",
  "PC",
  "Workstation",
  "iPad",
  "Studio Space",
];

const DEFAULT_IMAGE =
  "https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&q=80&w=600";

export function normalizeKidsCategory(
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

export function normalizeKidsRental(raw: any): KidsRentalDevice {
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
    images = [DEFAULT_IMAGE];
  }

  const category = normalizeKidsCategory(raw.deviceType || raw.device_type, raw.systemType || raw.system_type);

  return {
    id: rawId,
    deviceName: raw.deviceName || raw.device_name || "Creative Computer",
    deviceType: raw.deviceType || raw.device_type || category,
    category,
    description: raw.description || "Kid-friendly creative workstation for animations and projects.",
    specs: raw.specs || "",
    processor: raw.processor || "High-Performance CPU",
    ram: raw.ram || "16GB RAM",
    storage: raw.storage || "512GB SSD",
    hourlyRateKobo: rawRateKobo,
    hourlyRateNaira,
    hourlyRateFormatted: `NGN ${hourlyRateNaira.toLocaleString()}/hr`,
    locationCity: raw.locationCity || raw.location_city || "Lagos",
    locationAddress: raw.locationAddress || raw.location_address || "Bravework Studio Hub",
    hasInternet: Boolean(raw.hasInternet ?? raw.has_internet ?? true),
    hasBackupPower: Boolean(raw.hasBackupPower ?? raw.has_backup_power ?? true),
    isPartner: Boolean(raw.isPartner ?? raw.is_partner),
    ownerVerified: Boolean(raw.ownerVerified ?? raw.owner_verified ?? raw.isVerified),
    images,
  };
}

export const KIDS_FALLBACK_RENTALS: KidsRentalDevice[] = [
  {
    id: 1,
    deviceName: "Dell XPS 15 (RTX 4070 / 32GB RAM)",
    deviceType: "Laptop",
    category: "Laptop",
    description: "Pre-installed with Blender, Unreal Engine, Adobe Creative Cloud, and DaVinci Resolve.",
    specs: "Intel i7-13700H, 32GB RAM, 1TB SSD",
    processor: "Intel Core i7-13700H",
    ram: "32GB DDR5",
    storage: "1TB NVMe SSD",
    hourlyRateKobo: 350000,
    hourlyRateNaira: 3500,
    hourlyRateFormatted: "NGN 3,500/hr",
    locationCity: "Lagos",
    locationAddress: "Bravework Studio Hub (Desk 04)",
    hasInternet: true,
    hasBackupPower: true,
    isPartner: true,
    ownerVerified: true,
    images: ["https://images.unsplash.com/photo-1587831990711-23ca6441447b?auto=format&fit=crop&q=80&w=600"],
  },
  {
    id: 2,
    deviceName: "Custom Threadripper Pro Render Station",
    deviceType: "Workstation",
    category: "Workstation",
    description: "Ultra heavy render node for complex animation baking, simulations, and exports.",
    specs: "AMD Threadripper, 128GB ECC RAM, Dual RTX 4090",
    processor: "AMD Threadripper 5975WX",
    ram: "128GB ECC RAM",
    storage: "4TB NVMe Raid",
    hourlyRateKobo: 600000,
    hourlyRateNaira: 6000,
    hourlyRateFormatted: "NGN 6,000/hr",
    locationCity: "Lagos",
    locationAddress: "Studio Render Suite 01",
    hasInternet: true,
    hasBackupPower: true,
    isPartner: false,
    ownerVerified: true,
    images: ["https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?auto=format&fit=crop&q=80&w=600"],
  },
  {
    id: 3,
    deviceName: "Acoustic Audio & Motion Capture Studio",
    deviceType: "Studio Space",
    category: "Studio Space",
    description: "Treated sound isolation booth with microphones, cameras, and green screen backdrop.",
    specs: "M2 Max Mac Studio, 64GB RAM, 2TB SSD",
    processor: "Apple M2 Max",
    ram: "64GB RAM",
    storage: "2TB SSD",
    hourlyRateKobo: 1250000,
    hourlyRateNaira: 12500,
    hourlyRateFormatted: "NGN 12,500/hr",
    locationCity: "Abuja",
    locationAddress: "Bravework Hub - Studio A",
    hasInternet: true,
    hasBackupPower: true,
    isPartner: true,
    ownerVerified: true,
    images: ["https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=600"],
  },
];
