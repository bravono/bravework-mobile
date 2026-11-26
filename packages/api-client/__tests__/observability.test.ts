import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import {
  sanitizeForLogging,
  generateCorrelationId,
  REDACTED_PLACEHOLDER,
} from "../observability/redact";
import {
  recordNetworkMetric,
  getNetworkMetricsSnapshot,
  resetNetworkMetrics,
} from "../observability/metrics";
import {
  sentryBridge,
  initMobileObservability,
  setSentryClient,
} from "../observability/sentry";
import { MobileLogger, createChildLogger } from "../observability/logger";
import { ApiClient } from "../client";
import { SentryClientInterface } from "../observability/types";

describe("Mobile Observability & Logging Suite", () => {
  beforeEach(() => {
    resetNetworkMetrics();
    setSentryClient(null);
  });

  describe("Sensitive Data Sanitization & UUID Generator", () => {
    it("should redact sensitive fields while preserving non-sensitive data", () => {
      const input = {
        name: "Test User",
        email: "user@example.com",
        password: "plaintext-password",
        token: "bearer-token-123",
        nested: {
          apiKey: "secret-api-key",
          publicInfo: "safe-value",
          creditCard: "1234-5678-9012-3456",
        },
      };

      const sanitized = sanitizeForLogging(input);

      assert.equal(sanitized.name, "Test User");
      assert.equal(sanitized.email, "user@example.com");
      assert.equal(sanitized.password, REDACTED_PLACEHOLDER);
      assert.equal(sanitized.token, REDACTED_PLACEHOLDER);
      assert.deepEqual(sanitized.nested, {
        apiKey: REDACTED_PLACEHOLDER,
        publicInfo: "safe-value",
        creditCard: REDACTED_PLACEHOLDER,
      });
    });

    it("should serialize Error instances safely", () => {
      const err = new Error("Connection refused");
      const sanitized = sanitizeForLogging({ err });
      const errData = sanitized.err as { name: string; message: string };

      assert.equal(errData.name, "Error");
      assert.equal(errData.message, "Connection refused");
    });

    it("should generate standard RFC4122 v4 UUID correlation IDs", () => {
      const id1 = generateCorrelationId();
      const id2 = generateCorrelationId();

      assert.match(
        id1,
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
      assert.notEqual(id1, id2);
    });
  });

  describe("Mobile Network Metrics Collector", () => {
    it("should aggregate network requests, errors, avg and p95 latency", () => {
      for (let i = 1; i <= 20; i++) {
        recordNetworkMetric({
          url: "https://api.example.com/api/courses",
          method: "GET",
          statusCode: i === 20 ? 500 : i === 19 ? 404 : 200,
          durationMs: i * 10,
          requestId: `req-${i}`,
          timestamp: Date.now(),
        });
      }

      const snapshot = getNetworkMetricsSnapshot();

      assert.equal(snapshot.totalRequests, 20);
      assert.equal(snapshot.errorCount, 1);
      assert.equal(snapshot.clientErrorCount, 1);
      assert.equal(snapshot.errorRate, 5);
      assert.equal(snapshot.avgDurationMs, 105);
      assert.equal(snapshot.p95DurationMs, 200);
      assert.equal(snapshot.routes.length, 1);
      assert.equal(snapshot.routes[0].endpoint, "GET https://api.example.com/api/courses");
      assert.equal(snapshot.routes[0].count, 20);
      assert.equal(snapshot.routes[0].errorCount, 1);
    });

    it("should cap sample window to 500 entries", () => {
      for (let i = 0; i < 550; i++) {
        recordNetworkMetric({
          url: "https://api.example.com/api/ping",
          method: "GET",
          statusCode: 200,
          durationMs: 25,
          requestId: `id-${i}`,
          timestamp: Date.now(),
        });
      }

      const snapshot = getNetworkMetricsSnapshot();
      assert.equal(snapshot.totalRequests, 550);
      assert.equal(snapshot.windowSize, 500);
    });
  });

  describe("Mobile Sentry Bridge", () => {
    it("should forward breadcrumbs and exceptions to registered Sentry client", () => {
      const breadcrumbs: any[] = [];
      const exceptions: any[] = [];
      const tags: Record<string, string> = {};
      let userContext: any = null;

      const mockSentry: SentryClientInterface = {
        addBreadcrumb: (b) => breadcrumbs.push(b),
        captureException: (e, ctx) => exceptions.push({ error: e, context: ctx }),
        setTag: (k, v) => {
          tags[k] = v;
        },
        setUser: (u) => {
          userContext = u;
        },
      };

      initMobileObservability({
        appName: "workspace-app",
        environment: "staging",
        sentryClient: mockSentry,
      });

      assert.equal(tags.app_name, "workspace-app");
      assert.equal(tags.environment, "staging");

      sentryBridge.addBreadcrumb({
        category: "navigation",
        message: "User navigated to rentals tab",
        level: "info",
      });

      assert.equal(breadcrumbs.length, 1);
      assert.equal(breadcrumbs[0].message, "User navigated to rentals tab");

      const boom = new Error("Device failed to load");
      sentryBridge.captureException(boom, {
        tags: { device_id: "dev-99" },
      });

      assert.equal(exceptions.length, 1);
      assert.equal(exceptions[0].error, boom);
      assert.equal(exceptions[0].context.tags.device_id, "dev-99");
      assert.equal(exceptions[0].context.tags.app_name, "workspace-app");

      sentryBridge.setUser({ id: "123", email: "student@example.com" });
      assert.deepEqual(userContext, { id: "123", email: "student@example.com" });
    });
  });

  describe("MobileLogger Implementation", () => {
    it("should honor log level filtering and pass entries to custom sinks", () => {
      const logger = new MobileLogger({}, "info");
      const sinkLogs: any[] = [];
      logger.addSink((entry) => sinkLogs.push(entry));

      logger.debug("Debug msg should be skipped");
      logger.info("Info msg should be captured", { module: "courses" });
      logger.warn("Warning msg should be captured");

      assert.equal(sinkLogs.length, 2);
      assert.equal(sinkLogs[0].level, "info");
      assert.equal(sinkLogs[0].message, "Info msg should be captured");
      assert.equal(sinkLogs[1].level, "warn");
    });

    it("should create child loggers with merged context", () => {
      const child = createChildLogger({ app: "kids-app" });
      const sinkLogs: any[] = [];
      child.addSink((entry) => sinkLogs.push(entry));

      child.info("Lesson loaded", { lessonId: 42 });

      assert.equal(sinkLogs.length, 1);
      assert.equal(sinkLogs[0].attributes.app, "kids-app");
      assert.equal(sinkLogs[0].attributes.lessonId, 42);
    });

    it("should forward info/warn to breadcrumbs and error to Sentry captureException", () => {
      const breadcrumbs: any[] = [];
      const exceptions: any[] = [];

      setSentryClient({
        addBreadcrumb: (b) => breadcrumbs.push(b),
        captureException: (e, ctx) => exceptions.push({ error: e, context: ctx }),
      });

      const logger = new MobileLogger({ appName: "workspace-app" });
      logger.info("User tapped checkout", { cartTotal: 50000 });

      const boom = new Error("Payment timeout");
      logger.error("Checkout failed", boom, { orderId: 789, password: "secret" });

      assert.equal(breadcrumbs.length, 2);
      assert.equal(breadcrumbs[0].data.cartTotal, 50000);

      assert.equal(exceptions.length, 1);
      assert.equal(exceptions[0].error, boom);
      assert.equal(exceptions[0].context.extra.password, REDACTED_PLACEHOLDER);
    });
  });

  describe("ApiClient Request Correlation & Metrics Integration", () => {
    const originalFetch = globalThis.fetch;
    let client: ApiClient;

    beforeEach(() => {
      client = new ApiClient({ baseUrl: "https://api.test.braveworkstudio.com" });
    });

    afterEach(() => {
      globalThis.fetch = originalFetch;
    });

    it("should inject x-request-id header and record network metrics on success", async () => {
      let sentHeaders: any = null;

      globalThis.fetch = (async (url: string, options: any) => {
        sentHeaders = options.headers;
        return {
          ok: true,
          status: 200,
          headers: new Headers({ "x-request-id": sentHeaders["x-request-id"] }),
          json: async () => [{ id: 1, title: "Blender Masterclass" }],
        } as any;
      }) as any;

      const courses = await client.getAcademyCourses();

      assert.equal(Array.isArray(courses), true);
      assert.ok(sentHeaders["x-request-id"]);
      assert.match(
        sentHeaders["x-request-id"],
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );

      const metrics = getNetworkMetricsSnapshot();
      assert.equal(metrics.totalRequests, 1);
      assert.equal(metrics.errorCount, 0);
      assert.equal(metrics.routes.length, 1);
      assert.equal(metrics.routes[0].count, 1);
    });

    it("should capture error response, record failure metric, and report to Sentry", async () => {
      const exceptions: any[] = [];
      setSentryClient({
        captureException: (e, ctx) => exceptions.push({ error: e, context: ctx }),
      });

      globalThis.fetch = (async () => {
        return {
          ok: false,
          status: 500,
          headers: new Headers({ "x-request-id": "req-fail-500" }),
          json: async () => ({ error: "Database offline" }),
        } as any;
      }) as any;

      await assert.rejects(
        async () => {
          await client.getAcademyCourses();
        },
        {
          name: "Error",
          message: "Database offline",
        }
      );

      const metrics = getNetworkMetricsSnapshot();
      assert.equal(metrics.totalRequests, 1);
      assert.equal(metrics.errorCount, 1);

      assert.equal(exceptions.length, 1);
      assert.equal(exceptions[0].error.message, "Database offline");
      assert.equal(exceptions[0].context.tags.request_id, "req-fail-500");
    });
  });
});
