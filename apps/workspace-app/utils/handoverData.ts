/**
 * Hardware Rental Handover & Escrow Utilities
 *
 * Provides inspection checklist templates, escrow security deposit calculations,
 * and handover validation for device pick-up and return.
 */

export interface HandoverInspectionItem {
  id: string;
  title: string;
  description: string;
  mandatory: boolean;
}

export interface EscrowBreakdown {
  totalPaidKobo: number;
  baseRentalKobo: number;
  securityDepositKobo: number;
  platformFeeKobo: number;
  ownerPayoutKobo: number;
}

export const STANDARD_PICKUP_CHECKLIST: HandoverInspectionItem[] = [
  {
    id: "power_boot",
    title: "Power On & OS Boot",
    description: "Device powers on promptly and boots to the operating system desktop cleanly.",
    mandatory: true,
  },
  {
    id: "screen_display",
    title: "Screen & Display Quality",
    description: "Display has no cracks, dead pixels, flickering lines, or discoloration.",
    mandatory: true,
  },
  {
    id: "chassis_cosmetic",
    title: "Chassis & Cosmetic Condition",
    description: "Exterior body, hinges, keyboard, and trackpad are intact with no liquid damage.",
    mandatory: true,
  },
  {
    id: "ports_accessories",
    title: "Charging Cable & Ports",
    description: "Original power adapter charges properly, and USB / HDMI / Thunderbolt ports function.",
    mandatory: true,
  },
  {
    id: "specs_match",
    title: "Specifications Match Listing",
    description: "Installed RAM, processor model, GPU, and SSD storage match booking description.",
    mandatory: true,
  },
];

export const STANDARD_RETURN_CHECKLIST: HandoverInspectionItem[] = [
  {
    id: "account_signout",
    title: "Personal Accounts Signed Out",
    description: "Renter has signed out of iCloud / Google / Microsoft accounts and wiped local files.",
    mandatory: true,
  },
  {
    id: "hardware_integrity",
    title: "Hardware Undamaged",
    description: "No new physical dents, scratches, drops, or hardware malfunctions occurred during rental.",
    mandatory: true,
  },
  {
    id: "accessories_returned",
    title: "All Accessories Returned",
    description: "Original charger, power cables, protective bag, and dongles are all present.",
    mandatory: true,
  },
  {
    id: "operating_state",
    title: "Normal Operating State",
    description: "Device boots normally and charges properly without thermal or battery throttling.",
    mandatory: true,
  },
];

export const DEPOSIT_PERCENTAGE = 0.2; // 20% refundable security deposit
export const PLATFORM_FEE_PERCENTAGE = 0.05; // 5% platform fee
export const MIN_SECURITY_DEPOSIT_KOBO = 1000000; // ₦10,000 minimum deposit

/**
 * Calculates escrow financial breakdown.
 */
export function calculateEscrowBreakdown(totalPaidKobo: number): EscrowBreakdown {
  if (!totalPaidKobo || totalPaidKobo <= 0) {
    return {
      totalPaidKobo: 0,
      baseRentalKobo: 0,
      securityDepositKobo: 0,
      platformFeeKobo: 0,
      ownerPayoutKobo: 0,
    };
  }

  // Security deposit is either 20% of total or minimum ₦10,000 capped at 40% of total
  const calculatedDeposit = Math.round(totalPaidKobo * DEPOSIT_PERCENTAGE);
  const securityDepositKobo = Math.min(
    Math.max(calculatedDeposit, MIN_SECURITY_DEPOSIT_KOBO),
    Math.round(totalPaidKobo * 0.4)
  );

  const baseRentalKobo = Math.max(0, totalPaidKobo - securityDepositKobo);
  const platformFeeKobo = Math.round(baseRentalKobo * PLATFORM_FEE_PERCENTAGE);
  const ownerPayoutKobo = Math.max(0, baseRentalKobo - platformFeeKobo);

  return {
    totalPaidKobo,
    baseRentalKobo,
    securityDepositKobo,
    platformFeeKobo,
    ownerPayoutKobo,
  };
}

/**
 * Validates whether all mandatory inspection items in the checklist have been confirmed.
 */
export function validateHandoverChecklist(
  checklist: Record<string, boolean>,
  items: HandoverInspectionItem[]
): {
  isComplete: boolean;
  completedCount: number;
  totalCount: number;
  pendingItems: string[];
} {
  const pendingItems: string[] = [];
  let completedCount = 0;

  for (const item of items) {
    if (checklist[item.id]) {
      completedCount++;
    } else if (item.mandatory) {
      pendingItems.push(item.title);
    }
  }

  return {
    isComplete: pendingItems.length === 0,
    completedCount,
    totalCount: items.length,
    pendingItems,
  };
}
