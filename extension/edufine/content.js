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
    const text = pageText();
    if (!(text.includes('회수') && text.includes('결재경로변경'))) return null;
    return readTable(true);
  }

  function readApprovalList() {
    const text = pageText();
    if (!(text.includes('일괄결재') && text.includes('연속결재'))) return null;
    return readTable(false);
  }

  function report() {
    try {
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
    const m = /연장\s*(\d{1,2}):(\d{2})/.exec(pageText());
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
