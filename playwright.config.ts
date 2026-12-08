import { defineConfig, devices } from "@playwright/test";
import {
  E2E_ACCOUNT_ENCRYPTION_SECRET,
  E2E_DATABASE_URL,
} from "./tests/support/e2e-db";

// 3000(기본 dev), 3100(dev-age-gate)과 겹치지 않도록 E2E 전용 포트를 쓴다.
const PORT = 3200;
const baseURL = `http://localhost:${PORT}`;

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./tests/global-setup.ts",
  reporter: [["html", { open: "never" }]],
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      // 친구들은 공유 링크를 주로 휴대폰으로 열기 때문에 모바일을 기본(첫 번째) 프로젝트로 둔다.
      // Pixel 7(Chromium 기반)에서 너비만 390px로 바꾼다. 실제 휴대폰 화면에 더 가깝게 하려는 선택이다. (채영님 결정, 2026-12-08)
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: { width: 390, height: 839 } },
    },
    {
      // 관리자 화면은 데스크톱에서도 쓰므로 데스크톱도 함께 확인한다.
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `pnpm dev --port ${PORT}`,
    // Next는 process.env를 .env.local보다 먼저 읽으므로 DB, 계좌 암호화 키, Auth.js 주소만 E2E 값으로 바꾼다.
    // AUTH_URL을 바꾸지 않으면 로그아웃 등 Auth.js 리다이렉트가 .env.local의 3000 포트(사용자 dev 서버)로 간다.
    // 이미 떠 있는 서버를 재사용하면 이 env가 적용되지 않으므로 재사용하지 않는다.
    // 3200 포트가 사용 중이면 엉뚱한 DB로 테스트하는 대신 Playwright가 시작 단계에서 멈춘다.
    env: {
      DATABASE_URL: E2E_DATABASE_URL,
      ACCOUNT_ENCRYPTION_SECRET: E2E_ACCOUNT_ENCRYPTION_SECRET,
      AUTH_URL: baseURL,
      // E2E 사용자는 accounts 행이 없고, 이 서버는 카카오 Admin 키도 없다.
      KAKAO_ADMIN_KEY: "",
    },
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
