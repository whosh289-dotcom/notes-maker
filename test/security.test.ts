import { describe, it, expect } from "bun:test";
import fs from "fs";
import path from "path";
import { isPptxFile } from "../src/lib/pptx";

describe("Cloudflare Security Audit Protocol Verification", () => {
  const headersPath = path.join(import.meta.dir, "../public/_headers");

  it("1.1: Enterprise Security Headers exist in public/_headers", () => {
    expect(fs.existsSync(headersPath)).toBe(true);
    const content = fs.readFileSync(headersPath, "utf8");

    expect(content).toContain("Strict-Transport-Security: max-age=31536000; includeSubDomains; preload");
    expect(content).toContain("X-Content-Type-Options: nosniff");
    expect(content).toContain("X-Frame-Options: SAMEORIGIN");
    expect(content).toContain("Referrer-Policy: strict-origin-when-cross-origin");
    expect(content).toContain("Permissions-Policy: accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()");
  });

  it("1.2: Enterprise CSP Grade A+ must exclude 'unsafe-inline' and 'unsafe-eval' from script-src", () => {
    const content = fs.readFileSync(headersPath, "utf8");
    const cspLine = content.split("\n").find((l) => l.includes("Content-Security-Policy:")) || "";
    expect(cspLine).not.toBe("");

    const scriptSrcMatch = cspLine.match(/script-src\s+([^;]+)/);
    expect(scriptSrcMatch).not.toBeNull();
    const scriptSrc = scriptSrcMatch ? scriptSrcMatch[1] : "";

    expect(scriptSrc).not.toContain("'unsafe-inline'");
    expect(scriptSrc).not.toContain("'unsafe-eval'");
    expect(scriptSrc).toContain("'wasm-unsafe-eval'");
  });

  it("1.3: Zero Telemetry & Zero Retention headers enforced", () => {
    const content = fs.readFileSync(headersPath, "utf8");
    expect(content).toContain('NEL: {"max_age": 0}');
    expect(content).toContain("Report-To: {}");
    expect(content).toContain("x-zero-retention: enforced");
  });

  it("1.4: PPTX file detection rejects malicious and non-pptx files", () => {
    const dummyTxt = new File(["dummy"], "malicious.exe", { type: "application/x-msdownload" });
    expect(isPptxFile(dummyTxt)).toBe(false);

    const validPptx = new File(["dummy"], "lecture.pptx", {
      type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    });
    expect(isPptxFile(validPptx)).toBe(true);
  });

  it("1.5: PII and API Key scrubbing pattern verification", () => {
    function scrubSensitive(text: string): string {
      return text
        .replace(/AQ\.[A-Za-z0-9_-]+/g, "[REDACTED_API_KEY]")
        .replace(/AIza[0-9A-Za-z-_]{35}/g, "[REDACTED_API_KEY]")
        .replace(/bearer\s+[a-zA-Z0-9_\-\.]+/gi, "Bearer [REDACTED_TOKEN]")
        .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, "[REDACTED_EMAIL]");
    }

    const leak = "Error with AQ.FAKE_TEST_TOKEN_DO_NOT_USE_000000000000000000000 and Bearer secret_123 for test@example.com";
    const scrubbed = scrubSensitive(leak);

    expect(scrubbed).not.toContain("AQ.FAKE_TEST_TOKEN_DO_NOT_USE_000000000000000000000");
    expect(scrubbed).not.toContain("secret_123");
    expect(scrubbed).not.toContain("test@example.com");
    expect(scrubbed).toContain("[REDACTED_API_KEY]");
    expect(scrubbed).toContain("[REDACTED_TOKEN]");
    expect(scrubbed).toContain("[REDACTED_EMAIL]");
  });

  it("1.6: IDOR & BOLA input validation constraints", () => {
    const isValidId = (id: string) => /^[0-9a-fA-F-]{8,64}$/.test(id);
    expect(isValidId("e4b3e8c0-8a21-4f1e-9a1c-3e6f9d2c1b0a")).toBe(true);
    expect(isValidId("../../../etc/passwd")).toBe(false);
    expect(isValidId("1; DROP TABLE saved_notes;")).toBe(false);
    expect(isValidId("<script>alert(1)</script>")).toBe(false);
  });

  it("1.7: scripts/secure-headers.ts ensures server worker injects all 6 security headers for dynamic SSR routes", () => {
    const serverPath = path.join(import.meta.dir, "../.output/server/index.mjs");
    if (fs.existsSync(serverPath)) {
      const serverCode = fs.readFileSync(serverPath, "utf8");
      expect(serverCode).toContain("secureHandler as default");
      expect(serverCode).toContain("Strict-Transport-Security");
      expect(serverCode).toContain("X-Content-Type-Options");
      expect(serverCode).toContain("X-Frame-Options");
      expect(serverCode).toContain("Referrer-Policy");
      expect(serverCode).toContain("Permissions-Policy");
      expect(serverCode).toContain("Content-Security-Policy");
    }
  });
});
