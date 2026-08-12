import type { Metadata, Viewport } from "next";
import "./globals.css";

import { APPLE_SPLASH } from "./_pwa/apple-splash.generated";
import { InstallBanner } from "./_pwa/InstallBanner";
import { RegisterServiceWorker } from "./_pwa/RegisterServiceWorker";
import { PWA_THEME } from "./_pwa/theme";

/**
 * 아이콘은 여기서 선언하지 않는다. `app/favicon.ico` 와 `app/apple-icon.png` 는
 * Next 의 파일 컨벤션이라 <link> 가 자동으로 붙고, manifest 도 `app/manifest.ts`
 * 가 있으면 자동으로 걸린다. 둘 다 `npm run pwa:assets` 가 만든다.
 */
export const metadata: Metadata = {
  title: "구로 한 바퀴",
  description: "숨은 맛집을 찾아서",
  applicationName: "구로 한 바퀴",
  appleWebApp: {
    // iOS 는 이 값이 있어야 홈 화면에서 열 때 사파리 UI 없이 뜨고, 스플래시도 그린다.
    capable: true,
    // 홈 화면 아이콘 밑에 붙는 이름. 길면 iOS 가 잘라서 manifest 의 short_name 과 맞췄다.
    title: "구로한바퀴",
    statusBarStyle: "default",
    startupImage: APPLE_SPLASH,
  },
};

export const viewport: Viewport = {
  themeColor: PWA_THEME,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="h-full antialiased">
      <head>
        <link
          rel="preload"
          href="/fonts/PretendardVariable.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>
      <body className="min-h-full flex flex-col">
        {children}
        <InstallBanner />
        <RegisterServiceWorker />
      </body>
    </html>
  );
}
