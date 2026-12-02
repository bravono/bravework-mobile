export type DashboardModule =
  | "overview"
  | "orders"
  | "courses"
  | "invoices"
  | "offers"
  | "rentals"
  | "bookings"
  | "wallet"
  | "referrals"
  | "notifications";

export interface UserProfile {
  id?: string;
  fullName: string;
  email: string;
  bio?: string;
  profileImage?: string;
  companyName?: string;
  phone?: string;
  memberSince?: string;
  referrals?: number;
  coupons?: string[];
  isVerified?: boolean;
  verificationSubmittedAt?: string | null;
  idType?: string | null;
  hardwareDiscountExpiry?: string | null;
  roles?: string[];
}

export interface OrderFile {
  id?: number | string;
  orderId?: number | string;
  fileName: string;
  fileSize?: number | string;
  fileUrl: string;
  createdAt?: string;
  fileType?: "deliverable" | "brief" | "asset" | string;
}

export interface Order {
  id: string | number;
  service?: string;
  serviceName?: string;
  title?: string;
  description?: string;
  clientName?: string;
  clientId?: string;
  amount: number; // in kobo
  amountPaid: number; // in kobo
  status: "paid" | "pending" | "partially_paid" | "expired" | "overpayment_detected" | string;
  date?: string;
  dateStarted?: string;
  dateCompleted?: string;
  trackingId?: string;
  isPortfolio?: boolean;
  timeline?: string;
  files?: OrderFile[];
  deliverables?: OrderFile[];
}

export interface CourseSession {
  id: number | string;
  label?: string;
  title?: string;
  datetime?: string;
  duration?: number;
  link?: string;
  recordingLink?: string;
  finished?: boolean;
}

export interface Course {
  id: string | number;
  title: string;
  description?: string;
  level?: "Beginner" | "Intermediate" | "Advance" | string;
  progress?: number; // 0 - 100
  duration?: string;
  instructor?: string;
  thumbnailUrl?: string;
  paymentStatus?: number;
  price?: number; // in kobo
  startDate?: string;
  endDate?: string;
  category?: string;
  sessionGroup?: CourseSession[];
  introVideoWatched?: boolean;
  introVideoUrl?: string;
}

export interface Invoice {
  id: string | number;
  orderId?: string | number;
  clientName?: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  amountPaid: number;
  status: "Paid" | "Pending" | "Overdue" | "Cancelled" | string;
  paymentLink?: string;
}

export interface CustomOffer {
  id: string | number;
  orderId?: string | number;
  userId?: string | number;
  offerAmount: number; // in kobo
  description: string;
  createdAt?: string;
  expiresAt?: string;
  status: "pending" | "accepted" | "rejected" | "expired" | string;
  orderService?: string;
  orderDescription?: string;
  rejectionReason?: string;
}

export interface Rental {
  id: number;
  userId?: number;
  deviceType: string;
  deviceName: string;
  description?: string;
  specs?: string;
  ram?: string;
  storage?: string;
  processor?: string;
  systemType?: string;
  hourlyRate: number; // in kobo
  locationCity?: string;
  locationAddress?: string;
  hasInternet?: boolean;
  hasBackupPower?: boolean;
  status: "active" | "inactive" | string;
  createdAt?: string;
  isPartner?: boolean;
  rentalType?: "hub" | "p2p" | string;
}

export interface Booking {
  id: number;
  rentalId: number;
  deviceName: string;
  deviceImage?: string;
  startTime: string;
  endTime: string;
  amount: number; // in kobo
  status: "pending" | "accepted" | "declined" | "cancelled" | "completed" | string;
  paymentStatus?: string;
  createdAt: string;
  renterName?: string;
  renterVerified?: boolean;
  ownerName?: string;
  ownerVerified?: boolean;
  rejectionReason?: string;
  cancellationReason?: string;
  escrowReleased?: boolean;
}

export interface WalletBreakdown {
  referral: number; // in kobo
  rental: number; // in kobo
  used: number; // in kobo
}

export interface WalletData {
  balance: number; // in kobo
  breakdown: WalletBreakdown;
}

export interface Referral {
  name: string;
  date_joined: string;
  commission_earned: number; // in kobo
}

export interface Coupon {
  id: string | number;
  coupon_code: string;
  discount_amount: string | number;
  expiration_date: string;
  usage_count?: number;
}

export interface NotificationItem {
  id: string;
  userId?: number;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
  offerId?: string;
  offerAmount?: number; // in kobo
  offerDescription?: string;
  offerStatus?: string;
  offerExpiresAt?: string;
  rejectionReason?: string;
}
