/* 등대 기록실 책장.
   책장에서 책을 고르면 화면이 그쪽으로 다가가고, 표지가 열리며
   왼쪽 면에 요약, 오른쪽부터 원본 쪽을 한 장씩 넘긴다. 좁은 화면은 한 면씩.
   본 스크립트(index.html의 메인 스크립트)의 el, modal, records, stage, sound, audioCtx, soundBus를 호출 시점에 쓴다. */
(function () {
  const R = 'coast/reports/';
  const BOOKS = [
    { id: 'deepfake-av', kind: '학술대회 논문 · 2026.11', short: '딥페이크 음성 탐지', c: '#7a3b3b', award: true,
      dir: 'coast/papers/deepfake/', pages: 12,
      title: '오디오-비주얼 간 불일치 분석을 통한 딥페이크 영상 내 음성 조작 구간 탐지 기법 연구',
      body: '<p class="award">🏆 2026 (사)한국디지털포렌식학회 동계학술대회 한국디지털포렌식학회장상 (팀 수상)</p>' +
        '<p>Audio-Visual Inconsistency Analysis for Temporal Localization of Audio Manipulation in Deepfake Videos</p>' +
        '<h4>나의 역할</h4><p>제3저자로 참여해 주로 데이터세트 제작을 맡았다.</p>' +
        '<h4>발표</h4><p>(사)한국디지털포렌식학회, 2026.11.09</p>' +
        '<p class="note">논문 본문은 공개하지 않습니다. 오른쪽 원본은 제목만 보이도록 가렸습니다.</p>' },
    { id: 'white-hat-ethics', kind: '학술 논문 · 2025.11', short: '화이트해커 제도', c: '#2b3f5c', dir: R + '화이트해커/', pages: 3 },
    { id: 'ntfs-file-times', kind: '과제 보고서 · 2026.04', short: 'MAC Time 분석', c: '#2f5d6b', dir: R + 'r1/', pages: 21 },
    { id: 'windows-app-traces', kind: '과제 보고서 · 2026.05', short: '윈도우 앱 흔적', c: '#4d6b4f', dir: R + 'r2/', pages: 34 },
    { id: 'jpeg-metadata', kind: 'CTF 풀이', short: '메타데이터 플래그', c: '#a8653f', dir: R + 'exiftool/', pages: 5, pdf: R + 'exiftool.pdf' },
    { id: 'pptx-image', kind: 'CTF 풀이', short: 'PPTX 숨은 이미지', c: '#6d5a7a', dir: R + 'pptx/', pages: 4, pdf: R + encodeURIComponent('pptx내부구조분석.pdf') },
    // 책장에 꽂지 않고 펼치기만 하는 책(파도 서점): 왼쪽 = 작가의 말, 오른쪽 = 본문(index.html records)
    { id: 'reading-traces', kind: '글 · 파도 서점', short: '흔적을 읽는 사람', c: '#b07c6a', pages: 0, solo: true,
      note: '<h4>작가의 말</h4><p>4년 동안 글과 기록을 써 오며 배운 것은, 한 문장 안에서도 일어난 일과 내 감정을 나누어 적는 법이었다.</p><p>디지털 포렌식을 공부하며 그 습관이 그대로 쓰인다는 걸 알았다. 흔적은 추측보다 먼저 검증할 수 있는 사실로 읽어야 하고, 왜곡 없이 남긴 기록은 부당함 앞에 선 사람에게 버틸 힘이 된다.</p><p>이어지는 글은 그 생각이 처음 시작된 자리에 대한 짧은 기록이다.</p>' }
  ];
  const byId = Object.fromEntries(BOOKS.map(b => [b.id, b]));
  const $ = (s, r = document) => r.querySelector(s);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  const dlg = document.createElement('dialog');
  dlg.id = 'shelfView';
  dlg.setAttribute('aria-labelledby', 'svTitle');
  dlg.innerHTML =
    '<div class="sv-bar"><h2 id="svTitle">등대 기록실 · 기록 책장</h2><span class="sv-sp"></span>' +
    '<button type="button" id="svBack" hidden>← 책장으로</button><button type="button" id="svClose" aria-label="책장 닫기">닫기 ×</button></div>' +
    '<div class="case" role="list"></div>' +
    '<p class="shelf-hint">책등을 누르면 책이 펼쳐져요. 왼쪽은 요약, 오른쪽부터 원본이에요.</p>' +
    '<div class="bk-stage"><div class="book" aria-live="polite"></div>' +
    '<div class="bk-nav"><button type="button" id="bkPrev" aria-label="이전 쪽">◀</button>' +
    '<input type="range" id="bkJump" min="0" value="0" aria-label="쪽 이동"><span class="count" id="bkCount"></span>' +
    '<button type="button" id="bkNext" aria-label="다음 쪽">▶</button>' +
    '<a id="bkPdf" target="_blank" rel="noopener" hidden>원본 PDF</a><button type="button" id="bkCopy">링크 복사</button></div>' +
    '<p class="bk-status" id="bkStatus" role="status"></p></div>';
  document.body.appendChild(dlg);

  // 책장: 위 칸 = 논문·보고서, 아래 칸 = CTF·얇은 책
  const caseEl = $('.case', dlg);
  const rows = [['deepfake-av', 'white-hat-ethics', 'ntfs-file-times', 'windows-app-traces'], ['jpeg-metadata', 'pptx-image']];
  const labels = ['논문 · 보고서', 'CTF 풀이'];
  rows.forEach((ids, i) => {
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = '<span class="row-label">' + labels[i] + '</span>';
    ids.forEach((id, j) => {
      const b = byId[id];
      const s = document.createElement('button');
      s.type = 'button'; s.className = 'spine' + (b.thin ? ' thin' : ''); s.dataset.id = id; s.setAttribute('role', 'listitem');
      s.style.setProperty('--c', b.c);
      if (!b.thin) s.style.setProperty('--h', (176 + ((j * 13) % 22)) + 'px');
      s.setAttribute('aria-label', titleOf(b) + ' — ' + b.kind + (b.pages ? ', 원본 ' + b.pages + '쪽' : ''));
      s.innerHTML = '<span class="band b1"></span><span class="t">' + b.short + '</span><span class="band b2"></span>' +
        (b.award ? '<span class="ribbon" title="수상"></span>' : '') + '<span class="k">' + (b.pages ? b.pages + '쪽' : '') + '</span>';
      s.onclick = () => openBook(id, s);
      row.appendChild(s);
    });
    row.insertAdjacentHTML('afterbegin', '<span class="prop" aria-hidden="true"></span>');
    row.insertAdjacentHTML('beforeend', i === 0 ? '<span class="prop" aria-hidden="true" style="transform:scaleX(-1)"></span>' : '<span class="prop shell" aria-hidden="true"></span>');
    caseEl.appendChild(row);
  });

  function rec(id) { try { return records[id]; } catch { return null; } }
  function titleOf(b) { return b.title || rec(b.id)?.title || b.short; }
  function bodyOf(b) { return b.body || (b.note ? b.note + '<hr class="pb">' : '') + (rec(b.id)?.body || '').replaceAll('<h2>', '<h4>').replaceAll('</h2>', '</h4>'); }

  // ── 소리: 마을 소리 설정을 따르는 짧은 종이 소리 ──
  function paper() {
    try {
      if (!sound || !audioCtx || audioCtx.state !== 'running') return;
      const t = audioCtx.currentTime, len = .22, buf = audioCtx.createBuffer(1, audioCtx.sampleRate * len, audioCtx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) { const k = i / d.length; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2) * (0.6 + 0.4 * Math.sin(k * 40)); }
      const src = audioCtx.createBufferSource(); src.buffer = buf;
      const f = audioCtx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .7;
      const g = audioCtx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      src.connect(f); f.connect(g); g.connect(soundBus); src.start(t);
    } catch { }
  }

  // ── 줌: 책장 위치로 다가가기 ──
  function zoomTo(on) {
    const scene = document.getElementById('path');
    if (!scene || reduce.matches) return Promise.resolve();
    const label = dlg.classList.contains('solo') ? '별의 글 펼치기' : '기록 책장';
    const spot = [...document.querySelectorAll('#spots .hot')].find(h => h.textContent === label);
    const r = scene.getBoundingClientRect();
    let ox = r.width * .62, oy = r.height * .5;
    if (spot) { const s = spot.getBoundingClientRect(); ox = s.left + s.width / 2 - r.left; oy = s.bottom - r.top; }
    scene.style.transformOrigin = ox + 'px ' + oy + 'px';
    // 앞서 확대한 애니메이션(fill: forwards)을 지워야 닫은 뒤 방이 1.75배로 굳지 않는다
    scene.getAnimations().forEach(x => x.cancel());
    const frames = [{ transform: 'scale(1)', filter: 'none' }, { transform: 'scale(1.75)', filter: 'brightness(.8)' }];
    const a = scene.animate(on ? frames : frames.reverse(), { duration: 520, easing: 'cubic-bezier(.45,.05,.2,1)', fill: on ? 'forwards' : 'none' });
    return a.finished.catch(() => { });
  }

  // ── 상태 ──
  let book = null, P = [], at = 0, busy = false, spineEl = null, nSum = 1;
  let gen = 0;  // 닫히거나 새 동작이 시작되면 올라간다: 이전 애니메이션의 뒤늦은 마무리를 무시하기 위함
  const bookEl = $('.book', dlg);
  const single = () => matchMedia('(max-width: 760px)').matches;
  const step = () => single() ? 1 : 2;
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeInOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const easeOut = k => 1 - Math.pow(1 - k, 3);
  function tween(from, to, dur, ease, frame) {
    return new Promise(res => {
      const t0 = performance.now();
      const f = now => { const k = Math.min(1, (now - t0) / dur); frame(lerp(from, to, ease(k))); k < 1 ? requestAnimationFrame(f) : res(); };
      requestAnimationFrame(f);
    });
  }

  // ── 쪽 두께: 남은 쪽 4장당 1px(최소 1px, 최대 8px)의 종이 단면 ──
  const thick = n => n > 0 ? Math.min(8, Math.max(1, Math.ceil(n / 4))) : 0;
  function edges(n, side) {
    const out = [];
    for (let i = 1; i <= thick(n); i++) out.push(side * i + 'px ' + i * .5 + 'px 0 ' + (i % 2 ? '#ecdfc4' : '#cdb994'));
    return out;
  }
  const stackShadow = (n, side) => edges(n, side).concat('0 10px 30px #0b1d2660').join(',');

  function pageHTML(i) {
    const p = P[i];
    if (!p) return '<div class="blank"></div>';
    if (typeof p === 'object') return '<div class="sum">' + p.sum + '</div>';
    return '<img src="' + p + '" alt="' + titleOf(book) + ' 원본 ' + (i - nSum + 1) + '쪽" decoding="async" draggable="false">';
  }
  function preload(i) { for (let k = i; k < i + 4; k++) if (typeof P[k] === 'string') { const im = new Image(); im.src = P[k]; } }
  const pageLabel = i => !book.pages ? (i + 1) + '쪽' : i < nSum ? (nSum > 1 ? '요약 ' + (i + 1) : '요약') : (i - nSum + 1) + '쪽';

  // ── 쪽 나눔: 요약 글을 실제 쪽 크기에 맞춰 재고, 넘치면 다음 쪽으로 잇는다 (스크롤 없음) ──
  function paginate() {
    const b = book;
    const was = dlg.classList.contains('reading');
    if (!was) dlg.classList.add('reading');
    bookEl.classList.toggle('single', single());
    const m = document.createElement('div');
    m.className = 'sheet r measure'; m.setAttribute('aria-hidden', 'true'); m.innerHTML = '<div class="sum"></div>';
    bookEl.appendChild(m);
    const box = m.firstChild, fits = () => box.scrollHeight <= box.clientHeight + 1;
    const src = document.createElement('div');
    src.innerHTML = '<p class="kind">' + b.kind + '</p><h3>' + titleOf(b) + '</h3>' + bodyOf(b) +
      (b.pages ? '<p class="go">▶ 넘기면 원본 ' + b.pages + '쪽이 이어져요.</p>' : '');
    const pages = [];
    const flush = () => { pages.push(box.innerHTML); box.innerHTML = ''; };
    // 글자만 있는 문단은 단어 단위로 잘라 남은 자리를 채운다. 남은 부분을 돌려준다(하나도 안 들어가면 원래 문단).
    function split(par) {
      if (par.children.length) return par;
      const words = par.textContent.split(/(\s+)/), q = par.cloneNode(false);
      box.appendChild(q);
      let lo = 0, hi = words.length;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; q.textContent = words.slice(0, mid).join(''); if (fits()) lo = mid; else hi = mid - 1; }
      if (lo < 3) { q.remove(); return par; }
      q.textContent = words.slice(0, lo).join('');
      const r = par.cloneNode(false); r.classList.add('cont'); r.textContent = words.slice(lo).join('').trimStart();
      return r;
    }
    for (let blk of [...src.children]) {
      if (blk.classList.contains('pb')) { if (box.children.length) flush(); continue; }  // 쪽 나눔 표시: 다음 글은 새 쪽에서
      for (let guard = 0; guard < 40; guard++) {
        box.appendChild(blk);
        if (fits()) break;
        blk.remove();
        const empty = !box.children.length;
        if (blk.tagName === 'P') {
          const rest = split(blk);
          if (rest === blk && empty) { box.appendChild(blk); break; }  // 한 쪽에도 안 들어가는 덩어리: 그대로 둔다
          blk = rest;
        } else if (empty) { box.appendChild(blk); break; }
        // 쪽 맨 아래에 홀로 남은 소제목은 다음 쪽으로 함께 넘긴다
        // (소제목 바로 밑의 짧은 날짜 줄도 소제목과 한 묶음)
        const head = el => /^H[2-4]$/.test(el.tagName), meta = el => el.tagName === 'P' && !el.classList.contains('cont') && el.textContent.length < 50 && el.previousElementSibling && head(el.previousElementSibling);
        const carry = [];
        for (let t; box.children.length > 1 && (t = box.lastElementChild) && (head(t) || meta(t));) { carry.unshift(t); t.remove(); }
        flush();
        carry.forEach(c => box.appendChild(c));
      }
    }
    if (box.children.length || !pages.length) flush();
    m.remove();
    if (!was) dlg.classList.remove('reading');
    nSum = pages.length;
    P = pages.map(h => ({ sum: h })).concat(Array.from({ length: b.pages }, (_, i) => b.dir + String(i + 1).padStart(2, '0') + '.jpg'));
  }
  function repage() {
    const old = nSum, inOrig = at >= old;
    paginate();
    at = inOrig ? at - old + nSum : Math.min(at, nSum - 1);
  }

  function layout() {
    const one = single();
    bookEl.classList.toggle('single', one);
    if (!one && at % 2) at -= 1;
    const shownR = one ? at : at + 1;
    bookEl.innerHTML =
      '<div class="stack l" style="box-shadow:' + stackShadow(one ? 0 : at, -1) + '"></div>' +
      '<div class="stack r" style="box-shadow:' + stackShadow(Math.max(0, P.length - 1 - shownR), 1) + '"></div>' +
      '<div class="sheet l">' + pageHTML(one ? -1 : at) + '</div><div class="sheet r">' + pageHTML(shownR) + '</div>' +
      '<div class="gutter" aria-hidden="true"></div><div class="cast l" aria-hidden="true"></div><div class="cast r" aria-hidden="true"></div>';
    const last = one ? P.length - 1 : Math.max(0, P.length - 1 - ((P.length - 1) % 2));
    const jump = $('#bkJump', dlg);
    jump.max = String(last); jump.step = String(step()); jump.value = String(at);
    jump.hidden = P.length < 3;
    $('#bkPrev', dlg).disabled = at <= 0;
    $('#bkNext', dlg).disabled = at + step() > P.length - 1;
    const shown = one ? [at] : [at, at + 1].filter(i => i < P.length);
    $('#bkCount', dlg).textContent = shown.map(pageLabel).join(' · ') + ' / ' + (book.pages || nSum) + '쪽';
    preload(at + step());
  }

  // ── 넘기기: 한 장(leaf)을 세우고 각도 θ를 직접 그린다 (0° = 오른쪽에 누움, 180° = 왼쪽에 누움) ──
  function prepare(dir) {
    const one = single(), to = at + dir * step();
    if (to < 0 || to > P.length - 1) return null;
    const leaf = document.createElement('div'); leaf.className = 'leaf';
    const right = $('.sheet.r', bookEl), left = $('.sheet.l', bookEl);
    const back = one ? '<div class="blank"></div>' : null;
    if (dir > 0) {
      // 오른쪽 면이 넘어가며 뒷면이 다음 펼침의 왼쪽 면이 된다
      leaf.innerHTML = '<div class="front">' + pageHTML(one ? at : at + 1) + '</div><div class="back">' + (back || pageHTML(to)) + '</div>';
      right.innerHTML = pageHTML(one ? to : to + 1);
    } else {
      leaf.innerHTML = '<div class="front">' + pageHTML(one ? to : to + 1) + '</div><div class="back">' + (back || pageHTML(at)) + '</div>';
      if (!one) left.innerHTML = pageHTML(to);
    }
    bookEl.appendChild(leaf);
    const f = { leaf, dir, to, one, start: dir > 0 ? 0 : 180, faces: [...leaf.children], castL: $('.cast.l', bookEl), castR: $('.cast.r', bookEl) };
    draw(f, f.start);
    return f;
  }
  function setCast(el, a, e) { el.style.opacity = (a * .9).toFixed(3); el.style.setProperty('--e', (e * 100).toFixed(1) + '%'); }
  function draw(f, th) {
    f.th = th;
    const r = th * Math.PI / 180, s = Math.sin(r), c = Math.cos(r);
    f.leaf.style.transform = 'rotateY(' + (-th) + 'deg)';
    f.leaf.style.setProperty('--sh', s.toFixed(3));        // 세워질수록 휨 그림자가 짙어진다
    setCast(f.castR, th < 90 ? s : 0, c);                     // 아래 면에 드리우는 그림자: 넘기는 장의 끝에서 시작
    if (f.one) {
      const o = th > 90 ? (1 - (th - 90) / 90).toFixed(3) : '1';  // 한 면 보기: 반을 넘긴 뒤부터 사라진다
      f.faces.forEach(d => { d.style.opacity = o; });
    } else setCast(f.castL, th > 90 ? s : 0, -c);
  }
  async function run(f, target, dur, ease) {
    const g = gen;
    await tween(f.th, target, dur, ease, th => draw(f, th));
    if (g !== gen || !book) return;
    if (target !== f.start) at = f.to;
    layout();
    busy = false;
  }
  function settle(dir) { // 동작 줄이기: 회전 대신 옆으로 살짝 밀리며 나타남
    bookEl.querySelectorAll('.sheet').forEach(s => s.animate([{ opacity: 0, transform: 'translateX(' + dir * 20 + 'px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' }));
  }
  function flip(dir) {
    if (busy || !book) return;
    const to = at + dir * step();
    if (to < 0 || to > P.length - 1) return;
    goTo(to, dir);
  }
  function goTo(to, dir = Math.sign(to - at)) {
    if (busy || to === at || !book) return;
    if (reduce.matches || Math.abs(to - at) > step()) { at = to; layout(); paper(); if (reduce.matches) settle(dir); return; }
    const f = prepare(dir); if (!f) return;
    busy = true; paper(); clearPeek();
    run(f, dir > 0 ? 180 : 0, 640, easeInOut);
  }

  // ── 끌어서 넘기기: 잡은 쪽의 끝이 손가락을 따라온다 ──
  let drag = null;
  function angleAt(x) {
    const d = drag;
    if (d.one) { const k = (x - d.x0) / (d.pw * 1.1); return d.dir > 0 ? clamp(-k, 0, 1) * 180 : 180 - clamp(k, 0, 1) * 180; }
    const edge0 = d.spine + d.dir * d.pw;                    // 잡은 장의 바깥 끝
    const c = clamp((x + edge0 - d.x0 - d.spine) / d.pw, -1, 1); // 끝의 화면 위치 = 책 등 + cos θ · 쪽 폭
    return Math.acos(c) * 180 / Math.PI;
  }
  bookEl.addEventListener('pointerdown', e => {
    if (!book || e.button > 0) return;
    drag = { id: e.pointerId, x0: e.clientX, pts: [[e.timeStamp, e.clientX]], f: null, dir: 0 };
    if (busy || reduce.matches) return;
    const r = bookEl.getBoundingClientRect(), one = single(), pw = one ? r.width : r.width / 2, spine = one ? r.left : r.left + pw, x = e.clientX;
    let dir = one ? (x > r.left + pw * .6 ? 1 : x < r.left + pw * .4 ? -1 : 0) : (x > spine + pw * .55 ? 1 : x < spine - pw * .55 ? -1 : 0);
    if (dir > 0 && at + step() > P.length - 1) dir = 0;
    if (dir < 0 && at <= 0) dir = 0;
    Object.assign(drag, { dir, pw, spine, one });
  });
  bookEl.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) { peek(e); return; }
    drag.pts.push([e.timeStamp, e.clientX]); if (drag.pts.length > 6) drag.pts.shift();
    if (!drag.f) {
      const dx = e.clientX - drag.x0;
      if (!drag.dir || busy || !(drag.dir > 0 ? dx < -6 : dx > 6)) return;
      drag.f = prepare(drag.dir); if (!drag.f) { drag.dir = 0; return; }
      busy = true; paper(); clearPeek();
      try { getSelection().removeAllRanges(); } catch { }
      try { bookEl.setPointerCapture(e.pointerId); } catch { }
    }
    draw(drag.f, angleAt(e.clientX));
  });
  function release(e) {
    const d = drag;
    if (!d || d.id !== e.pointerId) return;
    drag = null;
    if (d.f) {
      const a = d.pts[0], b = d.pts[d.pts.length - 1], vx = (b[1] - a[1]) / Math.max(1, b[0] - a[0]);
      const th = d.f.th, end = d.dir > 0 ? 180 : 0;
      const fling = d.dir > 0 ? vx < -.4 : vx > .4, undo = d.dir > 0 ? vx > .4 : vx < -.4;
      const done = e.type !== 'pointercancel' && !undo && (fling || (d.dir > 0 ? th > 90 : th < 90));
      const target = done ? end : d.f.start;
      run(d.f, target, Math.max(160, 600 * Math.abs(target - th) / 180), easeOut);
      return;
    }
    if (e.type === 'pointercancel') return;
    const dx = e.clientX - d.x0;
    if (Math.abs(dx) > 40) flip(dx < 0 ? 1 : -1);
    else if (Math.abs(dx) < 8 && e.target.tagName === 'IMG') flip(e.target.closest('.sheet.l') ? -1 : 1);
  }
  bookEl.addEventListener('pointerup', release);
  bookEl.addEventListener('pointercancel', release);
  // 책 위에서 눌렀다가 바깥에서 놓은 경우(아직 끌기 전이라 캡처가 없음) 상태를 비운다
  const forget = e => { if (drag && drag.id === e.pointerId && !drag.f) drag = null; };
  addEventListener('pointerup', forget);
  addEventListener('pointercancel', forget);

  // ── 모서리 들춤: 마우스를 아래 모서리에 대면 종이 귀가 살짝 접힌다 ──
  function peek(e) {
    if (!fine.matches || busy || !book || reduce.matches) return;
    const r = bookEl.getBoundingClientRect(), z = 64, low = e.clientY > r.bottom - z;
    bookEl.classList.toggle('peek-r', low && e.clientX > r.right - z && at + step() <= P.length - 1);
    bookEl.classList.toggle('peek-l', low && e.clientX < r.left + z && at > 0 && !single());
  }
  function clearPeek() { bookEl.classList.remove('peek-r', 'peek-l'); }
  bookEl.addEventListener('pointerleave', clearPeek);

  // ── 표지 ──
  function faceHTML(b) { return '<small>' + b.kind + '</small><b>' + titleOf(b) + '</b>' + (b.award ? '<small>🏆 학회장상</small>' : ''); }
  function spineHTML(b) { return '<span class="band b1"></span><span class="t">' + b.short + '</span><span class="band b2"></span>'; }
  function makeCover() {
    const cv = document.createElement('div'); cv.className = 'cover';
    cv.style.setProperty('--c', book.c);
    cv.innerHTML = '<div class="face">' + faceHTML(book) + '</div><div class="inner"></div>';
    cv.firstChild.style.boxShadow = ['inset 0 0 0 9px #e9c97a88'].concat(edges(P.length - 1, 1)).join(',');
    return cv;
  }
  function openCover(fast) {
    if (reduce.matches) return;
    const cv = makeCover(), d = fast ? 680 : 950;
    bookEl.appendChild(cv);
    cv.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(0)', offset: fast ? .05 : .25 }, { transform: 'rotateY(-180deg)' }], { duration: d, easing: 'cubic-bezier(.45,.05,.2,1)' })
      .finished.then(() => cv.remove(), () => cv.remove());
    setTimeout(paper, d * .4);
    if (!single()) bookEl.querySelectorAll('.sheet.l,.stack.l').forEach(x => x.animate([{ opacity: 0 }, { opacity: 0, offset: .35 }, { opacity: 1 }], { duration: d, easing: 'ease-out' }));
  }

  // ── 책장에서 꺼내기 / 다시 꽂기: 책등 → 반 바퀴 돌며 날아가 → 표지 ──
  function coverBox() {
    const r = bookEl.getBoundingClientRect(), one = single(), pw = one ? r.width : r.width / 2;
    return { left: one ? r.left : r.left + pw, top: r.top, width: pw, height: r.height };
  }
  function midBox(A, B, ratio) {
    const h = lerp(A.height, B.height, .5), w = h * ratio;
    const cx = lerp(A.left + A.width / 2, B.left + B.width / 2, .5), cy = lerp(A.top + A.height / 2, B.top + B.height / 2, .5);
    return { left: cx - w / 2, top: cy - h / 2, width: w, height: h };
  }
  const frame = (b, deg) => ({ left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', transform: 'perspective(1400px) rotateY(' + deg + 'deg)' });
  function dress(fl, b, asSpine) {
    fl.className = asSpine ? 'spine flyer' : 'flyer fc';
    fl.innerHTML = asSpine ? spineHTML(b) : faceHTML(b);
  }
  async function fly(b, A, B, fromSpine) {
    const fl = document.createElement('div');
    fl.style.setProperty('--c', b.c); dress(fl, b, fromSpine);
    Object.assign(fl.style, frame(A, 0));
    dlg.appendChild(fl);
    const M1 = midBox(A, B, A.width / A.height), M2 = midBox(A, B, B.width / B.height);
    const s = fromSpine ? 1 : -1;
    await fl.animate([frame(A, 0), frame(M1, 90 * s)], { duration: 230, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }).finished.catch(() => { });
    dress(fl, b, !fromSpine);
    await fl.animate([frame(M2, -90 * s), frame(B, 0)], { duration: 280, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).finished.catch(() => { });
    return fl;
  }

  function setBook(id, fromSpine) {
    const b = byId[id];
    book = b; at = 0; spineEl = fromSpine || dlg.querySelector('.spine[data-id="' + id + '"]');
    paginate();
    $('#svTitle', dlg).textContent = b.short;
    $('#svBack', dlg).hidden = false;
    const pdf = $('#bkPdf', dlg); pdf.hidden = !b.pdf; if (b.pdf) pdf.href = b.pdf;
    $('#bkStatus', dlg).textContent = '';
    layout();
  }
  function enterBook(intro) {
    dlg.classList.add('reading');
    if (intro && !reduce.matches) bookEl.animate([{ opacity: 0, transform: 'scale(.55) translateY(30px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.2,.8,.2,1)' });
    openCover(!intro);
    try { history.replaceState(null, '', '#record/' + book.id); } catch { }
    $('#bkNext', dlg).focus({ preventScroll: true });
  }
  function openBook(id, fromSpine) {
    if (busy || !byId[id]) return;
    if (fromSpine && !reduce.matches && !dlg.classList.contains('reading')) return pullOut(id, fromSpine);
    setBook(id, fromSpine); enterBook(true);
  }
  async function pullOut(id, s) {
    const g = ++gen; busy = true;
    setBook(id, s);
    dlg.classList.add('reading'); const B = coverBox(); dlg.classList.remove('reading');  // 펼친 뒤 표지가 놓일 자리
    caseEl.classList.add('pulling'); s.classList.add('out');
    const lift = s.animate([{ transform: 'translateY(-12px)' }, { transform: 'translateY(-34px) scale(1.04)' }], { duration: 200, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
    const undo = () => { lift.cancel(); s.style.visibility = ''; s.classList.remove('out'); caseEl.classList.remove('pulling'); };
    await lift.finished.catch(() => { });
    if (g !== gen) return;
    const A = s.getBoundingClientRect();
    s.style.visibility = 'hidden';
    const fl = await fly(book, A, B, true);
    if (g !== gen) { fl.remove(); return; }
    undo(); busy = false;
    enterBook(false);
    fl.remove();
  }
  async function putBack() {
    if (busy || !book) return;
    if (book.solo) { dlg.close(); return; }
    const s = spineEl, b = book;
    if (!s || reduce.matches) return toShelf();
    const g = ++gen; busy = true; clearPeek();
    const cv = makeCover(); cv.style.transform = 'rotateY(-180deg)'; bookEl.appendChild(cv);
    if (!single()) bookEl.querySelectorAll('.sheet.l,.stack.l').forEach(x => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 480, fill: 'forwards' }));
    setTimeout(paper, 200);
    await cv.animate([{ transform: 'rotateY(-180deg)' }, { transform: 'rotateY(0)' }], { duration: 480, easing: 'cubic-bezier(.45,.05,.2,1)', fill: 'forwards' }).finished.catch(() => { });
    if (g !== gen) return;
    const A = coverBox();
    toShelf(true);
    s.style.visibility = 'hidden'; caseEl.classList.add('pulling');
    const fl = await fly(b, A, s.getBoundingClientRect(), false);
    fl.remove();
    if (g !== gen) return;
    s.style.visibility = ''; caseEl.classList.remove('pulling');
    s.animate([{ transform: 'translateY(-26px)' }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' });
    busy = false;
    s.focus({ preventScroll: true });
  }
  function toShelf(noFocus) {
    book = null; dlg.classList.remove('reading'); clearPeek();
    $('#svTitle', dlg).textContent = '등대 기록실 · 기록 책장';
    $('#svBack', dlg).hidden = true;
    try { history.replaceState(null, '', '#room/archive'); } catch { }
    if (!noFocus) (spineEl || dlg.querySelector('.spine')).focus({ preventScroll: true });
  }

  window.shelfHas = id => Object.hasOwn(byId, id) && !byId[id].solo;
  window.readerHas = id => !!byId[id]?.solo;
  // 파도 서점: 책장 없이 같은 책 펼침 연출로 바로 연다
  window.openReader = async function (id) {
    if (!byId[id]?.solo) return;
    dlg.classList.add('solo');
    if (!dlg.open) { await zoomTo(true); modal('shelfView'); }
    openBook(id);
    $('#svBack', dlg).hidden = true;
  };
  window.openShelf = async function (id) {
    if (!dlg.open) {
      await zoomTo(true);
      modal('shelfView');
    }
    if (id && byId[id]) openBook(id); else toShelf();
  };

  $('#svClose', dlg).onclick = () => dlg.close();
  $('#svBack', dlg).onclick = putBack;
  $('#bkPrev', dlg).onclick = () => flip(-1);
  $('#bkNext', dlg).onclick = () => flip(1);
  $('#bkJump', dlg).oninput = e => { if (busy) { e.target.value = String(at); return; } at = +e.target.value; layout(); };
  $('#bkCopy', dlg).onclick = async () => {
    const url = new URL(location.href); url.hash = 'record/' + book.id;
    try { await navigator.clipboard.writeText(url.href); $('#bkStatus', dlg).textContent = '링크를 복사했어요.'; }
    catch { $('#bkStatus', dlg).textContent = url.href; }
  };
  dlg.addEventListener('keydown', e => {
    if (!book) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); flip(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); flip(-1); }
  });
  dlg.addEventListener('cancel', e => { if (book && !busy) { e.preventDefault(); putBack(); } });  // 움직이는 중이면 그냥 닫는다
  dlg.addEventListener('close', () => {
    gen++; book = null; busy = false; drag = null; dlg.classList.remove('reading'); clearPeek();
    dlg.querySelectorAll('.flyer').forEach(x => x.remove());
    caseEl.classList.remove('pulling');
    dlg.querySelectorAll('.spine').forEach(x => { x.style.visibility = ''; x.classList.remove('out'); x.getAnimations().forEach(a => a.cancel()); });
    const room = dlg.classList.contains('solo') ? '#room/shop' : '#room/archive';
    try { if (location.hash.startsWith('#record/')) history.replaceState(null, '', room); } catch { }
    zoomTo(false);
    dlg.classList.remove('solo');
    try { actor().focus({ preventScroll: true }); } catch { }
  });
  addEventListener('resize', () => {
    if (!book) return;
    if (drag && drag.f) { drag = null; busy = false; repage(); layout(); return; }  // 끄는 중에 화면이 바뀌면 넘김을 취소
    if (!busy) { repage(); layout(); }
  });
  // 글꼴이 늦게 도착하면 글 길이가 달라지므로 다시 나눈다
  document.fonts?.ready.then(() => { if (book && !busy) { repage(); layout(); } });
})();
