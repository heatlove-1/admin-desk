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
  const s = await chrome.storage.local.get(['counts', 'updatedAt', 'approvals', 'approvalsAt', 'list', 'listAt', 'sessionRemaining', 'sessionAt']);
  if (!s.counts && !s.approvals) return;
  const pick = (arr) => (arr || []).slice(0, 10).map((d) => ({ title: d.title, urgent: !!d.urgent, state: d.state || '', at: d.at || '' }));
  const left = s.sessionRemaining != null && s.sessionAt ? Math.round(s.sessionRemaining - (Date.now() - s.sessionAt) / 1000) : null;
  await toAD({
    snap: {
      counts: s.counts || null,
      updatedAt: s.updatedAt || 0,
      stale: !s.updatedAt || Date.now() - s.updatedAt > STALE_MS,
      approvals: pick(s.approvals),
      progress: pick(s.list),
      sessionLeft: Date.now() - (s.sessionAt || 0) < 3 * 60 * 1000 ? left : null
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
const DEFAULT_WARN_MIN = 5;
const SESSION_STALE_MS = 3 * 60 * 1000;

async function checkSession() {
  const s = await chrome.storage.local.get([
    'sessionRemaining',
    'sessionAt',
    'sessionWarnMin',
    'sessionNotified'
  ]);
  if (s.sessionRemaining == null || !s.sessionAt) return;
  if (Date.now() - s.sessionAt > SESSION_STALE_MS) return; // 에듀파인 탭에서 값이 안 오면 판단하지 않음
  const warnMin = s.sessionWarnMin || DEFAULT_WARN_MIN;
  const est = s.sessionRemaining - (Date.now() - s.sessionAt) / 1000;
  if (est > warnMin * 60) {
    if (s.sessionNotified) await chrome.storage.local.set({ sessionNotified: false }); // 연장됨 → 다음 알림 준비
    return;
  }
  if (est > 0 && !s.sessionNotified) {
    await chrome.storage.local.set({ sessionNotified: true });
    const mins = Math.max(1, Math.ceil(est / 60));
    notify('session-' + Date.now(), `에듀파인 로그아웃 약 ${mins}분 전`, '화면 위의 "연장" 버튼을 눌러 주세요.', { kind: 'session', sticky: true });
  }
}

chrome.runtime.onMessage.addListener(async (msg) => {
  if (!msg) return;

  if (msg.type === 'session') {
    await chrome.storage.local.set({ sessionRemaining: msg.remaining, sessionAt: msg.at });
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
