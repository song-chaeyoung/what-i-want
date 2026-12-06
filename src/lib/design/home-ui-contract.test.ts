import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";

const homePagePath = join(process.cwd(), "app/page.tsx");
const notFoundPath = join(process.cwd(), "app/not-found.tsx");
const errorPath = join(process.cwd(), "app/error.tsx");
const globalsPath = join(process.cwd(), "app/globals.css");
const squareCardProps = ['variant="pixel"', 'surface="paper"', 'shadow="xs"'] as const;

describe("home UI contract", () => {
  test("keeps the home page centered on a public wishlist preview", () => {
    const source = readFileSync(homePagePath, "utf8");

    expect(source).toContain("PreviewWish");
    expect(source).toContain("SampleGiftImage");
    expect(source).toContain('variant="pixel"');
    expect(source).not.toContain("GiftProgress");
    expect(source).toContain('text="SAMPLE"');
    expect(source).toContain('href="/sample"');
    expect(source).not.toContain("HOME_COPY.previewSlug");
    expect(source).not.toContain("/b/{HOME_COPY.previewSlug}");
    expect(source).not.toContain('className="pixel-board bg-[#fffdf7] p-5"');
  });

  test("puts the funding guide and progress explanation between the preview and FAQ", () => {
    const source = readFileSync(homePagePath, "utf8");
    const guideTitle = source.indexOf("생일 펀딩 만드는 법");
    const steps = source.indexOf("homeSteps.map");
    const progress = source.indexOf("‘모인 마음’과 진행률은 어떻게 계산하나요?");

    expect(source.indexOf("<PreviewWish")).toBeGreaterThan(-1);
    expect(source.indexOf("<PreviewWish")).toBeLessThan(guideTitle);
    expect(guideTitle).toBeLessThan(steps);
    expect(steps).toBeLessThan(progress);
    expect(progress).toBeLessThan(source.indexOf("자주 묻는 질문"));
  });

  test("drops decorative fake progress signals from the home page", () => {
    const source = readFileSync(homePagePath, "utf8");

    expect(source).not.toContain("homeSignals");
    expect(source).not.toContain("오늘 모인 마음");
    expect(source).not.toContain('text="LIVE"');
  });

  test("uses authenticated home CTA copy and destinations", () => {
    const source = readFileSync(homePagePath, "utf8");

    expect(source).toContain('import { auth } from "@/auth";');
    expect(source).toContain(
      'import { getOnboardingState } from "@/src/lib/onboarding/repository";',
    );
    // 페이지 본문은 기다리지 않고 CTA만 Suspense 안에서 로그인 상태를 읽는다.
    expect(source).toContain("export default function Home()");
    expect(source).toContain("const homeAccountCta = await getHomeAccountCta();");
    expect(source).toContain("const session = await auth();");
    expect(source).toContain("<HomeAccountCtaLink {...homeAccountCta} />");
    expect(source).toContain(
      '<Suspense fallback={<HomeAccountCtaLink label={HOME_COPY.cta} href="/login" />}>',
    );
    expect(source).toContain('label: HOME_COPY.cta, href: "/login"');
    expect(source).toContain(
      'label: "위시리스트 만들기 계속하기", href: "/onboarding"',
    );
    expect(source).toContain(
      'label: "내 위시리스트 관리하기", href: "/admin"',
    );
  });

  test("uses the 2px pixel shadow on home surfaces", () => {
    const source = readFileSync(homePagePath, "utf8");

    expect(source).toContain('shadow="xs"');
    expect(source).toContain('className="p-4 sm:p-5"');
    expect(source).toContain('variant="pixel"');
    expect(source).toContain('surface="paper"');
    expect(source).not.toContain("shadow-pixel-sm");
    expect(source).not.toContain("shadow-pixel-md");
    expect(source).not.toContain("shadow-pixel-lg");
    expect(source).not.toContain("pixel-board");
    expect(source).not.toContain("pixel-card");
  });

  test("shows home steps as a non-interactive sequence with a dotted connector", () => {
    const source = readFileSync(homePagePath, "utf8");
    const listStart = source.indexOf("<ol");
    const listTag = source.slice(listStart, source.indexOf(">", listStart));
    const steps = source.slice(
      source.indexOf("homeSteps.map"),
      source.indexOf("</ol>"),
    );

    expect(listTag).toContain('role="list"');
    expect(listTag).toContain("list-none");
    expect(listTag).toContain("md:grid-cols-3");
    expect(listTag).toContain("gap-3");
    expect(steps).toContain("rounded-full");
    expect(steps).toContain("border-2 border-ink");
    expect(steps).toContain("bg-yellow");
    expect(steps).toContain("text-xs");
    expect(steps).toContain("text-purple");
    expect(steps).toContain("break-keep");
    expect(steps).toContain("break-words");
    expect(steps).toContain("min-w-0 w-full");
    expect(steps).not.toContain("truncate");
    expect(steps).toContain("{index + 1}");
    expect(steps).toContain("border-dotted");
    expect(steps).toContain("border-t-2");
    expect(steps).toContain("md:block");
    expect(steps).not.toContain("border-l-2");
    expect(steps).not.toContain("text-micro");
    expect(steps).not.toContain("text-accent-main");
    expect(steps).not.toContain("shadow-");
    expect(steps).not.toContain("bg-white");
    expect(steps).not.toContain("<Link");
    expect(steps).not.toContain("<button");
    expect(steps).not.toContain("hover:");
    expect(steps).not.toContain("cursor-pointer");
  });

  test("squares the root 404 and error cards and gives them the 2px shadow", () => {
    for (const filePath of [notFoundPath, errorPath]) {
      const source = readFileSync(filePath, "utf8");

      const cardStart = source.lastIndexOf("<Card", source.indexOf("<section"));
      const cardTag = source.slice(cardStart, source.indexOf(">", cardStart));

      for (const prop of squareCardProps) {
        expect(cardTag, `${filePath} ${prop}`).toContain(prop);
      }
      expect(cardTag, filePath).toContain("w-full max-w-md space-y-4 p-6");
      expect(cardTag, filePath).not.toContain("rounded-md");
      expect(source, filePath).not.toContain("bg-white p-6");
    }
  });

  test("keeps the sticker label on the 2px pixel shadow", () => {
    const globalsCss = readFileSync(globalsPath, "utf8");
    const sticker = globalsCss.slice(globalsCss.indexOf(".sticker-label"));

    expect(sticker.slice(0, sticker.indexOf("}"))).toContain(
      "box-shadow: var(--shadow-pixel-xs);",
    );
  });
});
