import { useCallback, useEffect, useState } from "react";
import { normalizeChildProfile, type ChildProfileRow } from "@bravework/api-client";
import { useAuth } from "../context/auth";
import { offlineStorage, CACHE_KEYS } from "../utils/offlineStorage";

/**
 * Loads the signed-in parent's child profiles from the database.
 *
 * Nothing is hardcoded: a brand new account gets an empty list and the screens
 * show an "add your first child" state. Profiles are cached so the app still
 * works offline after one successful load.
 */
export function useKidsProfiles() {
  const { user, apiClient } = useAuth();
  const [profiles, setProfiles] = useState<ChildProfileRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const rows = await apiClient.getKidsProfiles();
      const normalized = (Array.isArray(rows) ? rows : []).map(normalizeChildProfile);
      offlineStorage.setCachedData(CACHE_KEYS.KIDS_PROFILES, normalized);
      setProfiles(normalized);
    } catch (err: any) {
      const cached = offlineStorage.getCachedData<ChildProfileRow[]>(CACHE_KEYS.KIDS_PROFILES, true);
      if (cached && Array.isArray(cached)) {
        setProfiles(cached);
      } else {
        setProfiles([]);
        setError(err?.message || "Could not load child profiles.");
      }
    } finally {
      setIsLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    if (user) {
      refresh();
    } else {
      setProfiles([]);
      setIsLoading(false);
    }
  }, [user, refresh]);

  return { profiles, setProfiles, isLoading, error, refresh };
}
