// 홈 동작 — 시안 home-2an.html 의 LOOP_JS · 제품 판 · 떠 있는 막대를 옮겼다 (BD-001).
// 움직임 줄이기 설정이면 자동 재생하지 않고 바뀌는 효과도 없다 (13-accessibility-spec §5)
import { STILL_QUERY } from '../config/motion.mjs';   // OS 움직임 줄이기를 읽을지 (D-102)
const reduce = matchMedia(STILL_QUERY).matches;
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T | null;

// ── 히어로 — 솔루션 핵심 기능 넘기기 + 훅 (D-105) ──
// 솔루션 다섯 개를 BEAT 마다 다음으로 넘기고, 훅(이름 · 아이콘 · 한 줄)도 함께 바꾼다.
// 솔루션 버튼을 누르면 그 솔루션으로 가고, 고른 버튼을 한 번 더 누르면 그 솔루션 상세로 간다 (BD-142).
// 마우스 · 초점이 영역 안에 있으면 잠시 멈추고, 나가면 고른 솔루션부터 다시 넘긴다. 정지 · 재생 버튼 (WCAG 2.2.2)
// 넘어갈 때 지금 칸들은 옆으로 빠지고 다음 칸들이 반대쪽에서 차례로 들어온다(home.css .hfeat__card, 방향은 --dir)
(() => {
  const box = byId('hfeat');
  const btn = byId<HTMLButtonElement>('hfeat-btn');
  if (!box || !btn) return;
  const tabs = [...box.querySelectorAll<HTMLButtonElement>('[data-go]')];
  const panels = [...box.querySelectorAll<HTMLElement>('.hfeat__panel')];
  const hk = byId('hook'), hkName = byId('hook-name'), hkLine = byId('hook-line'), hkIc = byId<HTMLImageElement>('hook-ic');
  const BEAT = 7000;
  let i = 0, playing = !reduce, hold = false, timer = 0;

  const paintHook = () => {
    const d = tabs[i].dataset;
    if (!hk || !hkName || !hkLine || !hkIc) return;
    hkName.textContent = d.name ?? ''; hkLine.textContent = d.line ?? ''; hkIc.src = d.icon ?? '';
    hk.style.setProperty('--hc', d.color ?? '');
  };
  // 이름 · 아이콘 · 한 줄이 흐려지며 올라가 사라지고 아래에서 들어온다
  const swapHook = () => {
    if (!hk || reduce) { paintHook(); return; }
    hk.classList.add('out');
    setTimeout(() => { paintHook(); hk.classList.remove('out'); hk.classList.add('enter'); void hk.offsetWidth; hk.classList.remove('enter'); }, 230);
  };
  // 훅 높이는 다섯 상태 중 가장 긴 것에 고정 — 넘어갈 때 아래 내용이 들썩이지 않게
  const fitHook = () => {
    if (!hk || !hkName || !hkLine) return;
    hk.style.minHeight = '';
    const keep = [hkName.textContent, hkLine.textContent];
    let h = 0;
    tabs.forEach((t) => { hkName.textContent = t.dataset.name ?? ''; hkLine.textContent = t.dataset.line ?? ''; h = Math.max(h, hk.offsetHeight); });
    [hkName.textContent, hkLine.textContent] = keep;
    hk.style.minHeight = `${h}px`;
  };
  const show = (n: number, animate = true) => {
    const from = i;
    i = (n + tabs.length) % tabs.length;
    if (animate && from !== i) {
      // 앞으로(다음 솔루션 · 처음으로 돌아갈 때 포함)는 왼쪽으로 빠지고, 앞 솔루션을 고르면 오른쪽으로
      box.style.setProperty('--dir', i > from || (from === tabs.length - 1 && i === 0) ? '1' : '-1');
      const old = panels[from];
      old.setAttribute('data-out', '');
      setTimeout(() => { if (!old.hasAttribute('data-on')) old.removeAttribute('data-out'); }, 520);
    }
    panels[i].removeAttribute('data-out');   // 빠지던 판으로 곧바로 돌아오면 「빠지는 중」을 지운다
    panels.forEach((p, k) => p.querySelectorAll<HTMLElement>('a').forEach((a) => (k === (n + tabs.length) % tabs.length ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1'))));
    tabs.forEach((t, k) => (k === i ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')));
    // 휴대폰에서는 버튼 줄이 옆으로 넘친다 — 고른 버튼이 보이게 줄만 옆으로 민다(화면은 위아래로 움직이지 않는다)
    const row = tabs[i].parentElement;
    if (row && row.scrollWidth > row.clientWidth) row.scrollTo({ left: tabs[i].offsetLeft - row.offsetLeft - 16, behavior: reduce ? 'auto' : 'smooth' });
    panels.forEach((p, k) => p.toggleAttribute('data-on', k === i));
    box.style.setProperty('--sc', tabs[i].dataset.color ?? '');
    if (animate) swapHook(); else paintHook();
  };
  // 진행 막대(고른 버튼 아래)는 CSS 애니메이션 — 다시 그리려고 클래스를 뗐다 붙인다
  const restartBar = () => { box.classList.remove('run'); void box.offsetWidth; if (playing && !hold) box.classList.add('run'); };
  const tick = () => {
    clearTimeout(timer);
    restartBar();
    if (!playing || hold) return;
    timer = window.setTimeout(() => { show(i + 1); tick(); }, BEAT);
  };
  const setPlay = (p: boolean) => {
    playing = p;
    box.classList.toggle('paused', !p);
    btn.setAttribute('aria-label', (p ? btn.dataset.labelPause : btn.dataset.labelPlay) ?? '');
    btn.innerHTML = `<span aria-hidden="true">${p ? '❚❚' : '▶'}</span>`;
    tick();
  };
  box.style.setProperty('--beat', `${BEAT}ms`);
  tabs.forEach((t) => t.addEventListener('click', () => {
    const n = Number(t.dataset.go);
    if (n === i && t.dataset.href) { if (t.dataset.ext !== undefined) window.open(t.dataset.href, '_blank', 'noopener'); else location.href = t.dataset.href; return; }
    show(n); tick();
  }));
  btn.addEventListener('click', () => { if (!playing) hold = false; setPlay(!playing); });
  box.addEventListener('mouseenter', () => { hold = true; tick(); });
  box.addEventListener('mouseleave', () => { hold = false; tick(); });
  box.addEventListener('focusin', () => { hold = true; tick(); });
  box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget as Node)) { hold = false; tick(); } });
  show(0, false); fitHook();
  addEventListener('resize', fitHook);
  document.fonts?.ready.then(fitHook);
  setPlay(playing);
})();

// ── 떠 있는 데모 신청 막대 — 첫 화면을 지나면 보이고, 마지막 행동 띠가 보이면 숨는다 ──
(() => {
  const dock = byId('dock'), hero = document.querySelector('.hero2'), band = document.querySelector('.band');
  if (!dock || !hero || !band) return;
  addEventListener('scroll', () => {
    const past = hero.getBoundingClientRect().bottom < 0, atBand = band.getBoundingClientRect().top < innerHeight;
    dock.hidden = !past || atBand;
  }, { passive: true });
})();

// ── 고객 사례 영역 등장 — 화면에 들어올 때 한 번 서서히 나타난다 (BD-044).
// D-028 로 「솔루션 트랙 끝까지 숨김」은 없앴고, 들어올 때의 가벼운 등장만 남긴다. 숨김 클래스는 스크립트가 붙이므로 스크립트가 없으면 처음부터 보인다
// 스크롤 위치로 판단한다 — 관찰자(IntersectionObserver)가 돌지 않는 환경에서도 영역이 투명한 채 남지 않게. 한 번 나타나면 듣기를 멈춘다
(() => {
  const sec = byId('cases');
  if (!sec || reduce) return;
  if (sec.getBoundingClientRect().top < innerHeight) return;   // 이미 화면에 있으면(새로 고침 · 바로 이동) 그대로 둔다
  sec.classList.add('rise');
  const check = () => {
    if (sec.getBoundingClientRect().top > innerHeight * 0.88) return;
    sec.classList.add('in');
    removeEventListener('scroll', check);
    removeEventListener('resize', check);
  };
  addEventListener('scroll', check, { passive: true });
  addEventListener('resize', check);
})();
