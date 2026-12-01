/* 연구실 가운데 책상 · 제작 노트 — 두 노트를 나란히(Mission Control처럼), 누르면 그 창만 가까이.
   게임 쪽 함수(stop, actor)는 호출 시점에만 쓴다. */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 767px)');
  const NOTES = [
    { id: 'sea-crossing', win: '서점에 가는 길.md', tag: '포트폴리오', kind: 'MAKING-OF · 이 사이트',
      title: '서점에 가는 길', meta: '왜 잠수를 선택으로 바꿨을까?',
      sum: `<h4>문제</h4><p>나룻배가 바다 한가운데에 이르면 빌른이 물에 뛰어들어, 서점에 가려는 사람도 잠수를 끝까지 기다려야 했다.</p>
        <h4>바꾼 점</h4><p>물속 구경은 방문자가 원할 때만 하도록 선택으로 바꿨다.</p>
        <h4>결과</h4><p>가만히 있으면 서점 섬에 닿고, ‘물속 구경’을 고르면 산호와 물고기를 본 뒤 같은 배로 돌아온다.</p>`,
      full: `<div><h4>처음 모습</h4><p>파도 서점에 가려면 나룻배를 탄다. 처음에는 배가 바다 한가운데에 이르면 빌른이 물에 뛰어들었다. 서점에 가고 싶은 사람도 잠수를 끝까지 기다려야 했다.</p>
        <h4>내가 바꾸고 싶었던 점</h4><p>물속 구경은 방문자가 그러고 싶을 때 하면 좋겠다고 생각했다. 그리고 기왕 들어간다면, 처음 오프닝에서 스쳐 본 바다를 직접 헤엄쳐 보고 싶었다.</p></div>
        <div><h4>방문자에게 맡긴 선택</h4><p>지금은 배에 가만히 있으면 서점 섬에 도착한다. ‘물속 구경’을 고른 사람은 산호와 물고기를 곁에서 볼 수 있고, 구경할 만큼 구경한 뒤 같은 배로 돌아간다.</p></div>`,
      links: [['사이트 코드 · GitHub', 'https://github.com/bylhn/bylhn.github.io']] },
    { id: 'desktop-planner', win: 'Desktop Planner.md', tag: '만든 앱', kind: 'MAKING-OF · 데스크톱 앱',
      title: 'Desktop Planner', meta: '바탕화면에 붙어 있는 스터디 플래너 · Windows 10/11 · 무료 · 다운로드 52회',
      sum: `<h4>목적</h4><p>계획은 찾아가서 보는 것이 아니라 늘 눈에 들어와 있어야 지켜진다 — 그래서 켜면 바탕화면에 그대로 보이는 플래너.</p>
        <h4>설계 원칙</h4><ul><li>열지 않아도 보이게</li><li>기록은 내 컴퓨터에</li><li>쓰던 구글 캘린더 그대로</li><li>공부를 방해하지 않게</li><li>선택은 사용자에게 (코드 공개, MIT)</li></ul>`,
      full: `<div><h4>왜 만들었나</h4><p>시험 기간에 할 일을 앱에 적어 두면, 그 앱을 열어 보지 않게 되었다. 계획은 찾아가서 보는 것이 아니라 늘 눈에 들어와 있어야 지켜진다고 생각해서, 따로 열 필요 없이 컴퓨터를 켜면 바탕화면에 그대로 보이는 플래너를 만들었다.</p></div>
        <div><h4>설계할 때 지킨 원칙</h4><ul>
          <li><b>열지 않아도 보이게.</b> 작업표시줄에 뜨지 않고 바탕화면에만 머문다.</li>
          <li><b>기록은 내 컴퓨터에.</b> 가입·서버 없이 PC에만 저장, 매일 자동 백업.</li>
          <li><b>쓰던 캘린더 그대로.</b> 이미 쓰는 구글 캘린더에 바로 등록·수정.</li>
          <li><b>공부를 방해하지 않게.</b> 알림은 직접 고른 것만, 소리 없이.</li>
          <li><b>선택은 사용자에게.</b> 업데이트는 거절 가능, 코드는 전부 공개(MIT).</li></ul></div>`,
      links: [['앱 소개 · bylhn.dev', 'https://bylhn.dev/'], ['코드 · GitHub', 'https://github.com/bylhn/desktop-planner']] },
  ];

  const dlg = document.createElement('dialog');
  dlg.id = 'makingView'; dlg.setAttribute('aria-labelledby', 'mkTitle');
  dlg.innerHTML = `<div class="mk-dim"></div>
  <div class="mk-bar"><h2 id="mkTitle"><small>LAB DESK · 제작 노트</small>별의 연구실 · 책상</h2><span class="sp"></span>
    <button type="button" id="mkBack" hidden>← 나란히 보기</button><button type="button" id="mkClose">닫기 ×</button></div>
  <div class="mk-stage"><div class="mk-row">${NOTES.map((n, i) => `
    <article class="mk-card" tabindex="0" data-i="${i}" aria-label="${n.title} — 눌러서 가까이 보기">
      <div class="mk-win"><i></i><span>${n.win}</span><em>${n.tag}</em></div>
      <div class="mk-body">
        <p class="mk-kind">${n.kind}</p><h3>${n.title}</h3><p class="mk-meta">${n.meta}</p>
        <div class="mk-sum">${n.sum}</div><div class="mk-full">${n.full}</div>
        <div class="mk-links">${n.links.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}</div>
        <p class="mk-hint">눌러서 가까이 보기</p>
      </div>
    </article>`).join('')}
  </div></div>`;
  document.querySelector('main').after(dlg);

  const $ = s => dlg.querySelector(s);
  const stage = $('.mk-stage'), cards = [...dlg.querySelectorAll('.mk-card')], back = $('#mkBack');
  let focused = -1, hole = null, moving = false;

  // FLIP: 자리를 바꾼 뒤, 예전 자리에서 새 자리로 미끄러지듯
  function flip(el, first, dur) {
    const last = el.getBoundingClientRect();
    if (reduce.matches || !last.width) return Promise.resolve();
    const dx = first.left - last.left, dy = first.top - last.top, sx = first.width / last.width, sy = first.height / last.height;
    const base = getComputedStyle(el).transform, t = base === 'none' ? '' : base;
    return el.animate([{ transform: `translate(${dx}px,${dy}px) scale(${sx},${sy}) ${t}`, transformOrigin: '0 0' }, { transform: t || 'none', transformOrigin: '0 0' }],
      { duration: dur, easing: 'cubic-bezier(.2,.75,.2,1)' }).finished.catch(() => { });
  }
  async function focusCard(i) {
    if (moving || focused === i) return;
    if (focused >= 0) await unfocus(true);
    moving = true;
    const c = cards[i], first = c.getBoundingClientRect();
    hole = document.createElement('div'); hole.className = 'mk-hole';
    hole.style.height = first.height + 'px';
    c.before(hole);
    c.classList.add('focus');
    cards.forEach((o, k) => o.classList.toggle('away', k !== i));
    c.setAttribute('aria-label', NOTES[i].title);
    back.hidden = false; focused = i;
    const body = c.querySelector('.mk-full');
    await flip(c, first, 420);
    if (!reduce.matches) body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    moving = false;
    c.focus({ preventScroll: true });
  }
  async function unfocus(quick) {
    if (focused < 0) return;
    moving = true;
    const c = cards[focused], first = c.getBoundingClientRect(), i = focused;
    c.classList.remove('focus'); hole?.remove(); hole = null;
    cards.forEach(o => o.classList.remove('away'));
    c.setAttribute('aria-label', NOTES[i].title + ' — 눌러서 가까이 보기');
    back.hidden = true; focused = -1;
    await flip(c, first, quick ? 220 : 360);
    moving = false;
    if (!quick) c.focus({ preventScroll: true });
  }

  cards.forEach((c, i) => {
    c.addEventListener('click', e => { if (e.target.closest('a')) return; if (focused !== i) focusCard(i); });
    c.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && focused !== i && !e.target.closest('a')) { e.preventDefault(); focusCard(i); } });
  });
  // 바깥(어두운 방, 빈 무대)을 누르면: 가까이 보던 중이면 나란히로, 아니면 닫기
  const outside = () => (focused >= 0 ? unfocus() : closeMaking());
  $('.mk-dim').addEventListener('click', outside);
  stage.addEventListener('click', e => { if (e.target === stage || e.target.classList.contains('mk-row')) outside(); });
  back.onclick = () => unfocus();
  $('#mkClose').onclick = () => closeMaking();
  dlg.addEventListener('cancel', e => { e.preventDefault(); outside(); });
  dlg.addEventListener('keydown', e => {
    if (focused >= 0 || narrow.matches) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const k = cards.indexOf(document.activeElement), n = (k < 0 ? 0 : k + (e.key === 'ArrowRight' ? 1 : -1) + cards.length) % cards.length;
      cards[n].focus(); e.preventDefault();
    }
  });

  // 책상에서 창들이 떠오르듯 열고, 닫을 때는 책상으로 돌아간다
  function deskPoint() {
    const spot = [...document.querySelectorAll('#spots .hot')].find(h => h.textContent === '책상 · 제작 노트');
    if (spot) { const r = spot.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom]; }
    return [innerWidth * .53, innerHeight * .6];
  }
  window.openMaking = function (id) {
    if (!dlg.open) {
      try { stop(); } catch { }
      const [sx, sy] = deskPoint();
      dlg.style.setProperty('--sx', sx + 'px'); dlg.style.setProperty('--sy', sy + 'px');
      dlg.showModal();
      stage.scrollLeft = 0;
      if (!reduce.matches) {
        $('.mk-dim').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
        cards.forEach((c, k) => {
          const r = c.getBoundingClientRect(), dx = sx - (r.left + r.width / 2), dy = sy - (r.top + r.height / 2);
          c.animate([{ transform: `translate(${dx}px,${dy}px) scale(.18)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
            { duration: 520, delay: k * 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
        });
      }
      cards[0].focus({ preventScroll: true });
    }
    const i = NOTES.findIndex(n => n.id === id);
    if (i >= 0) setTimeout(() => focusCard(i), reduce.matches ? 0 : 560);
  };
  window.makingHas = id => NOTES.some(n => n.id === id);
  let closing = false;
  async function closeMaking() {
    if (!dlg.open || closing) return;
    closing = true;
    if (focused >= 0) await unfocus(true);
    if (!reduce.matches) {
      const [sx, sy] = deskPoint();
      await Promise.all([
        $('.mk-dim').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished,
        ...cards.map(c => {
          const r = c.getBoundingClientRect(), dx = sx - (r.left + r.width / 2), dy = sy - (r.top + r.height / 2);
          return c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.18)`, opacity: 0 }],
            { duration: 300, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished;
        })
      ]).catch(() => { });
    }
    dlg.close();
    dlg.getAnimations({ subtree: true }).forEach(a => a.cancel());
    closing = false;
  }
  dlg.addEventListener('close', () => {
    if (focused >= 0) { cards[focused].classList.remove('focus'); hole?.remove(); hole = null; cards.forEach(o => o.classList.remove('away')); focused = -1; back.hidden = true; }
    try { if (location.hash.startsWith('#record/')) history.replaceState(null, '', '#room/lab'); } catch { }
    try { actor().focus({ preventScroll: true }); } catch { }
  });
})();
