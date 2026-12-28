import type { NextConfig } from "next";
import { parseEnv } from "./src/env/schema";

// Stops dev, build and start on a bad environment.
parseEnv(process.env);

const isDev = process.env.NODE_ENV === "development";

const contentSecurityPolicy = [
  "default-src 'self'",
  // Static pages can't carry a nonce, so inline scripts are allowed.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "form-action 'self' https://github.com",
  "frame-ancestors 'none'",
  "base-uri 'none'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Room for a photo and the rest of its form.
    serverActions: { bodySizeLimit: "1.5mb" },
  },
  serverExternalPackages: ["@electric-sql/pglite"],
  // The local database is never opened on a deployed server.
  outputFileTracingExcludes: { "*": ["node_modules/@electric-sql/**"] },
  headers: async () => [
    {
      source: "/:path*",
      headers: [
        { key: "Content-Security-Policy", value: contentSecurityPolicy },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      ],
    },
  ],
};

export default nextConfig;
