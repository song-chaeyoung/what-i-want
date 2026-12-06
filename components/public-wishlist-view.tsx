import Link from "next/link";
import { submitParticipationAction } from "@/app/wishlist/[slug]/actions";
import { PublicAccountSection } from "@/components/public-account-section";
import { PublicParticipationSubmitButton } from "@/components/public-participation-submit-button";
import { PublicShareButton } from "@/components/public-share-button";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  BRAND_NAME,
  PUBLIC_WISHLIST_COPY,
  formatWishCount,
  getPublicParticipationNotice,
} from "@/src/lib/design/copy";
import {
  participationSubmitId,
  wishTitleId,
} from "@/src/lib/public-wishlist/account-reveal-focus";
import { formatBirthdayBadge } from "@/src/lib/public-wishlist/birthday";
import type {
  PublicBankAccountView,
  PublicWishItemView,
  PublicWishlistRecord,
} from "@/src/lib/public-wishlist/types";
import { getWishStatusLabel } from "@/src/lib/wish-item/status";

type PublicWishlistViewProps = {
  wishlist: PublicWishlistRecord;
  items: PublicWishItemView[];
  account: PublicBankAccountView | null;
  demo?: boolean;
  demoContent?: {
    introduction: string;
    participationGuide: React.ReactNode;
    shareExample: React.ReactNode;
  };
  children?: React.ReactNode;
};

export function PublicWishlistView({
  wishlist,
  items,
  account,
  demo = false,
  demoContent,
  children,
}: PublicWishlistViewProps) {
  const totalFundedAmount = items.reduce(
    (sum, item) => sum + item.fundedAmount,
    0,
  );
  const birthdayBadge = wishlist.ownerBirthday
    ? formatBirthdayBadge(wishlist.ownerBirthday)
    : null;
  const description =
    wishlist.ownerDescription?.trim() || PUBLIC_WISHLIST_COPY.description;

  return (
    <main className="theme-page min-h-dvh" data-theme={wishlist.themeId}>
      <header className="theme-header">
        <div className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 lg:py-12">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                asChild
                variant="theme"
                className="h-9 px-4 text-xs font-black sm:text-sm"
              >
                <Link href="/">{BRAND_NAME}</Link>
              </Button>
              <Badge asChild variant="theme">
                <p>birthday wishlist</p>
              </Badge>
              {birthdayBadge ? (
                <Badge asChild variant="theme-alt">
                  <p>{birthdayBadge}</p>
                </Badge>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {demo ? (
                <Badge asChild variant="theme-alt">
                  <p>SAMPLE</p>
                </Badge>
              ) : null}
              <PublicShareButton
                slug={wishlist.slug}
                title={wishlist.title}
                sampleTheme={demo ? wishlist.themeId : undefined}
              />
            </div>
          </div>
          <h1 className="theme-headline mt-5 sm:text-5xl">{wishlist.title}</h1>
          <p className="mt-5 text-base font-semibold leading-7 text-(--header-sub)">
            {description}
          </p>
          {demoContent ? (
            <p className="mt-3 break-keep wrap-anywhere text-sm font-semibold leading-6 text-(--header-sub)">
              {demoContent.introduction}
            </p>
          ) : null}

          <dl className="mt-6 grid grid-cols-2 gap-3">
            <SummaryBox
              label={PUBLIC_WISHLIST_COPY.summaryWishLabel}
              value={formatWishCount(items.length)}
            />
            <SummaryBox
              label={PUBLIC_WISHLIST_COPY.summaryFundedLabel}
              value={formatCurrency(totalFundedAmount)}
            />
          </dl>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl space-y-5 px-5 py-6 sm:px-8 lg:py-8">
        {demoContent?.participationGuide}
        {account ? <PublicAccountSection account={account} /> : null}

        <MessageOnlyForm slug={wishlist.slug} demo={demo} />

        {items.length > 0 ? (
          items.map((item, index) => (
            <PublicWishCard
              key={item.id}
              index={index}
              item={item}
              slug={wishlist.slug}
              demo={demo}
              hasAccount={account !== null}
            />
          ))
        ) : (
          <Card variant="theme" className="p-6">
            <h2 className="text-2xl font-black tracking-normal text-(--headline)">
              {PUBLIC_WISHLIST_COPY.emptyTitle}
            </h2>
            <p className="mt-3 text-sm font-semibold leading-6 text-(--ink-muted)">
              {PUBLIC_WISHLIST_COPY.emptyDescription}
            </p>
          </Card>
        )}

        {demoContent?.shareExample}
        <div className="theme-cta mt-8 flex flex-col items-center gap-4 pt-8 pb-4 text-center">
          <p className="theme-label text-xs">make your own</p>
          <Button asChild variant="theme" className="h-12 px-6 text-sm">
            <Link href="/login">{PUBLIC_WISHLIST_COPY.createMineCta}</Link>
          </Button>
        </div>
      </section>

      {children}
      <SiteFooter variant={demo ? "full" : "minimal"} />
    </main>
  );
}

function MessageOnlyForm({ slug, demo }: { slug: string; demo: boolean }) {
  return (
    <Card asChild variant="theme" className="send-heart-section">
      <details>
        <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-3 gap-y-2 p-5 [&::-webkit-details-marker]:hidden">
          <Badge variant="theme-alt">gift note</Badge>
          <span className="text-lg font-black tracking-normal text-(--headline)">
            {PUBLIC_WISHLIST_COPY.messageFormTitle}
          </span>
          <span className="w-full text-sm font-semibold text-(--ink-muted) sm:w-auto">
            {PUBLIC_WISHLIST_COPY.messageFormNote}
          </span>
        </summary>
        <form
          action={demo ? undefined : submitParticipationAction.bind(null, slug)}
          className="space-y-4 px-5 pb-5"
        >
          <input type="hidden" name="clientRequestId" value={crypto.randomUUID()} />
          <PublicField
            label={PUBLIC_WISHLIST_COPY.participationSenderLabel}
            htmlFor="message-sender"
          >
            <Input
              id="message-sender"
              name="senderName"
              type="text"
              maxLength={80}
              placeholder="이름"
              variant="theme"
            />
          </PublicField>

          <PublicField
            label={PUBLIC_WISHLIST_COPY.participationMessageLabel}
            htmlFor="message-body"
          >
            <Textarea
              id="message-body"
              name="body"
              rows={4}
              maxLength={500}
              required
              variant="theme"
            />
          </PublicField>

          <ParticipationSubmit demo={demo} />
        </form>
      </details>
    </Card>
  );
}

function ParticipationSubmit({
  demo,
  returnFocusId,
}: {
  demo: boolean;
  returnFocusId?: string;
}) {
  if (demo) {
    return (
      <div className="space-y-2">
        <Button
          type="submit"
          disabled
          variant="theme-accent"
          size="block"
          className="h-12 text-sm opacity-60"
        >
          {PUBLIC_WISHLIST_COPY.participationSubmitCta}
        </Button>
        <p className="text-xs font-semibold text-(--ink-muted)">
          샘플 페이지에서는 마음을 보낼 수 없어요.
        </p>
      </div>
    );
  }

  return (
    <PublicParticipationSubmitButton
      id={returnFocusId}
      label={PUBLIC_WISHLIST_COPY.participationSubmitCta}
    />
  );
}

function PublicWishCard({
  index,
  item,
  slug,
  demo,
  hasAccount,
}: {
  index: number;
  item: PublicWishItemView;
  slug: string;
  demo: boolean;
  hasAccount: boolean;
}) {
  const productUrl = getHttpUrl(item.productUrl);
  const imageUrl = getHttpUrl(item.imageUrl);
  const canFund = item.status === "open" && !item.isComplete;
  const participationNotice = getPublicParticipationNotice(
    item.status,
    item.progress,
  );

  return (
    <Card asChild variant="theme" className="gift-card-shell overflow-hidden">
      <article>
        <div className="grid gap-0 lg:grid-cols-[minmax(220px,280px)_1fr]">
          <div
            className={`gift-image-stage theme-fallback grid place-items-center border-b-2 border-(--divider-color) bg-cover bg-center p-5 lg:aspect-auto lg:border-r-2 lg:border-b-0 ${
              imageUrl ? "aspect-[4/3] min-h-56" : "min-h-24"
            }`}
            style={
              imageUrl
                ? { backgroundImage: `url(${JSON.stringify(imageUrl)})` }
                : undefined
            }
          >
            {!imageUrl ? <GiftFallback /> : null}
          </div>

          <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_220px]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge asChild variant="theme">
                  <p>NO. {index + 1}</p>
                </Badge>
                <p className="theme-label text-xs">
                  {getWishStatusLabel(item.status, item.progress)}
                </p>
              </div>
              <h2
                id={wishTitleId(item.id)}
                tabIndex={-1}
                className="mt-3 text-2xl font-black leading-tight tracking-normal text-(--headline) sm:text-3xl"
              >
                {item.title}
              </h2>

              {item.description ? (
                <p className="mt-4 text-sm font-semibold leading-6 text-(--ink-muted)">
                  {item.description}
                </p>
              ) : null}
            </div>

            <div className="gift-progress-panel grid content-start gap-3 border-t-2 border-(--divider-color) pt-4 lg:border-t-0 lg:border-l-2 lg:pt-0 lg:pl-5">
              <p className="theme-label text-xs">gift progress</p>
              <div>
                <p className="text-2xl font-black tracking-normal text-(--headline)">
                  {formatCurrency(item.fundedAmount)}
                </p>
                <p className="mt-1 text-xs font-black text-(--ink-muted)">
                  {item.targetAmount
                    ? `${formatCurrency(item.targetAmount)} 중`
                    : PUBLIC_WISHLIST_COPY.noTargetAmount}
                </p>
              </div>
              {item.targetAmount ? (
                <>
                  <Progress
                    variant="theme"
                    value={item.progress}
                    aria-labelledby={wishTitleId(item.id)}
                    className="mt-2"
                  />
                  <p className="text-xs font-black text-(--ink-muted)">
                    {item.progress}% {PUBLIC_WISHLIST_COPY.progressSuffix}
                  </p>
                </>
              ) : null}
              {productUrl ? (
                <Button
                  asChild
                  variant="theme-primary"
                  className="mt-2 h-11 px-4 text-sm"
                >
                  <a href={productUrl} target="_blank" rel="noreferrer">
                    선물 링크 보기
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </div>

        {canFund ? (
          <details className="send-heart-section border-t-2 border-(--divider-color)">
            <summary className="flex cursor-pointer list-none items-center justify-center gap-2 p-4 text-sm font-black text-(--accent-main) [&::-webkit-details-marker]:hidden">
              {PUBLIC_WISHLIST_COPY.fundCta}
            </summary>
            <form
              action={
                demo ? undefined : submitParticipationAction.bind(null, slug)
              }
              className="space-y-4 border-t-2 border-(--divider-color) p-5"
            >
              <p className="text-lg font-black tracking-normal text-(--headline)">
                {PUBLIC_WISHLIST_COPY.participationTitle}
              </p>
              <input type="hidden" name="wishItemId" value={item.id} />
              <input
                type="hidden"
                name="clientRequestId"
                value={crypto.randomUUID()}
              />

              <PublicField
                label={PUBLIC_WISHLIST_COPY.participationAmountLabel}
                htmlFor={`participation-amount-${item.id}`}
              >
                <Input
                  id={`participation-amount-${item.id}`}
                  name="amount"
                  type="number"
                  min={1}
                  step={1}
                  required
                  placeholder="10000"
                  variant="theme"
                />
              </PublicField>

              <PublicField
                label={PUBLIC_WISHLIST_COPY.participationSenderLabel}
                htmlFor={`participation-sender-${item.id}`}
              >
                <Input
                  id={`participation-sender-${item.id}`}
                  name="senderName"
                  type="text"
                  maxLength={80}
                  placeholder="이름"
                  variant="theme"
                />
              </PublicField>

              <PublicField
                label={PUBLIC_WISHLIST_COPY.participationMessageLabel}
                htmlFor={`participation-body-${item.id}`}
              >
                <Textarea
                  id={`participation-body-${item.id}`}
                  name="body"
                  rows={3}
                  maxLength={500}
                  required
                  variant="theme"
                />
              </PublicField>

              <p className="text-xs font-semibold text-(--ink-muted)">
                {hasAccount
                  ? PUBLIC_WISHLIST_COPY.participationTransferNote
                  : PUBLIC_WISHLIST_COPY.participationTransferNoteNoAccount}
              </p>

              <ParticipationSubmit
                demo={demo}
                returnFocusId={participationSubmitId(item.id)}
              />
            </form>
          </details>
        ) : participationNotice ? (
          <p className="border-t-2 border-(--divider-color) p-4 text-center text-sm font-semibold text-(--ink-muted)">
            {participationNotice}
          </p>
        ) : null}
      </article>
    </Card>
  );
}

function GiftFallback() {
  return (
    <>
      <div className="gm gm-pixel">
        <div className="font-pixel grid h-16 w-16 grid-cols-4 grid-rows-4 border-2 border-ink bg-plain shadow-pixel-md lg:h-28 lg:w-28">
          <div className="col-span-4 border-b-2 border-ink bg-point" />
          <div className="col-span-1 row-span-3 border-r-2 border-ink bg-blush" />
          <div className="col-span-2 row-span-3 grid place-items-center bg-mint text-micro font-black text-purple lg:text-sm">
            GIFT
          </div>
          <div className="col-span-1 row-span-3 border-l-2 border-ink bg-yellow" />
        </div>
      </div>
      <div className="gm gm-line">
        <div className="grid h-16 w-16 grid-cols-4 grid-rows-4 border-[1.5px] border-(--ink) bg-plain lg:h-28 lg:w-28">
          <div className="col-span-4 border-b-[1.5px] border-(--ink)" />
          <div className="col-span-1 row-span-3 border-r-[1.5px] border-(--ink)" />
          <div className="col-span-2 row-span-3 grid place-items-center text-micro font-black tracking-[1.6px] text-(--ink) lg:text-sm">
            GIFT
          </div>
          <div className="col-span-1 row-span-3 border-l-[1.5px] border-(--ink)" />
        </div>
      </div>
      <div className="gm gm-soft">
        <div className="grid h-16 w-16 place-items-center rounded-3xl bg-(--gift-soft-bg) lg:h-28 lg:w-28">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-plain/70 text-micro font-black text-(--gift-soft-ink) lg:h-16 lg:w-16 lg:text-sm">
            GIFT
          </span>
        </div>
      </div>
    </>
  );
}

function SummaryBox({ label, value }: { label: string; value: string }) {
  return (
    <Card variant="theme" className="theme-stat p-4">
      <dt className="theme-label text-xs">{label}</dt>
      <dd className="mt-1 text-lg font-black tracking-normal text-(--headline)">
        {value}
      </dd>
    </Card>
  );
}

function PublicField({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label htmlFor={htmlFor} className="text-sm font-black">
        {label}
      </label>
      {children}
    </div>
  );
}

function getHttpUrl(value: string | null): string | null {
  if (!value) {
    return null;
  }

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.toString()
      : null;
  } catch {
    return null;
  }
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(amount);
}
