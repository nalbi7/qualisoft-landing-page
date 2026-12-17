// OS 「애니메이션 효과」(prefers-reduced-motion: reduce) 설정을 읽을지 정하는 곳 하나 (D-102).
// false — BI Portal(DS-115)처럼 읽지 않는다. 설정을 꺼 둔 PC에서도 화면 전환 · 자동 재생 · 호버가 보통 상태와 같다.
//   CSS: astro.config.mjs 의 PostCSS 플러그인이 `@media (prefers-reduced-motion: reduce)` 블록을 빌드에서 뺀다.
//   JS : 스크립트는 matchMedia(STILL_QUERY) 로 묻는다 — false 면 늘 「안 맞음」('not all').
// true 로 바꾸면 이전 동작(D-028: 움직임 줄이기면 자리 이동 · 자동 재생을 끔)으로 돌아간다.
export const RESPECT_REDUCED_MOTION = false;
export const STILL_QUERY = RESPECT_REDUCED_MOTION ? '(prefers-reduced-motion: reduce)' : 'not all';
