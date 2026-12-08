import { chromium, expect, test, type Page } from "@playwright/test";

const stepTitles = [
  "선물과 목표 금액을 정해요",
  "링크를 친구에게 보내요",
  "축하 메시지와 마음을 받아요",
] as const;

const viewports = [
  { name: "320px 100%", width: 320, height: 800, fontSize: null, shot: "100" },
  { name: "320px 150%", width: 320, height: 800, fontSize: "150%", shot: "150" },
  { name: "320px 200%", width: 320, height: 800, fontSize: "200%", shot: "200" },
  { name: "390px 100%", width: 390, height: 844, fontSize: null, shot: null },
  { name: "1280px 100%", width: 1280, height: 900, fontSize: null, shot: null },
] as const;

for (const viewport of viewports) {
  test(`home steps stay fully visible at ${viewport.name}`, async ({ page, baseURL }, testInfo) => {
    // 이 테스트는 직접 화면 너비(320/390/1280px)를 정해서 돌리므로 프로젝트와 상관없이 결과가 같다.
    // 같은 검사를 두 번 돌리지 않도록 desktop 프로젝트에서만 실행한다.
    test.skip(testInfo.project.name !== "desktop", "자체 viewport를 쓰는 테스트라 desktop 프로젝트에서만 실행한다");
    const defaultFontSize =
      viewport.fontSize === "150%" ? 24 : viewport.fontSize === "200%" ? 32 : null;
    const browser = defaultFontSize
      ? await chromium.launch({
          args: [`--blink-settings=defaultFontSize=${defaultFontSize}`],
        })
      : null;
    const activePage: Page = browser
      ? await browser.newPage({
          viewport: { width: viewport.width, height: viewport.height },
          deviceScaleFactor: 1,
        })
      : page;

    try {
      if (!browser) {
        await activePage.setViewportSize({ width: viewport.width, height: viewport.height });
      }
      await activePage.goto(browser ? `${baseURL}/` : "/");
      await expect(activePage.getByText(/위시리스트를 만드는 사람만 로그인하면 돼요/))
        .toBeVisible();
      const guide = activePage.getByRole("region", { name: "생일 펀딩 만드는 법" });
      const list = guide.getByRole("list");
      await expect(list.getByRole("heading")).toHaveText([...stepTitles]);
      await expect(guide.getByText(/실제 입금 내역은 생일자가 계좌에서 직접 확인해요/))
        .toBeVisible();
      const exampleLink = guide.getByRole("link", { name: "생일 펀딩 예시 보기" });
      await expect(exampleLink).toHaveAttribute("href", "/sample");

      const measured = await list.evaluate((element) => {
        const textPieces = (node: Element) => {
          const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
          const pieces: Text[] = [];
          let current = walker.nextNode();
          while (current) {
            pieces.push(current as Text);
            current = walker.nextNode();
          }
          return pieces;
        };

        const linesOf = (node: Element) => {
          const pieces = textPieces(node);
          const text = pieces.map((piece) => piece.textContent ?? "").join("");
          if (pieces.length === 0 || text.length === 0) {
            return [text.trim()];
          }
          const range = document.createRange();
          const fontSize = Number.parseFloat(getComputedStyle(node).fontSize) || 16;
          const lines: string[] = [];
          let current = "";
          let lastTop: number | null = null;
          for (const piece of pieces) {
            const value = piece.textContent ?? "";
            for (let index = 0; index < value.length; index += 1) {
              range.setStart(piece, index);
              range.setEnd(piece, index + 1);
              const top = range.getBoundingClientRect().top;
              if (lastTop !== null && top - lastTop > fontSize * 0.6) {
                lines.push(current);
                current = "";
              }
              current += value[index] ?? "";
              lastTop = top;
            }
          }
          lines.push(current);
          return lines.map((line) => line.trim()).filter((line) => line.length > 0);
        };

        const nodes = [...element.querySelectorAll("h3, p")].map((node) => {
          const style = getComputedStyle(node);
          const pieces = textPieces(node);
          let inkRight = 0;
          const range = document.createRange();
          for (const piece of pieces) {
            const value = piece.textContent ?? "";
            for (let index = 0; index < value.length; index += 1) {
              range.setStart(piece, index);
              range.setEnd(piece, index + 1);
              inkRight = Math.max(inkRight, range.getBoundingClientRect().right);
            }
          }
          return {
            text: node.textContent?.trim() ?? "",
            lines: linesOf(node),
            scrollWidth: node.scrollWidth,
            clientWidth: node.clientWidth,
            scrollHeight: node.scrollHeight,
            clientHeight: node.clientHeight,
            right: inkRight,
            textOverflow: style.textOverflow,
            whiteSpace: style.whiteSpace,
            wordBreak: style.wordBreak,
            overflowWrap: style.overflowWrap,
            overflowX: style.overflowX,
          };
        });
        const heading = document.querySelector("h1");
        return {
          nodes,
          stepTops: [...element.children].map((step) => step.getBoundingClientRect().top),
          viewport: document.documentElement.clientWidth,
          pageOverflow:
            document.documentElement.scrollWidth - document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          headingRight: heading ? Math.round(heading.getBoundingClientRect().right) : null,
          headingFontSize: heading ? getComputedStyle(heading).fontSize : null,
        };
      });

      expect(measured.nodes).toHaveLength(stepTitles.length * 2);
      expect(new Set(measured.stepTops).size).toBe(viewport.width === 1280 ? 1 : stepTitles.length);
      for (const node of measured.nodes) {
        expect(node.textOverflow, node.text).not.toBe("ellipsis");
        expect(node.whiteSpace, node.text).not.toBe("nowrap");
        expect(node.wordBreak, node.text).toBe("keep-all");
        expect(node.overflowWrap, node.text).toBe("break-word");
        expect(node.overflowX, node.text).not.toBe("hidden");
        expect(node.scrollWidth, node.text).toBeLessThanOrEqual(node.clientWidth);
        expect(node.scrollHeight, node.text).toBeLessThanOrEqual(node.clientHeight);
        expect(node.lines.join(" "), node.text).toBe(node.text);
        expect(node.right, node.text).toBeLessThanOrEqual(measured.viewport + 1);
      }

      if (viewport.fontSize === null) {
        expect(measured.pageOverflow).toBeLessThanOrEqual(0);
      }

      if (viewport.width === 320) {
        expect(measured.scrollWidth).toBeLessThanOrEqual(measured.innerWidth);
      }

      if (viewport.width === 320 && viewport.fontSize === "150%") {
        expect(measured.headingFontSize).toBe("54px");
        expect(measured.scrollWidth).toBe(320);
      }

      if (viewport.width === 320 && viewport.fontSize === "200%") {
        expect(measured.headingFontSize).toBe("72px");
        expect(measured.scrollWidth).toBe(320);
      }

      if (viewport.shot) {
        await guide.screenshot({
          path: `test-results/home-steps-320-${viewport.shot}.png`,
        });
      }

      if (viewport.width === 390) {
        await exampleLink.click();
        await expect(activePage).toHaveURL(/\/sample$/);
      }
    } finally {
      await browser?.close();
    }
  });
}
