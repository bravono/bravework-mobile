import { LogAttributes, LogEntry, LogLevel } from "./types";
import { sanitizeForLogging } from "./redact";
import { sentryBridge } from "./sentry";

const LEVEL_WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  fatal: 50,
};

export type LogSink = (entry: LogEntry) => void;

export class MobileLogger {
  private minLevel: LogLevel = "debug";
  private bindings: LogAttributes = {};
  private sinks: LogSink[] = [];

  constructor(bindings: LogAttributes = {}, minLevel: LogLevel = "debug") {
    this.bindings = bindings;
    this.minLevel = minLevel;
  }

  public setMinLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  public addSink(sink: LogSink): void {
    this.sinks.push(sink);
  }

  public child(bindings: LogAttributes): MobileLogger {
    const child = new MobileLogger(
      { ...this.bindings, ...bindings },
      this.minLevel
    );
    child.sinks = [...this.sinks];
    return child;
  }

  public debug(message: string, attributes?: LogAttributes): void {
    this.log("debug", message, attributes);
  }

  public info(message: string, attributes?: LogAttributes): void {
    this.log("info", message, attributes);
  }

  public warn(message: string, attributes?: LogAttributes): void {
    this.log("warn", message, attributes);
  }

  public error(
    message: string,
    errorOrAttributes?: unknown,
    attributes?: LogAttributes
  ): void {
    let errObj: Error | undefined;
    let combinedAttrs: LogAttributes = {};

    if (errorOrAttributes instanceof Error) {
      errObj = errorOrAttributes;
      combinedAttrs = attributes || {};
    } else if (errorOrAttributes && typeof errorOrAttributes === "object") {
      combinedAttrs = {
        ...(errorOrAttributes as LogAttributes),
        ...(attributes || {}),
      };
      if (combinedAttrs.err instanceof Error) {
        errObj = combinedAttrs.err;
      } else if (combinedAttrs.error instanceof Error) {
        errObj = combinedAttrs.error;
      }
    } else if (typeof errorOrAttributes === "string") {
      combinedAttrs = { detail: errorOrAttributes, ...(attributes || {}) };
    }

    this.log("error", message, combinedAttrs, errObj);
  }

  public fatal(
    message: string,
    errorOrAttributes?: unknown,
    attributes?: LogAttributes
  ): void {
    let errObj: Error | undefined;
    let combinedAttrs: LogAttributes = {};

    if (errorOrAttributes instanceof Error) {
      errObj = errorOrAttributes;
      combinedAttrs = attributes || {};
    } else if (errorOrAttributes && typeof errorOrAttributes === "object") {
      combinedAttrs = {
        ...(errorOrAttributes as LogAttributes),
        ...(attributes || {}),
      };
    }

    this.log("fatal", message, combinedAttrs, errObj);
  }

  private log(
    level: LogLevel,
    message: string,
    attributes?: LogAttributes,
    error?: Error
  ): void {
    if (LEVEL_WEIGHT[level] < LEVEL_WEIGHT[this.minLevel]) {
      return;
    }

    const mergedAttrs = {
      ...this.bindings,
      ...(attributes || {}),
    };

    const sanitizedAttrs = sanitizeForLogging(mergedAttrs);

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      attributes: Object.keys(sanitizedAttrs).length > 0 ? sanitizedAttrs : undefined,
      error: error
        ? {
            name: error.name,
            message: error.message,
            stack: error.stack,
          }
        : undefined,
    };

    // Output to console safely
    this.outputToConsole(entry);

    // Forward breadcrumbs to Sentry
    if (LEVEL_WEIGHT[level] >= LEVEL_WEIGHT.info) {
      const breadcrumbLevel: "info" | "warning" | "error" | "fatal" =
        level === "fatal"
          ? "fatal"
          : level === "error"
          ? "error"
          : level === "warn"
          ? "warning"
          : "info";

      sentryBridge.addBreadcrumb({
        category: "mobile.logger",
        message,
        level: breadcrumbLevel,
        data: sanitizedAttrs,
      });
    }

    // Forward errors to Sentry
    if (LEVEL_WEIGHT[level] >= LEVEL_WEIGHT.error) {
      if (error) {
        sentryBridge.captureException(error, {
          tags: {
            level,
            ...(sanitizedAttrs.requestId ? { request_id: String(sanitizedAttrs.requestId) } : {}),
            ...(sanitizedAttrs.appName ? { app_name: String(sanitizedAttrs.appName) } : {}),
          },
          extra: sanitizedAttrs,
        });
      } else {
        sentryBridge.captureMessage(message, {
          level,
          tags: {
            level,
            ...(sanitizedAttrs.requestId ? { request_id: String(sanitizedAttrs.requestId) } : {}),
          },
          extra: sanitizedAttrs,
        });
      }
    }

    // Notify registered custom sinks
    for (const sink of this.sinks) {
      try {
        sink(entry);
      } catch {
        // Ignore sink error
      }
    }
  }

  private outputToConsole(entry: LogEntry): void {
    const prefix = `[${entry.level.toUpperCase()}]`;
    const payload = entry.attributes || entry.error
      ? { ...(entry.attributes || {}), ...(entry.error ? { error: entry.error } : {}) }
      : null;

    if (entry.level === "error" || entry.level === "fatal") {
      if (payload) {
        console.error(prefix, entry.message, payload);
      } else {
        console.error(prefix, entry.message);
      }
    } else if (entry.level === "warn") {
      if (payload) {
        console.warn(prefix, entry.message, payload);
      } else {
        console.warn(prefix, entry.message);
      }
    } else if (entry.level === "debug") {
      if (payload) {
        console.debug(prefix, entry.message, payload);
      } else {
        console.debug(prefix, entry.message);
      }
    } else {
      if (payload) {
        console.log(prefix, entry.message, payload);
      } else {
        console.log(prefix, entry.message);
      }
    }
  }
}

export const logger = new MobileLogger();

export function createChildLogger(bindings: LogAttributes): MobileLogger {
  return logger.child(bindings);
}

export default logger;
