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
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `API request failed with status: ${response.status}`);
    }

    return response.json() as Promise<T>;
  }

  // Auth requests
  async login(credentials: Record<string, string>) {
    return this.request<{ token: string; user: any }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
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
}
