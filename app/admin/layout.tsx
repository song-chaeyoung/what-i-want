import { Suspense } from "react";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AdminGuideDialog } from "./admin-guide-dialog";
import { AdminToastEvents } from "./admin-toast-events";
import { AdminPageTitle, AdminShellNav } from "./admin-shell-nav";
import AdminLoading from "./loading";
import { DrizzleAdminMessagesRepository } from "@/src/lib/admin-messages/repository";
import { countUnreadAdminMessages } from "@/src/lib/admin-messages/service";
import { requireUser } from "@/src/lib/auth/require-user";
import { BRAND_NAME } from "@/src/lib/design/copy";
import { getOnboardingState } from "@/src/lib/onboarding/repository";

export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
  },
};

type AdminLayoutProps = {
  children: ReactNode;
};

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <Suspense fallback={<AdminShellSkeleton />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }: AdminLayoutProps) {
  const user = await requireUser();
  const state = await getOnboardingState(user.id);

  if (!state.isComplete) {
    redirect("/onboarding");
  }

  const unreadResult = await countUnreadAdminMessages(
    user.id,
    new DrizzleAdminMessagesRepository(),
  );
  const unreadMessageCount = unreadResult.ok ? unreadResult.count : 0;

  return (
    <div className="flex min-h-dvh bg-admin-bg font-sans text-ink-body">
      <aside className="hidden w-admin-sidebar flex-none border-r border-line bg-admin-subtle px-4 py-admin-sidebar md:block">
        <div className="px-1.5 pb-5">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} 홈`}
            className="flex items-center gap-1.5"
          >
            <Image
              src="/logo.png"
              alt=""
              width={20}
              height={20}
              style={{ imageRendering: "pixelated" }}
              unoptimized
            />
            <span className="font-pixel text-base leading-none tracking-normal text-ink-mid">
              {BRAND_NAME}
            </span>
          </Link>
          <h1 className="mt-1 text-xs font-medium text-ink-quiet">
            위시리스트 관리
          </h1>
        </div>

        <AdminShellNav
          variant="desktop"
          unreadMessageCount={unreadMessageCount}
        />

        <div className="mt-6 border-t border-line px-1.5 pt-4">
          <div className="text-caption font-semibold text-ink-hint">계정</div>
          <p className="mt-1.5 break-all text-xs font-medium text-ink-subtle">
            {user.email}
          </p>
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-12 items-center gap-3 border-b border-line bg-plain/90 px-4 py-2 shadow-header-line backdrop-blur sm:px-7 sm:py-3">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} 홈`}
            className="flex shrink-0 items-center gap-1.5 md:hidden"
          >
            <Image
              src="/logo.png"
              alt=""
              width={20}
              height={20}
              style={{ imageRendering: "pixelated" }}
              unoptimized
            />
            <span className="font-pixel text-base leading-none tracking-normal text-ink-mid">
              {BRAND_NAME}
            </span>
          </Link>
          <div className="min-w-0 flex-1">
            <div className="hidden truncate text-sm font-extrabold tracking-normal text-ink sm:text-base md:block">
              <AdminPageTitle />
            </div>
          </div>
          {state.wishlistSlug ? (
            <Link
              href={`/wishlist/${state.wishlistSlug}`}
              className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-line bg-admin-subtle px-3 text-xs font-semibold text-ink-body transition-colors hover:bg-hover-tint sm:h-9 sm:text-sm"
            >
              공개 페이지 보기
            </Link>
          ) : null}
        </header>

        <AdminShellNav unreadMessageCount={unreadMessageCount} />

        {state.wishlistSlug && state.wishlistThemeId ? (
          <AdminGuideDialog
            wishlistSlug={state.wishlistSlug}
            themeId={state.wishlistThemeId}
          />
        ) : null}

        <Suspense fallback={null}>
          <AdminToastEvents />
        </Suspense>

        <div className="w-full px-4 py-4 sm:px-7 sm:py-6">{children}</div>
      </main>
    </div>
  );
}

function AdminShellSkeleton() {
  return (
    <div className="flex min-h-dvh bg-admin-bg font-sans text-ink-body">
      <aside className="hidden w-admin-sidebar flex-none border-r border-line bg-admin-subtle px-4 py-admin-sidebar md:block">
        <div className="px-1.5 pb-5">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} 홈`}
            className="flex items-center gap-1.5"
          >
            <Image
              src="/logo.png"
              alt=""
              width={20}
              height={20}
              style={{ imageRendering: "pixelated" }}
              unoptimized
            />
            <span className="font-pixel text-base leading-none tracking-normal text-ink-mid">
              {BRAND_NAME}
            </span>
          </Link>
          <h1 className="mt-1 text-xs font-medium text-ink-quiet">
            위시리스트 관리
          </h1>
        </div>

        {/* 루트 loading 경계가 없으므로 useSearchParams를 쓰는 nav는 fallback 안에서도 따로 감싼다. */}
        <Suspense fallback={null}>
          <AdminShellNav variant="desktop" />
        </Suspense>

        <div className="mt-6 border-t border-line px-1.5 pt-4">
          <div className="text-caption font-semibold text-ink-hint">계정</div>
          <div className="mt-1.5 h-3 w-32 animate-pulse motion-reduce:animate-none rounded bg-skeleton" />
        </div>
      </aside>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex min-h-12 items-center gap-3 border-b border-line bg-plain/90 px-4 py-2 shadow-header-line backdrop-blur sm:px-7 sm:py-3">
          <Link
            href="/"
            aria-label={`${BRAND_NAME} 홈`}
            className="flex shrink-0 items-center gap-1.5 md:hidden"
          >
            <Image
              src="/logo.png"
              alt=""
              width={20}
              height={20}
              style={{ imageRendering: "pixelated" }}
              unoptimized
            />
            <span className="font-pixel text-base leading-none tracking-normal text-ink-mid">
              {BRAND_NAME}
            </span>
          </Link>
          <div className="min-w-0 flex-1">
            <div className="hidden truncate text-sm font-extrabold tracking-normal text-ink sm:text-base md:block">
              <AdminPageTitle />
            </div>
          </div>
        </header>

        <Suspense fallback={null}>
          <AdminShellNav />
        </Suspense>

        <div className="w-full px-4 py-4 sm:px-7 sm:py-6">
          <AdminLoading />
        </div>
      </main>
    </div>
  );
}
