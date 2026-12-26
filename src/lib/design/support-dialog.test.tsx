/** @vitest-environment jsdom */

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { SiteFooter } from "@/components/site-footer";
import { FOOTER_COPY } from "@/src/lib/design/copy";

const SUPPORT_URL = "https://qr.kakaopay.com/example";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("footer support dialog", () => {
  test("shows the notice first and links out only from the dialog", () => {
    vi.stubEnv("SUPPORT_URL", SUPPORT_URL);
    render(<SiteFooter />);

    expect(document.querySelector(`a[href="${SUPPORT_URL}"]`)).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: FOOTER_COPY.supportLabel }),
    );

    expect(
      screen.getByRole("dialog", { name: FOOTER_COPY.supportTitle }),
    ).toBeTruthy();
    const link = screen.getByRole("link", { name: FOOTER_COPY.supportCta });
    expect(link.getAttribute("href")).toBe(SUPPORT_URL);
    expect(link.getAttribute("target")).toBe("_blank");
    expect(link.getAttribute("rel")).toBe("noopener noreferrer");

    fireEvent.click(link);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("closes without leaving the page", () => {
    vi.stubEnv("SUPPORT_URL", SUPPORT_URL);
    render(<SiteFooter />);

    fireEvent.click(
      screen.getByRole("button", { name: FOOTER_COPY.supportLabel }),
    );
    fireEvent.click(
      screen.getByRole("button", { name: FOOTER_COPY.supportClose }),
    );

    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test.each([
    ["the link is not configured", "", "full"],
    ["the footer is minimal", SUPPORT_URL, "minimal"],
  ] as const)("is hidden when %s", (_case, url, variant) => {
    vi.stubEnv("SUPPORT_URL", url);
    render(<SiteFooter variant={variant} />);

    expect(
      screen.queryByRole("button", { name: FOOTER_COPY.supportLabel }),
    ).toBeNull();
  });
});
