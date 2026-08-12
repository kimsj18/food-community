/*
 * 설치 가능 조건을 채우기 위한 최소 서비스 워커.
 *
 * 오프라인·푸시는 이번 범위가 아니다. 그런데 Chrome 은 fetch 핸들러가 있는 서비스
 * 워커가 등록돼 있어야 beforeinstallprompt 를 쏜다 — 그게 없으면 안드로이드에서
 * 띠배너의 설치 버튼이 아무 일도 하지 않는다. 그래서 "핸들러는 있지만 아무것도
 * 가로채지 않는" 워커를 둔다.
 *
 * 캐시를 만들지 않는다는 점이 중요하다. 캐시를 붙이는 순간 배포한 새 코드가 언제
 * 사용자에게 닿는지를 따로 관리해야 하는데, 지금은 그럴 이유가 없다.
 * 오프라인을 하게 되면 이 파일이 아니라 Serwist 같은 걸 쓰는 게 맞다.
 */

// 새로 배포된 워커가 기존 탭이 닫히기를 기다리지 않고 바로 넘겨받는다.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

// 존재 자체가 목적이다. respondWith 를 부르지 않으면 브라우저가 평소대로 네트워크로 간다.
self.addEventListener('fetch', () => {})
