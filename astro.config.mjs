// 정적 생성 · 한국어는 접두어 없음 · 끝 슬래시 주소 (Docs/16-tech-architecture.md §4, Docs/14-information-architecture.md §4)
// 키 이름은 Astro 7.4.2 타입 정의(dist/types/public/config.d.ts)로 확인했다 (2026-10-29)
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { LOCALES, DEFAULT_LOCALE } from './src/config/locales.mjs';
import { RESPECT_REDUCED_MOTION } from './src/config/motion.mjs';

// OS 「애니메이션 효과」 끔(prefers-reduced-motion: reduce)을 읽지 않을 때(D-102, BI Portal DS-115와 같은 방침) —
// 모든 CSS(공용 tokens · components · 생성 journey 포함)에서 `@media (prefers-reduced-motion: reduce)` 블록을 빌드 때 뺀다.
// 원본 파일은 그대로 두므로 config/motion.mjs 의 값 하나로 되돌린다
const ignoreReducedMotion = () => ({
  postcssPlugin: 'ignore-reduced-motion',
  AtRule: {
    media(at) {
      const p = at.params.replace(/\s+/g, '');
      if (p.includes('prefers-reduced-motion:reduce')) at.remove();
      else if (p === '(prefers-reduced-motion:no-preference)') at.replaceWith(at.nodes);
    },
  },
});
ignoreReducedMotion.postcss = true;

// 대표 주소 — 공개 전에는 미리보기 주소를 넣는다. 미리보기는 /<저장소>/ 아래에서 열려 BASE_PATH 로 맞춘다
const site = process.env.SITE_URL || 'https://www.dynamics365.co.kr';
const base = process.env.BASE_PATH || '/';

export default defineConfig({
  site,
  base,
  // 대조용 빌드를 따로 둘 때만 OUT_DIR 을 준다 (Docs/_build/parity.html — 시안과 같은 주소에서 열어야 비교된다)
  outDir: process.env.OUT_DIR || './dist',
  trailingSlash: 'always',
  build: { format: 'directory' },
  i18n: {
    defaultLocale: DEFAULT_LOCALE,
    locales: LOCALES.map((l) => l.code),
    routing: { prefixDefaultLocale: false },
  },
  vite: RESPECT_REDUCED_MOTION ? {} : { css: { postcss: { plugins: [ignoreReducedMotion()] } } },
  integrations: [
    sitemap({
      i18n: { defaultLocale: DEFAULT_LOCALE, locales: Object.fromEntries(LOCALES.map((l) => [l.code, l.hreflang])) },
    }),
  ],
});
