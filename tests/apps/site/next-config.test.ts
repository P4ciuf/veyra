/**
 * Tests for `apps/site/next.config.ts`.
 *
 * The module is a plain configuration object; the assertions pin the settings
 * that the site build depends on (the Next 16 partial-prerender flags and the
 * Turbopack rule that compiles Tailwind CSS). `next` is imported as a type
 * only, so the module evaluates without a Next.js runtime.
 *
 * `apps/site/package.json` has no `"type": "module"`, so TypeScript resolves
 * the config as CommonJS while Vite exposes its default export; the local
 * shape below avoids depending on Next's type package from the root tests
 * project.
 */
import { describe, expect, it } from "vitest";
import nextConfigModule from "../../../apps/site/next.config.js";

/** Subset of `NextConfig` asserted by this suite. */
interface SiteNextConfig {
  cacheComponents?: boolean;
  partialPrefetching?: boolean;
  turbopack?: {
    rules?: Record<string, unknown>;
  };
  headers?: () => Promise<
    Array<{ source: string; headers: Array<{ key: string; value: string }> }>
  >;
}

const nextConfig = nextConfigModule as unknown as SiteNextConfig;

describe("next.config", () => {
  it("enables the Next 16 cache and partial-prefetch features", () => {
    expect(nextConfig.cacheComponents).toBe(true);
    expect(nextConfig.partialPrefetching).toBe(true);
  });

  it("routes CSS files through the Tailwind Turbopack loader", () => {
    const cssRule = nextConfig.turbopack?.rules?.["*.css"];

    expect(cssRule).toEqual({
      condition: { not: { path: "*.module.css" } },
      loaders: ["@tailwindcss/turbopack"],
      as: "*.css",
    });
  });

  it("sets baseline security headers on every route", async () => {
    expect(nextConfig.headers).toBeTypeOf("function");
    const rules = await nextConfig.headers?.();

    expect(rules).toHaveLength(1);
    expect(rules?.[0]?.source).toBe("/:path*");
    expect(rules?.[0]?.headers).toEqual(
      expect.arrayContaining([
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "X-Frame-Options", value: "DENY" },
      ]),
    );
  });
});
