import fs from "fs";
import path from "path";

const serverIndex = path.join(process.cwd(), ".output/server/index.mjs");

if (fs.existsSync(serverIndex)) {
  let code = fs.readFileSync(serverIndex, "utf8");

  const target = `export {
  cloudflareModule as default
};`;

  const replacement = `const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' data: https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data: blob: https:; connect-src 'self' https: data: blob:; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'self';",
  "NEL": '{"max_age": 0}',
  "Report-To": '{}',
  "x-zero-retention": "enforced"
};

const secureHandler = {
  ...cloudflareModule,
  async fetch(request, env, ctx) {
    const response = await cloudflareModule.fetch(request, env, ctx);
    const newHeaders = new Headers(response.headers);
    for (const [key, val] of Object.entries(SECURITY_HEADERS)) {
      newHeaders.set(key, val);
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: newHeaders
    });
  }
};

export {
  secureHandler as default
};`;

  if (code.includes(target)) {
    code = code.replace(target, replacement);
    fs.writeFileSync(serverIndex, code, "utf8");
    console.log("Successfully injected Cloudflare Security Audit headers into .output/server/index.mjs");
  } else if (code.includes("secureHandler as default")) {
    console.log("Cloudflare Security Audit headers already injected.");
  } else {
    console.warn("Could not find default export target in .output/server/index.mjs");
  }
} else {
  console.warn("Could not find .output/server/index.mjs to inject security headers.");
}

const wranglerJson = path.join(process.cwd(), ".output/server/wrangler.json");
if (fs.existsSync(wranglerJson)) {
  let wConf = fs.readFileSync(wranglerJson, "utf8");
  wConf = wConf.replace(/"name":\s*"tanstack-start-app"/, '"name": "notes-maker"');
  fs.writeFileSync(wranglerJson, wConf, "utf8");
  console.log("Ensured .output/server/wrangler.json has name: notes-maker");
}
