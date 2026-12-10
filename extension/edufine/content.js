// 에듀파인 화면에 보이는 내용만 읽어서 백그라운드로 전달한다. (클릭·입력 없음, 문서 본문은 읽지 않음)
//  - 상단 알림줄: "결재(긴급) 8(0) | … | 문서진행 7 | 발송대기 0 | … | 메일 0"
//  - 로그인 유지 남은 시간: "연장 5:07"
//  - 문서진행 / 결재대기 화면이 열려 있을 때: 목록 표(제목·발신부서·기안일시 등)
(function () {
  const COUNT_RE = /문서진행\s*(\d+)\s*\|\s*발송대기\s*(\d+)\s*\|[\s\S]{0,40}?메일\s*(\d+)/;
  const APPROVAL_RE = /결재\s*\(긴급\)\s*(\d+)\s*\(\s*(\d+)\s*\)/;
  const INTERVAL_MS = 60 * 1000;

  function pageText() {
    return (document.body && document.body.innerText) || '';
  }

  function readCounts() {
    const text = pageText();
    const m = COUNT_RE.exec(text);
    if (!m) return null;
    const counts = { progress: Number(m[1]), outbox: Number(m[2]), mail: Number(m[3]) };
    const a = APPROVAL_RE.exec(text);
    if (a) {
      counts.approval = Number(a[1]);
      counts.urgent = Number(a[2]);
    }
    return counts;
  }

  // 제목·기안일시 칸이 있는 목록 표를 항목 배열로 바꾼다.
  // 업무포털(○○.eduptl.kr) 첫 화면의 "K-에듀파인 전자결재 현황"(건수)과 "K-에듀파인 문서함 > 결재대기"(제목) 칸을 읽는다.
  function readPortal() {
    if (!/eduptl\.kr$/.test(location.hostname)) return null;
    const norm = (s) => (s || '').replace(/\s+/g, '');
    const out = { counts: null, approvals: null };
    const leaf = (t) => Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,strong,b,p,span,a,div,li,button'))
      .filter((e) => norm(e.textContent) === t);
    const climb = (el, ok, max = 10) => { for (let i = 0; el && i < max; i++, el = el.parentElement) if (ok(el)) return el; return null; };
    // 1) 건수
    for (const h of leaf('K-에듀파인전자결재현황')) {
      const box = climb(h, (e) => /발송대기/.test(e.textContent) && /메일/.test(e.textContent));
      if (!box) continue;
      const t = box.innerText.replace(/\s+/g, ' ');
      const num = (re) => { const m = re.exec(t); return m ? Number(m[1]) : null; };
      const a = /결재\s*\(긴급\)\s*(\d+)\s*\(\s*(\d+)\s*\)/.exec(t);
      const progress = num(/문서진행\s*(\d+)/), outbox = num(/발송대기\s*(\d+)/), mail = num(/메일\s*(\d+)/);
      if (progress != null && outbox != null) {
        out.counts = { progress, outbox, mail: mail || 0 };
        if (a) { out.counts.approval = Number(a[1]); out.counts.urgent = Number(a[2]); }
      }
      break;
    }
    // 2) 결재대기 제목 목록 (문서함 칸의 "결재대기" 탭이 선택돼 있을 때만)
    const TABS = ['결재대기', '공람대기', '공문게시'];
    for (const tab of leaf('결재대기')) {
      if (tab.querySelector('*')) continue; // 글자만 든 가장 안쪽 칸으로 비교
      const box = climb(tab, (e) => { const t = norm(e.textContent); return t.includes('공람대기') && (t.includes('새로고침') || t.includes('문서함')); });
      if (!box || norm(box.textContent).includes('공지사항')) continue;
      // 선택된 탭은 다른 탭과 모양(색·굵기·class)이 다르다
      const style = (e) => { const cs = getComputedStyle(e); return cs.color + cs.fontWeight + e.className + (e.parentElement ? e.parentElement.className : '') + (e.getAttribute('aria-selected') || ''); };
      const others = TABS.slice(1).map((n) => Array.from(box.querySelectorAll('*')).find((e) => norm(e.textContent) === n && !e.querySelector('*'))).filter(Boolean);
      if (others.length && others.some((o) => style(o) === style(tab))) continue; // 다른 탭이 선택돼 있음
      const seen = new Set(), items = [];
      const rows = Array.from(box.querySelectorAll('li, tr')).filter((r) => r.getClientRects().length);
      const cand = rows.length ? rows : Array.from(box.querySelectorAll('a')).filter((r) => r.getClientRects().length);
      for (const r of cand) {
        const t = norm(r.textContent);
        if (t.length < 6 || TABS.some((n) => t === n || t.startsWith(n + '공')) || /새로고침|교육안내/.test(t) && t.length < 30) continue;
        if (r.querySelector('li, tr')) continue;
        const a = r.tagName === 'A' ? r : r.querySelector('a');
        const leaves = Array.from(r.querySelectorAll('*')).filter((e) => !e.children.length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
        let title = (a && (a.getAttribute('title') || a.textContent)) || leaves.sort((x, y) => y.length - x.length)[0] || '';
        title = title.replace(/\s+/g, ' ').trim();
        if (!title || title.length < 4 || seen.has(title)) continue;
        seen.add(title);
        const all = Array.from(r.querySelectorAll('*')).filter((e) => !e.children.length).map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
        const who = all.filter((x) => x !== title && x.length <= 6 && /^[가-힣]{2,5}$/.test(x)).pop() || '';
        items.push({ title, dept: who, at: '', state: '', no: '', urgent: /긴급/.test(r.innerHTML) });
      }
      out.approvals = items;
      break;
    }
    return out.counts || out.approvals ? out : null;
  }

  // K-에듀파인 화면(넥사크로)은 <table>이 아니라 id가 "…grd.body.gridrow_0.cell_0_2" 꼴인 칸들로 그려진다.
  // 그 칸 id를 따라 머리줄·본문을 읽고, 그 표가 들어 있는 화면의 버튼 글자로 어떤 목록인지 구분한다.
  function readNexa(kind) {
    const norm = (s) => (s || '').replace(/\s+/g, '');
    const grids = {};
    for (const el of document.querySelectorAll('[id*="gridrow_"]')) {
      const m = /^(.*)\.(head|body)\.gridrow_(-?\d+)\.cell_(-?\d+)_(\d+)$/.exec(el.id);
      if (!m) continue;
      const g = grids[m[1]] || (grids[m[1]] = { id: m[1], head: {}, rows: {} });
      const col = Number(m[5]);
      if (m[2] === 'head') {
        const t = norm(el.textContent);
        if (t) g.head[col] = t;
      } else {
        const r = Number(m[3]);
        (g.rows[r] || (g.rows[r] = {}))[col] = el;
      }
    }
    const pick = (g, ...names) => {
      for (const n of names) for (const c in g.head) if (g.head[c] === n) return Number(c);
      for (const n of names) for (const c in g.head) if (g.head[c].includes(n)) return Number(c);
      return -1;
    };
    // 표가 들어 있는 화면(form)의 글자
    const formText = (g) => {
      let id = g.id;
      for (let i = 0; i < 6; i++) {
        const k = id.lastIndexOf('.form');
        if (k < 0) break;
        id = id.slice(0, k + 5);
        const el = document.getElementById(id);
        const t = el ? norm(el.textContent) : '';
        if (t.includes('일괄결재') || t.includes('결재경로변경') || t.includes('연속결재') || t.includes('회수')) return t;
        id = id.slice(0, k);
      }
      return '';
    };
    let best = null;
    for (const g of Object.values(grids)) {
      const iTitle = pick(g, '제목'), iAt = pick(g, '기안일시', '기안일', '접수일시', '발송일시');
      if (iTitle < 0 || iAt < 0) continue;
      const iState = pick(g, '진행상태');
      const ft = formText(g);
      const isApproval = ft.includes('일괄결재') || ft.includes('연속결재');
      const isProgress = iState >= 0 || ft.includes('결재경로변경');
      if (kind === 'approvals' ? !(isApproval && !isProgress) : !isProgress) continue;
      const txt = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
      const iDept = pick(g, '기안(발송)부서', '기안부서', '발송부서', '부서'), iNo = pick(g, '문서번호');
      const items = [];
      for (const r of Object.keys(g.rows).map(Number).sort((a, b) => a - b)) {
        const row = g.rows[r];
        const title = txt(row[iTitle]);
        if (!title) continue;
        const all = Object.values(row).map((e) => e.innerHTML).join(' ');
        items.push({
          title, dept: txt(row[iDept]), at: txt(row[iAt]), state: iState >= 0 ? txt(row[iState]) : '', no: txt(row[iNo]),
          urgent: /긴급|urgent|emergency/i.test(all)
        });
      }
      if (!best || items.length > best.length) best = items;
    }
    return best;
  }

  function readTable(needState) {
    // 머리줄(제목·기안일시 칸)을 표 어디서든 찾고, 칸 합치기(colspan)·머리/본문이 나뉜 표도 읽는다.
    const norm = (s) => (s || '').replace(/\s+/g, '');
    const width = (r) => Array.from(r.cells).reduce((n, c) => n + (c.colSpan || 1), 0);
    const headRow = Array.from(document.querySelectorAll('tr')).find((r) => {
      const t = norm(r.innerText);
      return r.cells.length >= 3 && t.includes('제목') && /기안일|접수일|발송일/.test(t) && (!needState || t.includes('진행상태'));
    });
    if (!headRow) return null;
    const pos = [];
    let x = 0;
    for (const c of headRow.cells) { pos.push([norm(c.innerText), x]); x += c.colSpan || 1; }
    const ncol = x;
    const find = (...names) => {
      for (const n of names) { const p = pos.find(([k]) => k === n); if (p) return p[1]; }
      for (const n of names) { const p = pos.find(([k]) => k.includes(n)); if (p) return p[1]; }
      return -1;
    };
    const iTitle = find('제목'), iDept = find('기안(발송)부서', '기안부서', '발송부서', '부서');
    const iAt = find('기안일시', '기안일', '접수일시', '발송일시'), iState = find('진행상태');
    const iNo = find('문서번호'), iIcon = pos.find(([k]) => k === '상태') ? find('상태') : -1;
    const cellAt = (row, i) => {
      if (i < 0) return null;
      let p = 0;
      for (const c of row.cells) { const s = c.colSpan || 1; if (i >= p && i < p + s) return c; p += s; }
      return null;
    };
    const fits = (r) => r !== headRow && Math.abs(width(r) - ncol) <= 1 && norm(r.innerText);
    const tbl = headRow.closest('table');
    let body = Array.from(tbl.rows).filter((r) => r.rowIndex > headRow.rowIndex && fits(r));
    if (!body.length) {
      // 머리 표와 본문 표가 따로 있는 화면(그리드): 바로 뒤에 나오는 표에서 칸 수가 같은 줄을 읽는다
      const later = Array.from(document.querySelectorAll('table'))
        .filter((t) => t !== tbl && !t.contains(tbl) && (tbl.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING));
      for (const t of later) {
        const rs = Array.from(t.rows).filter(fits);
        if (rs.length) { body = rs; break; }
      }
    }
    const items = [];
    for (const row of body) {
      const clean = (i) => { const c = cellAt(row, i); return c ? c.innerText.replace(/\s+/g, ' ').trim() : ''; };
      const title = clean(iTitle);
      if (!title || title === '제목' || /조회\s*결과가\s*없|데이터가\s*없/.test(title)) continue;
      let flags = '';
      const ic = cellAt(row, iIcon);
      if (ic) {
        flags = Array.from(ic.querySelectorAll('img,span,i'))
          .map((e) => (e.alt || e.title || '') + ' ' + (e.className || ''))
          .join(' ') + ' ' + ic.innerText;
      }
      items.push({
        title, dept: clean(iDept), at: clean(iAt), state: clean(iState), no: clean(iNo),
        urgent: flags.includes('긴급') || /긴급/.test(row.className || '')
      });
    }
    return items;
  }

  // 표가 있는 프레임에는 화면 제목이 없어서, 화면 전용 버튼으로 어떤 화면인지 구분한다.
  function readProgressList() {
    const nx = readNexa('progress');
    if (nx) return nx;
    const text = pageText();
    if (!(text.includes('회수') && text.includes('결재경로변경'))) return null;
    return readTable(true);
  }

  function readApprovalList() {
    const nx = readNexa('approvals');
    if (nx) return nx;
    const text = pageText();
    if (!(text.includes('일괄결재') && text.includes('연속결재'))) return null;
    return readTable(false);
  }

  function report() {
    try {
      const pt = readPortal();
      if (pt) {
        if (pt.counts) chrome.runtime.sendMessage({ type: 'counts', counts: pt.counts, at: Date.now() });
        if (pt.approvals) chrome.runtime.sendMessage({ type: 'approvals', list: pt.approvals, at: Date.now() });
        return;
      }
      const counts = readCounts();
      if (counts) chrome.runtime.sendMessage({ type: 'counts', counts, at: Date.now() });
      const list = readProgressList();
      if (list) chrome.runtime.sendMessage({ type: 'list', list, at: Date.now() });
      const approvals = readApprovalList();
      if (approvals) chrome.runtime.sendMessage({ type: 'approvals', list: approvals, at: Date.now() });
    } catch (e) {
      // 확장프로그램이 갱신/재로드되면 이전 스크립트는 조용히 멈춘다.
    }
  }

  // 상단의 로그인 유지 남은 시간("연장 5:07")을 읽는다. 읽기만 하며 연장 버튼은 누르지 않는다.
  function readRemainingSeconds() {
    const text = pageText();
    let m = /연장\s*(\d{1,3}):(\d{2})/.exec(text);
    if (!m) m = /(?:^|[^\d:])(\d{1,3}):(\d{2})\s*연장/.exec(text); // "53:13 연장"처럼 시간이 앞에 오는 화면
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }

  function reportSession() {
    try {
      const remaining = readRemainingSeconds();
      if (remaining !== null) {
        chrome.runtime.sendMessage({ type: 'session', remaining, at: Date.now() });
      }
    } catch (e) {
      // 무시
    }
  }

  // 화면(목록)이 바뀌면 1.5초 뒤에 바로 다시 읽는다(목록 화면을 잠깐만 열어도 반영되게)
  let t = null, last = 0;
  try {
    new MutationObserver(() => {
      if (t) return;
      t = setTimeout(() => { t = null; if (Date.now() - last > 3000) { last = Date.now(); report(); } }, 1500);
    }).observe(document.documentElement, { childList: true, subtree: true });
  } catch (e) {
    // 무시
  }

  report();
  reportSession();
  setInterval(report, INTERVAL_MS);
  setInterval(reportSession, 15 * 1000);
})();
