export type FrontendLogLevel = "debug" | "info" | "warn" | "error";
export type LogFormat = "json" | "pretty";

const LEVEL_ORDER: Record<FrontendLogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface SlowLogThresholds {
  requestMs: number;
  databaseMs: number;
  externalApiMs: number;
}

export interface FrontendLoggerConfig {
  service: string;
  minLevel: FrontendLogLevel;
  isProduction: boolean;
  format: LogFormat;
  slow: SlowLogThresholds;
}

const DEFAULT_SLOW_THRESHOLDS: SlowLogThresholds = {
  requestMs: 1000,
  databaseMs: 500,
  externalApiMs: 2000,
};

export function readSlowLogThresholds(): SlowLogThresholds {
  return { ...DEFAULT_SLOW_THRESHOLDS };
}

export function createLoggerConfig(
  service: string,
  nodeEnv: string | undefined = process.env.NODE_ENV,
  _env?: NodeJS.ProcessEnv,
): FrontendLoggerConfig {
  const isProduction = nodeEnv === "production";
  return {
    service,
    minLevel: "info",
    isProduction,
    format: "json",
    slow: readSlowLogThresholds(),
  };
}

export function shouldLog(
  config: FrontendLoggerConfig,
  level: FrontendLogLevel,
): boolean {
  return LEVEL_ORDER[level] >= LEVEL_ORDER[config.minLevel];
}

export function formatLogLine(
  level: FrontendLogLevel,
  service: string,
  message: string,
  context: Record<string, unknown> | undefined,
  format: LogFormat = "pretty",
): string {
  const ts = new Date().toISOString();
  if (format === "json") {
    return JSON.stringify({
      ts,
      level,
      service,
      message,
      ...(context && Object.keys(context).length > 0 ? { context } : {}),
    });
  }

  const ctx =
    context && Object.keys(context).length > 0 ? ` ${JSON.stringify(context)}` : "";
  return `${ts} ${level.toUpperCase().padEnd(5)} [${service}] ${message}${ctx}`;
}

export function slowThresholdForKind(
  kind: string | undefined,
  slow: SlowLogThresholds,
): number | undefined {
  if (kind === "request") return slow.requestMs;
  if (kind === "database") return slow.databaseMs;
  if (kind === "external") return slow.externalApiMs;
  return undefined;
}
