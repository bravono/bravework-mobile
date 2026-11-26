import {
  NetworkMetricSample,
  NetworkMetricsSnapshot,
  RouteNetworkSummary,
} from "./types";

const MAX_NETWORK_SAMPLES = 500;

interface MetricsState {
  samples: NetworkMetricSample[];
  totalRequests: number;
  errorCount: number;
  clientErrorCount: number;
}

const state: MetricsState = {
  samples: [],
  totalRequests: 0,
  errorCount: 0,
  clientErrorCount: 0,
};

/**
 * Records a completed network request metric in an in-memory rolling buffer.
 */
export function recordNetworkMetric(sample: NetworkMetricSample): void {
  state.totalRequests += 1;

  if (sample.statusCode >= 500 || sample.statusCode === 0) {
    state.errorCount += 1;
  } else if (sample.statusCode >= 400) {
    state.clientErrorCount += 1;
  }

  state.samples.push(sample);

  if (state.samples.length > MAX_NETWORK_SAMPLES) {
    state.samples.shift();
  }
}

/**
 * Computes a performance snapshot of client-to-backend network requests.
 */
export function getNetworkMetricsSnapshot(): NetworkMetricsSnapshot {
  const { samples, totalRequests, errorCount, clientErrorCount } = state;

  if (samples.length === 0) {
    return {
      totalRequests,
      errorCount,
      clientErrorCount,
      errorRate: 0,
      avgDurationMs: 0,
      p95DurationMs: 0,
      windowSize: 0,
      routes: [],
    };
  }

  const durations = samples.map((s) => s.durationMs).sort((a, b) => a - b);
  const totalDuration = durations.reduce((sum, d) => sum + d, 0);
  const avgDurationMs = Math.round(totalDuration / durations.length);
  const p95Index = Math.min(
    durations.length - 1,
    Math.floor(durations.length * 0.95)
  );
  const p95DurationMs = Math.round(durations[p95Index]);

  const routeMap = new Map<
    string,
    { count: number; errorCount: number; totalMs: number }
  >();

  for (const s of samples) {
    const key = `${s.method.toUpperCase()} ${s.url}`;
    const existing = routeMap.get(key) ?? {
      count: 0,
      errorCount: 0,
      totalMs: 0,
    };
    existing.count += 1;
    if (s.statusCode >= 500 || s.statusCode === 0) {
      existing.errorCount += 1;
    }
    existing.totalMs += s.durationMs;
    routeMap.set(key, existing);
  }

  const routes: RouteNetworkSummary[] = Array.from(routeMap.entries())
    .map(([endpoint, stats]) => ({
      endpoint,
      count: stats.count,
      errorCount: stats.errorCount,
      avgDurationMs: Math.round(stats.totalMs / stats.count),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);

  const errorRate =
    totalRequests > 0
      ? Number(((errorCount / totalRequests) * 100).toFixed(2))
      : 0;

  return {
    totalRequests,
    errorCount,
    clientErrorCount,
    errorRate,
    avgDurationMs,
    p95DurationMs,
    windowSize: samples.length,
    routes,
  };
}

/**
 * Resets recorded network metrics (intended for testing or session reset).
 */
export function resetNetworkMetrics(): void {
  state.samples = [];
  state.totalRequests = 0;
  state.errorCount = 0;
  state.clientErrorCount = 0;
}
