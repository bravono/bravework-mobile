import { describe, it, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  offlineStorage,
  CACHE_KEYS,
  DEFAULT_TTLS,
  CacheEntry,
} from "../utils/offlineStorage";

describe("Offline Storage & Content Caching Suite", () => {
  beforeEach(() => {
    offlineStorage.clearAll();
  });

  describe("Caching & TTL Expiration", () => {
    it("should set and retrieve fresh cached data", () => {
      const payload = [{ id: 1, title: "Blender 3D" }, { id: 2, title: "Next.js" }];
      offlineStorage.setCachedData(CACHE_KEYS.ACADEMY_COURSES, payload, 10000);

      const retrieved = offlineStorage.getCachedData<typeof payload>(CACHE_KEYS.ACADEMY_COURSES);
      assert.deepEqual(retrieved, payload);
    });

    it("should return null for expired cache when allowStale is false", async () => {
      offlineStorage.setCachedData("temp_key", { score: 100 }, 10); // 10ms TTL

      await new Promise((r) => setTimeout(r, 20));

      const freshOnly = offlineStorage.getCachedData("temp_key", false);
      assert.equal(freshOnly, null);
    });

    it("should return stale data when expired if allowStale is true", async () => {
      const payload = { device: "MacBook Pro M3 Max", ram: "64GB" };
      offlineStorage.setCachedData(CACHE_KEYS.RENTALS_CATALOG, payload, 10);

      await new Promise((r) => setTimeout(r, 20));

      const stale = offlineStorage.getCachedData<typeof payload>(CACHE_KEYS.RENTALS_CATALOG, true);
      assert.deepEqual(stale, payload);
    });

    it("should return null for non-existent cache keys", () => {
      const result = offlineStorage.getCachedData("non_existent_key");
      assert.equal(result, null);
    });
  });

  describe("Cache Removal & Invalidation", () => {
    it("should remove targeted cache keys", () => {
      offlineStorage.setCachedData(CACHE_KEYS.HUB_SNACKS, [{ name: "Peanuts" }]);
      assert.ok(offlineStorage.getCachedData(CACHE_KEYS.HUB_SNACKS));

      const deleted = offlineStorage.removeCachedData(CACHE_KEYS.HUB_SNACKS);
      assert.equal(deleted, true);
      assert.equal(offlineStorage.getCachedData(CACHE_KEYS.HUB_SNACKS), null);
    });

    it("should invalidate all keys matching a prefix", () => {
      offlineStorage.setCachedData(`${CACHE_KEYS.COURSE_PROGRESS_PREFIX}101`, { progress: 50 });
      offlineStorage.setCachedData(`${CACHE_KEYS.COURSE_PROGRESS_PREFIX}102`, { progress: 80 });
      offlineStorage.setCachedData(CACHE_KEYS.ACADEMY_COURSES, [{ id: 1 }]);

      const invalidatedCount = offlineStorage.invalidatePrefix(CACHE_KEYS.COURSE_PROGRESS_PREFIX);
      assert.equal(invalidatedCount, 2);

      assert.equal(offlineStorage.getCachedData(`${CACHE_KEYS.COURSE_PROGRESS_PREFIX}101`), null);
      assert.equal(offlineStorage.getCachedData(`${CACHE_KEYS.COURSE_PROGRESS_PREFIX}102`), null);
      assert.ok(offlineStorage.getCachedData(CACHE_KEYS.ACADEMY_COURSES));
    });

    it("should clear all cached items and action queues", () => {
      offlineStorage.setCachedData(CACHE_KEYS.ACADEMY_COURSES, [1]);
      offlineStorage.enqueueOfflineAction("MARK_WATCHED", { courseId: 101 });

      offlineStorage.clearAll();

      assert.equal(offlineStorage.getCachedData(CACHE_KEYS.ACADEMY_COURSES), null);
      assert.equal(offlineStorage.getPendingOfflineActions().length, 0);
    });
  });

  describe("Cache Metadata", () => {
    it("should report metadata including age and expiration status", () => {
      offlineStorage.setCachedData("meta_test", "sample", 5000);

      const meta = offlineStorage.getCacheMetadata("meta_test");
      assert.equal(meta.isCached, true);
      assert.equal(meta.isExpired, false);
      assert.equal(typeof meta.ageSeconds, "number");

      const nonExistentMeta = offlineStorage.getCacheMetadata("no_meta");
      assert.equal(nonExistentMeta.isCached, false);
      assert.equal(nonExistentMeta.isExpired, true);
    });
  });

  describe("Offline Action Synchronization Queue", () => {
    it("should enqueue offline actions and generate unique identifiers", () => {
      const act1 = offlineStorage.enqueueOfflineAction("COMPLETE_SESSION", { sessionId: 1, courseId: 101 });
      const act2 = offlineStorage.enqueueOfflineAction("SUBMIT_REVIEW", { rating: 5, comment: "Super" });

      assert.ok(act1.id.startsWith("act_"));
      assert.ok(act2.id.startsWith("act_"));
      assert.notEqual(act1.id, act2.id);

      const pending = offlineStorage.getPendingOfflineActions();
      assert.equal(pending.length, 2);
      assert.equal(pending[0].type, "COMPLETE_SESSION");
      assert.equal(pending[1].type, "SUBMIT_REVIEW");
    });

    it("should remove completed offline actions by ID", () => {
      const act = offlineStorage.enqueueOfflineAction("INTRO_WATCHED", { courseId: 202 });
      assert.equal(offlineStorage.getPendingOfflineActions().length, 1);

      const removed = offlineStorage.removeOfflineAction(act.id);
      assert.equal(removed, true);
      assert.equal(offlineStorage.getPendingOfflineActions().length, 0);
    });
  });
});
