import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { PUBLIC_WISHLIST_COPY } from "@/src/lib/design/copy";
import { PUBLIC_THEME_IDS } from "@/src/lib/wishlist/theme";

const root = process.cwd();
const globalsCssPath = join(root, "app/globals.css");
const publicThemesCssPath = join(root, "app/public-themes.css");
const publicPagePath = join(root, "app/wishlist/[slug]/page.tsx");
const publicViewPath = join(root, "components/public-wishlist-view.tsx");
const publicToastEventsPath = join(
  root,
  "components/public-wishlist-toast-events.tsx",
);
const publicBankAccountCardPath = join(
  root,
  "components/public-bank-account-card.tsx",
);
const samplePagePath = join(root, "app/sample/page.tsx");
const publicNotFoundPath = join(root, "app/wishlist/[slug]/not-found.tsx");
const legacyPublicPagePath = join(root, "app/b/[slug]/page.tsx");

describe("public theme contract", () => {
  test("imports the public theme stylesheet from global CSS", () => {
    const source = readFileSync(globalsCssPath, "utf8");

    expect(source).toContain('@import "./public-themes.css";');
  });

  test("defines public theme tokens without remote CSS imports", () => {
    expect(existsSync(publicThemesCssPath)).toBe(true);

    const source = readFileSync(publicThemesCssPath, "utf8");

    for (const themeId of PUBLIC_THEME_IDS) {
      expect(source).toContain(`[data-theme="${themeId}"]`);
    }

    expect(source).toContain(".theme-page");
    expect(source).toContain(".theme-card");
    expect(source).not.toContain(".pub-card");
    expect(source).not.toContain(".pub-card-hero");
    expect(source).not.toContain(".pub-msg");
    expect(source).toContain(".theme-btn");
    expect(source).toContain(".theme-btn-primary");
    expect(source).toContain(".theme-btn-accent");
    expect(source).not.toContain(".pub-btn");
    expect(source).toContain(".theme-pill");
    expect(source).toContain(".theme-pill-alt");
    expect(source).not.toContain(".pub-pill");
    expect(source).toContain(".theme-field");
    expect(source).toContain("background: var(--field-bg);");
    expect(source).toContain(".theme-field:focus-visible {");
    expect(source).toContain("outline: 2px solid var(--headline);");
    expect(source).toContain("outline-offset: 2px;");
    expect(source).not.toContain(".pub-" + "field");
    expect(source).toContain('.theme-page[data-theme="mono_bw"] .theme-header .theme-pill');
    expect(source).toContain('.theme-progress > [data-slot="progress-indicator"]');
    expect(source).not.toContain("pub-progress-done");
    expect(source).not.toContain("@import url(");
    expect(source).toContain("var(--font-display");
    expect(readFileSync(globalsCssPath, "utf8")).toContain("--font-display: var(--font-mona)");
  });

  test("binds the selected public theme to the public wishlist page", () => {
    const pageSource = readFileSync(publicPagePath, "utf8");
    const viewSource = readFileSync(publicViewPath, "utf8");

    expect(existsSync(legacyPublicPagePath)).toBe(false);
    expect(pageSource).toContain("wishlist={result.wishlist}");
    expect(viewSource).toContain('className="theme-page min-h-dvh"');
    expect(viewSource).toContain("data-theme={wishlist.themeId}");
    expect(viewSource).not.toContain('className="pixel-dot-bg min-h-dvh text-[#171717]"');
  });

  test("renders the public wishlist header as a full-width themed section", () => {
    const viewSource = readFileSync(publicViewPath, "utf8");

    expect(viewSource).toContain('<header className="theme-header">');
    expect(viewSource).toContain(
      'className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-12"',
    );
    expect(viewSource).toContain(
      '<section className="mx-auto w-full max-w-6xl space-y-5 px-5 py-6 sm:px-8 lg:py-8">',
    );
    expect(viewSource).toContain('className="theme-stat p-4"');
    expect(viewSource).toContain('variant="theme"');
    expect(viewSource).not.toContain("pub-card");
    expect(viewSource).not.toContain("pub-card-hero");
    expect(viewSource).not.toContain("lg:grid-cols-[0.9fr_1.1fr]");
  });

  test("keeps public card headline color on the surface ink token", () => {
    const cssSource = readFileSync(publicThemesCssPath, "utf8");

    expect(cssSource).toMatch(
      /\.theme-card\s*\{[\s\S]*?--headline:\s*var\(--ink\);/,
    );
  });

  test("keeps public participation as a server-submitted form", () => {
    const source = readFileSync(publicViewPath, "utf8");

    expect(source).toContain("submitParticipationAction.bind(null, slug)");
    expect(source).toContain('name="wishItemId"');
    expect(source).toContain('name="amount"');
    expect(source).toContain('name="senderName"');
    expect(source).toContain('name="body"');
    expect(source).not.toContain("preventDefault()");
    expect(source).not.toContain("window.open");
  });

  test("keeps the public page focused on gift-card participation UI", () => {
    const source = readFileSync(publicViewPath, "utf8");
    const toastSource = readFileSync(publicToastEventsPath, "utf8");
    const cardSource = readFileSync(publicBankAccountCardPath, "utf8");

    expect(source).toContain("gift-card-shell");
    expect(source).toContain("gift-image-stage");
    expect(source).toContain("gift-progress-panel");
    expect(source).toContain("send-heart-section");
    expect(`${source}\n${toastSource}\n${cardSource}`).toContain(
      "soft-bank-card",
    );
    expect(PUBLIC_WISHLIST_COPY.participationTitle).toBe("마음 보내기");
    expect(source).toContain("PUBLIC_WISHLIST_COPY.participationTitle");
    expect(source).toContain("선물 링크 보기");
    expect(source).toContain("PUBLIC_WISHLIST_COPY.noTargetAmount");
    expect(source).not.toContain("pub-progress-done");
    expect(source).toContain(
      'className="border-t-2 border-(--divider-color) p-4 text-center text-sm font-semibold text-(--ink-muted)"',
    );
    expect(source).not.toContain("statusFilter");
  });

  test("reuses the public wishlist view for the sample page in demo mode", () => {
    const source = readFileSync(samplePagePath, "utf8");

    expect(source).toContain("PublicWishlistView");
    expect(source).toContain("demo");
    expect(source).not.toContain("Drizzle");
  });

  test("uses public theme primitives on the public not-found page", () => {
    const source = readFileSync(publicNotFoundPath, "utf8");

    expect(source).toContain("theme-page");
    expect(source).toContain('variant="theme"');
    expect(source).not.toContain("pub-card");
    expect(source).not.toContain("pixel-dot-bg");
  });
});
