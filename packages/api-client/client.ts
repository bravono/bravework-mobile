/**
 * API client to communicate with the Next.js backend.
 */

export interface ApiClientConfig {
  baseUrl: string;
  getToken?: () => Promise<string | null>;
}

export class ApiClient {
  private baseUrl: string;
  private getToken?: () => Promise<string | null>;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl;
    this.getToken = config.getToken;
  }

  /**
   * Universal fetch helper injecting token headers
   */
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(options.headers as Record<string, string>),
    };

    if (this.getToken) {
      const token = await this.getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: "include" as const,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API request failed with status: ${response.status}`);
    }

    return response.json() as Promise<T>;
  }

  // NextAuth-compatible helper to fetch CSRF token
  async getCsrfToken(): Promise<string> {
    const data = await this.request<{ csrfToken: string }>("/api/auth/csrf");
    return data.csrfToken;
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
    const csrfToken = await this.getCsrfToken();
    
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
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: bodyParams.toString(),
      credentials: "include" as const,
    });

    let data: any = null;
    const responseText = await response.text();
    try {
      data = JSON.parse(responseText);
    } catch {
      // response is not JSON
    }

    if (data && data.url && data.url.includes("error=")) {
      const rawError = data.url.split("error=")[1]?.split("&")[0];
      const decodedError = decodeURIComponent(rawError || "");
      throw new Error(decodedError || "Invalid email or password.");
    }

    if (!response.ok) {
      throw new Error(`Login failed: ${responseText || response.statusText}`);
    }
    
    return data || {};
  }

  // Check active NextAuth session
  async getSession(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/api/auth/session`, {
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include" as const,
    });
    
    if (!response.ok) {
      return null;
    }
    
    const data = await response.json();
    return Object.keys(data).length > 0 ? data : null;
  }

  // NextAuth-compatible sign-out
  async logout(): Promise<void> {
    const csrfToken = await this.getCsrfToken();
    
    await fetch(`${this.baseUrl}/api/auth/signout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        csrfToken,
        redirect: "false",
        json: "true",
      }).toString(),
      credentials: "include" as const,
    });
  }

  // Studio Orders requests
  async getOrders() {
    return this.request<any[]>("/api/orders");
  }

  async getOrderDetails(orderId: number) {
    return this.request<any>(`/api/orders/${orderId}`);
  }

  // Rentals Marketplace requests
  async getRentals(filters?: Record<string, string>) {
    const query = filters ? `?${new URLSearchParams(filters).toString()}` : "";
    return this.request<any[]>(`/api/rentals${query}`);
  }

  // LMS Academy requests
  async getCourses() {
    return this.request<any[]>("/api/academy/courses");
  }

  // Kids Hub requests
  async getKidsEpisodes() {
    return this.request<any[]>("/api/kids/episodes");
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
}

