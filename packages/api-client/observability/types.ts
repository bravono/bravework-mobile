export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

export type LogAttributes = Record<string, unknown>;

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  attributes?: LogAttributes;
  error?: {
    name: string;
    message: string;
    stack?: string;
  };
}

export interface NetworkMetricSample {
  url: string;
  method: string;
  statusCode: number;
  durationMs: number;
  requestId: string;
  timestamp: number;
}

export interface RouteNetworkSummary {
  endpoint: string;
  count: number;
  errorCount: number;
  avgDurationMs: number;
}

export interface NetworkMetricsSnapshot {
  totalRequests: number;
  errorCount: number;
  clientErrorCount: number;
  errorRate: number;
  avgDurationMs: number;
  p95DurationMs: number;
  windowSize: number;
  routes: RouteNetworkSummary[];
}

export interface SentryBreadcrumbData {
  category?: string;
  message?: string;
  level?: "debug" | "info" | "warning" | "error" | "fatal";
  data?: Record<string, unknown>;
  timestamp?: number;
}

export interface SentryClientInterface {
  captureException?: (
    error: unknown,
    context?: { tags?: Record<string, string>; extra?: Record<string, unknown> }
  ) => string | void;
  captureMessage?: (
    message: string,
    context?: { level?: string; tags?: Record<string, string>; extra?: Record<string, unknown> }
  ) => string | void;
  addBreadcrumb?: (breadcrumb: SentryBreadcrumbData) => void;
  setTag?: (key: string, value: string) => void;
  setUser?: (user: { id?: string | number; email?: string; username?: string } | null) => void;
}

export interface MobileObservabilityConfig {
  dsn?: string;
  environment?: string;
  appName?: string;
  enabled?: boolean;
  debug?: boolean;
  sentryClient?: SentryClientInterface;
}
