import { signOutAction } from "@/app/login/actions";
import { requireUser } from "@/src/lib/auth/require-user";
import { getLatestSignupBirthday } from "@/src/lib/onboarding/age";
import { PUBLIC_THEME_IDS, type PublicThemeId } from "@/src/lib/wishlist/theme";
import { DrizzleSettingsRepository } from "@/src/lib/settings/repository";
import { ADMIN_COPY, WITHDRAWAL_COPY } from "@/src/lib/design/copy";
import { ACCOUNT_NUMBER_INPUT_PATTERN } from "@/src/lib/settings/account-number";
import { getSettings, type SettingsError } from "@/src/lib/settings/service";
import {
  WISHLIST_VISIBILITIES,
  type WishlistVisibility,
} from "@/src/lib/settings/types";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Card } from "@/components/ui/card";
import { Input, inputVariants } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminToastMessage } from "../admin-toast-message";
import { AccountVisibilityField } from "./account-visibility-field";
import { DeleteBankAccountForm } from "./delete-bank-account-form";
import { ResetWishlistForm } from "./reset-wishlist-form";
import { WithdrawAccountForm } from "./withdraw-account-form";
import { AdminField } from "../admin-ui";

const errorMessages: Record<SettingsError, string> = {
  settings_not_found: "먼저 온보딩을 완료해주세요.",
  display_name_required: "이름을 입력해주세요.",
  display_name_too_long: "이름은 80자 이하여야 합니다.",
  wishlist_title_required: "위시리스트 제목을 입력해주세요.",
  wishlist_title_too_long: "위시리스트 제목은 120자 이하여야 합니다.",
  invalid_slug: ADMIN_COPY.invalidSlug,
  reserved_slug: ADMIN_COPY.reservedSlug,
  duplicate_slug: ADMIN_COPY.duplicateSlug,
  invalid_birthday: "생일 날짜 형식을 확인해주세요.",
  under_minimum_age:
    "생일 기준 만 14세 미만이라 저장할 수 없어요. 태어난 연도를 확인해주세요.",
  invalid_theme: "지원하지 않는 공개 테마입니다.",
  invalid_wishlist_visibility: "지원하지 않는 공개 여부 값입니다.",
  invalid_account_visibility: ADMIN_COPY.invalidAccountVisibility,
  bank_name_required: ADMIN_COPY.bankNameRequired,
  account_holder_required: ADMIN_COPY.accountHolderRequired,
  account_number_required: ADMIN_COPY.accountNumberRequired,
  invalid_account_number: ADMIN_COPY.invalidAccountNumber,
  account_field_too_long: ADMIN_COPY.accountFieldTooLong,
  account_encryption_unavailable: ADMIN_COPY.accountEncryptionUnavailable,
};

const themeLabels: Record<PublicThemeId, string> = {
  pixel_y2k: "픽셀 Y2K",
  mono_bw: "모노 흑백",
  soft_pastel: "소프트 파스텔",
};

const wishlistVisibilityLabels: Record<WishlistVisibility, string> = {
  public: "공개",
  private: "비공개",
};

export default async function AdminSettingsPage() {
  const user = await requireUser();
  const result = await getSettings(user.id, new DrizzleSettingsRepository());

  if (!result.ok) {
    return (
      <section>
        <AdminToastMessage
          id={`admin-settings-${result.error}`}
          message={errorMessages[result.error]}
        />
      </section>
    );
  }

  const { settings } = result;

  return (
    <section className="space-y-4">
      <form action="/api/admin/settings" method="post" className="space-y-4">
        <SettingsSection
          title="프로필"
          description="공개 페이지에 보이는 기본 소개를 정리합니다."
        >
          <SettingsRow>
            <AdminField
              label="이름"
              htmlFor="displayName"
              required
              hint="80자 이내로 표시됩니다."
            >
              <Input
                id="displayName"
                name="displayName"
                type="text"
                maxLength={80}
                required
                defaultValue={settings.profile.displayName}
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField label="생일" htmlFor="birthday" hint="공개 페이지 안내에 사용됩니다.">
              <Input
                id="birthday"
                name="birthday"
                type="date"
                // 저장 실패는 공통 토스트로만 보이므로, 14세 미만 생일은 제출 전에 브라우저가 이 칸을 가리키게 한다.
                max={getLatestSignupBirthday()}
                defaultValue={settings.profile.birthday ?? ""}
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField label="소개" htmlFor="description" hint="짧게 비워두어도 됩니다.">
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={settings.profile.description ?? ""}
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection
          title="공개 페이지"
          description="방문자가 보는 주소, 제목, 테마를 관리합니다."
        >
          <SettingsRow>
            <AdminField
              label="공개 주소"
              htmlFor="wishlistSlug"
              required
              hint="영문 소문자, 숫자, 하이픈만 사용할 수 있습니다. sample은 서비스 전용 주소입니다."
            >
              <div className="flex overflow-hidden rounded-md border border-line bg-addon-bg focus-within:border-line-focus">
                <span className="inline-flex items-center border-r border-line px-3 text-sm font-semibold text-ink-subtle">
                  /wishlist/
                </span>
                <input
                  id="wishlistSlug"
                  name="wishlistSlug"
                  type="text"
                  minLength={3}
                  maxLength={32}
                  required
                  defaultValue={settings.wishlist.slug}
                  className="h-10 w-full bg-plain px-3 text-sm text-ink-body outline-none"
                />
              </div>
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField label="제목" htmlFor="wishlistTitle" required hint="120자 이내로 입력해주세요.">
              <Input
                id="wishlistTitle"
                name="wishlistTitle"
                type="text"
                maxLength={120}
                required
                defaultValue={settings.wishlist.title}
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField
              label="공개 여부"
              htmlFor="wishlistVisibility"
              required
              hint="비공개로 하면 링크가 있어도 공개 페이지가 보이지 않아요."
            >
              <select
                id="wishlistVisibility"
                name="wishlistVisibility"
                defaultValue={settings.wishlist.visibility}
                className={inputVariants({ variant: "admin" })}
              >
                {WISHLIST_VISIBILITIES.map((visibility) => (
                  <option key={visibility} value={visibility}>
                    {wishlistVisibilityLabels[visibility]}
                  </option>
                ))}
              </select>
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField label="테마" htmlFor="themeId" required hint="공개 페이지에만 적용됩니다.">
              <select
                id="themeId"
                name="themeId"
                defaultValue={settings.wishlist.themeId}
                className={inputVariants({ variant: "admin" })}
              >
                {PUBLIC_THEME_IDS.map((themeId) => (
                  <option key={themeId} value={themeId}>
                    {themeLabels[themeId]}
                  </option>
                ))}
              </select>
            </AdminField>
          </SettingsRow>
        </SettingsSection>

        <SettingsSection
          id="account-settings"
          title="계좌 안내"
          description="계좌번호는 저장 전에 암호화됩니다."
        >
          <SettingsRow>
            <AdminField label="은행" htmlFor="bankName" hint="계좌를 공개할 때 필요합니다.">
              <Input
                id="bankName"
                name="bankName"
                type="text"
                maxLength={80}
                defaultValue={settings.bankAccount?.bankName ?? ""}
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField label="예금주" htmlFor="accountHolder" hint="계좌를 공개할 때 필요합니다.">
              <Input
                id="accountHolder"
                name="accountHolder"
                type="text"
                maxLength={80}
                defaultValue={settings.bankAccount?.accountHolder ?? ""}
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AdminField
              label="계좌번호"
              htmlFor="accountNumber"
              hint="기존 계좌는 변경할 때만 다시 입력합니다."
            >
              <Input
                id="accountNumber"
                name="accountNumber"
                type="text"
                inputMode="numeric"
                pattern={ACCOUNT_NUMBER_INPUT_PATTERN}
                title={ADMIN_COPY.invalidAccountNumber}
                placeholder={
                  settings.bankAccount ? "변경할 때만 입력" : "3333-12-1234567"
                }
                variant="admin"
              />
            </AdminField>
          </SettingsRow>
          <SettingsRow>
            <AccountVisibilityField
              defaultVisibility={
                settings.bankAccount?.visibility === "hidden"
                  ? "hidden"
                  : "copy_only"
              }
              disabled={settings.bankAccount === null}
            />
          </SettingsRow>
          {settings.bankAccount ? (
            <SettingsRow>
              <ConfirmDialog
                tone="danger"
                title={ADMIN_COPY.deleteBankAccountConfirm.title}
                description={ADMIN_COPY.deleteBankAccountConfirm.description}
                confirmLabel={ADMIN_COPY.deleteBankAccountConfirm.confirm}
                pendingLabel={ADMIN_COPY.deleteBankAccountConfirm.pending}
                formId="delete-bank-account-form"
                triggerLabel={ADMIN_COPY.deleteBankAccountButton}
              />
            </SettingsRow>
          ) : null}
        </SettingsSection>

        <div className="sticky bottom-0 -mx-4 flex justify-end border-t border-line bg-admin-bg/95 px-4 py-3 backdrop-blur sm:-mx-7 sm:px-7">
          <Button type="submit" variant="admin">
            저장하기
          </Button>
        </div>
      </form>

      {settings.bankAccount ? <DeleteBankAccountForm /> : null}

      <SettingsSection
        title="새 생일 준비"
        description="지난 생일의 선물, 메시지, 모인 금액 기록을 모두 지우고 새로 시작해요. 프로필, 공개 주소, 테마, 계좌 안내는 유지돼요."
      >
        <SettingsRow>
          <ResetWishlistForm />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title="계정"
        description="현재 기기에서 로그아웃합니다."
      >
        <SettingsRow>
          <form action={signOutAction}>
            <Button type="submit" variant="admin-outline">
              로그아웃
            </Button>
          </form>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection
        title={WITHDRAWAL_COPY.sectionTitle}
        description={WITHDRAWAL_COPY.sectionDescription}
      >
        <SettingsRow>
          <ConfirmDialog
            tone="danger"
            title={WITHDRAWAL_COPY.confirm.title}
            description={WITHDRAWAL_COPY.confirm.description}
            confirmLabel={WITHDRAWAL_COPY.confirm.confirm}
            pendingLabel={WITHDRAWAL_COPY.confirm.pending}
            formId="withdraw-account-form"
            triggerLabel={WITHDRAWAL_COPY.button}
          />
        </SettingsRow>
      </SettingsSection>

      <WithdrawAccountForm />
    </section>
  );
}

function SettingsSection({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card asChild variant="admin">
      <section id={id}>
        <div className="border-b border-line px-4 py-3">
          <h3 className="text-sm font-bold tracking-normal text-ink">{title}</h3>
          <p className="mt-1 text-sm leading-6 text-ink-subtle">{description}</p>
        </div>
        <div className="divide-y divide-line">{children}</div>
      </section>
    </Card>
  );
}

function SettingsRow({ children }: { children: React.ReactNode }) {
  return <div className="px-4 py-3">{children}</div>;
}
