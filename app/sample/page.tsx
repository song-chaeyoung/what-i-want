import type { Metadata, ResolvingMetadata } from "next";
import { PublicWishlistView } from "@/components/public-wishlist-view";
import { Card } from "@/components/ui/card";
import { PUBLIC_WISHLIST_COPY } from "@/src/lib/design/copy";
import type {
  PublicBankAccountView,
  PublicWishItemView,
  PublicWishlistRecord,
} from "@/src/lib/public-wishlist/types";
import { PUBLIC_THEME_IDS, type PublicThemeId } from "@/src/lib/wishlist/theme";

const sampleTitle = "생일 선물 펀딩 예시 | 뭐갖고싶어";
const sampleDescription =
  "생일 선물 펀딩 페이지 예시를 확인하세요. 선물 목록과 목표 금액, 모인 마음, 축하 메시지 입력 화면을 미리 볼 수 있어요.";

export async function generateMetadata(
  _props: SampleWishlistPageProps,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const previousMetadata = await parent;

  return {
    title: sampleTitle,
    description: sampleDescription,
    alternates: {
      canonical: "/sample",
    },
    openGraph: {
      title: sampleTitle,
      description: sampleDescription,
      siteName: "뭐갖고싶어",
      locale: "ko_KR",
      type: "website",
      url: "/sample",
      images: previousMetadata.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title: sampleTitle,
      description: sampleDescription,
      images: previousMetadata.twitter?.images,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

const sampleDate = new Date("2026-01-01T00:00:00+09:00");

const sampleWishlist: PublicWishlistRecord = {
  id: "sample",
  slug: "sample",
  title: "민지님의 위시리스트",
  themeId: "pixel_y2k",
  ownerBirthday: "2000-05-15",
  ownerDescription: "올해도 함께 축하해줘서 고마워요. 편하게 골라주세요!",
};

const sampleHeadphones = {
  id: "sample-headphones",
  wishlistId: "sample",
  title: "무선 헤드폰",
  description: "출퇴근길에 늘 쓰고 다닐 헤드폰이에요. 색은 크림색이 좋아요!",
  targetAmount: 45000,
  fundedAmount: 32400,
  productUrl: null,
  imageUrl: null,
  status: "open",
  sortOrder: 0,
  createdAt: sampleDate,
  updatedAt: sampleDate,
  progress: 72,
  isComplete: false,
} satisfies PublicWishItemView;

const sampleItems: PublicWishItemView[] = [
  sampleHeadphones,
  {
    id: "sample-cake",
    wishlistId: "sample",
    title: "생일 케이크",
    description: "올해는 딸기 생크림 케이크로 함께 축하해주세요.",
    targetAmount: 28000,
    fundedAmount: 10640,
    productUrl: null,
    imageUrl: null,
    status: "open",
    sortOrder: 1,
    createdAt: sampleDate,
    updatedAt: sampleDate,
    progress: 38,
    isComplete: false,
  },
];

const sampleAccount: PublicBankAccountView = {
  bankName: "민지은행",
  accountHolder: "김민지",
  accountNumber: "0000-00-0000000",
  visibility: "always_visible",
};

const sampleAmountFormat = new Intl.NumberFormat("ko-KR");
const sampleShareMessage = `얘들아, 이번 생일에 받고 싶은 [선물 이름]을 위시리스트에 담아봤어 🎂
혹시 선물을 주고 싶다면 편한 만큼만 보태줘. 축하 한마디만 남겨줘도 좋아!

[내 위시리스트 링크]`;

const sampleContent = {
  introduction: "이 페이지는 생일 선물 펀딩 예시예요. 선물, 금액, 계좌는 모두 체험용이에요.",
  participationGuide: (
    <Card
      asChild
      variant="theme"
      className="space-y-3 break-keep wrap-anywhere p-5 text-sm leading-6 text-(--ink) sm:p-6"
    >
      <section aria-labelledby="sample-participation-guide">
        <h2 id="sample-participation-guide" className="text-lg font-black text-(--headline)">
          친구가 링크를 받으면 이렇게 참여해요
        </h2>
        <p>
          민지는 <strong>{sampleHeadphones.title}</strong>을 받고 싶어서 목표 금액을{" "}
          <strong>{sampleAmountFormat.format(sampleHeadphones.targetAmount)}원</strong>으로 정했어요.
          친구들이 보태겠다고 입력한 금액은{" "}
          <strong>{sampleAmountFormat.format(sampleHeadphones.fundedAmount)}원</strong>, 진행률은{" "}
          <strong>{sampleHeadphones.progress}%</strong>예요.
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>선물에 보태고 싶다면</strong> {sampleHeadphones.title} 카드에서{" "}
            <strong>‘{PUBLIC_WISHLIST_COPY.fundCta}’</strong>를 열어 금액과 메시지를 적어 보세요.
            실제 위시리스트에서 계좌가 안내되면 친구가 그 계좌로 직접 송금해요.
          </li>
          <li>
            <strong>축하만 전하고 싶다면</strong>{" "}
            <strong>‘{PUBLIC_WISHLIST_COPY.messageFormTitle}’</strong>를 열어 한마디 적어 보세요.
            친구는 가입 없이 메시지만 남길 수 있어요.
          </li>
        </ul>
        <p>이 예시에서는 입력 화면까지 체험할 수 있어요.</p>
      </section>
    </Card>
  ),
  shareExample: (
    <Card
      asChild
      variant="theme"
      className="space-y-3 break-keep wrap-anywhere p-5 text-sm leading-6 text-(--ink) sm:p-6"
    >
      <section aria-labelledby="sample-share-message">
        <h2 id="sample-share-message" className="text-lg font-black text-(--headline)">
          단톡방 공유 문구
        </h2>
        <p>아래 문구를 복사하고 선물 이름과 내 위시리스트 링크를 바꿔 보내세요.</p>
        <blockquote className="select-text whitespace-pre-line border-l-2 border-(--point) pl-3">
          {sampleShareMessage}
        </blockquote>
      </section>
    </Card>
  ),
};

type SampleWishlistPageProps = {
  searchParams: Promise<{
    theme?: string;
  }>;
};

export default async function SampleWishlistPage({
  searchParams,
}: SampleWishlistPageProps) {
  const { theme } = await searchParams;
  const themeId = getThemeId(theme);

  return (
    <PublicWishlistView
      wishlist={{ ...sampleWishlist, themeId }}
      items={sampleItems}
      account={sampleAccount}
      demo
      demoContent={sampleContent}
    />
  );
}

function getThemeId(value: string | undefined): PublicThemeId {
  return (
    PUBLIC_THEME_IDS.find((themeId) => themeId === value) ??
    sampleWishlist.themeId
  );
}
