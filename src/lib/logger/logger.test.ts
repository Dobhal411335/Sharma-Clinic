import { afterEach, describe, expect, it, vi } from "vitest";

import {
  createLoggerConfig,
  formatLogLine,
  shouldLog,
  slowThresholdForKind,
} from "./logger.config";
import {
  createFrontendLogger,
  logPerformance,
  redactValue,
  REDACTED,
  sanitizeUrl,
} from "./index";

describe("frontend logger", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  it("uses info level and json format by default", () => {
    const config = createLoggerConfig("test", "production");
    expect(config.minLevel).toBe("info");
    expect(config.format).toBe("json");
    expect(shouldLog(config, "debug")).toBe(false);
    expect(shouldLog(config, "info")).toBe(true);
    expect(shouldLog(config, "warn")).toBe(true);

    const debugSpy = vi.spyOn(console, "debug").mockImplementation(() => undefined);
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);
    const log = createFrontendLogger("test", "production");
    log.debug("hidden");
    log.info("visible");
    expect(debugSpy).not.toHaveBeenCalled();
    expect(infoSpy).toHaveBeenCalled();
  });

  it("formats json when format is json", () => {
    const line = formatLogLine("info", "test", "hello", { a: 1 }, "json");
    const parsed = JSON.parse(line) as {
      level: string;
      service: string;
      message: string;
      context: { a: number };
    };
    expect(parsed.level).toBe("info");
    expect(parsed.service).toBe("test");
    expect(parsed.message).toBe("hello");
    expect(parsed.context.a).toBe(1);
  });

  it("uses default slow thresholds", () => {
    const config = createLoggerConfig("test", "development");
    expect(config.slow.requestMs).toBe(1000);
    expect(config.slow.databaseMs).toBe(500);
    expect(config.slow.externalApiMs).toBe(2000);
    expect(slowThresholdForKind("request", config.slow)).toBe(1000);
    expect(slowThresholdForKind("external", config.slow)).toBe(2000);
  });

  it("warns only when performance exceeds slow threshold", () => {
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const infoSpy = vi.spyOn(console, "info").mockImplementation(() => undefined);

    logPerformance({
      kind: "external",
      operation: "razorpay.createOrder",
      durationMs: 500,
    });
    expect(warnSpy).not.toHaveBeenCalled();
    expect(infoSpy).not.toHaveBeenCalled();

    logPerformance({
      kind: "external",
      operation: "razorpay.createOrder",
      durationMs: 2500,
    });
    expect(warnSpy).toHaveBeenCalled();
  });

  it("redacts secrets from context", () => {
    const redacted = redactValue({
      password: "secret",
      otp: "123456",
      accessToken: "tok",
      route: "/login",
    }) as Record<string, unknown>;
    expect(redacted.password).toBe(REDACTED);
    expect(redacted.otp).toBe(REDACTED);
    expect(redacted.accessToken).toBe(REDACTED);
    expect(redacted.route).toBe("/login");
  });

  it("sanitizes sensitive query params", () => {
    const path = sanitizeUrl("/auth/reset?token=abc&x=1");
    expect(path).not.toContain("abc");
    expect(decodeURIComponent(path)).toContain(REDACTED);
  });

  it("does not throw when console fails", () => {
    process.env = {
      ...originalEnv,
      LOG_LEVEL: "debug",
      NODE_ENV: "development",
    };
    vi.spyOn(console, "error").mockImplementation(() => {
      throw new Error("console down");
    });
    const log = createFrontendLogger("test", "development");
    expect(() => log.error("boom", { password: "x" })).not.toThrow();
  });
});
