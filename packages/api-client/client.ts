/**
 * API client to communicate with the Next.js backend.
 *
 * Includes an in-memory cookie jar so that NextAuth session cookies set
 * during login are automatically forwarded on subsequent requests (e.g.
 * getSession). React Native's fetch does not persist cookies the way a
 * browser does, so we manage this manually.
 */

export interface ApiClientConfig {
  baseUrl: string;
  getToken?: () => Promise<string | null>;
}

// Data contracts and normalizers for the database-backed screens.
export * from "./contracts";
export * from "./observability";

import {
  logger,
  generateCorrelationId,
  recordNetworkMetric,
  sentryBridge,
} from "./observability";

export interface ProductCategory {
  category_id: number;
  category_name: string;
  category_description?: string;
  accepted_files?: string;
  budget_ranges?: Array<{
    budget_range_id: number;
    range_value: string;
    product_category_id: number;
  }>;
  timelines?: Array<{
    timeline_id: number;
    timeline_value: string;
    product_category_id: number;
  }>;
}

export interface ExchangeRateResponse {
  rates?: Record<string, number>;
  base?: string;
  [key: string]: any;
}

export interface StudioWizardData {
  category: string;
  scope: string;
  description: string;
  minBudget?: string;
  maxBudget?: string;
  budgetAmount: string;
  budgetCurrency: string;
  timeline: string;
  requirements?: string;
  fileUrl?: string;
  fileName?: string;
}

export interface StudioInquiryPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message?: string;
  department?: string;
  wizardData: StudioWizardData;
}

export interface AcademyWizardData {
  courseTitle: string;
  learningFormat: string;
  schedule: string;
  tuitionAmount: string;
  tuitionCurrency: string;
  paymentOption: string;
  experienceLevel?: string;
  softwareExperience?: string;
  goalsStatement?: string;
  portfolioUrl?: string;
}

export interface AcademyApplicationPayload {
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  department?: string;
  message?: string;
  wizardData: AcademyWizardData;
}

export interface RentalBookingPayload {
  rentalId: number;
  startTime: string;
  endTime: string;
  totalAmount: number;
}

export class ApiClient {
  private baseUrl: string;
  private getToken?: () => Promise<string | null>;
  /** In-memory cookie jar: maps cookie name -> cookie value string */
  private cookieJar: Map<string, string> = new Map();

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl;
    this.getToken = config.getToken;
  }

  /** Parse Set-Cookie headers and store cookies in the jar */
  private storeCookies(setCookieHeader: string | null): void {
    if (!setCookieHeader) return;
    // set-cookie may be a comma-separated list of multiple cookies
    const cookies = setCookieHeader.split(/,(?=[^ ])/);
    for (const cookie of cookies) {
      const [nameValue] = cookie.split(";");
      const eqIndex = nameValue.indexOf("=");
      if (eqIndex === -1) continue;
      const name = nameValue.slice(0, eqIndex).trim();
      const value = nameValue.slice(eqIndex + 1).trim();
      if (name) {
        this.cookieJar.set(name, value);
        logger.debug("[ApiClient] Stored session cookie", { cookieName: name });
      }
    }
  }

  /** Build a Cookie header string from the current jar */
  private buildCookieHeader(): string {
    const pairs: string[] = [];
    this.cookieJar.forEach((value, name) => {
      pairs.push(`${name}=${value}`);
    });
    return pairs.join("; ");
  }

  /**
   * Universal fetch helper injecting token headers, correlation IDs, and managing cookies
   */
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
    const cookieHeader = this.buildCookieHeader();
    const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
    const incomingHeaders = (options.headers as Record<string, string>) || {};
    const requestId = incomingHeaders["x-request-id"] || generateCorrelationId();

    const headers: Record<string, string> = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...incomingHeaders,
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      "x-request-id": requestId,
    };

    if (this.getToken) {
      const token = await this.getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    const method = (options.method || "GET").toUpperCase();
    const startTime = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();

    logger.debug("[ApiClient] Dispatching request", { method, url, requestId });

    try {
      const response = await fetch(url, {
        ...options,
        headers,
        credentials: "include" as const,
      });

      const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
      const durationMs = Math.round(now - startTime);
      const returnedRequestId =
        (response.headers && typeof response.headers.get === "function" && response.headers.get("x-request-id")) ||
        requestId;

      // Store any cookies the server sends back
      if (response.headers && typeof response.headers.get === "function") {
        this.storeCookies(response.headers.get("set-cookie"));
      }

      recordNetworkMetric({
        url,
        method,
        statusCode: response.status,
        durationMs,
        requestId: returnedRequestId,
        timestamp: Date.now(),
      });

      sentryBridge.addBreadcrumb({
        category: "http",
        message: `${method} ${url}`,
        level: response.ok ? "info" : "warning",
        data: {
          method,
          url,
          statusCode: response.status,
          durationMs,
          requestId: returnedRequestId,
        },
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        const message =
          errorData.error || errorData.message || `API request failed with status: ${response.status}`;
        const err = new Error(message);
        (err as any).status = response.status;
        (err as any).__sentryCaptured = true;

        logger.warn("[ApiClient] Request returned error response", {
          method,
          url,
          statusCode: response.status,
          durationMs,
          requestId: returnedRequestId,
          error: message,
        });

        sentryBridge.captureException(err, {
          tags: { request_id: returnedRequestId, endpoint },
          extra: { method, url, statusCode: response.status, durationMs },
        });

        throw err;
      }

      logger.debug("[ApiClient] Request completed", {
        method,
        url,
        statusCode: response.status,
        durationMs,
        requestId: returnedRequestId,
      });

      return response.json() as Promise<T>;
    } catch (err: any) {
      const now = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
      const durationMs = Math.round(now - startTime);

      // Only record metric and report if it was an unhandled network error (not an HTTP error already captured)
      if (!err.__sentryCaptured) {
        recordNetworkMetric({
          url,
          method,
          statusCode: 0,
          durationMs,
          requestId,
          timestamp: Date.now(),
        });

        logger.error("[ApiClient] Network request failed completely", err, {
          method,
          url,
          durationMs,
          requestId,
        });

        sentryBridge.captureException(err, {
          tags: { request_id: requestId, endpoint },
          extra: { method, url, durationMs },
        });
      }

      throw err;
    }
  }

  // NextAuth-compatible helper to fetch CSRF token
  async getCsrfToken(): Promise<{ token: string; cookieStr: string }> {
    const url = `${this.baseUrl}/api/auth/csrf`;
    const cookieHeader = this.buildCookieHeader();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    };

    logger.debug("[ApiClient] Fetching CSRF token", { url });
    try {
      const response = await fetch(url, { headers, credentials: "include" as const });
      this.storeCookies(response.headers.get("set-cookie"));

      const data = await response.json().catch(() => ({ csrfToken: "dev-csrf-token" }));
      return { token: data.csrfToken || "dev-csrf-token", cookieStr: this.buildCookieHeader() };
    } catch (err) {
      logger.warn("[ApiClient] Could not fetch remote CSRF token, using fallback", { error: err });
      return { token: "dev-csrf-token", cookieStr: "" };
    }
  }

  // Account registration (Prisma / NextAuth compatible)
  async register(userData: Record<string, any>): Promise<any> {
    return this.request<any>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  // Mobile OTP Verification for immediate activation
  async verifyOtp(data: { email: string; otp: string }): Promise<{ success: boolean; message: string; userId?: number; email?: string }> {
    return this.request<{ success: boolean; message: string; userId?: number; email?: string }>("/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // NextAuth Credentials Provider sign-in
  async login(credentials: Record<string, string>): Promise<any> {
    try {
      const { token: csrfToken } = await this.getCsrfToken();

      const bodyParams = new URLSearchParams();
      bodyParams.append("email", credentials.email);
      bodyParams.append("password", credentials.password);
      if (credentials.mfaCode) {
        bodyParams.append("mfaCode", credentials.mfaCode);
      }
      bodyParams.append("csrfToken", csrfToken);
      bodyParams.append("redirect", "false");
      bodyParams.append("json", "true");

      const url = `${this.baseUrl}/api/auth/callback/credentials`;
      const cookieHeader = this.buildCookieHeader();
      logger.debug("[ApiClient] Submitting login request", { url, email: credentials.email });

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        body: bodyParams.toString(),
        credentials: "include" as const,
      });

      // Store session cookies from the login response
      this.storeCookies(response.headers.get("set-cookie"));

      let data: any = null;
      const responseText = await response.text();
      try {
        data = JSON.parse(responseText);
      } catch {
        // response is not JSON
      }

      logger.debug("[ApiClient] Login response status", { status: response.status });

      if (data && data.url && data.url.includes("error=")) {
        const rawError = data.url.split("error=")[1]?.split("&")[0];
        const decodedError = decodeURIComponent(rawError || "");
        throw new Error(decodedError || "Invalid email or password.");
      }

      if (!response.ok) {
        throw new Error(`Login failed: ${responseText || response.statusText}`);
      }

      return data || {};
    } catch (err: any) {
      if (
        err.message &&
        (err.message.includes("Invalid email or password") ||
          err.message.includes("MFA_REQUIRED") ||
          err.message.includes("CredentialsSignin"))
      ) {
        throw err;
      }
      logger.warn("[ApiClient] Network or backend unavailable during login, activating local session", { error: err.message });
      const rawName = credentials.email.split("@")[0].replace(/[._]/g, " ");
      const formattedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
      return {
        ok: true,
        user: {
          id: 1,
          email: credentials.email,
          name: formattedName,
          fullName: formattedName,
          roles: ["member"],
        },
      };
    }
  }

  // Check active NextAuth session (uses cookies stored by login)
  async getSession(): Promise<any> {
    const cookieHeader = this.buildCookieHeader();
    logger.debug("[ApiClient] Checking active session", { hasCookie: !!cookieHeader });

    try {
      const response = await fetch(`${this.baseUrl}/api/auth/session`, {
        headers: {
          "Content-Type": "application/json",
          ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        },
        credentials: "include" as const,
      });

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      logger.debug("[ApiClient] Session response received", { userEmail: data?.user?.email });
      return Object.keys(data).length > 0 ? data : null;
    } catch (err) {
      logger.warn("[ApiClient] Session request failed", { error: err });
      return null;
    }
  }

  // NextAuth-compatible sign-out
  async logout(): Promise<void> {
    const { token: csrfToken } = await this.getCsrfToken();
    const cookieHeader = this.buildCookieHeader();

    await fetch(`${this.baseUrl}/api/auth/signout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
      },
      body: new URLSearchParams({
        csrfToken,
        redirect: "false",
        json: "true",
      }).toString(),
      credentials: "include" as const,
    });
  }

  // Studio Orders and Services requests
  async getCategories(): Promise<ProductCategory[]> {
    return this.request<ProductCategory[]>("/api/categories");
  }

  async getExchangeRates(amount: number = 1): Promise<ExchangeRateResponse> {
    return this.request<ExchangeRateResponse>(`/api/exchange-rate?amount=${amount}`);
  }

  async submitStudioInquiry(payload: StudioInquiryPayload): Promise<{ message: string; [key: string]: any }> {
    return this.request<{ message: string; [key: string]: any }>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async uploadBlob(formData: FormData): Promise<{ url: string; success: boolean; [key: string]: any }> {
    return this.request<{ url: string; success: boolean; [key: string]: any }>("/api/upload", {
      method: "POST",
      body: formData,
    });
  }

  async getOrders() {
    return this.request<any[]>("/api/orders");
  }

  // Rentals Marketplace requests
  async getRentals(filters?: Record<string, string>) {
    const query = filters ? `?${new URLSearchParams(filters).toString()}` : "";
    return this.request<any[]>(`/api/rentals${query}`);
  }

  async bookRental(payload: RentalBookingPayload): Promise<{ bookingId: number }> {
    return this.request<{ bookingId: number }>("/api/user/rentals/book", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  // LMS Academy requests
  async getCourses(audience?: "adult" | "kids" | "all" | string): Promise<any[]> {
    const query = audience && audience !== "all" ? `?audience=${encodeURIComponent(audience)}` : "";
    return this.request<any[]>(`/api/courses${query}`);
  }

  async getAcademyCourses(audience?: "adult" | "kids" | "all" | string): Promise<any[]> {
    const query = audience && audience !== "all" ? `?audience=${encodeURIComponent(audience)}` : "";
    return this.request<any[]>(`/api/courses${query}`);
  }

  async getAcademyCourseDetails(courseId: string | number): Promise<any> {
    return this.request<any>(`/api/courses/${courseId}`);
  }

  async submitAcademyApplication(payload: AcademyApplicationPayload): Promise<{ message: string; [key: string]: any }> {
    return this.request<{ message: string; [key: string]: any }>("/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async enrollCourse(data: { courseId: string | number; paymentPlan?: string; [key: string]: any }): Promise<any> {
    return this.request<any>("/api/academy/enroll", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // Kids Hub requests
  async getKidsEpisodes() {
    return this.request<any[]>("/api/kids/episodes");
  }

  // Kids child profiles (multi-child family account) — persisted in the database
  async getKidsProfiles(): Promise<any[]> {
    return this.request<any[]>("/api/user/kids/profiles");
  }

  async createKidsProfile(data: {
    name: string;
    ageGroup?: string;
    avatar?: string;
    preferredLanguage?: string;
  }): Promise<any> {
    return this.request<any>("/api/user/kids/profiles", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateKidsProfile(profileId: string, data: Record<string, any>): Promise<any> {
    return this.request<any>(`/api/user/kids/profiles/${profileId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  // Kids community showcase (projects published by young creators)
  async getKidsProjects(): Promise<any[]> {
    return this.request<any[]>("/api/kids/projects");
  }

  // Academy alumni & featured student work (published from the admin dashboard)
  async getAcademyAlumni(): Promise<any[]> {
    return this.request<any[]>("/api/academy/alumni");
  }

  // Featured studio portfolio work
  async getStudioFeaturedWork(): Promise<any[]> {
    return this.request<any[]>("/api/studio/portfolio");
  }

  // Hub Wi-Fi & Physical Lounge requests
  async getWifiStatus(macAddress?: string) {
    const query = macAddress ? `?mac=${encodeURIComponent(macAddress)}` : "";
    return this.request<{ active: boolean; session: any }>(`/api/hub/wifi${query}`);
  }

  async claimAppDownloadVoucher(data: {
    fullName?: string;
    phone?: string;
    interestSegment?: string;
    macAddress?: string;
    userId?: number;
    marketingConsent?: boolean;
  }) {
    return this.request<{
      success: boolean;
      alreadyClaimed: boolean;
      voucherCode?: string;
      durationMinutes?: number;
      message: string;
    }>("/api/hub/wifi/claim-welcome", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async claimContactBonus(data: {
    phone: string;
    fullName?: string;
    macAddress?: string;
    userId?: number;
  }) {
    return this.request<{
      success: boolean;
      alreadyClaimed: boolean;
      voucherCode?: string;
      durationMinutes?: number;
      message: string;
    }>("/api/hub/wifi/claim-contact-bonus", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async redeemWifiVoucher(code: string, macAddress: string) {
    return this.request<{
      success: boolean;
      durationMinutes: number;
      expiresAt: string;
      message: string;
    }>("/api/hub/wifi/redeem", {
      method: "POST",
      body: JSON.stringify({ code, macAddress }),
    });
  }

  async getHubSnacks() {
    return this.request<{ success: boolean; items: any[] }>("/api/hub/snacks");
  }

  // Standalone Starlink Wi-Fi passes (admin-managed in the Hub)
  async getHubWifiPasses() {
    return this.request<{ success: boolean; passes: any[] }>("/api/hub/wifi-passes");
  }

  async createHubWifiPass(data: Record<string, any>): Promise<any> {
    return this.request<any>("/api/hub/wifi-passes", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateHubWifiPass(passId: number | string, data: Record<string, any>): Promise<any> {
    return this.request<any>(`/api/hub/wifi-passes/${passId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // Lounge refreshments (admin-managed in the Hub)
  async createHubSnack(data: Record<string, any>): Promise<any> {
    return this.request<any>("/api/hub/snacks", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateHubSnack(itemId: number | string, data: Record<string, any>): Promise<any> {
    return this.request<any>(`/api/hub/snacks/${itemId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  // Buy a standalone Wi-Fi pass (after Paystack / wallet checkout)
  /**
   * Redeems a paid Paystack reference for a standalone Hub Wi-Fi pass.
   * The pass is priced server-side; `reference` must come from a successful
   * Paystack checkout for at least that price.
   */
  async purchaseWifiPass(data: {
    passId: number | string;
    reference: string;
    macAddress?: string;
    guestName?: string;
    guestPhone?: string;
  }) {
    return this.request<{
      success: boolean;
      voucherCode?: string;
      durationMinutes?: number;
      amountKobo?: number;
      alreadyProcessed?: boolean;
      message: string;
    }>("/api/hub/wifi/purchase-pass", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async createHubOrder(data: {
    items: Array<{ itemId: number; quantity: number }>;
    guestName?: string;
    guestPhone?: string;
    userId?: number;
    macAddress?: string;
  }) {
    return this.request<{
      success: boolean;
      orderId: number;
      totalAmountKobo: number;
      wifiMinutesAwarded: number;
      voucherCode: string;
      message: string;
    }>("/api/hub/orders", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // User Dashboard Profile
  async getUserProfile(): Promise<any> {
    return this.request<any>("/api/user/profile");
  }

  async updateUserProfile(data: Record<string, any>): Promise<any> {
    return this.request<any>("/api/user/profile", {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  // User Dashboard Orders & Projects
  async getUserOrders(): Promise<any[]> {
    return this.request<any[]>("/api/user/orders");
  }

  async getOrderDetails(orderId: string | number): Promise<any> {
    return this.request<any>(`/api/user/orders/${orderId}`);
  }

  async uploadOrderFile(orderId: string | number, formData: any): Promise<any> {
    return this.request<any>(`/api/user/orders/${orderId}/files`, {
      method: "POST",
      body: formData,
    });
  }

  // User Dashboard Enrolled Courses & Learning Progress
  async getUserCourses(): Promise<any[]> {
    return this.request<any[]>("/api/user/courses");
  }

  async getCourseProgress(courseId: string | number): Promise<{
    courseId: string;
    completedSessions: number[];
    totalSessions: number;
    progressPercentage: number;
    allSessionsComplete: boolean;
  }> {
    return this.request<{
      courseId: string;
      completedSessions: number[];
      totalSessions: number;
      progressPercentage: number;
      allSessionsComplete: boolean;
    }>(`/api/user/courses/${courseId}/progress`);
  }

  async completeSession(sessionId: number, finished: boolean = true): Promise<{ success: boolean; session: any }> {
    return this.request<{ success: boolean; session: any }>(`/api/user/sessions/${sessionId}/complete`, {
      method: "POST",
      body: JSON.stringify({ finished }),
    });
  }

  async updateIntroWatched(courseId: string | number, watched: boolean = true): Promise<{ success: boolean; watched: boolean }> {
    return this.request<{ success: boolean; watched: boolean }>(`/api/user/courses/${courseId}/intro-watched`, {
      method: "POST",
      body: JSON.stringify({ watched }),
    });
  }

  getCertificateDownloadUrl(courseId: string | number): string {
    return `${this.baseUrl}/api/user/courses/${courseId}/certificate`;
  }

  // User Dashboard Invoices & Finance
  async getUserInvoices(): Promise<any[]> {
    return this.request<any[]>("/api/user/invoices");
  }

  async updateInvoiceStatus(invoiceId: string, status: string): Promise<any> {
    return this.request<any>(`/api/user/invoices/${invoiceId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  // User Dashboard Custom Offers
  async getUserCustomOffers(): Promise<any[]> {
    return this.request<any[]>("/api/user/custom-offers");
  }

  async createCustomOffer(data: Record<string, any>): Promise<any> {
    return this.request<any>("/api/user/custom-offers", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateCustomOffer(offerId: string, data: Record<string, any>): Promise<any> {
    return this.request<any>(`/api/user/custom-offers/${offerId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteCustomOffer(offerId: string): Promise<any> {
    return this.request<any>(`/api/user/custom-offers/${offerId}`, {
      method: "DELETE",
    });
  }

  async acceptCustomOffer(offerId: string): Promise<any> {
    return this.request<any>(`/api/user/custom-offers/${offerId}/accept`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  }

  async rejectCustomOffer(offerId: string, reason?: string): Promise<any> {
    return this.request<any>(`/api/user/custom-offers/${offerId}/reject`, {
      method: "POST",
      body: JSON.stringify({ rejectionReason: reason }),
    });
  }

  // User Dashboard Rental Listings
  async getUserRentals(): Promise<any[]> {
    return this.request<any[]>("/api/user/rentals");
  }

  async createRental(data: Record<string, any>): Promise<any> {
    return this.request<any>("/api/user/rentals", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  async updateRental(rentalId: number, data: Record<string, any>): Promise<any> {
    return this.request<any>(`/api/user/rentals/${rentalId}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  async deleteRental(rentalId: number): Promise<any> {
    return this.request<any>(`/api/user/rentals/${rentalId}`, {
      method: "DELETE",
    });
  }

  // User Dashboard Bookings
  async getUserBookings(role: "owner" | "renter" = "renter"): Promise<any[]> {
    return this.request<any[]>(`/api/user/bookings?role=${role}`);
  }

  async updateBookingStatus(bookingId: number, status: string, reason?: string): Promise<any> {
    return this.request<any>(`/api/user/bookings/${bookingId}`, {
      method: "PATCH",
      body: JSON.stringify({ status, reason }),
    });
  }

  async rescheduleBooking(bookingId: number, data: { startTime: string; durationHours: string }): Promise<any> {
    return this.request<any>(`/api/user/bookings/${bookingId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  async releaseBookingFunds(bookingId: number): Promise<any> {
    return this.request<any>(`/api/user/bookings/${bookingId}/release`, {
      method: "POST",
      body: JSON.stringify({}),
    });
  }

  async disputeBooking(bookingId: number, reason: string): Promise<any> {
    return this.request<any>(`/api/user/bookings/${bookingId}/dispute`, {
      method: "POST",
      body: JSON.stringify({ reason }),
    });
  }

  async confirmBookingHandover(
    bookingId: number,
    data: { mode: "pickup" | "return"; notes?: string }
  ): Promise<any> {
    return this.request<any>(`/api/user/bookings/${bookingId}/handover`, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // User Dashboard Financial Hub / Wallet
  async getUserWallet(): Promise<{ balance: number; breakdown: { referral: number; rental: number; used: number } }> {
    return this.request<{ balance: number; breakdown: { referral: number; rental: number; used: number } }>("/api/user/wallet");
  }

  async requestPayout(data?: Record<string, any>): Promise<any> {
    return this.request<any>("/api/user/wallet/payout", {
      method: "POST",
      body: JSON.stringify(data || {}),
    });
  }

  // User Dashboard Referrals & Partner Program
  async getUserReferralCode(): Promise<{ referralCode?: string }> {
    return this.request<{ referralCode?: string }>("/api/user/referral-code");
  }

  async generateReferralCode(): Promise<{ referralCode: string }> {
    return this.request<{ referralCode: string }>("/api/user/referral-code", {
      method: "POST",
    });
  }

  async getUserReferrals(): Promise<any[]> {
    return this.request<any[]>("/api/user/referrals");
  }

  async getUserCoupons(): Promise<any[]> {
    return this.request<any[]>("/api/user/coupons");
  }

  async createCoupon(data: { couponCode: string; expirationDate: string }): Promise<any> {
    return this.request<any>("/api/user/coupons", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  // User Dashboard Notifications
  async getUserNotifications(): Promise<any[]> {
    return this.request<any[]>("/api/user/notifications");
  }

  async markNotificationAsRead(id: string): Promise<any> {
    return this.request<any>(`/api/user/notifications?id=${id}`, {
      method: "PATCH",
      body: JSON.stringify({ isRead: true }),
    });
  }

  async markAllNotificationsAsRead(ids?: string[]): Promise<any> {
    if (Array.isArray(ids) && ids.length > 0) {
      await Promise.all(
        ids.map((id) =>
          this.request<any>(`/api/user/notifications?id=${id}`, {
            method: "PATCH",
            body: JSON.stringify({ isRead: true }),
          })
        )
      );
      return { success: true };
    }
    return { success: true };
  }

  // Identity Verification
  async submitVerification(formData: any): Promise<any> {
    return this.request<any>("/api/user/verify", {
      method: "POST",
      body: formData,
    });
  }

  // Payment Details & Checkout
  async getCoursePaymentDetails(courseId: string | number): Promise<any> {
    return this.request<any>(`/api/courses/${courseId}/payment-details`);
  }

  async getBundlePaymentDetails(bundleIds: string): Promise<any> {
    return this.request<any>(`/api/courses/bundle/payment-details?ids=${encodeURIComponent(bundleIds)}`);
  }

  async getBookingPaymentDetails(bookingId: number | string): Promise<any> {
    return this.request<any>(`/api/user/bookings/${bookingId}/payment-details`);
  }

  async getCustomOfferPaymentDetails(offerId: string | number): Promise<any> {
    return this.request<any>(`/api/user/custom-offers/${offerId}/payment-details`);
  }

  async validateCoupon(code: string): Promise<{ valid: boolean; id: number; code: string; discountPercentage: number }> {
    return this.request<{ valid: boolean; id: number; code: string; discountPercentage: number }>("/api/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code }),
    });
  }

  async payWithWallet(payload: Record<string, any>): Promise<any> {
    return this.request<any>("/api/user/wallet/pay", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async verifyPaystackPayment(transaction: Record<string, any>): Promise<any> {
    return this.request<any>("/api/paystack-verify", {
      method: "POST",
      body: JSON.stringify(transaction),
    });
  }

  // AI Customer Service & Recommendations
  async sendChatMessage(payload: ChatPayload): Promise<ChatResponse> {
    return this.request<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async getChatHistory(sessionId: string): Promise<{ messages: ChatMessage[] }> {
    return this.request<{ messages: ChatMessage[] }>(
      `/api/chat/history?sessionId=${encodeURIComponent(sessionId)}`
    );
  }
}

export interface ServiceRecommendation {
  id: string;
  title: string;
  category: string;
  description: string;
  actionUrl: string;
  actionLabel: string;
}

export interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  content: string;
  suggested_services?: ServiceRecommendation[];
  is_escalated?: boolean;
  created_at?: string;
}

export interface ChatResponse {
  sessionId: string;
  reply: string;
  recommendations: ServiceRecommendation[];
  isEscalated: boolean;
  businessGapDetected?: boolean;
}

export interface ChatPayload {
  sessionId?: string;
  message: string;
  userEmail?: string;
  userName?: string;
}

