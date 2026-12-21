import type { Metadata } from "next";
import { SiteAnalytics } from "./analytics";
import { monaPixel } from "./fonts";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { resolveSiteUrl } from "@/src/lib/metadata/site-url";

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(),
  title: "뭐갖고싶어",
  description: "받고 싶은 선물을 링크 하나로 모아 공유하세요.",
  openGraph: {
    title: "뭐갖고싶어",
    description: "받고 싶은 선물을 링크 하나로 모아 공유하세요.",
    siteName: "뭐갖고싶어",
    locale: "ko_KR",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "뭐갖고싶어",
    description: "받고 싶은 선물을 링크 하나로 모아 공유하세요.",
  },
  verification: {
    other: {
      "naver-site-verification": "fdada4b6d38597f4fc1362a2efee82da427a6dee",
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className={cn("h-full", "antialiased", monaPixel.variable, "font-sans")}>
      <body className="flex min-h-full flex-col">{children}<Toaster /><SiteAnalytics /></body>
    </html>
  );
}
