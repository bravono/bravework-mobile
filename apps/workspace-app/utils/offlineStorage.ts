/**
 * Offline Storage & Content Caching Engine
 *
 * Provides in-memory + persistent fallback caching with TTL expiration,
 * stale-while-revalidate capabilities, and offline action synchronization queue.
 */

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
  key: string;
}

export interface OfflineAction {
  id: string;
  type: string;
  payload: Record<string, any>;
  timestamp: number;
  retryCount: number;
}

export const CACHE_KEYS = {
  ACADEMY_COURSES: "bws_cache_academy_courses",
  ACADEMY_ALUMNI: "bws_cache_academy_alumni",
  STUDIO_FEATURED_WORK: "bws_cache_studio_featured_work",
  HUB_WIFI_PASSES: "bws_cache_hub_wifi_passes",
  KIDS_COURSES: "bws_cache_kids_courses",
  KIDS_PROJECTS: "bws_cache_kids_projects",
  KIDS_PROFILES: "bws_cache_kids_profiles",
  KIDS_RENTALS: "bws_cache_kids_rentals",
  USER_COURSES: "bws_cache_user_courses",
  COURSE_PROGRESS_PREFIX: "bws_cache_course_progress_",
  RENTALS_CATALOG: "bws_cache_rentals_catalog",
  STUDIO_ORDERS: "bws_cache_studio_orders",
  USER_NOTIFICATIONS: "bws_cache_user_notifications",
  HUB_SNACKS: "bws_cache_hub_snacks",
  KIDS_EPISODES: "bws_cache_kids_episodes",
  OFFLINE_ACTION_QUEUE: "bws_offline_action_queue",
} as const;

// Default Cache TTLs (in milliseconds)
export const DEFAULT_TTLS = {
  SHORT: 5 * 60 * 1000, // 5 minutes (notifications, session)
  MEDIUM: 15 * 60 * 1000, // 15 minutes (catalog, snacks, rentals)
  LONG: 60 * 60 * 1000, // 1 hour (course modules, kids episodes)
  DAY: 24 * 60 * 60 * 1000, // 24 hours (static syllabus)
};

class OfflineStorageEngine {
  private memoryCache: Map<string, CacheEntry<any>> = new Map();
  private actionQueue: OfflineAction[] = [];

  /**
   * Set cached data with a time-to-live duration.
   */
  setCachedData<T>(key: string, data: T, ttlMs: number = DEFAULT_TTLS.MEDIUM): CacheEntry<T> {
    const now = Date.now();
    const entry: CacheEntry<T> = {
      data,
      timestamp: now,
      expiresAt: now + ttlMs,
      key,
    };

    this.memoryCache.set(key, entry);

    // If browser localStorage is available (web/hybrid), persist
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.setItem(key, JSON.stringify(entry));
      } catch {
        // Storage quota exceeded or disabled
      }
    }

    return entry;
  }

  /**
   * Retrieve cached data.
   * @param allowStale If true, returns data even if TTL expired (ideal for offline fallback).
   */
  getCachedData<T>(key: string, allowStale: boolean = false): T | null {
    let entry = this.memoryCache.get(key) as CacheEntry<T> | undefined;

    // Check localStorage if not in memory
    if (!entry && typeof localStorage !== "undefined") {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          entry = JSON.parse(raw) as CacheEntry<T>;
          if (entry) {
            this.memoryCache.set(key, entry);
          }
        }
      } catch {
        // Parsing error
      }
    }

    if (!entry) {
      return null;
    }

    const now = Date.now();
    const isExpired = now > entry.expiresAt;

    if (isExpired && !allowStale) {
      return null;
    }

    return entry.data;
  }

  /**
   * Invalidate or remove a specific cache key.
   */
  removeCachedData(key: string): boolean {
    const deleted = this.memoryCache.delete(key);
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignored
      }
    }
    return deleted;
  }

  /**
   * Invalidate all keys matching a prefix.
   */
  invalidatePrefix(prefix: string): number {
    let count = 0;
    for (const key of Array.from(this.memoryCache.keys())) {
      if (key.startsWith(prefix)) {
        this.removeCachedData(key);
        count++;
      }
    }
    return count;
  }

  /**
   * Clear the entire cache.
   */
  clearAll(): void {
    this.memoryCache.clear();
    this.actionQueue = [];
    if (typeof localStorage !== "undefined") {
      try {
        for (const key of Object.values(CACHE_KEYS)) {
          localStorage.removeItem(key);
        }
      } catch {
        // Ignored
      }
    }
  }

  /**
   * Enqueue an action to be dispatched when network connectivity is restored.
   */
  enqueueOfflineAction(type: string, payload: Record<string, any>): OfflineAction {
    const action: OfflineAction = {
      id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      type,
      payload,
      timestamp: Date.now(),
      retryCount: 0,
    };

    this.actionQueue.push(action);
    return action;
  }

  /**
   * Get all pending offline actions.
   */
  getPendingOfflineActions(): OfflineAction[] {
    return [...this.actionQueue];
  }

  /**
   * Remove a completed offline action.
   */
  removeOfflineAction(id: string): boolean {
    const initLen = this.actionQueue.length;
    this.actionQueue = this.actionQueue.filter((a) => a.id !== id);
    return this.actionQueue.length < initLen;
  }

  /**
   * Check if cache entry exists and get its metadata.
   */
  getCacheMetadata(key: string): { isCached: boolean; isExpired: boolean; ageSeconds: number } {
    const entry = this.memoryCache.get(key);
    if (!entry) {
      return { isCached: false, isExpired: true, ageSeconds: 0 };
    }
    const now = Date.now();
    return {
      isCached: true,
      isExpired: now > entry.expiresAt,
      ageSeconds: Math.floor((now - entry.timestamp) / 1000),
    };
  }
}

export const offlineStorage = new OfflineStorageEngine();
