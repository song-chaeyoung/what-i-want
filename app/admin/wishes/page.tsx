import { Plus } from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/src/lib/auth/require-user";
import { ADMIN_COPY } from "@/src/lib/design/copy";
import { DrizzleWishRepository } from "@/src/lib/wishes/repository";
import { listWishes } from "@/src/lib/wishes/service";
import type { WishItemRecord } from "@/src/lib/wishes/types";
import {
  getDisplayedWishStatus,
  getWishFundingProgress,
  getWishStatusLabel,
  type WishStatus,
} from "@/src/lib/wish-item/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  adminCardFooterClassName,
  adminCardHoverClassName,
  Card,
} from "@/components/ui/card";
import { Input, inputVariants } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminToastMessage } from "../admin-toast-message";
import { DeleteWishForm } from "./delete-wish-form";
import { LinkAutofillButton } from "./link-autofill-button";
import {
  AdminField,
  AdminMetric,
  AdminMetricGroup,
  formatCurrency,
} from "../admin-ui";

type AdminWishesPageProps = {
  searchParams: Promise<{
    status?: string;
  }>;
};

const errorMessages: Record<string, string> = {
  wishlist_not_found: "먼저 온보딩을 완료해주세요.",
  wish_not_found: ADMIN_COPY.wishNotFound,
  title_required: ADMIN_COPY.wishTitleRequired,
  title_too_long: ADMIN_COPY.wishTitleTooLong,
  target_amount_required: ADMIN_COPY.wishTargetAmountRequired,
  invalid_target_amount: ADMIN_COPY.invalidWishTargetAmount,
  invalid_product_url: ADMIN_COPY.invalidWishProductUrl,
  invalid_image_url: ADMIN_COPY.invalidWishImageUrl,
  invalid_status: ADMIN_COPY.invalidWishStatus,
};

const statusOptions: WishStatus[] = ["open", "paused", "fulfilled", "hidden"];

export default async function AdminWishesPage({
  searchParams,
}: AdminWishesPageProps) {
  const user = await requireUser();
  const [params, result] = await Promise.all([
    searchParams,
    listWishes(user.id, new DrizzleWishRepository()),
  ]);

  const selectedStatus = getSelectedStatus(params.status);

  if (!result.ok) {
    return (
      <section>
        <AdminToastMessage
          id={`admin-wishes-${result.error}`}
          message={errorMessages[result.error]}
        />
      </section>
    );
  }

  const visibleItems = selectedStatus
    ? result.items.filter((item) => getItemDisplayedStatus(item) === selectedStatus)
    : result.items;
  const totalFundedAmount = result.items.reduce(
    (sum, item) => sum + item.fundedAmount,
    0,
  );
  const statusCounts: Record<WishStatus, number> = {
    open: 0,
    paused: 0,
    fulfilled: 0,
    hidden: 0,
  };
  for (const item of result.items) {
    statusCounts[getItemDisplayedStatus(item)] += 1;
  }
  const emptyStateMessage = selectedStatus
    ? `${getWishStatusLabel(selectedStatus)} 상태의 선물이 없습니다.`
    : "등록된 선물이 없습니다.";
  const emptyStateCta = selectedStatus ? "전체 선물 보기" : "선물 추가하기";
  const emptyStateHref = selectedStatus ? "/admin/wishes" : "#create-wish";

  return (
    <section className="space-y-4">
      <AdminMetricGroup>
        <AdminMetric label="총 선물" value={`${result.items.length}개`} />
        <AdminMetric label="모인 금액" value={formatCurrency(totalFundedAmount)} />
      </AdminMetricGroup>

      <nav aria-label="선물 상태 필터" className="border-b border-line">
        <div className="flex gap-4 overflow-x-auto">
          <Link
            href="/admin/wishes"
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 py-2.5 text-tab font-semibold transition-colors ${
              selectedStatus
                ? "border-transparent text-ink-hint hover:border-line-hover hover:text-ink-body"
                : "border-ink text-ink"
            }`}
          >
            전체
            <span className="text-xs font-medium text-ink-placeholder">
              {result.items.length}
            </span>
          </Link>
          {statusOptions.map((status) => (
            <Link
              key={status}
              href={`/admin/wishes?status=${status}`}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 py-2.5 text-tab font-semibold transition-colors ${
                selectedStatus === status
                  ? "border-ink text-ink"
                  : "border-transparent text-ink-hint hover:border-line-hover hover:text-ink-body"
              }`}
            >
              {getWishStatusLabel(status)}
              <span className="text-xs font-medium text-ink-placeholder">
                {statusCounts[status]}
              </span>
            </Link>
          ))}
        </div>
      </nav>

      <Card asChild variant="admin" className="group">
        <details
          id="create-wish"
          open={result.items.length === 0 && !selectedStatus}
        >
          <summary className={`flex cursor-pointer list-none items-center justify-between gap-3 p-3 text-sm font-semibold text-ink transition-colors ${adminCardHoverClassName} [&::-webkit-details-marker]:hidden`}>
            <span className="flex items-center gap-1.5">
              <Plus aria-hidden="true" className="size-4" />
              선물 추가
            </span>
            <span className="text-xs font-semibold text-ink-hint">
              <span className="group-open:hidden">펼치기</span>
              <span className="hidden group-open:inline">접기</span>
            </span>
          </summary>
          <form
            action="/api/admin/wishes"
            method="post"
            className={`grid gap-4 p-4 md:grid-cols-2 ${adminCardFooterClassName}`}
          >
            <AdminField label="선물 이름" htmlFor="create-title" required>
              <Input
                id="create-title"
                name="title"
                type="text"
                maxLength={120}
                required
                variant="admin"
              />
            </AdminField>

            <AdminField label="목표 금액" htmlFor="create-targetAmount" required>
              <Input
                id="create-targetAmount"
                name="targetAmount"
                type="number"
                min={1}
                max={2_147_483_647}
                step={1}
                required
                placeholder="45000"
                variant="admin"
              />
            </AdminField>

            <AdminField
              label="상품 링크"
              htmlFor="create-productUrl"
              hint="링크를 넣고 정보 불러오기를 누르면 이름, 이미지, 금액을 자동으로 채워요."
            >
              <div className="flex gap-2">
                <Input
                  id="create-productUrl"
                  name="productUrl"
                  type="url"
                  placeholder="https://..."
                  variant="admin"
                />
                <LinkAutofillButton />
              </div>
            </AdminField>

            <AdminField label="이미지 링크" htmlFor="create-imageUrl">
              <Input
                id="create-imageUrl"
                name="imageUrl"
                type="url"
                placeholder="https://..."
                variant="admin"
              />
            </AdminField>

            <div className="md:col-span-2">
              <AdminField label="메모" htmlFor="create-description">
                <Textarea
                  id="create-description"
                  name="description"
                  rows={3}
                  variant="admin"
                />
              </AdminField>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" variant="admin">
                추가하기
              </Button>
            </div>
          </form>
        </details>
      </Card>

      <section className="space-y-2">
        {visibleItems.length > 0 ? (
          visibleItems.map((item) => <WishItemEditor key={item.id} item={item} />)
        ) : (
          <Card variant="admin" className="p-4">
            <p className="text-sm font-semibold text-ink">{emptyStateMessage}</p>
            <p className="mt-2 text-sm leading-6 text-ink-subtle">
              {selectedStatus
                ? "다른 상태 탭으로 전환하거나 전체 목록에서 선물을 확인해주세요."
                : "위의 선물 추가 패널에서 첫 선물을 등록해주세요."}
            </p>
            <Button asChild variant="admin-outline" className="mt-4">
              <Link href={emptyStateHref}>{emptyStateCta}</Link>
            </Button>
          </Card>
        )}
      </section>
    </section>
  );
}

function WishItemEditor({ item }: { item: WishItemRecord }) {
  const progress = getWishFundingProgress(item.fundedAmount, item.targetAmount);
  const displayedStatus = getDisplayedWishStatus(item.status, progress);

  return (
    <Card asChild variant="admin" className="group">
      <details>
        <summary className={`flex cursor-pointer list-none items-start gap-3 p-3 transition-colors ${adminCardHoverClassName} [&::-webkit-details-marker]:hidden`}>
          <WishThumbnail item={item} />
          <div className="min-w-0 flex-1">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-sm font-bold tracking-normal text-ink">
                {item.title}
              </h3>
              <Badge variant="status" tone={displayedStatus}>
                <Badge variant="status-dot" tone={displayedStatus} aria-hidden="true" />
                {getWishStatusLabel(item.status, progress)}
              </Badge>
            </div>
            <p className="mt-1 text-xs text-ink-subtle">
              {formatCurrency(item.fundedAmount)} /{" "}
              {item.targetAmount ? formatCurrency(item.targetAmount) : "목표 금액 없음"}
            </p>
            <Progress
              value={progress}
              aria-label={`${item.title} 모금 진행률`}
              className="mt-2"
            />
          </div>
          <span className="shrink-0 py-1 text-xs font-semibold text-teal">
            <span className="group-open:hidden">수정</span>
            <span className="hidden group-open:inline">닫기</span>
          </span>
        </summary>

        <div className={`p-3 ${adminCardFooterClassName}`}>
          <form
            action={`/api/admin/wishes/${item.id}`}
            method="post"
            className="grid gap-4 md:grid-cols-2"
          >
            <input type="hidden" name="_method" value="patch" />
            <AdminField label="선물 이름" htmlFor={`title-${item.id}`} required>
              <Input
                id={`title-${item.id}`}
                name="title"
                type="text"
                maxLength={120}
                required
                defaultValue={item.title}
                variant="admin"
              />
            </AdminField>

            <AdminField label="상태" htmlFor={`status-${item.id}`}>
              <select
                id={`status-${item.id}`}
                name="status"
                defaultValue={item.status}
                className={inputVariants({ variant: "admin" })}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {getWishStatusLabel(status)}
                  </option>
                ))}
              </select>
            </AdminField>

            <AdminField label="목표 금액" htmlFor={`targetAmount-${item.id}`} required>
              <Input
                id={`targetAmount-${item.id}`}
                name="targetAmount"
                type="number"
                min={1}
                max={2_147_483_647}
                step={1}
                required
                defaultValue={item.targetAmount ?? ""}
                variant="admin"
              />
            </AdminField>

            <AdminField label="상품 링크" htmlFor={`productUrl-${item.id}`}>
              <div className="flex gap-2">
                <Input
                  id={`productUrl-${item.id}`}
                  name="productUrl"
                  type="url"
                  defaultValue={item.productUrl ?? ""}
                  variant="admin"
                />
                <LinkAutofillButton />
              </div>
            </AdminField>

            <AdminField label="이미지 링크" htmlFor={`imageUrl-${item.id}`}>
              <Input
                id={`imageUrl-${item.id}`}
                name="imageUrl"
                type="url"
                defaultValue={item.imageUrl ?? ""}
                variant="admin"
              />
            </AdminField>

            <div className="md:col-span-2">
              <AdminField label="메모" htmlFor={`description-${item.id}`}>
                <Textarea
                  id={`description-${item.id}`}
                  name="description"
                  rows={3}
                  defaultValue={item.description ?? ""}
                  variant="admin"
                />
              </AdminField>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" variant="admin">
                저장
              </Button>
            </div>
          </form>

          <DeleteWishForm wishId={item.id} hasAmount={item.fundedAmount > 0} />
        </div>
      </details>
    </Card>
  );
}

function WishThumbnail({ item }: { item: WishItemRecord }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-placeholder-bg bg-cover bg-center text-caption font-bold text-teal"
      style={
        item.imageUrl
          ? { backgroundImage: `url(${JSON.stringify(item.imageUrl)})` }
          : undefined
      }
    >
      {item.imageUrl ? null : "GIFT"}
    </div>
  );
}

// 필터와 탭 개수는 배지와 같은 표시 상태로 센다. 다 모은 open 선물은 "완료"에 들어간다.
function getItemDisplayedStatus(item: WishItemRecord): WishStatus {
  return getDisplayedWishStatus(
    item.status,
    getWishFundingProgress(item.fundedAmount, item.targetAmount),
  );
}

function getSelectedStatus(value: string | undefined): WishStatus | null {
  return statusOptions.find((status) => status === value) ?? null;
}

