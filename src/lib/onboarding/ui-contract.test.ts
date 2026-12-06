import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { inputVariants } from "@/components/ui/input";
import { textareaVariants } from "@/components/ui/textarea";

const root = process.cwd();
const pagePath = join(root, "app/onboarding/page.tsx");
const birthdayPickerPath = join(root, "app/onboarding/birthday-picker.tsx");
const submitButtonPath = join(root, "app/onboarding/submit-button.tsx");
const textLogoPath = join(root, "components/text-logo.tsx");

function readSource(path: string) {
  return readFileSync(path, "utf8").replaceAll("\r\n", "\n");
}

describe("onboarding UI contract", () => {
  test("renders the client birthday picker inside the existing server form", () => {
    const source = readSource(pagePath);

    expect(source).toContain('import { BirthdayPicker } from "./birthday-picker";');
    expect(source).toContain('import { ONBOARDING_FORM_ID } from "./form-id";');
    expect(source).toContain("id={ONBOARDING_FORM_ID}");
    expect(source).toContain('action="/api/onboarding"');
    expect(source).toContain('method="post"');
    expect(source).toContain('name="displayName"');
    expect(source).toContain('name="birthday"');
    expect(source).toContain('name="description"');
    expect(source).toContain("<BirthdayPicker");
  });

  test("does not keep the native date input on the server page", () => {
    const source = readSource(pagePath);

    expect(source).not.toContain('type="date"');
  });

  test("uses the pixel brand shell with calm form fields", () => {
    const source = readSource(pagePath);
    const textLogoSource = readSource(textLogoPath);

    expect(source).toContain('className="pixel-dot-bg min-h-dvh');
    expect(source).toContain('import { TextLogo } from "@/components/text-logo";');
    expect(source).toContain("<TextLogo");
    expect(textLogoSource).toContain('src="/logo.png"');
    expect(source).toContain("font-pixel");
    expect(source).toContain('variant="pixel"');
    expect(source).toContain('surface="paper"');
    expect(source).toContain('shadow="lg"');
    expect(source).toContain("text-ink-subtle");
    expect(source).toContain('variant="onboarding"');
    expect(inputVariants({ variant: "onboarding" })).toContain("focus:border-line-focus");
    expect(inputVariants({ variant: "onboarding" })).toContain("placeholder:text-ink-placeholder");
    expect(textareaVariants({ variant: "onboarding" })).toContain("focus:border-line-focus");
    expect(source).not.toContain("bg-[#f7f5f0]");
  });

  test("posts birthday through a client picker hidden input", () => {
    expect(existsSync(birthdayPickerPath)).toBe(true);

    const source = readSource(birthdayPickerPath);

    expect(source).toContain('"use client";');
    expect(source).toContain('import { Calendar } from "@/components/ui/calendar";');
    expect(source).toContain('import { Button } from "@/components/ui/button";');
    expect(source).toContain('import { CalendarIcon } from "lucide-react";');
    expect(source).toContain('import { format } from "date-fns";');
    expect(source).toContain("<Popover");
    expect(source).toContain('mode="single"');
    expect(source).toContain("selected={selected}");
    expect(source).toContain("onSelect={handleSelect}");
    expect(source).toContain('type="hidden"');
    expect(source).toContain('name={name}');
    expect(source).toContain('format(selected, "yyyy-MM-dd")');
  });

  test("uses calm date picker trigger and calendar popover styles", () => {
    const source = readSource(birthdayPickerPath);

    expect(source).toContain(
      "h-11 w-full justify-between rounded-md border border-line bg-plain px-3 text-sm text-ink hover:bg-hover-faint",
    );
    expect(source).toContain('!selected && "text-ink-hint"');
    expect(source).toContain(
      'className="w-auto rounded-md border border-line bg-plain p-3 shadow-xs"',
    );
    expect(source).toContain('labelYearDropdown: () => "연도 선택"');
    expect(source).toContain('labelMonthDropdown: () => "월 선택"');
    expect(source).toContain('labelPrevious: () => "이전 달"');
    expect(source).toContain('labelNext: () => "다음 달"');
    expect(source).toContain("startMonth={new Date(1900, 0)}");
    expect(source).toContain("endMonth={kstToday}");
    expect(source).toContain("disabled={{ after: kstToday }}");
    expect(source).toContain(
      'import { getKstDateKey } from "@/src/lib/public-wishlist/birthday";',
    );
    expect(source).toContain("classNames={{");
    expect(source).toContain('caption_label: "text-sm font-semibold text-ink"');
    expect(source).toContain("day_button:");
    expect(source).toContain("rounded-md text-sm text-ink hover:bg-hover-tint");
    expect(source).toContain("생일을 선택하세요");
    expect(source).toContain("선택 해제");
    expect(source).not.toContain('border-[#d1d5db]');
    expect(source).not.toContain('text-[#6b7280]');
    expect(source).not.toContain('text-[#4b5563]');
  });

  test("points the birthday label at the visible picker trigger", () => {
    const source = readSource(birthdayPickerPath);

    expect(source).toContain(
      '<input ref={inputRef} name={name} type="hidden" value={birthdayValue} readOnly />',
    );
    expect(source).not.toContain('<input id={id} name={name} type="hidden"');
    expect(source).toContain(
      `<Button
            id={id}
            type="button"`,
    );
  });

  test("maps invalid birthday validation errors", () => {
    const source = readSource(pagePath);

    expect(source).toContain("invalid_birthday");
  });

  test("requires a 14-or-older confirmation and maps age errors", () => {
    const source = readSource(pagePath);

    expect(source).toContain('name="ageConfirmed"');
    expect(source).toContain('type="checkbox"');
    expect(source).toContain("age_confirmation_required");
  });

  test("warns about an under-14 birthday before submitting", () => {
    const source = readSource(birthdayPickerPath);

    expect(source).toContain(
      'import { isUnderMinimumSignupAge } from "@/src/lib/onboarding/age";',
    );
    expect(source).toContain('role="alert"');
    expect(source).toContain("태어난 연도로");
  });

  test("confirms before submitting an under-14 birthday from the server form", () => {
    const source = readSource(birthdayPickerPath);

    expect(source).toContain("const form = inputRef.current?.form;");
    expect(source).toContain('form.addEventListener("submit", confirmUnderMinimumAge);');
    expect(source).toContain("event.preventDefault();");
    expect(source).toContain("<ConfirmDialog");
    expect(source).toContain('tone="danger"');
    expect(source).toContain("open={confirmOpen}");
    expect(source).toContain("onOpenChange={handleConfirmOpenChange}");
    expect(source).toContain('import { ONBOARDING_FORM_ID } from "./form-id";');
    expect(source).toContain("formId={ONBOARDING_FORM_ID}");
    expect(source).toContain("underAgeConfirmTitle(birthYear)");
    expect(source).toContain('select[aria-label="연도 선택"]');
    expect(source).not.toContain(["window", "confirm"].join("."));
  });

  test("locks the submit button and relabels it while the form is pending", () => {
    expect(existsSync(submitButtonPath)).toBe(true);

    const source = readSource(submitButtonPath);
    const pageSource = readSource(pagePath);

    expect(source).toMatch(/^"use client";/);
    expect(source).not.toContain("useFormStatus");
    expect(source).not.toContain("aria-disabled");
    expect(source).toContain("const [nativePending, setNativePending] = useState(false);");
    expect(source).toContain("disabled={nativePending}");
    expect(source).toContain('variant="cta"');
    expect(source).toContain("h-12 w-full px-4 py-0 disabled:opacity-100");
    expect(source).toContain('nativePending ? "만드는 중…" : "위시리스트 만들기"');
    expect(source).toContain("if (event.defaultPrevented)");
    expect(source).toContain("if (locked)");
    expect(source).toContain("event.preventDefault();");
    expect(source).toContain("window.setTimeout(() => setNativePending(true), 0)");
    expect(source).toContain('window.addEventListener("pageshow", onPageShow)');
    expect(source).toContain("if (!event.persisted)");
    expect(source).not.toContain("iframe");
    expect(source).not.toContain("location.assign");
    expect(source).not.toContain("form.target");
    expect(source).not.toContain("animate-spin");
    expect(source).not.toContain("Loader");
    expect(pageSource).toContain('import { OnboardingSubmitButton } from "./submit-button";');
    expect(pageSource).toContain("<OnboardingSubmitButton />");
    expect(pageSource).toContain('action="/api/onboarding"');
    expect(pageSource).toContain('method="post"');
  });

  test("does not ask users to enter a public slug", () => {
    const source = readSource(pagePath);

    expect(source).not.toContain('name="slug"');
    expect(source).not.toContain('htmlFor="slug"');
  });
});
