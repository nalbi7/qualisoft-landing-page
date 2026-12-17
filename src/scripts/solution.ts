// 핵심 기능 — 데스크톱(901px+)에서는 좌측 아코디언 · 우측 화면 그림 2단 배치로 연동하고,
// 모바일·태블릿(900px 이하)에서는 각 아코디언 항목 안(설명 글 아래)으로 화면 그림을 옮긴다 (BD-097 · BD-099 · BD-100).
const featItems = [...document.querySelectorAll<HTMLDetailsElement>('.acc__item')];
const featStage = document.querySelector<HTMLElement>('.feat-stage');
const featShots = new Map<number, HTMLElement>();
document.querySelectorAll<HTMLElement>('.shot[data-shot]').forEach((el) => {
  const idx = Number(el.dataset.shot);
  if (Number.isFinite(idx)) featShots.set(idx, el);
});
const featMobileMq = matchMedia('(max-width: 900px)');

const syncFeatShot = (activeIdx: number) => {
  if (featMobileMq.matches) return;
  featShots.forEach((shot, idx) => {
    shot.hidden = idx !== activeIdx;
  });
};

const syncFeatLayout = () => {
  if (!featStage || !featItems.length) return;
  if (featMobileMq.matches) {
    featStage.hidden = true;
    featItems.forEach((item, idx) => {
      const shot = featShots.get(idx);
      const body = item.querySelector('.acc__body');
      if (shot && body && shot.parentElement !== body) body.appendChild(shot);
      if (shot) shot.hidden = false;
    });
  } else {
    featStage.hidden = false;
    featShots.forEach((shot) => {
      if (shot.parentElement !== featStage) featStage.appendChild(shot);
    });
    let openIdx = featItems.findIndex((item) => item.open);
    if (openIdx < 0) {
      openIdx = 0;
      featItems[0].open = true;
    }
    syncFeatShot(openIdx);
  }
};

featItems.forEach((item, idx) => {
  const summary = item.querySelector('summary');
  summary?.addEventListener('click', (e) => {
    if (!featMobileMq.matches && item.open) {
      // 데스크톱 2단 배치에서는 우측 화면 그림이 비지 않도록 이미 열린 항목을 다시 눌러 닫는 동작을 막는다
      e.preventDefault();
      return;
    }
    if (!item.open) {
      // 클릭 프레임에 다른 열린 항목 닫기와 우측 그림 전환을 동시에 처리해 박자 지연을 없앤다
      featItems.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
      syncFeatShot(idx);
    }
  });
});

featMobileMq.addEventListener('change', syncFeatLayout);
syncFeatLayout();

// 주소 끝 `#feat-N` — 홈 히어로 카드에서 온 경우 그 기능 줄을 펼치고(나머지는 닫음) 그 줄로 내린다 (D-114).
// PC 2단 배치에서는 오른쪽 그림이 함께 보이도록 「핵심 기능」 제목으로, 휴대폰은 그 줄로. 헤더 · 솔루션 띠에 가리지 않게 그만큼 띄운다
const openFeatFromHash = () => {
  const m = /^#feat-(\d+)$/.exec(location.hash);
  const idx = m ? Number(m[1]) - 1 : -1;
  const item = featItems[idx];
  if (!item) return;
  featItems.forEach((other) => { other.open = other === item; });
  syncFeatShot(idx);
  const target = featMobileMq.matches ? item : document.querySelector<HTMLElement>('.sp2__h2--features') ?? item;
  const nav = document.querySelector('.nav')?.getBoundingClientRect().height ?? 64;
  const bar = document.querySelector<HTMLElement>('.solution-bar')?.offsetHeight ?? 0;
  const go = () => scrollTo({ top: target.getBoundingClientRect().top + scrollY - nav - bar - 16, behavior: 'instant' });
  go();
  // 브라우저가 문서를 다 읽은 뒤 주소의 #feat-N 줄로 한 번 더 건너뛰므로, 그 뒤에 다시 맞춘다
  if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(go, 0), { once: true });
};
openFeatFromHash();
addEventListener('hashchange', openFeatFromHash);

// 왼쪽 영역을 지나면 헤더 아래에서 솔루션을 선택한다. 본문에는 고정 왼쪽 열을 남기지 않는다.
const solutionSide = document.querySelector<HTMLElement>('.sp2__side');
const solutionBar = document.querySelector<HTMLElement>('.solution-bar');
if (solutionSide && solutionBar) {
  let pending = false;
  const update = () => {
    pending = false;
    const headerBottom = document.querySelector('.nav')?.getBoundingClientRect().bottom ?? 0;
    const show = solutionSide.getBoundingClientRect().bottom <= headerBottom;
    if (!show && solutionBar.contains(document.activeElement)) {
      const href = document.activeElement?.getAttribute('href');
      [...solutionSide.querySelectorAll<HTMLAnchorElement>('a')].find((a) => a.getAttribute('href') === href)?.focus({ preventScroll: true });
    }
    solutionBar.hidden = !show;
  };
  const queue = () => { if (!pending) { pending = true; requestAnimationFrame(update); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  update();
}

// 크게 보기 (D-123) — 핵심 기능 그림을 누르면 화면 가득 창(<dialog>)으로. 창 바깥 · 그림 · ✕ · Esc 로 닫고, 닫으면 누른 그림으로 초점을 돌려준다
const zoom = document.querySelector<HTMLDialogElement>('#shot-zoom');
const zoomImg = zoom?.querySelector<HTMLImageElement>('.zoom__img');
if (zoom && zoomImg) {
  let from: HTMLElement | null = null;
  document.querySelectorAll<HTMLButtonElement>('.shot__frame[data-zoom]').forEach((b) => b.addEventListener('click', () => {
    const small = b.querySelector('img');
    zoomImg.src = b.dataset.zoom || small?.currentSrc || '';
    zoomImg.alt = small?.alt ?? '';
    from = b;
    zoom.showModal();
    document.documentElement.classList.add('zoom-open');
  }));
  zoom.addEventListener('click', (e) => { const el = e.target as Element; if (el === zoom || el === zoomImg || el.closest('.zoom__x')) zoom.close(); });
  zoom.addEventListener('close', () => { document.documentElement.classList.remove('zoom-open'); from?.focus(); });
}
