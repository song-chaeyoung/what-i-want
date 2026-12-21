import type { Metadata, ResolvingMetadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BRAND_NAME } from "@/src/lib/design/copy";
import {
  BIRTHDAY_FUNDING_GUIDE as guide,
  type GuideSection,
} from "@/src/lib/guide/birthday-funding";
import { CopyExampleButton } from "./copy-example-button";

// 검색 대상 페이지라 로그인 상태나 DB를 읽지 않고, loading 경계도 두지 않는다. 본문이 첫 HTML에 바로 들어가야 한다.
export async function generateMetadata(
  _props: object,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const previousMetadata = await parent;

  return {
    title: guide.title,
    description: guide.description,
    alternates: {
      canonical: guide.path,
    },
    openGraph: {
      title: guide.title,
      description: guide.description,
      siteName: BRAND_NAME,
      locale: "ko_KR",
      type: "article",
      url: guide.path,
      images: previousMetadata.openGraph?.images,
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
      images: previousMetadata.twitter?.images,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default function BirthdayFundingGuidePage() {
  return (
    <main className="pixel-dot-bg min-h-dvh text-ink">
      <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 lg:py-14">
        <Link
          href="/"
          className="font-pixel text-sm tracking-normal text-accent-main hover:underline"
        >
          {BRAND_NAME}
        </Link>

        <Card
          asChild
          variant="pixel"
          surface="paper"
          shadow="lg"
          className="mt-4 p-5 sm:p-6"
        >
          <header>
            <h1 className="font-pixel break-keep wrap-anywhere text-3xl tracking-normal text-purple sm:text-4xl">
              {guide.heading}
            </h1>
            <p className="mt-3 break-keep break-words text-sm font-semibold leading-7 text-ink-soft">
              {guide.intro}
            </p>
          </header>
        </Card>

        <div className="mt-5 space-y-4">
          {guide.sections.map((section) => (
            <Card
              key={section.heading}
              asChild
              variant="pixel"
              surface="white"
              shadow="md"
              className="p-5 sm:p-6"
            >
              <section>
                <GuideSectionBody section={section} />
              </section>
            </Card>
          ))}
        </div>
      </div>

      <SiteFooter variant="full" />
    </main>
  );
}

function GuideSectionBody({ section }: { section: GuideSection }) {
  return (
    <>
      <h2 className="break-keep text-base font-black text-ink sm:text-lg">
        {section.heading}
      </h2>
      {section.paragraphs?.map((paragraph) => (
        <p
          key={paragraph}
          className="mt-3 break-keep break-words text-sm font-semibold leading-7 text-ink-soft"
        >
          {paragraph}
        </p>
      ))}
      {section.items && section.ordered ? (
        <ol role="list" className="mt-3 list-none space-y-3 p-0">
          {section.items.map((item, index) => (
            <li key={item} className="flex gap-3 text-sm font-semibold leading-7 text-ink-soft">
              <span
                aria-hidden="true"
                className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-yellow font-pixel text-xs leading-none text-purple"
              >
                {index + 1}
              </span>
              <span className="min-w-0 break-keep break-words">{item}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {section.items && !section.ordered ? (
        <ul className="mt-3 space-y-2">
          {section.items.map((item) => (
            <li key={item} className="flex gap-2 text-sm font-semibold leading-7 text-ink-soft">
              <span aria-hidden="true" className="text-accent-main">
                •
              </span>
              <span className="min-w-0 break-keep break-words">{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
      {section.examples ? (
        <div className="mt-4 grid gap-3">
          {section.examples.map((example) => (
            <Card
              key={example.label}
              asChild
              variant="pixel"
              surface="paper"
              shadow="none"
              className="p-4"
            >
              <figure>
                <figcaption className="font-pixel text-xs tracking-normal text-accent-main">
                  {example.label}
                </figcaption>
                <blockquote className="mt-2 break-keep break-words text-sm font-semibold leading-7 text-ink">
                  {example.text}
                </blockquote>
                <div className="mt-3 flex justify-end">
                  <CopyExampleButton label={example.label} text={example.text} />
                </div>
              </figure>
            </Card>
          ))}
        </div>
      ) : null}
      {section.links ? (
        <div className="mt-5 flex flex-wrap gap-3">
          {section.links.map((link, index) => (
            <Button
              key={link.href}
              asChild
              variant="cta"
              className={index === 0 ? "sm:px-6" : "bg-plain text-ink hover:bg-mint sm:px-6"}
            >
              <Link href={link.href}>
                <span className="whitespace-normal break-keep">{link.label}</span>
              </Link>
            </Button>
          ))}
        </div>
      ) : null}
    </>
  );
}
