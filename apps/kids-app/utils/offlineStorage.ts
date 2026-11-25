/**
 * Tiny offline cache for the kids app (web: localStorage; native: in-memory).
 * Mirrors the workspace app's helper so both apps behave the same way.
 */

export const CACHE_KEYS = {
  KIDS_PROFILES: "bwk_cache_kids_profiles",
  KIDS_COURSES: "bwk_cache_kids_courses",
  KIDS_PROJECTS: "bwk_cache_kids_projects",
  KIDS_EPISODES: "bwk_cache_kids_episodes",
  KIDS_RENTALS: "bwk_cache_kids_rentals",
} as const;

const memoryStore: Record<string, { value: any; savedAt: number }> = {};

function hasLocalStorage(): boolean {
  try {
    return typeof window !== "undefined" && !!window.localStorage;
  } catch {
    return false;
  }
}

export const offlineStorage = {
  setCachedData(key: string, value: any): void {
    const entry = { value, savedAt: Date.now() };
    if (hasLocalStorage()) {
      try {
        window.localStorage.setItem(key, JSON.stringify(entry));
        return;
      } catch {
        // fall through to memory
      }
    }
    memoryStore[key] = entry;
  },

  getCachedData<T>(key: string, allowStale = false, ttlMs = 1000 * 60 * 60 * 24): T | null {
    let entry: { value: any; savedAt: number } | null = null;

    if (hasLocalStorage()) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) entry = JSON.parse(raw);
      } catch {
        entry = null;
      }
    }
    if (!entry) entry = memoryStore[key] || null;
    if (!entry) return null;
    if (!allowStale && Date.now() - entry.savedAt > ttlMs) return null;

    return entry.value as T;
  },

  removeCachedData(key: string): void {
    delete memoryStore[key];
    if (hasLocalStorage()) {
      try {
        window.localStorage.removeItem(key);
      } catch {
        // Ignored
      }
    }
  },
};
