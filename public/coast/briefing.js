/* 연구실 브리핑 보드 — '나는 누구인가'
   책상 위 노트에서 빛이 뻗어 나와 가로로 넘기는 보드가 펼쳐진다.
   게임 쪽 함수(show, modal, stage, surface, actor, registerVisit)는 호출 시점에만 쓴다. */
(() => {
  const NOTE = [.222, .553];               // 연구실 그림에서 펼쳐진 노트의 위치(월드 비율)
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 767px)');
  const R = 'records/';

  const PANELS = ['소개·꿈', '숫자·성향', '강점', '걸어온 길', '도구'];
  const html = `
<div class="bf-dim"></div>
<svg id="bfBeam" aria-hidden="true"><defs>
  <linearGradient id="bfBeamGrad" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff3cf" stop-opacity=".75"/><stop offset=".55" stop-color="#e9f3ff" stop-opacity=".22"/><stop offset="1" stop-color="#e9f3ff" stop-opacity=".06"/></linearGradient>
  <radialGradient id="bfGlow"><stop offset="0" stop-color="#fff8dc" stop-opacity=".95"/><stop offset=".35" stop-color="#ffe9a8" stop-opacity=".45"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
  <filter id="bfSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
</defs><g id="bfCone" fill="url(#bfBeamGrad)"><polygon/><polygon/><polygon/><polygon/></g>
<g id="bfRays" stroke="#fff3cf" stroke-linecap="round"><g filter="url(#bfSoft)" stroke-width="7" stroke-opacity=".35"><line/><line/><line/><line/></g><g stroke-width="1.2" stroke-opacity=".75"><line/><line/><line/><line/></g></g>
<rect id="bfFrame" fill="#eef6ff" fill-opacity=".10" stroke="#fff6d8" stroke-opacity=".9" stroke-width="1.5" rx="10"/>
<circle id="bfSrc" r="46" fill="url(#bfGlow)"/></svg>
<div class="bf-board" id="bfBoard">
  <header class="bf-bar">
    <h2 id="bfTitle"><small>LAB BRIEFING · 나는 누구인가</small>예비 디지털 포렌식 분석가 · 김한별</h2>
    <nav class="bf-tabs" aria-label="보드 패널">${PANELS.map((p, i) => `<button type="button" data-go="${i}">${p}</button>`).join('')}</nav>
    <button type="button" class="bf-close" data-close>연구실로 ×</button>
    <div class="bf-progress" aria-hidden="true"><i></i></div>
  </header>
  <div class="bf-track" id="bfTrack" tabindex="0" aria-label="가로로 넘기는 소개 보드. 좌우 화살표 키로 넘길 수 있어요.">

    <section class="bf-panel" aria-label="소개와 꿈"><div class="bf-p1">
      <div>
        <h3><small>INTRODUCTION</small>김한별 <span style="font:500 .85rem var(--sans);color:var(--ink-2)">활동명 bylhn</span></h3>
        <p class="bf-lede"><b>왜곡 없는 사실</b>로 사람들의 평온한 일상을 지키고 싶은, 디지털 포렌식 분석가를 준비하는 김한별입니다. 4년간의 글쓰기로 감정과 사실을 분리하는 법을 익혔고, 포렌식을 단순한 데이터 분석이 아니라 <b>진실을 증명하고 도움이 필요한 사람 곁에 서는 과정</b>으로 봅니다.</p>
        <div class="bf-dream">
          <b class="role">꿈 · 멀티미디어 디지털 포렌식 분석가</b>
          <p>디지털·멀티미디어 증거의 무결성과 진위를 과학적으로 검증해, 부당함 앞에 선 사람 곁에 왜곡 없는 사실로 서는 것.</p>
          <ul class="bf-chips"><li>로펌 포렌식팀</li><li>공공 포렌식·감정 기관</li><li>전문 포렌식 기업</li></ul>
        </div>
      </div>
      <div class="bf-cards" aria-label="지키는 가치">
        <div class="bf-card"><h4><span>01</span>감정과 사실의 분리</h4><p>추측이 아니라 검증할 수 있는 증거만 봅니다. 4년간 꾸준히 써 온 글쓰기로 다진 습관입니다.</p></div>
        <div class="bf-card"><h4><span>02</span>왜곡 없는 기록의 힘</h4><p>조작되지 않은 정확한 진실이 사람들에게 부당함을 견디고 이겨낼 힘을 준다고 믿습니다.</p></div>
        <div class="bf-card"><h4><span>03</span>끝까지 곁에 서는 조력</h4><p>사실이라는 근거를 들고, 의뢰인 곁을 끝까지 지키는 믿을 수 있는 조력자가 되고자 합니다.</p></div>
      </div>
    </div></section>

    <section class="bf-panel" aria-label="숫자와 성향">
      <h3><small>EFFORT IN NUMBERS · 2026년 12월 기준</small>숫자로 보는 꾸준함</h3>
      <p class="bf-sub">검증할 수 있는 결과부터, 그다음 꾸준함의 양과 모습을 적었습니다.</p>
      <div class="bf-stats">
        <div class="bf-stat lead"><div class="v" data-count="1">1<span>회</span></div><span class="k"><b>학술대회 수상</b><br>2026 한국디지털포렌식학회장상(팀)</span></div>
        <div class="bf-stat lead"><div class="v" data-count="6">6<span>편 · 79p</span></div><span class="k"><b>포렌식 보고서·논문</b><br>원문을 <a href="#room/archive" data-archive>기록 책장</a>에 공개</span></div>
        <div class="bf-stat"><div class="v" data-count="678">678<span>편</span></div><span class="k"><b>기술·기록 아카이브</b><br><a href="https://serenity-sec.tistory.com/" target="_blank" rel="noopener noreferrer">블로그</a> 59 · SNS 619</span></div>
        <div class="bf-stat"><div class="v" data-count="52">52<span>회</span></div><span class="k"><b>배포 앱 다운로드</b><br><a href="https://bylhn.dev/">Desktop Planner</a> · 무료 배포</span></div>
      </div>
      <div class="bf-three" aria-label="성향">
        <div class="bf-card"><h4>쓰는 사람</h4><p>4년 동안 글과 기록을 619편 남겼습니다. 감정을 글로 정리하다 보니 사실과 해석을 나누는 눈이 생겼습니다.</p></div>
        <div class="bf-card"><h4>읽는 사람</h4><p>책갈피 독서동아리 회장으로 1년 반 동안 토론과 도서 큐레이션을 이끌며 글의 맥락을 읽는 훈련을 했습니다.</p></div>
        <div class="bf-card"><h4>관찰하는 사람</h4><p>인턴 기간, 시키지 않았지만 기능 검사기의 판단 구조 관찰 기록지를 스스로 만들었습니다.</p><p class="ev"><a href="${R}activities.html">경험과 활동 기록 →</a></p></div>
      </div>
    </section>

    <section class="bf-panel" aria-label="강점과 근거">
      <h3><small>STRENGTHS → EVIDENCE</small>강점과 그 근거</h3>
      <article class="bf-flag" aria-label="대표 연구 · 수상작">
        <header><span class="bf-badge">대표 연구 · 수상작</span><b>오디오-비주얼 간 불일치 분석을 통한 딥페이크 영상 내 음성 조작 구간 탐지</b></header>
        <dl class="bf-pmp">
          <div><dt>문제</dt><dd>딥페이크 영상 속에서 음성만 조작된 구간 찾기</dd></div>
          <div><dt>방법</dt><dd>소리와 영상 사이의 불일치를 분석해 조작 구간을 짚어 냄</dd></div>
          <div><dt>근거</dt><dd>2026 한국디지털포렌식학회장상(팀) · 12쪽 논문 · 제3저자, 데이터세트 제작 담당</dd></div>
        </dl>
        <a class="bf-flag-go" href="#record/deepfake-av" data-record="deepfake-av">기록 책장에서 논문 열기 →</a>
      </article>
      <table class="bf-table">
        <thead><tr><th scope="col">강점</th><th scope="col">근거가 되는 결과물</th></tr></thead>
        <tbody>
          <tr><th scope="row">아티팩트 교차 검증·행위 재구성</th><td><a href="${R}ntfs-file-times.html">NTFS MAC Time 보고서</a> (21쪽) — 파일 행위별 타임스탬프 변화 실측 · <a href="${R}windows-app-traces.html">윈도우 앱 사용 흔적 보고서</a> (34쪽) — Prefetch·MRU·Jump List·SQLite 교차 분석</td></tr>
          <tr><th scope="row">바이너리·메타데이터 무결성 점검</th><td><a href="${R}jpeg-metadata.html">JPEG 메타데이터 CTF</a> — ExifTool로 메타데이터 속 숨은 데이터 식별 · <a href="${R}pptx-image.html">PPTX 숨은 이미지 CTF</a> — 파일 시그니처(file·xxd) 확인, zip 내부 구조에서 이미지 추출</td></tr>
          <tr><th scope="row">재현 가능한 증거 보고</th><td>실험 환경(OS 빌드·장치)·도구 버전·절차를 남긴 보고서 2편 · 인턴 온보딩 안내서가 실제 사내 문서로 채택</td></tr>
          <tr><th scope="row">조율과 리더십</th><td>KUCIS 대표운영진(충청권역 대표) · 책갈피 독서동아리 회장</td></tr>
          <tr><th scope="row">현장에서 사람을 돕는 준비</th><td>간호조무사 자격 취득 · 디지털포렌식전문가 2급 필기 합격(실기 준비 중)</td></tr>
        </tbody>
      </table>
    </section>

    <section class="bf-panel" aria-label="걸어온 길">
      <h3><small>JOURNEY · 해안선 타임라인</small>걸어온 길</h3>
      <p class="bf-sub">2024년 겨울부터 지금까지의 활동 기간과, 그 사이 해안에 남긴 결과물입니다. 막대나 점에 마우스를 올리면 자세히 보여요.</p>
      <ul class="bf-legend" aria-hidden="true">
        <li><i style="background:var(--c-research)"></i>연구·학술</li><li><i style="background:var(--c-sec)"></i>보안 활동</li>
        <li><i style="background:var(--c-lead)"></i>리더십</li><li><i style="background:var(--c-field)"></i>실무</li><li class="ms"><i></i>남긴 결과물</li>
      </ul>
      <div class="bf-chart" id="bfChart"><div class="bf-tip" id="bfTip"></div></div>
      <table class="bf-sr" id="bfTimelineTable"><caption>활동과 결과물 표</caption><thead><tr><th>기간</th><th>활동·결과물</th><th>분류</th></tr></thead><tbody></tbody></table>
    </section>

    <section class="bf-panel" aria-label="도구">
      <h3><small>TOOLS</small>직접 써 본 도구</h3>
      <p class="bf-sub">보고서와 실습에서 실제로 손에 익힌 도구만 적었습니다.</p>
      <table class="bf-table">
        <thead><tr><th scope="col">도구</th><th scope="col">어디에 썼나</th></tr></thead>
        <tbody>
          <tr><th scope="row">EnCase</th><td>포렌식 실습에서 직접 사용</td></tr>
          <tr><th scope="row">ExifTool</th><td><a href="${R}jpeg-metadata.html">JPEG 메타데이터 CTF</a> — 숨겨진 메타데이터 식별</td></tr>
          <tr><th scope="row">WinPrefetchView · JumpListsView · UserAssistView · RegEdit</th><td><a href="${R}windows-app-traces.html">윈도우 앱 사용 흔적</a> — 실행 흔적·최근 사용 목록 교차 확인</td></tr>
          <tr><th scope="row">DB Browser for SQLite</th><td><a href="${R}windows-app-traces.html">윈도우 앱 사용 흔적</a> — Chrome History·Cookies DB 분석</td></tr>
          <tr><th scope="row">file · xxd · zip</th><td><a href="${R}pptx-image.html">PPTX 숨은 이미지 CTF</a> — 파일 시그니처·내부 구조 확인</td></tr>
        </tbody>
      </table>
      <div class="bf-end">
        <button type="button" class="bf-close" data-close>연구실로 돌아가기</button>
        <a href="#room/archive" data-archive>기록 책장 보러 가기 →</a>
        <a href="https://serenity-sec.tistory.com/" target="_blank" rel="noopener noreferrer">블로그</a>
        <a href="https://github.com/bylhn" target="_blank" rel="noopener noreferrer">GitHub</a>
      </div>
    </section>
  </div>
  <span class="bf-more" aria-hidden="true">↓ 아래로 더 있어요</span>
  <button type="button" class="bf-arrow prev" aria-label="이전 패널">‹</button>
  <button type="button" class="bf-arrow next" aria-label="다음 패널">›</button>
</div>`;

  const dlg = document.createElement('dialog');
  dlg.id = 'briefing'; dlg.setAttribute('aria-labelledby', 'bfTitle');
  dlg.innerHTML = html;
  document.querySelector('main').after(dlg);

  const $ = s => dlg.querySelector(s);
  const board = $('#bfBoard'), track = $('#bfTrack'), panels = [...dlg.querySelectorAll('.bf-panel')];
  // 각 패널 내용을 안쪽 상자로 감싼다: 바깥 칸은 스냅 위치용(평평), 안쪽은 3D 기울기·세로 스크롤용
  const inners = panels.map(p => { const w = document.createElement('div'); w.className = 'bf-in'; w.append(...p.childNodes); p.append(w); return w; });
  const tabs = [...dlg.querySelectorAll('[data-go]')], bar = $('.bf-progress i');
  const prev = $('.bf-arrow.prev'), next = $('.bf-arrow.next');

  // ── 해안선 타임라인 ──
  const NOW = [2026, 12];
  const CAT = { research: ['연구·학술', 'var(--c-research)'], sec: ['보안 활동', 'var(--c-sec)'], lead: ['리더십', 'var(--c-lead)'], field: ['실무', 'var(--c-field)'] };
  const ACTS = [
    { name: '책갈피 독서동아리 회장', cat: 'lead', from: [2024, 12], to: [2026, 6], note: '독서 토론·도서 큐레이션 운영 (2026.06.20 종료)' },
    { name: 'HUB 정보보안 동아리', cat: 'sec', from: [2025, 10], to: null, note: 'CTF·취약점 분석 실습' },
    { name: 'NGMS 연구실', cat: 'research', from: [2025, 11], to: null, note: '정보보안 연구·논문 업무 보조' },
    { name: '드림텍 인턴', cat: 'field', from: [2026, 1], to: [2026, 2], note: '모바일 개발 2팀 · 온보딩 안내서가 사내 문서로 채택' },
    { name: 'KUCIS 충청권역 대표', cat: 'lead', from: [2026, 4], to: null, note: '대표운영진 · 세미나·네트워킹 데이 기획' },
    { name: 'DFIR Sherpa 1기', cat: 'sec', from: [2026, 7], to: null, note: '산학연 전문가 멘토링 연구 프로젝트' },
  ];
  const MILES = [
    { name: '화이트해커 제도 논문', at: [2025, 11], href: R + 'white-hat-ethics.html' },
    { name: 'NTFS MAC Time 보고서', at: [2026, 4], href: R + 'ntfs-file-times.html' },
    { name: '윈도우 앱 흔적 보고서', at: [2026, 5], href: R + 'windows-app-traces.html' },
    { name: '딥페이크 탐지 논문 · 학회장상', at: [2026, 11], record: 'deepfake-av', award: true },
  ];
  const bars = [];
  function buildTimeline() {
    const box = $('#bfChart'), tip = $('#bfTip');
    const start = [2024, 10], end = [2027, 1];
    const mi = d => (d[0] - start[0]) * 12 + (d[1] - start[1]), span = mi(end);
    const W = 860, laneH = 28, T = 24, L = 10, Rt = 14, msH = 58, H = T + ACTS.length * laneH + msH;
    const unit = (W - L - Rt) / span, x = d => L + unit * mi(d);
    const fmt = d => d[0] + '.' + String(d[1]).padStart(2, '0');
    const ns = 'http://www.w3.org/2000/svg';
    const mk = (tag, a, p) => { const n = document.createElementNS(ns, tag); for (const k in a) n.setAttribute(k, a[k]); p && p.appendChild(n); return n; };
    const svg = mk('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': '2024년 12월부터 현재까지의 활동 기간과 결과물 타임라인' });
    box.prepend(svg);
    // 아래쪽 결과물 줄은 구불구불한 해안선: 바다 쪽을 옅게 칠한다
    const msY = T + ACTS.length * laneH + 14;
    let shore = `M${L} ${msY}`;
    for (let px = L; px <= W - Rt; px += 8) shore += ` L${px} ${(msY + Math.sin(px / 38) * 3.2 + Math.sin(px / 13) * 1.1).toFixed(1)}`;
    mk('path', { d: shore + ` L${W - Rt} ${H} L${L} ${H} Z`, class: 'sea' }, svg);
    mk('path', { d: shore, class: 'shore' }, svg);
    for (let y = 2025; y <= 2026; y++) for (const m of [1, 7]) {
      const d = [y, m];
      mk('line', { x1: x(d), x2: x(d), y1: T - 8, y2: msY - 6, class: 'grid-line' }, svg);
      mk('text', { x: x(d) + 4, y: 13, class: 'axis' }, svg).textContent = m === 1 ? y + '' : '7월';
    }
    const nowX = x(NOW);
    mk('line', { x1: nowX, x2: nowX, y1: T - 8, y2: H - 4, class: 'now' }, svg);
    mk('text', { x: nowX - 4, y: 13, class: 'axis', 'text-anchor': 'end' }, svg).textContent = '지금';
    const showTip = (e, h) => {
      tip.innerHTML = h; tip.classList.add('show');
      const r = box.getBoundingClientRect();
      tip.style.left = Math.min(e.clientX - r.left + box.scrollLeft + 12, box.scrollLeft + box.clientWidth - 250) + 'px';
      tip.style.top = (e.clientY - r.top + 12) + 'px';
    };
    const hideTip = () => tip.classList.remove('show');
    const groups = [];
    ACTS.forEach((a, i) => {
      const g = mk('g', {}, svg), y = T + i * laneH, to = a.to || NOW;
      const x1 = x(a.from), x2 = Math.max(x(to) + (a.to ? unit : 0), x1 + 8), h = laneH - 11;
      bars.push(mk('rect', { x: x1, y: y + 5, width: x2 - x1, height: h, rx: 4, fill: CAT[a.cat][1], class: 'bar' }, g));
      if (!a.to) bars.push(mk('path', { d: `M${x2} ${y + 5}l7 ${h / 2}l-7 ${h / 2}z`, fill: CAT[a.cat][1], class: 'bar' }, g));
      const inside = x2 - x1 > 150;
      const t = mk('text', { x: inside ? x1 + 8 : x2 + (a.to ? 6 : 12), y: y + 5 + h / 2 + 4, class: 'lane' }, g);
      t.textContent = a.name; if (inside) t.setAttribute('style', 'fill:#fff;font-weight:600');
      const hit = mk('rect', { x: x1 - 4, y, width: x2 - x1 + (inside ? 8 : 170), height: laneH, class: 'hit' }, g);
      const tipHtml = `<b>${a.name}</b>${fmt(a.from)} ~ ${a.to ? fmt(a.to) : '현재'} · ${CAT[a.cat][0]}<br>${a.note}`;
      hit.addEventListener('pointermove', e => { groups.forEach(o => o.classList.toggle('dim', o !== g)); showTip(e, tipHtml); });
      hit.addEventListener('pointerleave', () => { groups.forEach(o => o.classList.remove('dim')); hideTip(); });
      groups.push(g);
    });
    MILES.forEach((m, i) => {
      const cx = x(m.at) + unit / 2, cy = msY + Math.sin(cx / 38) * 3.2 + Math.sin(cx / 13) * 1.1, last = i === MILES.length - 1;
      const a = mk('a', { href: m.href || '#record/' + m.record, 'aria-label': m.name + ' ' + fmt(m.at) }, svg);
      if (m.record) a.dataset.record = m.record;
      mk('circle', { cx, cy, r: m.award ? 7 : 5.5, class: 'ms-dot' + (m.award ? ' award' : '') }, a);
      const lbl = mk('text', { x: last ? cx + 8 : cx, y: cy + (i % 2 ? 34 : 21), class: 'ms-label', 'text-anchor': last ? 'end' : 'middle' }, a);
      lbl.textContent = m.name;
      const hit = mk('circle', { cx, cy, r: 14, class: 'hit' }, a);
      hit.addEventListener('pointermove', e => showTip(e, `<b>${m.name}</b>${fmt(m.at)} · 눌러서 원문 보기`));
      hit.addEventListener('pointerleave', hideTip);
    });
    const tb = $('#bfTimelineTable tbody');
    [...ACTS.map(a => [a.from, `${fmt(a.from)} ~ ${a.to ? fmt(a.to) : '현재'}`, a.name + ' — ' + a.note, CAT[a.cat][0]]),
     ...MILES.map(m => [m.at, fmt(m.at), m.name, '결과물'])].sort((p, q) => mi(p[0]) - mi(q[0]))
      .forEach(([, w, what, c]) => { const tr = tb.insertRow(); tr.insertCell().textContent = w; tr.insertCell().textContent = what; tr.insertCell().textContent = c; });
  }
  buildTimeline();

  // 기록 링크: 게임 안에서 책장으로 이어 준다
  dlg.addEventListener('click', e => {
    const rec = e.target.closest('[data-record]'), arch = e.target.closest('[data-archive]');
    if (rec || arch) {
      e.preventDefault();
      closeBriefing(true).then(() => {
        if (typeof show === 'function') show('archive', .47);
        if (rec && typeof openShelf === 'function') openShelf(rec.dataset.record);
      });
    }
  });

  // ── 가로 넘김 ──
  let current = 0, played = new Set(), lock = 0, depthFrame = 0;
  const panelAt = () => narrow.matches
    ? panels.reduce((best, p, i) => p.offsetTop - track.scrollTop <= track.clientHeight * .4 ? i : best, 0)
    : Math.round(track.scrollLeft / track.clientWidth);
  function goTo(i) {
    i = Math.max(0, Math.min(panels.length - 1, i));
    const behavior = reduce.matches ? 'auto' : 'smooth';
    if (narrow.matches) track.scrollTo({ top: panels[i].offsetTop, behavior });
    else track.scrollTo({ left: panels[i].offsetLeft, behavior });
  }
  function onScroll() {
    const max = narrow.matches ? track.scrollHeight - track.clientHeight : track.scrollWidth - track.clientWidth;
    const pos = narrow.matches ? track.scrollTop : track.scrollLeft;
    bar.style.width = (max > 0 ? pos / max * 100 : 100) + '%';
    const i = panelAt();
    if (i !== current) { current = i; }
    tabs.forEach((t, k) => t.setAttribute('aria-current', k === current));
    prev.disabled = current === 0; next.disabled = current === panels.length - 1;
    reveal(current);
    updateMore();
    if (!depthFrame) depthFrame = requestAnimationFrame(applyDepth);
  }
  function updateMore() {
    let any = false;
    for (const p of inners) {
      const more = !narrow.matches && p.scrollHeight > p.clientHeight + 2 && p.scrollTop + p.clientHeight < p.scrollHeight - 4;
      p.classList.toggle('more', more);
      if (p === inners[current] && more) any = true;
    }
    board.classList.toggle('has-more', any);
  }
  inners.forEach(p => p.addEventListener('scroll', updateMore, { passive: true }));
  // 넘길 때 패널이 살짝 돌아가며 멀어진다(가벼운 CSS 3D)
  function applyDepth() {
    depthFrame = 0;
    if (narrow.matches || reduce.matches) return;
    const c = track.scrollLeft + track.clientWidth / 2;
    panels.forEach((slot, i) => {
      const p = inners[i];
      const o = Math.max(-1, Math.min(1, (slot.offsetLeft + slot.offsetWidth / 2 - c) / track.clientWidth)), a = Math.abs(o);
      if (a < .02) { p.style.transform = ''; p.style.opacity = ''; return; }   // 정면 패널은 완전히 평평하게(글 선명·가장자리 잘림 없음)
      p.style.transform = `perspective(1300px) rotateY(${(-o * 18).toFixed(2)}deg) translateZ(${(-a * 110).toFixed(1)}px)`;
      p.style.opacity = (1 - a * .55).toFixed(3);
    });
  }
  track.addEventListener('scroll', onScroll, { passive: true });
  // 세로 휠 → 패널 넘김. 패널 안에 세로로 남은 내용이 있으면 먼저 그걸 스크롤한다.
  track.addEventListener('wheel', e => {
    if (narrow.matches || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const p = inners[current], dy = e.deltaY;
    if ((dy > 0 && p.scrollTop + p.clientHeight < p.scrollHeight - 2) || (dy < 0 && p.scrollTop > 2)) return;
    e.preventDefault();
    const now = performance.now();
    if (now < lock || Math.abs(dy) < 4) return;
    lock = now + 520;
    goTo(current + Math.sign(dy));
  }, { passive: false });
  prev.onclick = () => goTo(current - 1);
  next.onclick = () => goTo(current + 1);
  tabs.forEach(t => t.onclick = () => goTo(+t.dataset.go));
  dlg.addEventListener('keydown', e => {
    if (narrow.matches) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); goTo(current + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); goTo(current - 1); }
    if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    if (e.key === 'End') { e.preventDefault(); goTo(panels.length - 1); }
  });
  // 보드가 마우스를 아주 살짝 따라 기운다
  dlg.addEventListener('pointermove', e => {
    if (narrow.matches || reduce.matches || e.pointerType !== 'mouse') return;
    const nx = e.clientX / innerWidth - .5, ny = e.clientY / innerHeight - .5;
    board.style.setProperty('--ty', (nx * 2).toFixed(2) + 'deg');
    board.style.setProperty('--tx', (1 - ny * 1.6).toFixed(2) + 'deg');
  });
  // 창 크기가 바뀌면 지금 패널에 즉시 다시 맞춘다(부드러운 이동은 스냅과 엇갈려 패널이 밀릴 수 있다)
  addEventListener('resize', () => {
    if (!dlg.open) return;
    const i = Math.max(0, current);
    if (narrow.matches) track.scrollTo({ top: panels[i].offsetTop, behavior: 'auto' });
    else track.scrollTo({ left: panels[i].offsetLeft, behavior: 'auto' });
    applyDepth(); updateMore();
  });
  document.fonts?.ready.then(() => dlg.open && updateMore());

  // 패널이 처음 보일 때만 숫자·막대가 움직인다
  function reveal(i) {
    if (played.has(i)) return;
    played.add(i);
    if (reduce.matches) return;
    const p = panels[i];
    p.querySelectorAll('.bf-card,.bf-stat,.bf-dream,.bf-flag,.bf-table tbody tr').forEach((n, k) =>
      n.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 80 + k * 55, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    if (i === 1) p.querySelectorAll('[data-count]').forEach(v => {
      const n = +v.dataset.count, unit = v.querySelector('span').outerHTML, t0 = performance.now();
      const step = t => { const k = Math.min(1, (t - t0) / 900); v.innerHTML = Math.round(n * (1 - Math.pow(1 - k, 3))) + unit; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    if (i === 3) bars.forEach((b, k) => {
      b.style.transformBox = 'fill-box'; b.style.transformOrigin = '0 50%';
      b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700, delay: 150 + k * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    });
  }

  // ── 빛이 뻗어 나와 펼쳐지기 ──
  function source() {
    try {
      const r = surface().getBoundingClientRect();
      if (stage === 'lab' && r.width) return [r.left + r.width * NOTE[0], r.top + r.height * NOTE[1]];
    } catch { }
    return [innerWidth * .22, innerHeight * .62];
  }
  // 노트(src)에서 사각형 r까지 빛의 피라미드: 네 옆면 + 모서리 광선 + 빛나는 틀
  function drawBeam(src, r) {
    const b = r || board.getBoundingClientRect();
    const c = [[b.left, b.top], [b.right, b.top], [b.right, b.bottom], [b.left, b.bottom]];
    dlg.querySelectorAll('#bfCone polygon').forEach((p, i) => p.setAttribute('points', [src, c[i], c[(i + 1) % 4]].map(q => q.join(',')).join(' ')));
    dlg.querySelectorAll('#bfRays g').forEach(g => [...g.children].forEach((l, i) => {
      l.setAttribute('x1', src[0]); l.setAttribute('y1', src[1]); l.setAttribute('x2', c[i][0]); l.setAttribute('y2', c[i][1]);
    }));
    const f = $('#bfFrame');
    f.setAttribute('x', b.left); f.setAttribute('y', b.top); f.setAttribute('width', Math.max(0, b.right - b.left)); f.setAttribute('height', Math.max(0, b.bottom - b.top));
    const g = $('#bfBeamGrad');
    g.setAttribute('x1', src[0]); g.setAttribute('y1', src[1]); g.setAttribute('x2', b.left + b.width / 2); g.setAttribute('y2', b.top + b.height / 2);
    $('#bfSrc').setAttribute('cx', src[0]); $('#bfSrc').setAttribute('cy', src[1]);
    dlg.style.setProperty('--sx', src[0] + 'px'); dlg.style.setProperty('--sy', src[1] + 'px');
  }

  let opening = null;
  window.openBriefing = function () {
    if (dlg.open) return;
    if (typeof stop === 'function') try { stop(); } catch { }
    dlg.showModal();
    played = new Set(); current = -1;
    track.scrollTo({ left: 0, top: 0 });
    inners.forEach(p => { p.scrollTop = 0; });
    onScroll(); applyDepth();
    track.focus({ preventScroll: true });
    const src = source(), beam = $('#bfBeam'), dim = $('.bf-dim');
    const b = board.getBoundingClientRect();
    drawBeam(src, b);
    if (reduce.matches) { beam.style.opacity = 0; return; }
    dim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' });
    if (narrow.matches) {
      opening = board.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 120, easing: 'ease-out', fill: 'backwards' });
      return;
    }
    // 1) 빛이 노트에서 솟아 보드 크기의 틀로 넓어진다  2) 그 틀 위에 보드가 맺힌다  3) 빛은 물러난다
    const GROW = 560, t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    beam.style.opacity = 1;
    cancelAnimationFrame(beamFrame);
    const grow = now => {
      const k = ease(Math.min(1, (now - t0) / GROW));
      const lerp = (a, z) => a + (z - a) * k, w0 = 18, h0 = 10;
      drawBeam(src, { left: lerp(src[0] - w0, b.left), right: lerp(src[0] + w0, b.right), top: lerp(src[1] - h0 - 30, b.top), bottom: lerp(src[1] + h0 - 30, b.bottom) });
      if (k < 1) beamFrame = requestAnimationFrame(grow);
    };
    beamFrame = requestAnimationFrame(grow);
    opening = board.animate([
      { transform: 'rotateX(14deg) scale(.97)', opacity: 0, filter: 'brightness(1.7) saturate(.35) blur(2px)' },
      { opacity: .7, filter: 'brightness(1.35) saturate(.6) blur(.6px)', offset: .45 },
      { transform: 'rotateX(1deg) rotateY(0deg)', opacity: 1, filter: 'none' }
    ], { duration: 640, delay: GROW - 160, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    beam.animate([{ opacity: 1 }, { opacity: 1, offset: .55 }, { opacity: .3 }], { duration: GROW + 900, easing: 'ease-in-out', fill: 'forwards' });
  };
  let beamFrame = 0;
  let closing = null;
  function closeBriefing(instant) {
    if (!dlg.open) return Promise.resolve();
    if (closing) return closing;
    if (instant || reduce.matches) { dlg.close(); return Promise.resolve(); }
    opening?.cancel();
    const src = source(), b = board.getBoundingClientRect();
    if (!narrow.matches) {
      cancelAnimationFrame(beamFrame);
      const t0 = performance.now(), D = 460;
      const shrink = now => {
        const k = Math.min(1, (now - t0) / D), e = k * k, lerp = (a, z) => a + (z - a) * e;
        drawBeam(src, { left: lerp(b.left, src[0] - 6), right: lerp(b.right, src[0] + 6), top: lerp(b.top, src[1] - 34), bottom: lerp(b.bottom, src[1] - 26) });
        if (k < 1) beamFrame = requestAnimationFrame(shrink);
      };
      beamFrame = requestAnimationFrame(shrink);
    }
    const anims = [
      board.animate([{ transform: getComputedStyle(board).transform, opacity: 1, filter: 'none' },
        { transform: narrow.matches ? 'translateY(24px)' : 'rotateX(12deg) scale(.97)', opacity: 0, filter: narrow.matches ? 'none' : 'brightness(1.6) blur(2px)' }],
        { duration: narrow.matches ? 220 : 260, easing: 'ease-in', fill: 'forwards' }),
      $('#bfBeam').animate([{ opacity: .9 }, { opacity: .9, offset: .4 }, { opacity: 0 }], { duration: 480, fill: 'forwards' }),
      $('.bf-dim').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, fill: 'forwards' })
    ];
    closing = Promise.all(anims.map(a => a.finished.catch(() => { }))).then(() => { dlg.close(); anims.forEach(a => a.cancel()); closing = null; });
    return closing;
  }
  window.closeBriefing = closeBriefing;
  dlg.querySelectorAll('[data-close]').forEach(b => b.onclick = () => closeBriefing());
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeBriefing(); });
  // 보드 바깥(어두워진 방)을 누르면 닫힌다 — 게임의 공통 dialog 클릭 처리보다 나중에 덮어쓴다
  $('.bf-dim').addEventListener('click', () => closeBriefing());
  dlg.addEventListener('close', () => {
    $('#bfBeam').style.opacity = '';
    try { if (location.hash === '#profile') history.replaceState(null, '', '#room/lab'); } catch { }
    try { actor().focus({ preventScroll: true }); } catch { }
  });

  // 빠른 길: 어디서든 연구실로 옮기고 바로 보드를 연다
  window.openProfile = function () {
    const go = () => requestAnimationFrame(() => requestAnimationFrame(window.openBriefing));
    document.querySelectorAll('dialog[open]').forEach(d => d !== dlg && d.close());
    if (typeof stage !== 'undefined' && stage !== 'lab') {
      show('lab', .3);
      try { registerVisit(); } catch { }
    }
    try { history.replaceState(null, '', '#profile'); } catch { }
    go();
  };
})();
