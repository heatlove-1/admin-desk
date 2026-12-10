const STALE_MS = 10 * 60 * 1000;

function fmt(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// 에듀파인 탭 안에서 실행되어 화면에 보이는 숫자와 목록 표를 읽는다. (화면에 보이는 내용만 읽음)
function readInPage() {
  const COUNT_RE = /문서진행\s*(\d+)\s*\|\s*발송대기\s*(\d+)\s*\|[\s\S]{0,40}?메일\s*(\d+)/;
  const text = (document.body && document.body.innerText) || '';
  const out = { counts: null, list: null, approvals: null, remaining: null };

  const rm = /연장\s*(\d{1,2}):(\d{2})/.exec(text);
  if (rm) out.remaining = Number(rm[1]) * 60 + Number(rm[2]);

  const m = COUNT_RE.exec(text);
  if (m) {
    out.counts = { progress: Number(m[1]), outbox: Number(m[2]), mail: Number(m[3]) };
    const a = /결재\s*\(긴급\)\s*(\d+)\s*\(\s*(\d+)\s*\)/.exec(text);
    if (a) {
      out.counts.approval = Number(a[1]);
      out.counts.urgent = Number(a[2]);
    }
  }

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
  const pt = readPortal();
  if (pt) return { counts: pt.counts, list: null, approvals: pt.approvals, remaining: null };
  out.list = readNexa('progress');
  out.approvals = readNexa('approvals');
  if (!out.list && text.includes('회수') && text.includes('결재경로변경')) out.list = readTable(true);
  if (!out.approvals && text.includes('일괄결재') && text.includes('연속결재')) out.approvals = readTable(false);
  return out;
}

const EDU_TABS = ['https://klef.pen.go.kr/*', 'https://*.eduptl.kr/*'];
async function readNow() {
  const tabs = await chrome.tabs.query({ url: EDU_TABS });
  if (!tabs.length) return { error: '에듀파인(klef.pen.go.kr)이나 업무포털 탭을 찾지 못했어요. 열고 로그인해 주세요.' };
  let lastErr = '';
  const acc = { counts: null, list: null, approvals: null, remaining: null };
  for (const tab of tabs) {
    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id, allFrames: true },
        func: readInPage
      });
      const found = results.map((r) => r.result).filter(Boolean);
      const pick = (k) => (found.find((r) => r[k]) || {})[k] || null;
      const rem = found.find((r) => r.remaining !== null && r.remaining !== undefined);
      const counts = pick('counts');
      const list = pick('list');
      const approvals = pick('approvals');
      acc.counts = acc.counts || counts;
      acc.list = acc.list || list;
      acc.approvals = acc.approvals || approvals;
      if (rem && acc.remaining == null) acc.remaining = rem.remaining;
    } catch (e) {
      lastErr = e && e.message ? e.message : String(e);
    }
  }
  if (acc.counts || acc.list || acc.approvals) return acc;
  return {
    error: lastErr
      ? '에듀파인 탭에 접근하지 못했어요. (' + lastErr + ')'
      : '에듀파인 탭은 찾았지만 상단 숫자 줄을 읽지 못했어요. 로그인 화면이거나 메인 화면이 아닐 수 있어요.'
  };
}

function renderCounts(counts) {
  for (const key of ['approval', 'progress', 'outbox', 'mail']) {
    const v = counts && counts[key] !== undefined ? counts[key] : '-';
    document.getElementById(key).textContent = v;
    if (key === 'outbox' || key === 'mail') {
      document.getElementById('r-' + key).classList.toggle('hot', !!counts && counts[key] > 0);
    }
  }
  const urgent = counts && counts.urgent !== undefined ? counts.urgent : null;
  document.getElementById('urgent').textContent = urgent === null ? '' : `긴급 ${urgent}건`;
  document.getElementById('r-approval').classList.toggle('hot', urgent !== null && urgent > 0);
}

function renderSession(remaining) {
  const el = document.getElementById('remain');
  if (remaining === null || remaining === undefined) {
    el.textContent = '-';
    return;
  }
  const m = Math.floor(remaining / 60);
  const s = String(remaining % 60).padStart(2, '0');
  el.textContent = `${m}분 ${s}초`;
  el.style.color = remaining <= 300 ? '#D93025' : '';
}

const SCREEN = { approvals: '결재대기', progress: '문서진행' };
const notes = {};
const stale = {};   // 숫자와 목록 건수가 다르면(목록이 오래됨) true
let curCounts = null;

// 에듀파인 탭으로 이동(없으면 새로 연다)
async function goEdufine() {
  const tabs = await chrome.tabs.query({ url: 'https://klef.pen.go.kr/*' });
  if (tabs.length) {
    await chrome.tabs.update(tabs[0].id, { active: true });
    await chrome.windows.update(tabs[0].windowId, { focused: true });
  } else {
    await chrome.tabs.create({ url: 'https://klef.pen.go.kr/' });
  }
  window.close();
}

function renderList(kind, list, at) {
  const box = document.getElementById('list-' + kind);
  box.textContent = '';
  if (!list) {
    notes[kind] = `아직 목록을 읽지 못했어요. 에듀파인에서 "${SCREEN[kind]}" 화면을 열면 목록이 표시돼요.`;
    stale[kind] = true;
    return;
  }
  document.getElementById('tab-' + kind).textContent =
    (kind === 'approvals' ? '결재 목록' : '문서진행 목록') + ` (${list.length})`;
  if (!list.length) box.textContent = '해당하는 문서가 없어요.';
  for (const d of list) {
    const item = document.createElement('div');
    item.className = 'item';
    const t = document.createElement('div');
    t.className = 't';
    if (d.urgent) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = '긴급';
      t.append(tag);
    }
    t.append(document.createTextNode(d.title));
    const m = document.createElement('div');
    m.className = 'm';
    m.textContent = [d.dept, d.at, d.state].filter(Boolean).join(' · ');
    item.append(t, m);
    box.append(item);
  }
  notes[kind] = (kind === 'approvals' ? '목록은 업무포털 첫 화면이나 에듀파인 "결재대기" 화면이 열려 있을 때 갱신돼요.' : `목록은 "${SCREEN[kind]}" 화면을 열었을 때 갱신돼요.`) + ` (마지막 갱신 ${fmt(at)})`;
  // 위의 숫자(지금)와 목록 건수(마지막으로 연 때)가 다르면 목록이 오래된 것
  const want = curCounts ? (kind === 'approvals' ? curCounts.approval : curCounts.progress) : null;
  stale[kind] = want != null && want !== list.length;
  if (stale[kind]) {
    notes[kind] = `⚠ 지금 ${SCREEN[kind]}는 ${want}건인데, 목록은 ${fmt(at)}에 본 ${list.length}건이에요. ` +
      (kind === 'approvals' ? '업무포털 첫 화면을 열어 두거나 에듀파인 "결재대기" 화면을 열면 목록이 채워져요.' : `에듀파인에서 "${SCREEN[kind]}" 화면을 한 번 열면 목록이 새로 채워져요.`);
    box.style.opacity = '0.55';
  } else {
    box.style.opacity = '';
  }
}

function showTab(kind) {
  for (const k of ['approvals', 'progress']) {
    document.getElementById('tab-' + k).classList.toggle('on', k === kind);
    document.getElementById('list-' + k).classList.toggle('on', k === kind);
  }
  const note = document.getElementById('listNote');
  note.textContent = notes[kind] || '';
  note.className = 'note' + (stale[kind] ? ' warn' : '');
  if (stale[kind]) {
    const b = document.createElement('button');
    b.textContent = `에듀파인 탭으로 가서 "${SCREEN[kind]}" 열기 →`;
    b.style.cssText = 'display:block;margin-top:6px;padding:5px 10px;border:1px solid #c7d2fe;border-radius:8px;background:#eef2ff;color:#3730a3;cursor:pointer;font:inherit';
    b.addEventListener('click', goEdufine);
    note.append(b);
  }
}

(async () => {
  const status = document.getElementById('status');
  const stored = await chrome.storage.local.get([
    'counts', 'updatedAt', 'list', 'listAt', 'approvals', 'approvalsAt', 'sessionWarnMin'
  ]);

  const warnSel = document.getElementById('warnMin');
  warnSel.value = String(stored.sessionWarnMin || 5);
  warnSel.addEventListener('change', () => {
    // 알림 시점을 바꾸면 이번 로그인 구간에서 다시 알림을 받을 수 있게 초기화한다.
    chrome.storage.local.set({ sessionWarnMin: Number(warnSel.value), sessionNotifiedTabs: {} });
  });
  document.getElementById('tab-approvals').addEventListener('click', () => showTab('approvals'));
  document.getElementById('tab-progress').addEventListener('click', () => showTab('progress'));

  const result = await readNow();
  const now = Date.now();
  renderSession(result.remaining);
  if (result.remaining !== null && result.remaining !== undefined) {
    chrome.runtime.sendMessage({ type: 'session', remaining: result.remaining, at: now });
  }

  curCounts = result.counts || stored.counts || null;
  if (result.counts) {
    chrome.runtime.sendMessage({ type: 'counts', counts: result.counts, at: now });
    renderCounts(result.counts);
    status.textContent = '방금 에듀파인에서 읽었어요.';
    status.className = 'note';
  } else {
    renderCounts(stored.counts || null);
    status.textContent =
      (result.error || '숫자를 읽지 못했어요.') +
      (stored.updatedAt ? ` (마지막 확인 ${fmt(stored.updatedAt)})` : '');
    status.className = 'note warn';
  }

  if (result.list) {
    chrome.runtime.sendMessage({ type: 'list', list: result.list, at: now });
    renderList('progress', result.list, now);
  } else {
    renderList('progress', stored.list || null, stored.listAt || 0);
  }
  if (result.approvals) {
    chrome.runtime.sendMessage({ type: 'approvals', list: result.approvals, at: now });
    renderList('approvals', result.approvals, now);
  } else {
    renderList('approvals', stored.approvals || null, stored.approvalsAt || 0);
  }
  showTab('approvals');
})();

// AD 바탕화면 비서 연결 상태
(async () => {
  const el = document.getElementById('ad');
  try {
    const r = await fetch('http://127.0.0.1:8765/ping');
    if (!r.ok) { el.textContent = 'AD 도우미가 예전 버전이라 연결을 막고 있어요. 도우미를 껐다 켜서 최신(2.5 이상)으로 바꿔 주세요.'; return; }
    const j = await r.json();
    const on = j.avatar && j.avatar.running;
    el.innerHTML = on ? '🧑‍💼 AD 바탕화면 비서와 <b style="color:#16a34a">연결됨</b> — 새 결재·로그아웃 알림은 비서가 알려 드려요.'
      : 'AD 도우미는 켜져 있지만 비서가 숨겨져 있어요. 알림은 크롬 알림으로 와요.';
  } catch (e) {
    // 도우미가 켜져 있어도 예전 버전(2.5 전)이면 연결을 막아서 여기로 온다
    el.textContent = 'AD 도우미와 연결되지 않았어요(꺼져 있거나 예전 버전). 알림은 크롬 알림으로 와요.';
  }
})();

// 목록이 안 읽힐 때: 화면 구조(칸 이름·줄 수)만 모아 복사한다. 문서 제목 같은 내용은 담지 않는다.
function diagInPage() {
  const norm = (s) => (s || '').replace(/\s+/g, '');
  const text = (document.body && document.body.innerText) || '';
  const tables = Array.from(document.querySelectorAll('table')).slice(0, 30).map((t) => {
    const head = Array.from(t.rows).find((r) => /제목|기안|진행상태|문서번호/.test(norm(r.innerText)));
    return {
      rows: t.rows.length,
      cells: Array.from(t.rows).slice(0, 4).map((r) => Array.from(r.cells).reduce((n, c) => n + (c.colSpan || 1), 0)),
      head: head ? Array.from(head.cells).map((c) => norm(c.innerText).slice(0, 12)) : null,
      thead: !!t.tHead, cls: String(t.className || '').slice(0, 40)
    };
  }).filter((t) => t.rows);
  const nexa = {};
  for (const el of document.querySelectorAll('[id*="gridrow_"]')) {
    const m = /^(.*)\.(head|body)\.gridrow_(-?\d+)\.cell_(-?\d+)_(\d+)$/.exec(el.id);
    if (!m) continue;
    const key = m[1].split('.').slice(-4).join('.');
    const g = nexa[key] || (nexa[key] = { head: [], rows: 0, f: '' });
    if (m[2] === 'head') { const t = norm(el.textContent); if (t && !g.head.includes(t)) g.head.push(t.slice(0, 10)); }
    else if (Number(m[5]) === 0) g.rows++;
  }
  for (const k in nexa) {
    const full = Array.from(document.querySelectorAll('[id*="gridrow_"]')).find((e) => e.id.includes(k));
    let ft = '', id = full ? full.id : '';
    for (let i = 0; i < 6 && id.lastIndexOf('.form') >= 0; i++) {
      const k = id.lastIndexOf('.form');
      const fe = document.getElementById(id.slice(0, k + 5));
      ft += fe ? norm(fe.textContent).slice(0, 20000) : '';
      id = id.slice(0, k);
    }
    nexa[k].f = ['일괄결재', '연속결재', '결재경로변경', '회수'].filter((w) => ft.includes(w)).join(',');
  }
  const sample = Array.from(document.querySelectorAll('[id*="gridrow_"]')).slice(0, 3).map((e) => e.id.split('.').slice(-5).join('.'));
  let portal = null;
  if (/eduptl\.kr$/.test(location.hostname)) {
    const tab = Array.from(document.querySelectorAll('*')).find((e) => norm(e.textContent) === '결재대기' && !e.querySelector('*'));
    let b = tab;
    for (let i = 0; b && i < 10; i++, b = b.parentElement) { const t = norm(b.textContent); if (t.includes('공람대기') && (t.includes('새로고침') || t.includes('문서함'))) break; }
    const desc = (e) => e ? e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '') : null;
    portal = { tab: desc(tab), tabParent: desc(tab && tab.parentElement), box: desc(b), li: b ? b.querySelectorAll('li').length : 0, tr: b ? b.querySelectorAll('tr').length : 0, a: b ? b.querySelectorAll('a').length : 0 };
  }
  return {
    portal, nexa, sample,
    path: location.pathname.slice(0, 60),
    keys: ['일괄결재', '연속결재', '회수', '결재경로변경', '결재대기', '문서진행'].filter((k) => text.includes(k)),
    grids: document.querySelectorAll('[role=grid],[class*=grid],[class*=Grid]').length,
    tables
  };
}
(() => {
  const btn = document.getElementById('diag');
  if (!btn) return;
  btn.addEventListener('click', async () => {
    try {
      const tabs = await chrome.tabs.query({ url: EDU_TABS });
      const out = [];
      for (const tab of tabs) {
        const rs = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: diagInPage });
        const rd = await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, func: readInPage }).catch(() => []);
        out.push(rs.map((r, i) => {
          const x = rd[i] && rd[i].result;
          return Object.assign({}, r.result, { read: x ? { counts: x.counts, approvals: x.approvals ? x.approvals.length : null, list: x.list ? x.list.length : null } : null });
        }));
      }
      await navigator.clipboard.writeText(JSON.stringify({ v: chrome.runtime.getManifest().version, frames: out }));
      btn.textContent = '✅ 복사했어요. Claude에게 붙여 넣어 주세요.';
    } catch (e) {
      btn.textContent = '⚠ ' + e.message;
    }
  });
})();
