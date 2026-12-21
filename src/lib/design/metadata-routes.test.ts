import { existsSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import robots from "../../../app/robots";
import sitemap from "../../../app/sitemap";

describe("metadata routes", () => {
  beforeEach(() => {
    vi.stubEnv("AUTH_URL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("publishes home, sample, guide, and legal pages in the sitemap", () => {
    expect(sitemap()).toEqual([
      {
        url: "https://iwantbirthdaygift.com/",
        changeFrequency: "monthly",
        priority: 1,
      },
      {
        url: "https://iwantbirthdaygift.com/sample",
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: "https://iwantbirthdaygift.com/guide/birthday-funding",
        changeFrequency: "monthly",
        priority: 0.7,
      },
      {
        url: "https://iwantbirthdaygift.com/terms",
        changeFrequency: "yearly",
        priority: 0.3,
      },
      {
        url: "https://iwantbirthdaygift.com/privacy",
        changeFrequency: "yearly",
        priority: 0.3,
      },
    ]);
  });

  test("allows search and answer crawlers while protecting operations", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

    expect(rules).toContainEqual({
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/", "/auth/"],
    });
    expect(JSON.stringify(result)).not.toContain("OAI-SearchBot");
    expect(JSON.stringify(result)).not.toContain("Claude-SearchBot");
    expect(JSON.stringify(result)).not.toContain("PerplexityBot");
  });

  test("limits training crawlers to home, sample, and the guide", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];

    expect(rules).toContainEqual({
      userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"],
      allow: ["/$", "/sample$", "/guide/birthday-funding$"],
      disallow: "/",
    });
    expect(result.sitemap).toBe(
      "https://iwantbirthdaygift.com/sitemap.xml",
    );
    expect(result.host).toBe("https://iwantbirthdaygift.com");
  });

  // loading 경계 안의 큰 본문은 첫 HTML에서 <div hidden>으로 따로 내려와 JS를 실행하지 않는 크롤러에게 숨겨진다.
  test("keeps sitemap pages outside route loading boundaries", () => {
    for (const path of [
      "app/loading.tsx",
      "app/sample/loading.tsx",
      "app/guide/loading.tsx",
      "app/guide/birthday-funding/loading.tsx",
      "app/terms/loading.tsx",
      "app/privacy/loading.tsx",
    ]) {
      expect(existsSync(join(process.cwd(), path)), path).toBe(false);
    }
  });
});
