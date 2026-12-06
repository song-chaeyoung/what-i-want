import Link from "next/link";
import { DrizzleAdminMessagesRepository } from "@/src/lib/admin-messages/repository";
import { listAdminMessages } from "@/src/lib/admin-messages/service";
import type { AdminMessageRecord } from "@/src/lib/admin-messages/types";
import { requireUser } from "@/src/lib/auth/require-user";
import { formatKstDate } from "@/src/lib/date/kst-format";
import {
  getDaysUntilBirthday,
  getKstDateKey,
} from "@/src/lib/public-wishlist/birthday";
import { getProfileGreeting } from "@/src/lib/profile/repository";
import { DrizzleWishRepository } from "@/src/lib/wishes/repository";
import { listWishes } from "@/src/lib/wishes/service";
import type { WishItemRecord } from "@/src/lib/wishes/types";
import {
  getWishFundingProgress,
  getWishStatusLabel,
} from "@/src/lib/wish-item/status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BirthdayConfetti } from "./birthday-confetti";
import { AdminToastMessage } from "./admin-toast-message";
import {
  AdminMetric,
  AdminMetricGroup,
  formatCurrency,
} from "./admin-ui";
import {
  PrivateShareNotice,
  SharePublicLinkButton,
} from "./share-public-link-button";

const errorMessages: Record<string, string> = {
  wishlist_not_found: "먼저 온보딩을 완료해주세요.",
};

export default async function AdminPage() {
  const user = await requireUser();
  const [wishesResult, messagesResult, profileGreeting] = await Promise.all([
    listWishes(user.id, new DrizzleWishRepository()),
    listAdminMessages(user.id, new DrizzleAdminMessagesRepository()),
    getProfileGreeting(user.id),
  ]);

  if (!wishesResult.ok) {
    return (
      <section>
        <AdminToastMessage
          id={`admin-dashboard-wishes-${wishesResult.error}`}
          message={errorMessages[wishesResult.error]}
        />
      </section>
    );
  }

  if (!messagesResult.ok) {
    return (
      <section>
        <AdminToastMessage
          id={`admin-dashboard-messages-${messagesResult.error}`}
          message={errorMessages[messagesResult.error]}
        />
      </section>
    );
  }

  const now = new Date();
  const isBirthday = profileGreeting?.birthday
    ? getDaysUntilBirthday(profileGreeting.birthday, now) === 0
    : false;
  const birthdayDateKey = isBirthday ? getKstDateKey(now) : null;
  const totalFundedAmount = wishesResult.items.reduce(
    (sum, item) => sum + item.fundedAmount,
    0,
  );
  const recentWishes = wishesResult.items.slice(0, 4);
  const recentMessages = messagesResult.messages.slice(0, 4);

  return (
    <section className="space-y-4">
      {profileGreeting && birthdayDateKey ? (
        <>
          <BirthdayConfetti userId={user.id} dateKey={birthdayDateKey} />
          <Card variant="admin" className="px-3.5 py-3">
            <p className="text-sm font-bold text-ink">
              생일 축하해요, {profileGreeting.displayName}님! 🎉
            </p>
          </Card>
        </>
      ) : null}
      <AdminMetricGroup>
        <AdminMetric
          label="선물"
          value={`${wishesResult.items.length}개`}
          detail="등록된 선물"
        />
        <AdminMetric
          label="메시지"
          value={`${messagesResult.messages.length}개`}
          detail="도착한 마음"
        />
        <AdminMetric
          label="모인 금액"
          value={formatCurrency(totalFundedAmount)}
          detail="전체 선물 기준"
        />
      </AdminMetricGroup>

      <Card variant="admin" className="flex flex-col gap-2 px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink-hint">내 공개 주소</p>
          <p className="mt-1 truncate text-sm font-semibold text-ink">
            /wishlist/{wishesResult.wishlist.slug}
          </p>
          <PrivateShareNotice visibility={wishesResult.wishlist.visibility} />
        </div>
        <div className="flex shrink-0 gap-2">
          <SharePublicLinkButton slug={wishesResult.wishlist.slug} />
          <Button asChild variant="admin-outline">
            <Link href={`/wishlist/${wishesResult.wishlist.slug}`}>열어 보기</Link>
          </Button>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <DashboardQueue
          title="최근 선물"
          actionHref="/admin/wishes"
          actionLabel="전체 보기"
          emptyTitle="등록된 선물이 없습니다."
          emptyDescription="첫 선물을 추가하면 운영 목록과 공개 페이지에 바로 반영됩니다."
          emptyActionHref="/admin/wishes"
          emptyActionLabel="선물 추가"
        >
          {recentWishes.map((wish) => (
            <DashboardQueueRow
              key={wish.id}
              label={wish.title}
              meta={formatWishAmount(wish)}
              statusLabel={getWishStatusLabel(
                wish.status,
                getWishFundingProgress(wish.fundedAmount, wish.targetAmount),
              )}
              value={formatKstDate(wish.updatedAt)}
            />
          ))}
        </DashboardQueue>

        <DashboardQueue
          title="최근 메시지"
          actionHref="/admin/messages"
          actionLabel="메시지함"
          emptyTitle="아직 메시지가 없습니다."
          emptyDescription="공개 페이지에서 마음이 도착하면 이곳에서 빠르게 확인합니다."
          emptyActionHref={`/wishlist/${wishesResult.wishlist.slug}`}
          emptyActionLabel="공개 페이지 보기"
        >
          {recentMessages.map((message) => (
            <DashboardQueueRow
              key={message.id}
              label={message.senderName ?? "익명"}
              meta={formatMessageMeta(message)}
              value={formatKstDate(message.createdAt)}
            />
          ))}
        </DashboardQueue>
      </div>
    </section>
  );
}

function DashboardQueue({
  title,
  actionHref,
  actionLabel,
  emptyTitle,
  emptyDescription,
  emptyActionHref,
  emptyActionLabel,
  children,
}: {
  title: string;
  actionHref: string;
  actionLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyActionHref: string;
  emptyActionLabel: string;
  children: React.ReactNode;
}) {
  const hasRows = Array.isArray(children) ? children.length > 0 : Boolean(children);

  return (
    <Card asChild variant="admin">
      <section>
        <div className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-3">
          <h3 className="text-sm font-bold tracking-normal text-ink">{title}</h3>
          <Link
            href={actionHref}
            className="text-xs font-semibold text-teal transition-colors hover:text-accent-main"
          >
            {actionLabel}
          </Link>
        </div>
        {hasRows ? (
          <div className="divide-y divide-line">{children}</div>
        ) : (
          <div className="p-4">
            <p className="text-sm font-semibold text-ink">{emptyTitle}</p>
            <p className="mt-1 text-sm leading-6 text-ink-subtle">{emptyDescription}</p>
            <Link
              href={emptyActionHref}
              className="mt-3 inline-flex h-8 items-center rounded-md border border-line bg-admin-subtle px-3 text-xs font-semibold text-ink-mid transition-colors hover:bg-hover-tint"
            >
              {emptyActionLabel}
            </Link>
          </div>
        )}
      </section>
    </Card>
  );
}

function DashboardQueueRow({
  label,
  meta,
  value,
  statusLabel,
}: {
  label: string;
  meta: string;
  value: string;
  statusLabel?: string;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-center gap-3 px-3.5 py-3">
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <p className="truncate text-sm font-semibold text-ink">{label}</p>
          {statusLabel ? (
            <span className="shrink-0 text-xs font-bold text-ink-hint">
              {statusLabel}
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 truncate text-xs text-ink-hint">{meta}</p>
      </div>
      <span className="text-xs font-semibold text-ink-placeholder">{value}</span>
    </div>
  );
}

function formatWishAmount(wish: WishItemRecord): string {
  if (!wish.targetAmount) {
    return `${formatCurrency(wish.fundedAmount)} 모임`;
  }

  return `${formatCurrency(wish.fundedAmount)} / ${formatCurrency(wish.targetAmount)}`;
}

function formatMessageMeta(message: AdminMessageRecord): string {
  const amount = message.amount ? formatCurrency(message.amount) : "금액 없음";

  return `${message.wishTitle ?? "선물 없음"} · ${amount}`;
}
