import {
  MobileObservabilityConfig,
  SentryBreadcrumbData,
  SentryClientInterface,
} from "./types";
import { sanitizeForLogging } from "./redact";

class SentryBridge {
  private client: SentryClientInterface | null = null;
  private config: MobileObservabilityConfig = {
    appName: "bravework-mobile",
    environment: "development",
    enabled: true,
  };
  private initialized = false;

  public init(config: MobileObservabilityConfig = {}): void {
    this.config = {
      ...this.config,
      ...config,
    };

    if (config.sentryClient) {
      this.client = config.sentryClient;
    }

    if (this.config.appName && this.client?.setTag) {
      this.client.setTag("app_name", this.config.appName);
    }
    if (this.config.environment && this.client?.setTag) {
      this.client.setTag("environment", this.config.environment);
    }

    this.initialized = true;
  }

  public setClient(client: SentryClientInterface | null): void {
    this.client = client;
    if (client && this.config.appName && client.setTag) {
      client.setTag("app_name", this.config.appName);
    }
  }

  public getClient(): SentryClientInterface | null {
    return this.client;
  }

  public isInitialized(): boolean {
    return this.initialized;
  }

  public getConfig(): MobileObservabilityConfig {
    return { ...this.config };
  }

  public addBreadcrumb(breadcrumb: SentryBreadcrumbData): void {
    try {
      if (this.client?.addBreadcrumb) {
        this.client.addBreadcrumb({
          ...breadcrumb,
          data: breadcrumb.data ? sanitizeForLogging(breadcrumb.data) : undefined,
          timestamp: breadcrumb.timestamp || Date.now(),
        });
      }
    } catch {
      // Never let observability reporting throw in caller code
    }
  }

  public captureException(
    error: unknown,
    context?: {
      tags?: Record<string, string>;
      extra?: Record<string, unknown>;
    }
  ): string | void {
    try {
      if (this.client?.captureException) {
        return this.client.captureException(error, {
          tags: {
            app_name: this.config.appName || "bravework-mobile",
            ...(context?.tags || {}),
          },
          extra: context?.extra ? sanitizeForLogging(context.extra) : undefined,
        });
      }
    } catch {
      // Ignore Sentry reporting error
    }
  }

  public captureMessage(
    message: string,
    context?: {
      level?: string;
      tags?: Record<string, string>;
      extra?: Record<string, unknown>;
    }
  ): string | void {
    try {
      if (this.client?.captureMessage) {
        return this.client.captureMessage(message, {
          level: context?.level,
          tags: {
            app_name: this.config.appName || "bravework-mobile",
            ...(context?.tags || {}),
          },
          extra: context?.extra ? sanitizeForLogging(context.extra) : undefined,
        });
      }
    } catch {
      // Ignore
    }
  }

  public setUser(
    user: { id?: string | number; email?: string; username?: string } | null
  ): void {
    try {
      if (this.client?.setUser) {
        this.client.setUser(user);
      }
    } catch {
      // Ignore
    }
  }

  public setTag(key: string, value: string): void {
    try {
      if (this.client?.setTag) {
        this.client.setTag(key, value);
      }
    } catch {
      // Ignore
    }
  }
}

export const sentryBridge = new SentryBridge();

/**
 * Initializes mobile observability and Sentry bridge.
 */
export function initMobileObservability(
  config: MobileObservabilityConfig = {}
): void {
  sentryBridge.init(config);
}

export function setSentryClient(client: SentryClientInterface | null): void {
  sentryBridge.setClient(client);
}
