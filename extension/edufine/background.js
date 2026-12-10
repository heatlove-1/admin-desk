const STALE_MS = 10 * 60 * 1000; // 이 시간 동안 에듀파인에서 값이 오지 않으면 "확인 불가"로 표시
const LABELS = { urgent: '긴급 결재', approval: '결재', progress: '문서진행', outbox: '발송대기', mail: '메일' };

function setBadge(counts, stale) {
  if (stale || !counts) {
    chrome.action.setBadgeText({ text: '?' });
    chrome.action.setBadgeBackgroundColor({ color: '#888888' });
    return;
  }
  chrome.action.setBadgeText({ text: String(counts.progress) });
  const needsAttention = counts.outbox > 0 || counts.mail > 0 || counts.urgent > 0;
  chrome.action.setBadgeBackgroundColor({ color: needsAttention ? '#D93025' : '#1A73E8' });
}

// ---- AD 도우미(바탕화면 비서)와 연결: 같은 PC 안(127.0.0.1)에서만 주고받는다 ----
const AD_URL = 'http://127.0.0.1:8765/edufine';
async function toAD(payload) {
  try {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 3000);
    const r = await fetch(AD_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ ...payload, ext: chrome.runtime.getManifest().version }), signal: ctl.signal });
    clearTimeout(t);
    return r.ok ? await r.json() : null;
  } catch (e) {
    return null; // 도우미가 꺼져 있으면 조용히 넘어감
  }
}

// 지금 현황을 비서에게 보낸다(건수·제목만, 문서 본문 없음)
async function sendSnapshot() {
  const s = await chrome.storage.local.get(['counts', 'updatedAt', 'approvals', 'approvalsAt', 'list', 'listAt', 'sessions']);
  if (!s.counts && !s.approvals) return;
  const pick = (arr) => (arr || []).slice(0, 10).map((d) => ({ title: d.title, urgent: !!d.urgent, state: d.state || '', at: d.at || '' }));
  const ests = Object.values(liveTabs(s.sessions, Date.now())).map((t) => t.est);
  const left = ests.length ? Math.round(Math.min(...ests)) : null;
  await toAD({
    snap: {
      counts: s.counts || null,
      updatedAt: s.updatedAt || 0,
      stale: !s.updatedAt || Date.now() - s.updatedAt > STALE_MS,
      approvals: pick(s.approvals),
      progress: pick(s.list),
      sessionLeft: left
    }
  });
}

// 비서가 떠 있으면 비서가 알려 주고, 없으면 크롬 알림으로 알린다(두 번 울리지 않게)
async function notify(id, title, message, opts = {}) {
  const r = await toAD({ event: { title, message, kind: opts.kind || 'info' } });
  if (r && r.avatar && r.avatar.running && r.avatar.visible) return;
  chrome.notifications.create(id, {
    type: 'basic',
    iconUrl: 'icon128.png',
    title,
    message,
    ...(opts.sticky ? { requireInteraction: true } : {})
  });
}

// ---- 로그인 유지 시간 알림 (알림만 보내고, 연장은 사용자가 직접 누른다) ----
// 탭마다(프레임마다) 남은 시간을 따로 기억한다.
//  · 에듀파인·업무포털 탭을 여러 개 열어 두면 탭마다 시계가 따로 줄어든다. 한 탭에서 [연장]을 눌러도 다른 탭의 시계는 그대로다.
//  · 예전(1.8.0까지)에는 '마지막에 온 값' 하나만 봐서, 연장한 탭(50분)과 안 한 탭(3분)이 번갈아 보고할 때마다
//    "연장됨 → 다시 임박"으로 보고 알림을 되풀이했다. 이제 탭마다 한 번만 알리고, 어느 쪽 시계인지 말해 준다.
const DEFAULT_WARN_MIN = 5;
const SESSION_STALE_MS = 3 * 60 * 1000;
const FROZEN_MS = 150 * 1000; // 이만큼 값이 그대로면 줄어드는 시계가 아니라 멈춘 글자로 본다(뒤에 있는 탭은 1분에 한 번만 바뀜)
const siteOf = (host) => (/eduptl\.kr$/.test(host || '') ? '업무포털' : 'K-에듀파인');

// 지금 살아 있는 시계를 탭별로 모은다 → { 탭id: { est(남은 초), host } }
function liveTabs(sessions, now) {
  const tabs = {};
  for (const e of Object.values(sessions || {})) {
    if (now - e.at > SESSION_STALE_MS) continue; // 닫혔거나 다른 화면으로 간 탭
    if (!e.moved || now - e.since >= FROZEN_MS) continue; // 줄어드는 것을 한 번도 못 봤거나 멈춘 값
    const est = e.remaining - (now - e.at) / 1000;
    if (!tabs[e.tabId] || est > tabs[e.tabId].est) tabs[e.tabId] = { est, host: e.host };
  }
  return tabs;
}

let sessQ = Promise.resolve(); // 여러 프레임이 거의 동시에 보고해도 기록이 섞이지 않게 차례로 처리
function saveSession(msg, sender) {
  sessQ = sessQ.then(async () => {
    await chrome.storage.local.set({ sessionRemaining: msg.remaining, sessionAt: msg.at }); // 팝업 표시용
    const tab = sender && sender.tab;
    if (!tab) return; // 팝업이 읽어 보낸 값은 알림 판단에 쓰지 않는다
    let host = '';
    try { host = new URL(sender.url || '').hostname; } catch (e) { /* 무시 */ }
    if (!host) { try { host = new URL(tab.url || '').hostname; } catch (e) { /* 무시 */ } }
    const { sessions = {} } = await chrome.storage.local.get('sessions');
    const key = tab.id + ':' + (sender.frameId || 0);
    const prev = sessions[key];
    const same = !!prev && prev.remaining === msg.remaining;
    sessions[key] = { tabId: tab.id, host, remaining: msg.remaining, at: msg.at, since: same ? prev.since : msg.at, moved: prev ? prev.moved || !same : false };
    for (const k of Object.keys(sessions)) if (msg.at - sessions[k].at > SESSION_STALE_MS) delete sessions[k];
    await chrome.storage.local.set({ sessions });
  }).catch(() => {});
  return sessQ;
}

function checkSession() {
  sessQ = sessQ.then(async () => {
    const s = await chrome.storage.local.get(['sessions', 'sessionWarnMin', 'sessionNotifiedTabs']);
    const warn = (s.sessionWarnMin || DEFAULT_WARN_MIN) * 60;
    const tabs = liveTabs(s.sessions, Date.now());
    const notified = s.sessionNotifiedTabs || {};
    let changed = false, low = null;
    for (const [id, t] of Object.entries(tabs)) {
      if (t.est > warn) { // 넉넉함(연장됨) → 이 탭의 다음 알림 준비
        if (notified[id]) { delete notified[id]; changed = true; }
        continue;
      }
      if (t.est > 0 && !notified[id]) {
        notified[id] = true;
        changed = true;
        if (!low || t.est < low.est) low = { id, est: t.est, host: t.host };
      }
    }
    for (const id of Object.keys(notified)) if (!tabs[id]) { delete notified[id]; changed = true; } // 닫힌 탭
    if (changed) await chrome.storage.local.set({ sessionNotifiedTabs: notified });
    if (!low) return;
    const site = siteOf(low.host);
    const mins = Math.max(1, Math.ceil(low.est / 60));
    const otherOk = Object.entries(tabs).some(([id, t]) => id !== low.id && siteOf(t.host) === site && t.est > warn);
    if (otherOk) {
      notify('session-' + Date.now(), `${site} 다른 탭이 약 ${mins}분 뒤 로그아웃돼요`, '연장한 탭 말고, 열어 둔 다른 탭의 시간이 얼마 안 남았어요. 그 탭에서 "연장"을 누르거나, 안 쓰는 탭이면 닫아 주세요.', { kind: 'session', sticky: true });
    } else {
      notify('session-' + Date.now(), `${site} 로그아웃 약 ${mins}분 전`, '화면 위의 "연장" 버튼을 눌러 주세요.', { kind: 'session', sticky: true });
    }
  }).catch(() => {});
  return sessQ;
}

// 탭을 닫으면 그 탭의 시계 기록도 지운다
chrome.tabs.onRemoved.addListener((tabId) => {
  sessQ = sessQ.then(async () => {
    const s = await chrome.storage.local.get(['sessions', 'sessionNotifiedTabs']);
    const sessions = s.sessions || {}, notified = s.sessionNotifiedTabs || {};
    for (const k of Object.keys(sessions)) if (sessions[k].tabId === tabId) delete sessions[k];
    delete notified[tabId];
    await chrome.storage.local.set({ sessions, sessionNotifiedTabs: notified });
  }).catch(() => {});
});

chrome.runtime.onMessage.addListener(async (msg, sender) => {
  if (!msg) return;

  if (msg.type === 'session') {
    await saveSession(msg, sender);
    await checkSession();
    return;
  }

  if (msg.type === 'list') {
    const { list: prevList } = await chrome.storage.local.get('list');
    await chrome.storage.local.set({ list: msg.list, listAt: msg.at });
    sendSnapshot();
    if (prevList) {
      const known = new Set(prevList.map((d) => d.title + '|' + d.at));
      const fresh = msg.list.filter((d) => !known.has(d.title + '|' + d.at));
      if (fresh.length) {
        const lines = fresh.slice(0, 3).map((d) => '· ' + d.title);
        if (fresh.length > 3) lines.push(`외 ${fresh.length - 3}건`);
        notify('newdoc-' + msg.at, `문서진행 새 문서 ${fresh.length}건`, lines.join('\n'), { kind: 'progress' });
      }
    }
    return;
  }

  if (msg.type === 'approvals') {
    const { approvals: prevList } = await chrome.storage.local.get('approvals');
    await chrome.storage.local.set({ approvals: msg.list, approvalsAt: msg.at });
    if (prevList) {
      const key = (d) => (d.no || d.title) + '|' + d.at;
      const known = new Set(prevList.map(key));
      const fresh = msg.list.filter((d) => !known.has(key(d)));
      if (fresh.length) {
        const urgent = fresh.filter((d) => d.urgent);
        const lines = fresh.slice(0, 3).map((d) => (d.urgent ? '[긴급] ' : '· ') + d.title);
        if (fresh.length > 3) lines.push(`외 ${fresh.length - 3}건`);
        notify(
          'newappr-' + msg.at,
          urgent.length ? `긴급 결재 ${urgent.length}건 도착` : `결재 대기 새 문서 ${fresh.length}건`,
          lines.join('\n'),
          { kind: urgent.length ? 'urgent' : 'approval' }
        );
      }
    }
    await sendSnapshot();
    return;
  }

  if (msg.type !== 'counts') return;
  const { counts: prev } = await chrome.storage.local.get('counts');
  await chrome.storage.local.set({ counts: msg.counts, updatedAt: msg.at, staleNotified: false });
  setBadge(msg.counts, false);
  await sendSnapshot();

  if (!prev) return;
  const increased = Object.keys(LABELS).filter((k) => msg.counts[k] > prev[k]);
  if (increased.length) {
    const lines = increased.map((k) => `${LABELS[k]} ${prev[k]} → ${msg.counts[k]}`);
    const title = increased.includes('urgent') ? '긴급 결재가 도착했어요' : '에듀파인 새 항목';
    notify('increase-' + msg.at, title, lines.join('\n'), { kind: increased.includes('urgent') ? 'urgent' : 'count' });
  }
});

chrome.alarms.create('stale-check', { periodInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'stale-check') return;
  await checkSession();
  const { counts, updatedAt, staleNotified } = await chrome.storage.local.get([
    'counts',
    'updatedAt',
    'staleNotified'
  ]);
  const stale = !updatedAt || Date.now() - updatedAt > STALE_MS;
  setBadge(counts, stale);
  await sendSnapshot();
  if (stale && updatedAt && !staleNotified) {
    await chrome.storage.local.set({ staleNotified: true });
    notify(
      'stale',
      '에듀파인 확인이 멈췄어요',
      '에듀파인 탭이 닫혔거나 로그아웃(세션 만료)됐을 수 있어요. 다시 로그인해 주세요.',
      { kind: 'stale' }
    );
  }
});

// 설치·갱신 시 이미 열려 있던 에듀파인 탭에도 읽기 스크립트를 붙인다. (새로고침 불필요)
async function injectIntoOpenTabs() {
  try {
    const tabs = await chrome.tabs.query({ url: ['https://klef.pen.go.kr/*', 'https://*.eduptl.kr/*'] });
    for (const tab of tabs) {
      await chrome.scripting
        .executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['content.js'] })
        .catch(() => {});
    }
  } catch (e) {
    // 무시
  }
}

chrome.runtime.onInstalled.addListener(() => {
  setBadge(null, true);
  injectIntoOpenTabs();
});
chrome.runtime.onStartup.addListener(() => setBadge(null, true));

// ---- AD 도우미가 이 폴더의 파일을 새 버전으로 바꿔 두면, 스스로 다시 켜서 새 파일을 읽는다 ----
const verNum = (v) => String(v || '').split('.').map((n) => parseInt(n, 10) || 0);
const newer = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
chrome.alarms.create('self-update', { periodInMinutes: 30, delayInMinutes: 1 });
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'self-update') return;
  try {
    const r = await fetch('http://127.0.0.1:8765/ext/version');
    const j = await r.json();
    if (j.version && newer(j.version, chrome.runtime.getManifest().version)) chrome.runtime.reload();
  } catch (e) {
    // 도우미가 꺼져 있으면 다음에
  }
});
