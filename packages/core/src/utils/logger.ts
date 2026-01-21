/**
 * Logger utility for Antler form store.
 * Provides structured logging with different severity levels.
 */

export type LogLevel = "debug" | "info" | "warn" | "error";

export interface LogEntry {
  level: LogLevel;
  message: string;
  context?: Record<string, unknown>;
  timestamp: number;
}

export class Logger {
  private logs: LogEntry[] = [];
  private maxLogs: number = 1000;
  private minLevel: LogLevel = "warn";

  constructor(minLevel: LogLevel = "warn") {
    this.minLevel = minLevel;
  }

  /**
   * Log a debug message (lowest priority)
   */
  debug(message: string, context?: Record<string, unknown>): void {
    this.log("debug", message, context);
  }

  /**
   * Log an info message
   */
  info(message: string, context?: Record<string, unknown>): void {
    this.log("info", message, context);
  }

  /**
   * Log a warning message
   */
  warn(message: string, context?: Record<string, unknown>): void {
    this.log("warn", message, context);
  }

  /**
   * Log an error message (highest priority)
   */
  error(message: string, context?: Record<string, unknown>): void {
    this.log("error", message, context);
  }

  /**
   * Get all logged entries
   */
  getLogs(): LogEntry[] {
    return [...this.logs];
  }

  /**
   * Get logs filtered by level
   */
  getLogsByLevel(level: LogLevel): LogEntry[] {
    return this.logs.filter((log) => log.level === level);
  }

  /**
   * Clear all logs
   */
  clear(): void {
    this.logs = [];
  }

  /**
   * Set the minimum log level to record
   */
  setMinLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  /**
   * Get the current minimum log level
   */
  getMinLevel(): LogLevel {
    return this.minLevel;
  }

  /**
   * Internal logging method
   */
  private log(level: LogLevel, message: string, context?: Record<string, unknown>): void {
    const levelPriority = this.getLevelPriority(level);
    const minPriority = this.getLevelPriority(this.minLevel);

    // Only log if level is >= minLevel
    if (levelPriority < minPriority) {
      return;
    }

    const entry: LogEntry = {
      level,
      message,
      context,
      timestamp: Date.now(),
    };

    this.logs.push(entry);

    // Maintain max log size
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Also output to console in development
    this.outputToConsole(level, message, context);
  }

  /**
   * Convert log level to priority number for comparison
   */
  private getLevelPriority(level: LogLevel): number {
    const priorities: Record<LogLevel, number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };
    return priorities[level];
  }

  /**
   * Output to console with appropriate method
   */
  private outputToConsole(
    level: LogLevel,
    message: string,
    context?: Record<string, unknown>
  ): void {
    const prefix = `[Antler] ${message}`;

    switch (level) {
      case "debug":
        if (typeof console.debug === "function") {
          console.debug(prefix, context ?? "");
        }
        break;
      case "info":
        if (typeof console.info === "function") {
          console.info(prefix, context ?? "");
        }
        break;
      case "warn":
        console.warn(prefix, context ?? "");
        break;
      case "error":
        console.error(prefix, context ?? "");
        break;
    }
  }
}

/**
 * Global logger instance
 */
export const globalLogger = new Logger("warn");
