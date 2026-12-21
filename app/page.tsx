import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { WithdrawnToast } from "@/components/withdrawn-toast";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { auth } from "@/auth";
import { HOME_COPY, HOME_FAQ } from "@/src/lib/design/copy";
import { getOnboardingState } from "@/src/lib/onboarding/repository";

const homeTitle = "생일 선물 펀딩 · 위시리스트 | 뭐갖고싶어";
const homeDescription =
  "친구들과 함께하는 생일 선물 펀딩. 받고 싶은 선물과 목표 금액을 정해 링크로 공유하세요. 친구들은 로그인 없이 축하 메시지를 남기고, 안내된 계좌로 직접 송금할 수 있어요.";

export const metadata: Metadata = {
  title: homeTitle,
  description: homeDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    siteName: "뭐갖고싶어",
    locale: "ko_KR",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const previewWishes = [
  {
    label: "제일 갖고 싶어요",
    title: "무선 헤드폰",
    amount: "45,000원",
    color: "var(--tint-mint)",
    progress: 72,
    imageTone: "mint",
  },
  {
    label: "마음 모으는 중",
    title: "생일 케이크",
    amount: "28,000원",
    color: "var(--tint-blush)",
    progress: 38,
    imageTone: "rose",
  },
] as const;

const homeSteps = [
  {
    title: "선물과 목표 금액을 정해요",
    description:
      "카카오나 Google 계정으로 로그인해 위시리스트를 만들고, 받고 싶은 선물과 목표 금액을 담아요. 계좌로 받고 싶다면 설정에서 계좌 안내를 등록해요.",
  },
  {
    title: "링크를 친구에게 보내요",
    description:
      "관리 화면의 ‘내 공개 주소’에서 위시리스트 링크를 복사해 친구에게 보내요. 카카오톡 단체방에도 공유할 수 있어요.",
  },
  {
    title: "축하 메시지와 마음을 받아요",
    description:
      "친구는 링크를 열어 축하 메시지만 남기거나, 선물을 골라 보탤 금액과 메시지를 남길 수 있어요. 계좌가 안내되면 친구가 그 계좌로 직접 송금해요.",
  },
] as const;

async function getHomeAccountCta(): Promise<{ label: string; href: string }> {
  const session = await auth();

  if (!session?.user?.id) {
    return { label: HOME_COPY.cta, href: "/login" };
  }

  const state = await getOnboardingState(session.user.id);

  if (!state.isComplete) {
    return { label: "위시리스트 만들기 계속하기", href: "/onboarding" };
  }

  return { label: "내 위시리스트 관리하기", href: "/admin" };
}

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

// 로그인 상태에 따라 바뀌는 CTA만 기다린다. 나머지 본문은 첫 HTML에 바로 들어가야 검색·AI 크롤러가 읽을 수 있다.
async function HomeAccountCta() {
  const homeAccountCta = await getHomeAccountCta();

  return <HomeAccountCtaLink {...homeAccountCta} />;
}

function HomeAccountCtaLink({ label, href }: { label: string; href: string }) {
  return (
    <Button asChild variant="cta" className="sm:px-6">
      <Link href={href}>
        <span className="whitespace-normal break-keep">{label}</span>
      </Link>
    </Button>
  );
}

export default function Home() {
  return (
    <main className="pixel-dot-bg min-h-dvh text-ink">
      <Suspense fallback={null}>
        <WithdrawnToast />
      </Suspense>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section className="mx-auto grid min-h-[calc(100dvh-3rem)] w-full max-w-6xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:py-12">
        <div className="space-y-6">
          <p className="sticker-label max-w-full whitespace-normal break-keep">
            {HOME_COPY.eyebrow}
          </p>
          <div className="space-y-4">
            <h1 className="font-pixel max-w-2xl break-keep wrap-anywhere text-4xl leading-tight tracking-normal text-purple sm:text-6xl">
              {HOME_COPY.headline}
            </h1>
            <p className="max-w-lg text-base font-semibold leading-7 text-ink-soft sm:text-lg sm:leading-8">
              {HOME_COPY.description}
            </p>
            <p className="max-w-lg break-keep break-words text-sm font-semibold leading-6 text-ink-soft">
              위시리스트를 만드는 사람만 로그인하면 돼요. 친구는 가입 없이 축하 메시지를 남기고, 계좌가 안내되면 직접 송금할 수 있어요.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {/* 로그인한 사용자가 기본 CTA를 눌러도 /login이 /onboarding·/admin으로 보낸다. */}
            <Suspense fallback={<HomeAccountCtaLink label={HOME_COPY.cta} href="/login" />}>
              <HomeAccountCta />
            </Suspense>
            <Button
              asChild
              variant="cta"
              className="bg-plain text-ink hover:bg-mint sm:px-6"
            >
              <Link href="/sample">
                <span className="whitespace-normal break-keep">펀딩 예시 보기</span>
              </Link>
            </Button>
          </div>
        </div>

        <Card variant="pixel" surface="paper" shadow="xs" className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-ink pb-4">
            <div className="min-w-0">
              <h2 className="font-pixel mt-1 text-2xl tracking-normal text-purple sm:text-3xl">
                민지님의 공개 위시리스트
              </h2>
            </div>
            <SignalSticker text="SAMPLE" color="var(--point)" />
          </div>

          <div className="mt-5 grid gap-4">
            {previewWishes.map((wish) => (
              <PreviewWish key={wish.title} {...wish} />
            ))}
          </div>
        </Card>
      </section>

      <section
        aria-labelledby="birthday-funding-guide"
        className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20"
      >
        <Card variant="pixel" surface="paper" shadow="xs" className="grid gap-6 p-4 sm:p-6 lg:p-8">
          <h2
            id="birthday-funding-guide"
            className="font-pixel break-keep wrap-anywhere text-2xl tracking-normal text-balance text-purple sm:text-4xl"
          >
            생일 펀딩 만드는 법
          </h2>
          <ol
            role="list"
            className="m-0 grid list-none gap-3 p-0 sm:gap-4 md:grid-cols-3"
          >
            {homeSteps.map((step, index) => (
              <li
                key={step.title}
                className="relative flex min-w-0 flex-col items-start gap-2"
              >
                {index < homeSteps.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="absolute top-4 left-10 -right-2 hidden border-t-2 border-dotted border-ink md:block"
                  />
                ) : null}
                <span
                  aria-hidden="true"
                  className="relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-yellow font-pixel text-xs leading-none text-purple"
                >
                  {index + 1}
                </span>
                <div className="min-w-0 w-full">
                  <h3 className="font-pixel break-keep break-words text-base tracking-normal text-purple">
                    {step.title}
                  </h3>
                  <p className="mt-1 break-keep break-words text-sm font-semibold leading-6 text-ink-soft">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <div className="space-y-2 border-l-2 border-purple pl-2 sm:pl-3">
            <h3 className="break-keep wrap-anywhere text-sm font-black text-purple sm:text-base">
              ‘모인 마음’과 진행률은 어떻게 계산하나요?
            </h3>
            <p className="max-w-2xl break-keep break-words text-sm font-semibold leading-6 text-ink-soft">
              ‘모인 마음’에는 친구들이 입력한 금액이 반영돼요. 선물별 진행률은 그 선물에 기록된 금액을 목표 금액과 비교해 보여줘요. 실제 입금 내역은 생일자가 계좌에서 직접 확인해요.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link
              href="/sample"
              className="max-w-full break-keep wrap-anywhere text-sm font-black text-purple underline underline-offset-4"
            >
              생일 펀딩 예시 보기
            </Link>
            <Link
              href="/guide/birthday-funding"
              className="max-w-full break-keep wrap-anywhere text-sm font-black text-purple underline underline-offset-4"
            >
              생일 펀딩 가이드 보기
            </Link>
          </div>
        </Card>
      </section>

      <section className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8 lg:pb-20">
        <p className="font-pixel text-sm tracking-normal text-accent-main">FAQ</p>
        <h2 className="font-pixel mt-2 text-3xl tracking-normal text-purple sm:text-4xl">
          자주 묻는 질문
        </h2>
        <div className="mt-6 space-y-3">
          {HOME_FAQ.map((item) => (
            <Card
              key={item.question}
              asChild
              variant="pixel"
              surface="paper"
              shadow="xs"
              className="group"
            >
              <details>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                  <span className="break-keep text-base font-black text-ink sm:text-lg">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className="font-pixel shrink-0 text-xl text-accent-main transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="border-t-2 border-ink p-4 text-sm font-semibold leading-7 text-ink-soft sm:p-5">
                  {item.answer}
                </p>
              </details>
            </Card>
          ))}
        </div>
      </section>

      <SiteFooter variant="full" />
    </main>
  );
}

function PreviewWish({
  label,
  title,
  amount,
  color,
  progress,
  imageTone,
}: {
  label: string;
  title: string;
  amount: string;
  color: string;
  progress: number;
  imageTone: "mint" | "rose";
}) {
  return (
    <Card
      asChild
      variant="pixel"
      surface="white"
      shadow="none"
      className="grid grid-cols-[88px_1fr] overflow-hidden sm:grid-cols-[112px_1fr]"
    >
      <article>
        <SampleGiftImage tone={imageTone} label={label} />
        <div className="min-w-0 p-4">
          <p className="font-pixel truncate text-xs text-accent-main">{label}</p>
          <div className="mt-2 flex flex-wrap items-start justify-between gap-2">
            <h3 className="font-pixel min-w-0 max-w-full truncate text-lg tracking-normal">
              {title}
            </h3>
            <p className="font-pixel shrink-0 text-sm">{amount}</p>
          </div>
          <Progress
            variant="pixel"
            value={progress}
            aria-label={`${title} 모금 진행률`}
            indicatorStyle={{ backgroundColor: "var(--accent-main)" }}
            className="mt-3"
          />
          <span
            className="mt-3 inline-flex max-w-full rounded-md border-2 border-ink px-2 py-1 text-caption font-black"
            style={{ backgroundColor: color }}
          >
            <span className="truncate">받고 싶은 선물</span>
          </span>
        </div>
      </article>
    </Card>
  );
}

function SampleGiftImage({
  tone,
  label,
}: {
  tone: "mint" | "rose";
  label: string;
}) {
  const background = tone === "mint" ? "var(--tint-mint)" : "var(--tint-blush)";
  const ribbon = tone === "mint" ? "var(--point)" : "var(--headline)";

  return (
    <div
      aria-label={`${label} 선물 이미지`}
      role="img"
      className="relative grid min-h-32 place-items-center border-r-2 border-ink"
      style={{ backgroundColor: background }}
    >
      <div className="relative h-16 w-16 border-2 border-ink bg-plain shadow-pixel-xs">
        <span
          className="absolute left-1/2 top-0 h-full w-3 -translate-x-1/2 border-x-2 border-ink"
          style={{ backgroundColor: ribbon }}
        />
        <span
          className="absolute left-0 top-1/2 h-3 w-full -translate-y-1/2 border-y-2 border-ink"
          style={{ backgroundColor: ribbon }}
        />
        <span className="absolute -top-5 left-2 h-5 w-5 border-2 border-ink bg-plain" />
        <span className="absolute -top-5 right-2 h-5 w-5 border-2 border-ink bg-plain" />
      </div>
    </div>
  );
}

function SignalSticker({ text, color }: { text: string; color: string }) {
  return (
    <span
      className="font-pixel inline-flex max-w-24 shrink-0 items-center justify-center rounded-md border-2 border-ink px-2 py-1 text-micro tracking-normal"
      style={{ backgroundColor: color }}
    >
      <span className="truncate">{text}</span>
    </span>
  );
}
