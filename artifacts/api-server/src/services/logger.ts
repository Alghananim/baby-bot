import { randomUUID } from "crypto";

export type LogLevel = "debug" | "info" | "warn" | "error" | "fatal";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  correlationId?: string;
  service: string;
  context?: Record<string, unknown>;
}

const LOG_LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
  fatal: 4,
};

const MIN_LEVEL = LOG_LEVELS[(process.env.LOG_LEVEL as LogLevel) ?? "info"];

function emit(entry: LogEntry): void {
  if (LOG_LEVELS[entry.level] < MIN_LEVEL) return;
  const output = JSON.stringify(entry);
  if (entry.level === "error" || entry.level === "fatal") {
    process.stderr.write(output + "\n");
  } else {
    process.stdout.write(output + "\n");
  }
}

export class Logger {
  private service: string;
  private defaultContext: Record<string, unknown>;

  constructor(service: string, defaultContext: Record<string, unknown> = {}) {
    this.service = service;
    this.defaultContext = defaultContext;
  }

  private log(level: LogLevel, message: string, context?: Record<string, unknown>, correlationId?: string): void {
    emit({
      timestamp: new Date().toISOString(),
      level,
      message,
      service: this.service,
      correlationId,
      context: { ...this.defaultContext, ...context },
    });
  }

  debug(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log("debug", message, context, correlationId);
  }

  info(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log("info", message, context, correlationId);
  }

  warn(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log("warn", message, context, correlationId);
  }

  error(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log("error", message, context, correlationId);
  }

  fatal(message: string, context?: Record<string, unknown>, correlationId?: string): void {
    this.log("fatal", message, context, correlationId);
  }

  child(context: Record<string, unknown>): Logger {
    return new Logger(this.service, { ...this.defaultContext, ...context });
  }
}

export function generateCorrelationId(): string {
  return randomUUID().slice(0, 12);
}

export const rootLogger = new Logger("api-server");
