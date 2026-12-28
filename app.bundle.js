(() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __esm = (fn, res, err2) => function __init() {
    if (err2) throw err2[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err2 = [e], e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // js/util.js
  var util_exports = {};
  __export(util_exports, {
    $: () => $,
    $$: () => $$,
    UI: () => UI,
    WD: () => WD,
    addDays: () => addDays,
    baseName: () => baseName,
    bytesToB64: () => bytesToB64,
    clip: () => clip,
    confirmBox: () => confirmBox,
    copyRich: () => copyRich,
    copyText: () => copyText,
    dateLabel: () => dateLabel,
    ddayText: () => ddayText,
    debounce: () => debounce,
    diffDays: () => diffDays,
    download: () => download,
    esc: () => esc,
    extOf: () => extOf,
    firstLine: () => firstLine,
    fmtBytes: () => fmtBytes,
    h: () => h,
    newId: () => newId,
    nowStamp: () => nowStamp,
    openModal: () => openModal,
    pad: () => pad,
    parseDate: () => parseDate,
    pickFiles: () => pickFiles,
    promptBox: () => promptBox,
    readAsArrayBuffer: () => readAsArrayBuffer,
    readAsDataURL: () => readAsDataURL,
    readAsText: () => readAsText,
    safeName: () => safeName,
    shrinkImage: () => shrinkImage,
    toast: () => toast,
    todayStr: () => todayStr,
    weekdayKo: () => weekdayKo,
    ymd: () => ymd
  });
  function newId(prefix) {
    seq += 1;
    const d = /* @__PURE__ */ new Date();
    const s = d.getFullYear().toString().slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + pad(d.getHours()) + pad(d.getMinutes()) + pad(d.getSeconds());
    return prefix + "_" + s + "_" + seq + Math.random().toString(36).slice(2, 5);
  }
  function pad(n) {
    return String(n).padStart(2, "0");
  }
  function ymd(d) {
    return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  }
  function todayStr() {
    return ymd(/* @__PURE__ */ new Date());
  }
  function nowStamp() {
    const d = /* @__PURE__ */ new Date();
    return ymd(d) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }
  function parseDate(s) {
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(s || ""));
    if (!m) return null;
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return isNaN(d) ? null : d;
  }
  function addDays(d, n) {
    const x = new Date(d);
    x.setDate(x.getDate() + n);
    return x;
  }
  function diffDays(a, b) {
    const A = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const B = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((A - B) / 864e5);
  }
  function weekdayKo(d) {
    return WD[d.getDay()];
  }
  function dateLabel(s) {
    const d = parseDate(s);
    if (!d) return "";
    return d.getMonth() + 1 + ". " + d.getDate() + ".(" + weekdayKo(d) + ")";
  }
  function ddayText(s) {
    const d = parseDate(s);
    if (!d) return "";
    const n = diffDays(d, /* @__PURE__ */ new Date());
    if (n === 0) return "D-DAY";
    return n > 0 ? "D-" + n : "D+" + -n;
  }
  function clip(s, n = 60) {
    s = String(s || "").replace(/\s+/g, " ").trim();
    return s.length <= n ? s : s.slice(0, n - 1) + "…";
  }
  function firstLine(s) {
    for (const ln of String(s || "").split("\n")) {
      if (ln.trim()) return ln.trim();
    }
    return "";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function $(sel, root3 = document) {
    return root3.querySelector(sel);
  }
  function $$(sel, root3 = document) {
    return Array.from(root3.querySelectorAll(sel));
  }
  function h(html) {
    const t2 = document.createElement("template");
    t2.innerHTML = html.trim();
    return t2.content.firstElementChild;
  }
  function debounce(fn, ms) {
    let t2 = null;
    return function(...a) {
      clearTimeout(t2);
      t2 = setTimeout(() => fn.apply(this, a), ms);
    };
  }
  function toast(msg, ms = 2200) {
    const d = hostDoc();
    let box = d.getElementById("toastBox");
    if (!box) {
      box = h('<div id="toastBox"></div>');
      d.body.appendChild(box);
    }
    const el = h('<div class="toast"></div>');
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => {
      el.classList.add("out");
      setTimeout(() => el.remove(), 300);
    }, ms);
  }
  function openModal(opt) {
    const doc = hostDoc();
    return new Promise((resolve) => {
      const wrap = h('<div class="modal-back"><div class="modal' + (opt.wide ? " wide" : "") + '"><div class="modal-head"><b></b><button class="icon-btn" data-x title="닫기">✕</button></div><div class="modal-body"></div><div class="modal-foot"></div></div></div>');
      $(".modal-head b", wrap).textContent = opt.title || "";
      const body = $(".modal-body", wrap);
      if (typeof opt.body === "string") body.innerHTML = opt.body;
      else if (opt.body) body.appendChild(opt.body);
      const foot = $(".modal-foot", wrap);
      let closed = false;
      const close = (v) => {
        if (closed) return;
        closed = true;
        wrap.remove();
        doc.removeEventListener("keydown", onKey);
        if (UI.onModal) UI.onModal(doc);
        resolve(v);
      };
      for (const b of opt.buttons || [{ label: "닫기", value: null }]) {
        const el = h('<button class="btn ' + (b.kind || "") + '"></button>');
        el.textContent = b.label;
        el.onclick = async () => {
          if (b.onClick) {
            const r = await b.onClick(body);
            if (r === false) return;
            close(r === void 0 ? b.value : r);
          } else close(b.value);
        };
        foot.appendChild(el);
      }
      const onKey = (e) => {
        if (e.key === "Escape") close(null);
      };
      doc.addEventListener("keydown", onKey);
      $("[data-x]", wrap).onclick = () => close(null);
      wrap.addEventListener("mousedown", (e) => {
        if (e.target === wrap) close(null);
      });
      doc.body.appendChild(wrap);
      if (UI.onModal) UI.onModal(doc);
      const f = $("input,textarea,select", body);
      if (f && opt.focus !== false) setTimeout(() => f.focus(), 30);
      if (opt.onOpen) opt.onOpen(body, close);
    });
  }
  async function confirmBox(msg, okLabel = "확인", danger = false) {
    const v = await openModal({
      title: "확인",
      body: '<p class="pre">' + esc(msg) + "</p>",
      buttons: [{ label: "취소", value: false }, { label: okLabel, kind: danger ? "danger" : "primary", value: true }]
    });
    return !!v;
  }
  async function promptBox(title, label, value = "") {
    const body = h('<div><label class="lbl"></label><input class="inp" style="width:100%"></div>');
    $("label", body).textContent = label;
    $("input", body).value = value;
    $("input", body).addEventListener("keydown", (e) => {
      if (e.key === "Enter") $(".modal-foot .primary").click();
    });
    return openModal({
      title,
      body,
      buttons: [{ label: "취소", value: null }, { label: "확인", kind: "primary", onClick: (b) => $("input", b).value }]
    });
  }
  function download(blob, name) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 4e3);
  }
  function safeName(s) {
    return String(s || "").replace(/[\\/:*?"<>|]+/g, "_").replace(/\s+/g, " ").trim().slice(0, 90) || "문서";
  }
  function extOf(name) {
    const m = /\.([^.]+)$/.exec(String(name || ""));
    return m ? m[1].toLowerCase() : "";
  }
  function baseName(name) {
    return String(name || "").replace(/\.[^.]+$/, "");
  }
  function fmtBytes(n) {
    if (n < 1024) return n + "B";
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + "KB";
    return (n / 1024 / 1024).toFixed(1) + "MB";
  }
  function pickFiles(accept = "", multiple = true) {
    return new Promise((resolve) => {
      const inp = document.createElement("input");
      inp.type = "file";
      inp.accept = accept;
      inp.multiple = multiple;
      inp.onchange = () => resolve(Array.from(inp.files || []));
      inp.click();
    });
  }
  async function copyText(text2) {
    try {
      await navigator.clipboard.writeText(text2);
      return true;
    } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text2;
      document.body.appendChild(ta);
      ta.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e2) {
        ok = false;
      }
      ta.remove();
      return ok;
    }
  }
  async function copyRich(text2) {
    const html = '<div style="font-family:함초롬바탕;font-size:12pt">' + String(text2).split("\n").map((l) => '<p style="margin:0">' + (esc(l).replace(/^( +)/, (m) => "&nbsp;".repeat(m.length)) || "&nbsp;") + "</p>").join("") + "</div>";
    try {
      await navigator.clipboard.write([new ClipboardItem({
        "text/plain": new Blob([text2], { type: "text/plain" }),
        "text/html": new Blob([html], { type: "text/html" })
      })]);
      return true;
    } catch (e) {
      return copyText(text2);
    }
  }
  function readAsText(file) {
    return file.text();
  }
  function readAsArrayBuffer(file) {
    return file.arrayBuffer();
  }
  function readAsDataURL(file) {
    return new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result);
      r.onerror = rej;
      r.readAsDataURL(file);
    });
  }
  function bytesToB64(u8) {
    let s = "";
    const CH2 = 32768;
    for (let i = 0; i < u8.length; i += CH2) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH2));
    return btoa(s);
  }
  async function shrinkImage(blob, maxSide = 1600, quality = 0.82, keepPng = false) {
    const bmp = await createImageBitmap(blob);
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.max(1, Math.round(bmp.width * k)), hh = Math.max(1, Math.round(bmp.height * k));
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = hh;
    const ctx = cv.getContext("2d");
    if (!keepPng) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, w, hh);
    }
    ctx.drawImage(bmp, 0, 0, w, hh);
    bmp.close && bmp.close();
    const type = keepPng ? "image/png" : "image/jpeg";
    const out = await new Promise((r) => cv.toBlob(r, type, quality));
    return { blob: out, w, h: hh, type };
  }
  var seq, WD, UI, hostDoc;
  var init_util = __esm({
    "js/util.js"() {
      seq = 0;
      WD = "일월화수목금토";
      UI = { host: () => document, onModal: null };
      hostDoc = () => {
        try {
          return UI.host() || document;
        } catch (e) {
          return document;
        }
      };
    }
  });

  // js/config.js
  var APP, REPO, HELPER_EXE_URL, IS_DEMO, fullName, AVATAR_NAMES;
  var init_config = __esm({
    "js/config.js"() {
      APP = {
        name: "AD",
        sub: "Admin Desk",
        tagline: "교육행정 업무 데스크 · 행정직·관리직용",
        version: "1.3.1",
        build: "1228.1250",
        // 묶을 때 날짜·시각이 들어갑니다(새 버전이 적용됐는지 확인용)
        credit: "Made by SmartVibe",
        maker: "SmartVibe",
        insta: "@smartvibe_edu",
        instaUrl: "https://www.instagram.com/smartvibe_edu/"
      };
      REPO = (() => {
        if (/\.github\.io$/.test(location.hostname)) {
          const seg = location.pathname.split("/").filter(Boolean)[0];
          if (seg) return location.hostname.split(".")[0] + "/" + seg;
        }
        return "heatlove-1/admin-desk";
      })();
      HELPER_EXE_URL = "https://github.com/" + REPO + "/releases/latest/download/AD-Hangul-Helper.exe";
      IS_DEMO = new URLSearchParams(location.search).has("demo");
      fullName = () => APP.name + " · " + APP.sub;
      AVATAR_NAMES = { m: "바이브", f: "비비" };
    }
  });

  // js/store.js
  var store_exports = {};
  __export(store_exports, {
    DATA_KEYS: () => DATA_KEYS,
    DEFAULT_SETTINGS: () => DEFAULT_SETTINGS,
    KIND_KEY: () => KIND_KEY,
    KIND_PREFIX: () => KIND_PREFIX,
    addItem: () => addItem,
    applyData: () => applyData,
    bucket: () => bucket,
    exportObject: () => exportObject,
    findById: () => findById,
    flush: () => flush,
    imgDel: () => imgDel,
    imgGet: () => imgGet,
    imgKeys: () => imgKeys,
    imgPut: () => imgPut,
    importObject: () => importObject,
    kindOf: () => kindOf,
    kvGet: () => kvGet,
    kvSet: () => kvSet,
    listBackups: () => listBackups,
    load: () => load,
    onChange: () => onChange,
    removeItem: () => removeItem,
    resetAll: () => resetAll,
    save: () => save,
    state: () => state
  });
  function db() {
    if (dbp) return dbp;
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open(DB_NAME, DB_VER);
      r.onupgradeneeded = () => {
        const d = r.result;
        if (!d.objectStoreNames.contains("kv")) d.createObjectStore("kv");
        if (!d.objectStoreNames.contains("images")) d.createObjectStore("images");
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
    return dbp;
  }
  async function tx(store, mode, fn) {
    const d = await db();
    return new Promise((res, rej) => {
      const t2 = d.transaction(store, mode);
      const s = t2.objectStore(store);
      const out = fn(s);
      // 요청(IDBRequest)이면 그 결과를 돌려줍니다. 없는 값은 undefined (예전에는 요청 객체가 그대로 나가 자동 백업이 만들어지지 않았습니다)
      t2.oncomplete = () => res(typeof IDBRequest !== "undefined" && out instanceof IDBRequest ? out.result : out);
      t2.onerror = () => rej(t2.error);
    });
  }
  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }
  function save(reason = "") {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 250);
    for (const fn of listeners) {
      try {
        fn(reason);
      } catch (e) {
        console.error(e);
      }
    }
  }
  async function flush() {
    clearTimeout(saveTimer);
    try {
      await kvSet("state", JSON.parse(JSON.stringify(state)));
    } catch (e) {
      console.error(e);
      toast("저장하지 못했습니다: " + e.message, 4e3);
    }
  }
  async function resetAll() {
    for (const k of DATA_KEYS) state[k] = [];
    state.gmHistory = [];
    state.trash = [];
    state.gmDraft = null;
    state.settings = { ...DEFAULT_SETTINGS };
    await flush();
  }
  async function load() {
    let d = null;
    try {
      d = await kvGet("state");
    } catch (e) {
      console.error(e);
    }
    if (d) applyData(d, true);
    if (!IS_DEMO) try {
      await dailyBackup();
    } catch (e) {
      console.warn(e);
    }
  }
  function applyData(d, full = false) {
    for (const k of DATA_KEYS) state[k] = Array.isArray(d[k]) ? d[k] : [];
    if (full) {
      state.gmHistory = Array.isArray(d.gmHistory) ? d.gmHistory : [];
      state.gcal = d.gcal || {};
      if (d.gmDraft) state.gmDraft = d.gmDraft;
      state.lastYear = d.lastYear || null;
    }
    state.settings = { ...DEFAULT_SETTINGS, ...state.settings || {}, ...d.settings || {} };
    if (full) state.trash = Array.isArray(d.trash) ? d.trash : [];
    repairIds();
  }
  // id가 빠진 항목(예전에 반복 일정의 '다음 회차'로 만들어진 것)에 id를 붙입니다.
  // 내용으로 만든 id라서 PC와 폰이 같은 항목에 같은 id를 붙이고, 동기화해도 겹치거나 사라지지 않습니다.
  function repairIds() {
    let fixed = 0;
    const hash = (t2) => {
      let h2 = 2166136261;
      for (let i = 0; i < t2.length; i++) {
        h2 ^= t2.charCodeAt(i);
        h2 = Math.imul(h2, 16777619);
      }
      return (h2 >>> 0).toString(36);
    };
    for (const k of DATA_KEYS) {
      const seen = /* @__PURE__ */ new Set();
      for (const it of state[k] || []) if (it && typeof it === "object" && it.id) seen.add(it.id);
      const used = /* @__PURE__ */ new Set();
      for (const it of state[k] || []) {
        if (!it || typeof it !== "object") continue;
        if (it.id && !used.has(it.id)) {
          used.add(it.id);
          continue;
        }
        const baseId = k.slice(0, 2) + "_fx" + hash([it.title || it.name || "", it.date || "", it.time || "", it.ts || "", String(it.body || "").length].join("|"));
        let id = baseId, n = 2;
        while (seen.has(id) || used.has(id)) id = baseId + "_" + n++;
        it.id = id;
        used.add(id);
        fixed++;
      }
    }
    return fixed;
  }
  async function dailyBackup() {
    const today = todayStr();
    const list2 = await kvGet("backups") || [];
    if (list2.length && list2[0].day === today) return;
    const has = DATA_KEYS.some((k) => state[k].length);
    if (!has) return;
    list2.unshift({ day: today, at: nowStamp(), data: exportObject(false) });
    await kvSet("backups", list2.slice(0, 7));
  }
  async function listBackups() {
    return await kvGet("backups") || [];
  }
  function exportObject(withSettings = true) {
    const o = { app: "admin-desk-web", version: 1, saved: nowStamp() };
    for (const k of DATA_KEYS) o[k] = state[k];
    o.gmHistory = state.gmHistory;
    if (withSettings) {
      const s = { ...state.settings };
      delete s.geminiKey;
      o.settings = s;
    }
    return o;
  }
  function importObject(d, mode = "replace") {
    if (!d || typeof d !== "object") throw new Error("JSON 형식이 아닙니다.");
    const found = DATA_KEYS.filter((k) => Array.isArray(d[k]));
    if (!found.length) throw new Error("마감·일정·업무 등의 항목을 찾지 못했습니다.");
    const fix = (k, it) => {
      const o = { ...it };
      if (!o.id) o.id = newId(k.slice(0, 2));
      if (o.images && !Array.isArray(o.images)) o.images = [];
      if (Array.isArray(o.images)) {
        const legacy = o.images.filter((n) => !String(n).startsWith("img_web_"));
        o.images = o.images.filter((n) => String(n).startsWith("img_web_"));
        if (legacy.length) o.images_legacy = legacy;
      }
      return o;
    };
    for (const k of DATA_KEYS) {
      if (!Array.isArray(d[k])) continue;
      const items = d[k].map((it) => fix(k, it));
      if (mode === "merge") {
        const ids = new Set(state[k].map((x) => x.id));
        state[k] = state[k].concat(items.filter((x) => !ids.has(x.id)));
      } else state[k] = items;
    }
    if (Array.isArray(d.gmHistory) && mode !== "merge") state.gmHistory = d.gmHistory;
    if (d.settings && /desk-web$/.test(d.app || "")) {
      const key = state.settings.geminiKey;
      state.settings = { ...DEFAULT_SETTINGS, ...d.settings, geminiKey: key };
    }
    save("import");
    return found;
  }
  function bucket(kind) {
    return { 마감: state.deadlines, 일정: state.schedules, 업무: state.tasks, 메모: state.memos }[kind];
  }
  function kindOf(item) {
    for (const [k, key] of Object.entries(KIND_KEY)) if (state[key].includes(item)) return k;
    return "";
  }
  function findById(id) {
    for (const [k, key] of Object.entries(KIND_KEY)) {
      const it = state[key].find((x) => x.id === id);
      if (it) return { kind: k, item: it };
    }
    return null;
  }
  function addItem(kind, data) {
    const it = {
      id: newId(KIND_PREFIX[kind]),
      title: "",
      body: "",
      date: "",
      time: "",
      end_date: "",
      place: "",
      prio: "보통",
      done: false,
      hidden: false,
      link_id: "",
      repeat: "",
      images: [],
      ts: nowStamp(),
      ...data
    };
    if (!it.id) it.id = newId(KIND_PREFIX[kind]);
    state[KIND_KEY[kind]].push(it);
    save("add");
    return it;
  }
  function removeItem(item) {
    for (const key of Object.values(KIND_KEY)) {
      const i = state[key].indexOf(item);
      if (i >= 0) {
        state[key].splice(i, 1);
        save("del");
        return true;
      }
    }
    return false;
  }
  var DB_NAME, DB_VER, dbp, kvGet, kvSet, imgPut, imgGet, imgDel, imgKeys, DATA_KEYS, DEFAULT_SETTINGS, state, listeners, saveTimer, KIND_KEY, KIND_PREFIX;
  var init_store = __esm({
    "js/store.js"() {
      init_util();
      init_config();
      DB_NAME = IS_DEMO ? "admin-desk-demo" : "admin-desk";
      DB_VER = 1;
      dbp = null;
      kvGet = (k) => tx("kv", "readonly", (s) => s.get(k));
      kvSet = (k, v) => tx("kv", "readwrite", (s) => s.put(v, k));
      imgPut = (k, blob) => tx("images", "readwrite", (s) => s.put(blob, k));
      imgGet = (k) => tx("images", "readonly", (s) => s.get(k));
      imgDel = (k) => tx("images", "readwrite", (s) => s.delete(k));
      imgKeys = () => tx("images", "readonly", (s) => s.getAllKeys());
      DATA_KEYS = ["deadlines", "schedules", "tasks", "memos", "snippets", "contacts", "alarms", "collects"];
      DEFAULT_SETTINGS = {
        theme: "light",
        fontSize: 15,
        avatarOn: true,
        avatarPip: false,
        avatarChar: "m",
        avatarName: "",
        userName: "",
        userCall: "선생님",
        geminiKey: "",
        model: "gemini-3.8-flash",
        fallbackModel: "gemini-3.6-flash",
        maskPersonal: true,
        helperPort: 8765,
        notify: true,
        preAlertMin: 10,
        gmSender: "시교육청",
        gmDept: "",
        gcalClientId: "",
        gcalOn: false,
        compressMaxSide: 1600,
        compressQuality: 0.75,
        compressTargetMB: 10,
        aiLinks: true
      };
      if (/Android|iPhone|Mobile/i.test(navigator.userAgent || "")) DEFAULT_SETTINGS.avatarOn = false;
      state = {
        deadlines: [],
        schedules: [],
        tasks: [],
        memos: [],
        snippets: [],
        contacts: [],
        alarms: [],
        collects: [],
        gmHistory: [],
        trash: [],
        settings: { ...DEFAULT_SETTINGS },
        gcal: {}
      };
      listeners = /* @__PURE__ */ new Set();
      saveTimer = null;
      KIND_KEY = { 마감: "deadlines", 일정: "schedules", 업무: "tasks", 메모: "memos" };
      KIND_PREFIX = { 마감: "dl", 일정: "sc", 업무: "tk", 메모: "mm" };
    }
  });

  // js/names.js
  function normName(s) {
    return String(s || "").replace(/\.[^.]{1,5}$/, "").replace(/부산광역시|광역시|특별시|특별자치시|특별자치도/g, "").replace(/[\s_\-–—()[\]【】{}<>〈〉「」『』.,·ㆍ~!@#$%^&*+=|\\/:;'"`]/g, "");
  }
  function nameVariants(name) {
    const n = normName(name);
    const v = /* @__PURE__ */ new Set([n]);
    const rules = [[/여자고등학교$/, "여고"], [/여자중학교$/, "여중"], [/고등학교$/, "고"], [/중학교$/, "중"], [/초등학교$/, "초"], [/교육지원청$/, "교육지원청"], [/학교$/, ""]];
    for (const [re, rep] of rules) if (re.test(n)) {
      const s = n.replace(re, rep);
      if (s.length >= 2) v.add(s);
    }
    const m = /^(.+?)(여고|여중|고|중|초)$/.exec(n);
    if (m) {
      const full = { 여고: "여자고등학교", 여중: "여자중학교", 고: "고등학교", 중: "중학교", 초: "초등학교" }[m[2]];
      v.add(m[1] + full);
    }
    return [...v].filter((x) => x.length >= 2);
  }
  function matchTarget(text2, targets) {
    const t2 = normName(text2);
    let best = null, bestLen = 0, tie = [];
    for (const tg of targets) {
      for (const v of nameVariants(tg)) {
        let at = t2.indexOf(v);
        while (at >= 0) {
          const next = t2[at + v.length] || "";
          const shortAbbr = /(고|중|초|여고|여중)$/.test(v) && !/(학교)$/.test(v);
          const rest = t2.slice(at + v.length);
          const looksOther = /^[가-힣]{1,4}?(초등학교|중학교|고등학교|초|중|고|여고|여중)/.test(rest) && !/^(등|학교|정산|결과|계획|신청|보고|운영|제출|명단|서식|붙임|파일|자료|최종|수정|사본|꿈나무|운동부|체육)/.test(rest);
          void next;
          if (!(shortAbbr && looksOther)) {
            if (v.length > bestLen) {
              best = tg;
              bestLen = v.length;
              tie = [tg];
            } else if (v.length === bestLen && best !== tg && !tie.includes(tg)) tie.push(tg);
            break;
          }
          at = t2.indexOf(v, at + 1);
        }
      }
    }
    return best ? { target: best, ambiguous: tie.length > 1 ? tie : null } : null;
  }
  function extractOrg(text2) {
    const s = String(text2 || "").replace(/\.[^.]{1,5}$/, "").replace(/[_\-()[\]]/g, " ");
    const m = /([가-힣]{1,14}?(?:여자고등학교|여자중학교|고등학교|중학교|초등학교|유치원|교육지원청|여고|여중|학교|고|중|초))(?![가-힣])/.exec(s);
    return m ? m[1] : "";
  }
  function parseTargets(text2) {
    const out = [], seen = /* @__PURE__ */ new Set();
    for (const raw of String(text2 || "").replace(/\r/g, "").split("\n")) {
      const line2 = raw.trim();
      if (!line2) continue;
      const cells = line2.includes("	") ? line2.split("	") : line2.split(/\s*[,，]\s*/);
      let name = (cells[0] || "").trim().replace(/^\d+[.)]?\s*/, "");
      if (!name || /^(학교명|기관명|이름|번호|연번|순번)$/.test(name)) continue;
      const phone = (cells.slice(1).join(" ").match(/0\d{1,2}-?\d{3,4}-?\d{4}/) || [""])[0];
      const note = cells.slice(1).join(" ").replace(phone, "").trim();
      const key = normName(name);
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ name, phone, note });
    }
    return out;
  }
  var init_names = __esm({
    "js/names.js"() {
    }
  });

  // js/renamer.js
  var renamer_exports = {};
  __export(renamer_exports, {
    openRename: () => openRename
  });
  async function openRename(files2, opt = {}) {
    if (!files2.length) return;
    const projects = (state.collects || []).filter((c) => c.targets && c.targets.length);
    const body = h(`<div class="rn">
    <div class="rn-opts">
      <div><label class="lbl">학교명 찾을 명단</label><select class="inp" data-src>
        <option value="">명단 없이 파일 이름에서 찾기</option>
        ${projects.map((c) => '<option value="' + esc(c.id) + '">' + esc(c.title) + " (" + c.targets.length + "곳)</option>").join("")}
      </select></div>
      <div><label class="lbl">문서명</label><input class="inp" data-doc placeholder="예: 2026 꿈나무 운영비 정산보고서"></div>
      <div><label class="lbl">형식</label><select class="inp" data-fmt>
        <option value="n_s_d">01_학교명_문서명</option><option value="s_d">학교명_문서명</option><option value="d_s">문서명_학교명</option><option value="n_s">01_학교명</option></select></div>
      <div><label class="lbl">순서</label><select class="inp" data-sort><option value="ko">학교명 가나다순</option><option value="keep">지금 순서 그대로</option></select></div>
    </div>
    <p class="small muted" data-sum></p>
    <div class="rn-list" data-list></div>
  </div>`);
    if (opt.targetsFrom) $("[data-src]", body).value = opt.targetsFrom;
    $("[data-doc]", body).value = opt.docName || "";
    let rows = [];
    const build = () => {
      const src2 = $("[data-src]", body).value;
      const proj = projects.find((c) => c.id === src2);
      const targets = proj ? proj.targets.map((t2) => t2.name) : opt.targets || [];
      rows = files2.map((f) => {
        let org = "", warn = "";
        if (targets.length) {
          const m = matchTarget(f.name, targets);
          if (m) {
            org = m.target;
            if (m.ambiguous) warn = "여러 곳과 비슷: " + m.ambiguous.join(", ");
          } else {
            org = extractOrg(f.name);
            warn = org ? "명단에 없는 이름" : "학교명을 못 찾음";
          }
        } else {
          org = extractOrg(f.name);
          if (!org) warn = "학교명을 못 찾음";
        }
        return { f, org, warn, name: "" };
      });
      if ($("[data-sort]", body).value === "ko") rows.sort((a, b) => !a.org - !b.org || coll.compare(a.org || a.f.name, b.org || b.f.name));
      name();
    };
    const name = () => {
      const doc = clean($("[data-doc]", body).value);
      const fmt2 = $("[data-fmt]", body).value;
      const w = String(rows.length).length < 2 ? 2 : String(rows.length).length;
      const used = /* @__PURE__ */ new Map();
      rows.forEach((r, i) => {
        const n = String(i + 1).padStart(w, "0");
        const org = clean(r.org) || "확인필요";
        let base2 = fmt2 === "n_s_d" ? [n, org, doc] : fmt2 === "s_d" ? [org, doc] : fmt2 === "d_s" ? [doc, org] : [n, org];
        base2 = base2.filter(Boolean).join("_");
        const ext = extOf(r.f.name);
        let nm = base2 + (ext ? "." + ext : ""), k = 2;
        while (used.has(nm)) nm = base2 + "(" + k++ + ")" + (ext ? "." + ext : "");
        used.set(nm, true);
        r.name = nm;
      });
      draw();
    };
    const draw = () => {
      const list2 = $("[data-list]", body);
      list2.innerHTML = "";
      const bad = rows.filter((r) => r.warn).length;
      $("[data-sum]", body).innerHTML = "파일 " + rows.length + "개" + (bad ? ' · <b class="red">확인 필요 ' + bad + "개</b> (학교명 칸을 직접 고칠 수 있어요)" : " · 모두 학교명을 찾았습니다");
      rows.forEach((r, i) => {
        const row2 = h('<div class="rn-row' + (r.warn ? " warn" : "") + '"><span class="rn-old"></span><span class="rn-arrow">→</span><input class="inp sm rn-org" placeholder="학교명"><span class="rn-new"></span><span class="rn-warn small"></span></div>');
        $(".rn-old", row2).textContent = r.f.name;
        $(".rn-org", row2).value = r.org;
        $(".rn-new", row2).textContent = r.name;
        $(".rn-warn", row2).textContent = r.warn;
        $(".rn-org", row2).onchange = (e) => {
          r.org = e.target.value.trim();
          r.warn = r.org ? "" : "학교명을 못 찾음";
          if ($("[data-sort]", body).value === "ko") rows.sort((a, b) => !a.org - !b.org || coll.compare(a.org || a.f.name, b.org || b.f.name));
          name();
        };
        list2.appendChild(row2);
        void i;
      });
    };
    $$("select", body).forEach((s) => s.onchange = build);
    $("[data-doc]", body).oninput = name;
    build();
    const renamed = () => rows.map((r) => new File([r.f], r.name, { type: r.f.type }));
    const res = await openModal({
      title: "🗂 파일 이름 일괄 정리",
      body,
      wide: true,
      buttons: [{ label: "닫기", value: null }].concat(opt.onMerge ? [{ label: "이 순서로 합치기", value: "merge" }] : []).concat([{ label: "⬇ zip으로 받기", kind: "primary", value: "zip" }])
    });
    if (res === "zip") {
      const zip = new window.JSZip();
      for (const f of renamed()) zip.file(f.name, f);
      toast("묶는 중…");
      download(await zip.generateAsync({ type: "blob" }), (clean($("[data-doc]", body).value) || "이름정리") + "_" + rows.length + "개.zip");
    }
    if (res === "merge" && opt.onMerge) opt.onMerge(renamed());
  }
  var coll, clean;
  var init_renamer = __esm({
    "js/renamer.js"() {
      init_util();
      init_names();
      init_store();
      coll = new Intl.Collator("ko", { numeric: true });
      clean = (s) => String(s || "").replace(/[\\/:*?"<>|]+/g, "_").replace(/\s+/g, " ").trim();
    }
  });

  // js/app.js
  init_util();
  init_store();

  // js/theme.js
  init_store();
  var T = (key, name, dark, bg, panel2, card, fg, sub, accent, accent2, border, warn, ok, danger) => ({ key, name, dark, bg, panel: panel2, card, fg, sub, accent, accent2, border, warn, ok, danger });
  var THEMES = [
    T("light", "라이트 클린", false, "#f5f6f8", "#ffffff", "#ffffff", "#1f2430", "#6b7280", "#2563eb", "#60a5fa", "#dfe3ea", "#d97706", "#059669", "#dc2626"),
    T("paper", "페이퍼", false, "#faf7f2", "#ffffff", "#fffdf9", "#2b2620", "#7a7166", "#b4762c", "#d99b52", "#e6ded1", "#c2751a", "#3f8f6b", "#c0392b"),
    T("sky", "스카이", false, "#f2f7fd", "#ffffff", "#fbfdff", "#17222f", "#64748b", "#0284c7", "#38bdf8", "#d8e6f3", "#d97706", "#0d9488", "#e11d48"),
    T("mint", "민트", false, "#f2faf6", "#ffffff", "#fbfffd", "#16241e", "#5f7a6d", "#0f9d6e", "#34d399", "#d6e9df", "#c2811a", "#0f9d6e", "#d94848"),
    T("lavender", "라벤더", false, "#f7f5fd", "#ffffff", "#fdfcff", "#231f33", "#6f6785", "#7c3aed", "#a78bfa", "#e2ddf2", "#d97706", "#0f9d6e", "#e11d48"),
    T("rose", "로즈", false, "#fdf5f6", "#ffffff", "#fffcfc", "#2d1f22", "#86666c", "#be123c", "#fb7185", "#f0dade", "#c2751a", "#0f9d6e", "#be123c"),
    T("dark", "다크 그레이", true, "#1c1f26", "#232732", "#2b303d", "#e8eaf0", "#9aa2b4", "#4f8cff", "#7aa9ff", "#39404f", "#ffb020", "#37c98b", "#ff5f6d"),
    T("midnight", "미드나잇", true, "#12161f", "#1a1f2b", "#222838", "#e3e8f2", "#8e97ad", "#5b8cff", "#8fb0ff", "#2e3547", "#ffc14d", "#3ddc97", "#ff6b81"),
    T("ocean", "오션 딥", true, "#0e1b26", "#142634", "#1b3245", "#e0eef7", "#87a3b8", "#31b0d5", "#66cde8", "#25455c", "#ffbf4d", "#2fd6a6", "#ff6b6b"),
    T("forest", "포레스트", true, "#141c17", "#1b2620", "#22312a", "#e2efe6", "#93a89b", "#41b97a", "#73d49f", "#2d3f35", "#e8b84b", "#4fd18b", "#ef6a6a")
  ];
  function applyTheme() {
    const t2 = THEMES.find((x) => x.key === state.settings.theme) || THEMES[0];
    const r = document.documentElement.style;
    for (const k of ["bg", "panel", "card", "fg", "sub", "accent", "accent2", "border", "warn", "ok", "danger"]) r.setProperty("--" + k, t2[k]);
    r.setProperty("--fs", (state.settings.fontSize || 15) + "px");
    document.documentElement.classList.toggle("dark", t2.dark);
    const meta = document.querySelector("meta[name=theme-color]");
    if (meta) meta.content = t2.panel;
  }

  // js/avatar.js
  init_util();
  init_store();

  // js/pdftools.js
  init_util();
  var L = () => window.PDFLib;
  var STEPS = [[2e3, 0.8, 60], [1600, 0.72, 40], [1300, 0.65, 25], [1100, 0.58, 15], [900, 0.5, 10], [750, 0.45, 8]];
  async function inflate(bytes) {
    const ds = new DecompressionStream("deflate");
    const out = new Blob([bytes]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(out).arrayBuffer());
  }
  function canvasOf(w, hh) {
    if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(w, hh);
    const c = document.createElement("canvas");
    c.width = w;
    c.height = hh;
    return c;
  }
  async function toJpeg(cv, q2) {
    if (cv.convertToBlob) return new Uint8Array(await (await cv.convertToBlob({ type: "image/jpeg", quality: q2 })).arrayBuffer());
    const b = await new Promise((r) => cv.toBlob(r, "image/jpeg", q2));
    return new Uint8Array(await b.arrayBuffer());
  }
  async function shrinkImage2(dict, bytes, maxSide, q2) {
    const { PDFName, PDFNumber, PDFArray } = L();
    const get = (k) => dict.get(PDFName.of(k));
    let filter2 = get("Filter");
    if (filter2 instanceof PDFArray) {
      if (filter2.size() !== 1) return null;
      filter2 = filter2.get(0);
    }
    const fname = filter2 ? String(filter2) : "";
    const w = get("Width")?.asNumber?.(), hh = get("Height")?.asNumber?.();
    if (!w || !hh) return null;
    if (get("ImageMask")?.toString() === "true") return null;
    const bpc = get("BitsPerComponent")?.asNumber?.() || 8;
    const cs = String(get("ColorSpace") || "");
    let src2;
    if (fname === "/DCTDecode") {
      if (cs.includes("CMYK") || get("Decode")) return null;
      src2 = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }));
    } else if (fname === "/FlateDecode") {
      if (bpc !== 8 || get("DecodeParms") || get("Decode")) return null;
      const comps = cs === "/DeviceRGB" ? 3 : cs === "/DeviceGray" ? 1 : 0;
      if (!comps) return null;
      const raw = await inflate(bytes);
      if (raw.length < w * hh * comps) return null;
      const id = new ImageData(w, hh), d = id.data;
      for (let i = 0, j = 0; i < w * hh; i++, j += comps) {
        d[i * 4] = raw[j];
        d[i * 4 + 1] = raw[comps === 3 ? j + 1 : j];
        d[i * 4 + 2] = raw[comps === 3 ? j + 2 : j];
        d[i * 4 + 3] = 255;
      }
      src2 = await createImageBitmap(id);
    } else return null;
    const s = Math.min(1, maxSide / Math.max(w, hh));
    const w2 = Math.max(1, Math.round(w * s)), h2 = Math.max(1, Math.round(hh * s));
    const cv = canvasOf(w2, h2), cx = cv.getContext("2d");
    cx.fillStyle = "#fff";
    cx.fillRect(0, 0, w2, h2);
    cx.drawImage(src2, 0, 0, w2, h2);
    src2.close?.();
    const jpg = await toJpeg(cv, q2);
    if (jpg.length >= bytes.length * 0.9) return null;
    const nd = dict.clone();
    for (const k of ["Filter", "DecodeParms", "Decode", "Length"]) nd.delete(PDFName.of(k));
    nd.set(PDFName.of("Filter"), PDFName.of("DCTDecode"));
    nd.set(PDFName.of("Width"), PDFNumber.of(w2));
    nd.set(PDFName.of("Height"), PDFNumber.of(h2));
    nd.set(PDFName.of("ColorSpace"), PDFName.of("DeviceRGB"));
    nd.set(PDFName.of("BitsPerComponent"), PDFNumber.of(8));
    return { dict: nd, bytes: jpg };
  }
  async function compressOnce(buf, maxSide, q2, minKB, note) {
    const { PDFDocument, PDFName, PDFRawStream } = L();
    const doc = await PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
    const ctx = doc.context;
    const imgs = [];
    for (const [ref, obj] of ctx.enumerateIndirectObjects()) {
      if (!(obj instanceof PDFRawStream)) continue;
      if (String(obj.dict.get(PDFName.of("Subtype"))) !== "/Image") continue;
      imgs.push([ref, obj]);
    }
    let changed = 0;
    for (let i = 0; i < imgs.length; i++) {
      const [ref, obj] = imgs[i];
      if (obj.contents.length < minKB * 1024) continue;
      if (note && i % 3 === 0) note("사진 " + (i + 1) + "/" + imgs.length + " 줄이는 중");
      try {
        const r = await shrinkImage2(obj.dict, obj.contents, maxSide, q2);
        if (r) {
          ctx.assign(ref, PDFRawStream.of(r.dict, r.bytes));
          changed++;
        }
      } catch (e) {
      }
    }
    const out = await doc.save({ useObjectStreams: true });
    return { bytes: out, changed, images: imgs.length };
  }
  async function compressPdf(file, targetMB = 10, note = () => {
  }) {
    const buf = await file.arrayBuffer();
    const target = targetMB * 1024 * 1024;
    let best = null, step = 0;
    for (const [side, q2, mk] of STEPS) {
      step++;
      note(file.name + " · " + step + "단계(긴 변 " + side + "px)");
      const r = await compressOnce(buf, side, q2, mk, (m) => note(file.name + " · " + step + "단계 · " + m));
      if (!best || r.bytes.length < best.bytes.length) best = { ...r, step, side };
      if (r.bytes.length <= target) break;
      if (r.images === 0) break;
    }
    return {
      blob: new Blob([best.bytes], { type: "application/pdf" }),
      name: baseName(file.name) + "_압축.pdf",
      before: file.size,
      after: best.bytes.length,
      changed: best.changed,
      images: best.images,
      step: best.step,
      side: best.side,
      missed: best.bytes.length > target
    };
  }
  function parseRanges(s, n) {
    const out = [];
    for (const part of String(s || "").split(/[,\s]+/).filter(Boolean)) {
      const m = /^(\d*)\s*[-~]\s*(\d*)$/.exec(part);
      let a, b;
      if (m) {
        a = m[1] ? +m[1] : 1;
        b = m[2] ? +m[2] : n;
      } else if (/^\d+$/.test(part)) {
        a = b = +part;
      } else continue;
      a = Math.max(1, Math.min(n, a));
      b = Math.max(1, Math.min(n, b));
      if (a > b) [a, b] = [b, a];
      out.push([a, b]);
    }
    return out;
  }
  async function pageCount(file) {
    const doc = await L().PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    return doc.getPageCount();
  }
  async function splitPdf(file, rangesText, note = () => {
  }) {
    const { PDFDocument } = L();
    const src2 = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const n = src2.getPageCount();
    const ranges = rangesText && rangesText.trim() ? parseRanges(rangesText, n) : Array.from({ length: n }, (_, i) => [i + 1, i + 1]);
    if (!ranges.length) throw new Error("나눌 쪽을 알아보지 못했어요. 예) 1-3, 4-6, 7");
    const outs = [];
    const base2 = baseName(file.name);
    const w = String(n).length;
    for (const [a, b] of ranges) {
      note("나누는 중 " + (outs.length + 1) + "/" + ranges.length);
      const d = await PDFDocument.create();
      const pages = await d.copyPages(src2, Array.from({ length: b - a + 1 }, (_, i) => a - 1 + i));
      pages.forEach((p) => d.addPage(p));
      const bytes = await d.save({ useObjectStreams: true });
      const tag = a === b ? String(a).padStart(w, "0") + "쪽" : String(a).padStart(w, "0") + "-" + String(b).padStart(w, "0") + "쪽";
      outs.push({ blob: new Blob([bytes], { type: "application/pdf" }), name: base2 + "_" + tag + ".pdf" });
    }
    return outs;
  }
  var pdfjsP = null;
  async function pdfjs() {
    if (!pdfjsP) {
      pdfjsP = (async () => {
        const url = new URL("vendor/pdfjs/pdf.min.mjs", location.href).href;
        const m = await import(
          /* @vite-ignore */
          url
        );
        m.GlobalWorkerOptions.workerSrc = new URL("vendor/pdfjs/pdf.worker.min.mjs", location.href).href;
        return m;
      })().catch((e) => {
        pdfjsP = null;
        throw e;
      });
    }
    return pdfjsP;
  }
  async function textPng(text2, { size = 64, color = "#000", alpha = 1, bold = true } = {}) {
    const font = (bold ? "800 " : "500 ") + size + 'px "Malgun Gothic","맑은 고딕","Noto Sans KR","Noto Sans CJK KR",sans-serif';
    const m = canvasOf(10, 10).getContext("2d");
    m.font = font;
    const w = Math.ceil(m.measureText(text2).width + size * 0.4), hh = Math.ceil(size * 1.4);
    const cv = canvasOf(w, hh), cx = cv.getContext("2d");
    cx.font = font;
    cx.fillStyle = color;
    cx.globalAlpha = alpha;
    cx.textBaseline = "middle";
    cx.fillText(text2, size * 0.2, hh / 2);
    const blob = cv.convertToBlob ? await cv.convertToBlob({ type: "image/png" }) : await new Promise((r) => cv.toBlob(r, "image/png"));
    return { bytes: new Uint8Array(await blob.arrayBuffer()), w, h: hh };
  }
  async function buildEdited(file, pages, opt = {}) {
    const { PDFDocument, degrees, StandardFonts, rgb } = L();
    const src2 = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
    const d = await PDFDocument.create();
    const keep = pages.filter((p) => !p.del && (!opt.onlySelected || p.sel));
    const copied = await d.copyPages(src2, keep.map((p) => p.i));
    copied.forEach((pg, k) => {
      const p = keep[k];
      pg.setRotation(degrees(((pg.getRotation().angle || 0) + p.rot) % 360));
      d.addPage(pg);
    });
    const all = d.getPages();
    if (opt.wm && opt.wm.trim()) {
      const t2 = await textPng(opt.wm.trim(), { size: 120, color: "#9ca3af", alpha: 1 });
      const img2 = await d.embedPng(t2.bytes);
      for (const pg of all) {
        const { width, height } = pg.getSize();
        const sw = Math.min(width, height) * 0.9, sc = sw / t2.w;
        const iw = t2.w * sc, ih = t2.h * sc;
        pg.drawImage(img2, { x: width / 2 - iw / 2 * Math.cos(Math.PI / 4) + ih / 2 * Math.sin(Math.PI / 4), y: height / 2 - iw / 2 * Math.sin(Math.PI / 4) - ih / 2 * Math.cos(Math.PI / 4), width: iw, height: ih, rotate: degrees(45), opacity: 0.28 });
      }
    }
    if (opt.num) {
      const font = await d.embedFont(StandardFonts.Helvetica);
      const start2 = Math.max(1, +opt.numStart || 1), total = all.length + start2 - 1;
      all.forEach((pg, k) => {
        const n = k + start2;
        const s = opt.numFmt === "slash" ? n + " / " + total : opt.numFmt === "plain" ? String(n) : "- " + n + " -";
        const { width } = pg.getSize();
        const size = 10.5, tw = font.widthOfTextAtSize(s, size);
        const rot = pg.getRotation().angle || 0;
        if (rot % 180 === 0) pg.drawText(s, { x: width / 2 - tw / 2, y: 18, size, font, color: rgb(0.25, 0.25, 0.25) });
        else pg.drawText(s, { x: width - 18, y: pg.getSize().height / 2 - tw / 2, size, font, color: rgb(0.25, 0.25, 0.25), rotate: degrees(90) });
      });
    }
    const bytes = await d.save({ useObjectStreams: true });
    return new Blob([bytes], { type: "application/pdf" });
  }
  async function openPdfEditor(file) {
    const { PDFDocument } = L();
    let n;
    try {
      n = (await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true })).getPageCount();
    } catch (e) {
      toast("PDF를 열지 못했어요: " + e.message, 5e3);
      return;
    }
    const pages = Array.from({ length: n }, (_, i) => ({ i, rot: 0, del: false, sel: false }));
    const body = h(`<div class="pdfed">
    <div class="row gap wrap pe-tools">
      <button class="btn sm" data-all>전체 고르기</button><button class="btn sm" data-none>고르기 풀기</button>
      <button class="btn sm" data-rotsel>↻ 고른 쪽 돌리기</button><button class="btn sm" data-delsel>🗑 고른 쪽 지우기</button>
      <span class="muted small">쪽을 끌어서 순서를 바꿔요 · 눌러서 고르기</span>
    </div>
    <div class="pe-grid" data-grid></div>
    <div class="pe-opts">
      <label class="row gap"><input type="checkbox" data-num> 쪽번호 넣기</label>
      <select class="inp sm" data-numfmt><option value="dash">- 1 -</option><option value="slash">1 / 10</option><option value="plain">1</option></select>
      <label class="small">시작 <input class="inp sm" type="number" min="1" value="1" data-numstart style="width:70px"></label>
      <label class="row gap" style="margin-left:14px">워터마크 <input class="inp sm" data-wm placeholder="예) 대외비, 검토용, 사본" style="width:200px"></label>
    </div>
    <p class="muted small" data-note></p>
  </div>`);
    const grid = $("[data-grid]", body), noteEl = $("[data-note]", body);
    let lib = null, pdf = null;
    try {
      lib = await pdfjs();
      pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    } catch (e) {
      noteEl.textContent = "미리보기를 불러오지 못해 쪽 번호로만 보여 줍니다(편집은 그대로 됩니다).";
    }
    const thumbs = {};
    async function thumb(i) {
      if (!pdf) return null;
      if (thumbs[i]) return thumbs[i];
      const pg = await pdf.getPage(i + 1);
      const vp = pg.getViewport({ scale: 1 });
      const sc = 150 / Math.max(vp.width, vp.height);
      const v2 = pg.getViewport({ scale: sc * (window.devicePixelRatio || 1) });
      const cv = document.createElement("canvas");
      cv.width = v2.width;
      cv.height = v2.height;
      await pg.render({ canvasContext: cv.getContext("2d"), viewport: v2 }).promise;
      thumbs[i] = cv.toDataURL("image/jpeg", 0.8);
      return thumbs[i];
    }
    let dragFrom = -1;
    function draw() {
      grid.innerHTML = "";
      pages.forEach((p, k) => {
        const c = h(`<div class="pe-card${p.sel ? " sel" : ""}${p.del ? " del" : ""}" draggable="true">
        <div class="pe-th"><div class="pe-img" style="transform:rotate(${p.rot}deg)"><span class="pe-ph">${p.i + 1}</span></div></div>
        <div class="pe-bar"><b>${k + 1}</b><span class="muted small">(원래 ${p.i + 1}쪽)</span><span class="sp"></span>
        <button class="icon-btn" data-rot title="돌리기">↻</button><button class="icon-btn" data-del title="${p.del ? "되살리기" : "지우기"}">${p.del ? "↩" : "🗑"}</button></div></div>`);
        thumb(p.i).then((u) => {
          if (u) {
            const im = $(".pe-img", c);
            im.innerHTML = "";
            const img2 = new Image();
            img2.src = u;
            im.appendChild(img2);
          }
        }).catch(() => {
        });
        c.onclick = (e) => {
          if (e.target.closest("button")) return;
          p.sel = !p.sel;
          c.classList.toggle("sel", p.sel);
        };
        $("[data-rot]", c).onclick = () => {
          p.rot = (p.rot + 90) % 360;
          draw();
        };
        $("[data-del]", c).onclick = () => {
          p.del = !p.del;
          draw();
        };
        c.addEventListener("dragstart", (e) => {
          dragFrom = k;
          e.dataTransfer.effectAllowed = "move";
          e.stopPropagation();
        });
        c.addEventListener("dragover", (e) => {
          if (dragFrom < 0) return;
          e.preventDefault();
          e.stopPropagation();
        });
        c.addEventListener("drop", (e) => {
          if (dragFrom < 0) return;
          e.preventDefault();
          e.stopPropagation();
          const [m] = pages.splice(dragFrom, 1);
          pages.splice(k, 0, m);
          dragFrom = -1;
          draw();
        });
        c.addEventListener("dragend", () => {
          dragFrom = -1;
        });
        grid.appendChild(c);
      });
    }
    draw();
    $("[data-all]", body).onclick = () => {
      pages.forEach((p) => p.sel = true);
      draw();
    };
    $("[data-none]", body).onclick = () => {
      pages.forEach((p) => p.sel = false);
      draw();
    };
    $("[data-rotsel]", body).onclick = () => {
      const s = pages.filter((p) => p.sel);
      if (!s.length) return toast("먼저 쪽을 눌러 고르세요.");
      s.forEach((p) => p.rot = (p.rot + 90) % 360);
      draw();
    };
    $("[data-delsel]", body).onclick = () => {
      const s = pages.filter((p) => p.sel);
      if (!s.length) return toast("먼저 쪽을 눌러 고르세요.");
      s.forEach((p) => {
        p.del = true;
        p.sel = false;
      });
      draw();
    };
    const opts = () => ({ num: $("[data-num]", body).checked, numFmt: $("[data-numfmt]", body).value, numStart: $("[data-numstart]", body).value, wm: $("[data-wm]", body).value });
    const save2 = async (onlySelected) => {
      if (onlySelected && !pages.some((p) => p.sel && !p.del)) {
        toast("뽑을 쪽을 먼저 눌러 고르세요.");
        return false;
      }
      if (!pages.some((p) => !p.del)) {
        toast("남은 쪽이 없어요.");
        return false;
      }
      noteEl.textContent = "만드는 중…";
      try {
        const blob = await buildEdited(file, pages, { ...opts(), onlySelected });
        download(blob, baseName(file.name) + (onlySelected ? "_뽑은쪽.pdf" : "_편집.pdf"));
        noteEl.textContent = "✅ 저장했어요 (" + fmtBytes(blob.size) + ")";
      } catch (e) {
        noteEl.textContent = "⚠ " + e.message;
      }
      return false;
    };
    await openModal({
      title: "🛠 PDF 쪽 편집 · " + file.name,
      body,
      wide: true,
      buttons: [
        { label: "고른 쪽만 새 PDF로", onClick: () => {
          save2(true);
          return false;
        } },
        { label: "닫기", value: null },
        { label: "⬇ 편집한 PDF 저장", kind: "primary", onClick: () => {
          save2(false);
          return false;
        } }
      ]
    });
    try {
      pdf && pdf.destroy();
    } catch (e) {
    }
  }

  // js/filetools.js
  init_util();

  // js/hwpx.js
  init_util();
  var JSZip = () => window.JSZip;
  function xesc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
  }
  var CH = { body: 0, bold: 1, title: 2, small: 3, th: 4, td: 5 };
  var AL = { just: 0, center: 1, right: 2, titleP: 3, left: 4 };
  var LSEG = '<hp:linesegarray><hp:lineseg textpos="0" vertpos="0" vertsize="1200" textheight="1200" baseline="1020" spacing="720" horzpos="0" horzsize="48188" flags="393216"/></hp:linesegarray>';
  function para(text2, ch = CH.body, al = AL.just) {
    return '<hp:p id="0" paraPrIDRef="' + al + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="' + ch + '"><hp:t>' + xesc(text2) + "</hp:t></hp:run>" + LSEG + "</hp:p>";
  }
  function cell(txt, col, row2, w, head) {
    return '<hp:tc name="" header="' + (head ? 1 : 0) + '" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="' + (head ? 4 : 3) + '"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">' + String(txt).split("<br>").map((t2) => para(t2.trim(), head ? CH.th : CH.td, AL.center)).join("") + '</hp:subList><hp:cellAddr colAddr="' + col + '" rowAddr="' + row2 + '"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="' + w + '" height="1400"/><hp:cellMargin left="283" right="283" top="141" bottom="141"/></hp:tc>';
  }
  var TBL = 1;
  function table(rows) {
    const ncol = Math.max(...rows.map((r) => r.length));
    const total = 47600;
    const w = Math.floor(total / ncol);
    let out = '<hp:p id="0" paraPrIDRef="' + AL.center + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">';
    out += '<hp:tbl id="' + TBL++ + '" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1" rowCnt="' + rows.length + '" colCnt="' + ncol + '" cellSpacing="0" borderFillIDRef="2" noAdjust="0">';
    out += '<hp:sz width="' + w * ncol + '" height="' + 1400 * rows.length + '" widthRelTo="ABSOLUTE" heightRelTo="ABSOLUTE" protect="0"/>';
    out += '<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="COLUMN" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>';
    out += '<hp:outMargin left="0" right="0" top="0" bottom="0"/><hp:inMargin left="283" right="283" top="141" bottom="141"/>';
    rows.forEach((r, ri) => {
      out += "<hp:tr>";
      for (let c = 0; c < ncol; c++) out += cell(r[c] == null ? "" : r[c], c, ri, w, ri === 0);
      out += "</hp:tr>";
    });
    return out + "</hp:tbl></hp:run>" + LSEG + "</hp:p>";
  }
  var VERSION = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="1" buildNumber="0" os="1" xmlVersion="1.4" application="AD Admin Desk" appVersion="1.0"/>';
  var CONTAINER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles><ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/></ocf:rootfiles></ocf:container>';
  var MANIFEST = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" odf:version="1.2"><odf:file-entry odf:full-path="/" odf:media-type="application/hwp+zip"/><odf:file-entry odf:full-path="Contents/header.xml" odf:media-type="application/xml"/><odf:file-entry odf:full-path="Contents/section0.xml" odf:media-type="application/xml"/><odf:file-entry odf:full-path="settings.xml" odf:media-type="application/xml"/></odf:manifest>';
  var SETTINGS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:config="http://www.hancom.co.kr/hwpml/2011/config"><ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/><config:config-item-set name="unknown"/></ha:HWPApplicationSetting>';
  function hpf(title) {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<hpf:HWPApplicationSetting xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container"><opf:package version="" unique-identifier="" id=""><opf:metadata><opf:title>' + xesc(title) + '</opf:title><opf:language>ko</opf:language><opf:meta name="creator" content="AD Admin Desk"/></opf:metadata><opf:manifest><opf:item id="header" href="Contents/header.xml" media-type="application/xml"/><opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/><opf:item id="settings" href="settings.xml" media-type="application/xml"/></opf:manifest><opf:spine><opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package></hpf:HWPApplicationSetting>';
  }
  function fontfaces() {
    const langs = ["HANGUL", "LATIN", "HANJA", "JAPANESE", "OTHER", "SYMBOL", "USER"];
    const faces = ["함초롬바탕", "함초롬돋움"];
    let out = '<hh:fontfaces itemCnt="7">';
    for (const l of langs) {
      out += '<hh:fontface lang="' + l + '" fontCnt="2">';
      faces.forEach((f, j) => {
        out += '<hh:font id="' + j + '" face="' + f + '" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" weight="0" proportion="0" contrast="0" strokeVariation="0" armStyle="0" letterform="0" midline="0" xHeight="0"/></hh:font>';
      });
      out += "</hh:fontface>";
    }
    return out + "</hh:fontfaces>";
  }
  function charPr(id, height, bold, face = 0) {
    const f = face;
    return '<hh:charPr id="' + id + '" height="' + height + '" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="1"><hh:fontRef hangul="' + f + '" latin="' + f + '" hanja="' + f + '" japanese="' + f + '" other="' + f + '" symbol="' + f + '" user="' + f + '"/><hh:ratio hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:spacing hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>' + (bold ? "<hh:bold/>" : "") + '<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/></hh:charPr>';
  }
  function paraPr(id, align, prev = 0) {
    return '<hh:paraPr id="' + id + '" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="' + align + '" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="BREAK_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:margin><hc:intent value="0" unit="HWPUNIT"/><hc:left value="0" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="' + prev + '" unit="HWPUNIT"/><hc:next value="0" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="160" unit="HWPUNIT"/><hh:border borderFillIDRef="1" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>';
  }
  function borderFill(id, solid, fill) {
    const t2 = solid ? "SOLID" : "NONE", w = solid ? "0.12 mm" : "0.1 mm";
    return '<hh:borderFill id="' + id + '" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>' + ["left", "right", "top", "bottom"].map((s) => "<hh:" + s + 'Border type="' + t2 + '" width="' + w + '" color="#000000"/>').join("") + '<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>' + (fill ? '<hc:fillBrush><hc:winBrush faceColor="' + fill + '" hatchColor="#999999" alpha="0"/></hc:fillBrush>' : "") + "</hh:borderFill>";
  }
  function header() {
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<hh:head xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" version="1.4" secCnt="1"><hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/><hh:refList>' + fontfaces() + '<hh:borderFills itemCnt="4">' + borderFill(1, false) + borderFill(2, true) + borderFill(3, true) + borderFill(4, true, "#EFEFEF") + '</hh:borderFills><hh:charProperties itemCnt="6">' + charPr(0, 1200, false) + charPr(1, 1200, true) + charPr(2, 1700, true) + charPr(3, 1e3, false) + charPr(4, 1100, true) + charPr(5, 1100, false) + '</hh:charProperties><hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties><hh:paraProperties itemCnt="5">' + paraPr(0, "JUSTIFY") + paraPr(1, "CENTER") + paraPr(2, "RIGHT") + paraPr(3, "CENTER", 600) + paraPr(4, "LEFT") + '</hh:paraProperties><hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles></hh:refList></hh:head>';
  }
  var SECPR = '<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="MM" outlineShapeIDRef="1" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0"><hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0" strtnum="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/><hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/><hp:pagePr landscape="WIDELY" width="59528" height="84188" gutterType="LEFT_ONLY"><hp:margin header="4252" footer="4252" gutter="0" left="5670" right="5670" top="5668" bottom="4252"/></hp:pagePr><hp:footNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="-1" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="850" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="EACH_COLUMN" beneathText="0"/></hp:footNotePr><hp:endNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="14692344" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="0" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="END_OF_DOCUMENT" beneathText="0"/></hp:endNotePr><hp:pageBorderFill type="BOTH" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill></hp:secPr>';
  async function buildDocHwpx(title, body, head = []) {
    let x = '<hp:p id="0" paraPrIDRef="' + AL.center + '" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="' + CH.title + '">' + SECPR + "<hp:t>" + xesc(title) + '</hp:t></hp:run><hp:linesegarray><hp:lineseg textpos="0" vertpos="0" vertsize="1700" textheight="1700" baseline="1445" spacing="1020" horzpos="0" horzsize="48188" flags="393216"/></hp:linesegarray></hp:p>';
    x += para("");
    for (const [k, v] of head) if (String(v || "").trim()) x += para(k + "  " + v, CH.body, AL.left);
    if (head.some(([, v]) => String(v || "").trim())) x += para("");
    const L2 = String(body || "").replace(/\r\n?/g, "\n").split("\n");
    for (let i = 0; i < L2.length; ) {
      if (L2[i].includes("|") && L2[i].split("|").length >= 3 || /^\s*\|/.test(L2[i])) {
        const rows = [];
        while (i < L2.length && L2[i].includes("|")) {
          const ln2 = L2[i].trim().replace(/^\||\|$/g, "");
          if (!/^[\s\-:|]+$/.test(ln2)) rows.push(ln2.split("|").map((s) => s.trim()));
          i++;
        }
        if (rows.length) x += table(rows);
        continue;
      }
      const ln = L2[i];
      if (/^\s*[“"]?\s*본 공문은.*발송/.test(ln)) x += para(ln.trim(), CH.body, AL.center);
      else x += para(ln, CH.body, AL.left);
      i++;
    }
    const section = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<hs:sec xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core">' + x + "</hs:sec>";
    const zip = new (JSZip())();
    zip.file("mimetype", "application/hwp+zip", { compression: "STORE" });
    zip.file("version.xml", VERSION);
    zip.file("settings.xml", SETTINGS);
    zip.file("META-INF/container.xml", CONTAINER);
    zip.file("META-INF/manifest.xml", MANIFEST);
    zip.file("Contents/content.hpf", hpf(title));
    zip.file("Contents/header.xml", header());
    zip.file("Contents/section0.xml", section);
    return zip.generateAsync({ type: "blob", mimeType: "application/hwp+zip", compression: "DEFLATE" });
  }
  function decodeEnt(s) {
    return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&amp;/g, "&");
  }
  function sectionText(xml) {
    let s = xml.replace(/<hp:tab[^>]*\/>/g, "	").replace(/<hp:lineBreak[^>]*\/>/g, "\n");
    s = s.replace(/<\/hp:tc>/g, " | ").replace(/<\/hp:tr>/g, "\n").replace(/<\/hp:p>/g, "\n");
    s = s.replace(/<[^>]+>/g, "");
    return decodeEnt(s).replace(/ \| \n/g, "\n").replace(/\n{3,}/g, "\n\n");
  }
  async function hpfOrder(zip) {
    const hf = zip.file("Contents/content.hpf");
    const txt = hf ? await hf.async("string") : "";
    const items = {};
    for (const m of txt.matchAll(/<opf:item\b[^>]*>/g)) {
      const id = /\bid="([^"]*)"/.exec(m[0]), href = /\bhref="([^"]*)"/.exec(m[0]);
      if (id && href) items[id[1]] = href[1];
    }
    const spine = [...txt.matchAll(/<opf:itemref\b[^>]*idref="([^"]*)"/g)].map((m) => items[m[1]]).filter((h2) => /section\d+\.xml$/i.test(h2 || ""));
    if (spine.length) return { hpf: txt, items, sections: spine };
    const secs = Object.keys(zip.files).filter((n) => /^Contents\/section\d+\.xml$/i.test(n)).sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));
    return { hpf: txt, items, sections: secs };
  }
  async function hwpxText(buf) {
    const zip = await JSZip().loadAsync(buf);
    const { sections } = await hpfOrder(zip);
    let out = "";
    for (const s of sections) {
      const f = zip.file(s);
      if (f) out += sectionText(await f.async("string")) + "\n";
    }
    return out.trim();
  }
  async function docxText(buf) {
    const zip = await JSZip().loadAsync(buf);
    const f = zip.file("word/document.xml");
    if (!f) return "";
    let s = await f.async("string");
    s = s.replace(/<w:tab\/>/g, "	").replace(/<w:br[^>]*\/>/g, "\n").replace(/<\/w:tc>/g, " | ").replace(/<\/w:p>/g, "\n").replace(/<[^>]+>/g, "");
    return decodeEnt(s).replace(/\n{3,}/g, "\n\n").trim();
  }
  async function xlsxText(buf, maxRows = 400) {
    const zip = await JSZip().loadAsync(buf);
    const ssf = zip.file("xl/sharedStrings.xml");
    const ss = [];
    if (ssf) {
      const x = await ssf.async("string");
      for (const m of x.matchAll(/<si>([\s\S]*?)<\/si>/g)) ss.push(decodeEnt(m[1].replace(/<rPh[\s\S]*?<\/rPh>/g, "").replace(/<[^>]+>/g, "")));
    }
    const sheets = Object.keys(zip.files).filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort();
    let out = "";
    for (const sn of sheets.slice(0, 3)) {
      const x = await zip.file(sn).async("string");
      out += "[" + sn.replace(/^.*\//, "") + "]\n";
      let n = 0;
      for (const r of x.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
        if (++n > maxRows) break;
        const cells = [];
        for (const c of r[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
          const attrs = c[1], inner = c[2] || "";
          const v = /<v>([\s\S]*?)<\/v>/.exec(inner);
          let val = v ? v[1] : (/<t[^>]*>([\s\S]*?)<\/t>/.exec(inner) || [])[1] || "";
          if (/t="s"/.test(attrs) && v) val = ss[+v[1]] || "";
          cells.push(decodeEnt(val));
        }
        if (cells.some((c) => c.trim())) out += cells.join("	") + "\n";
      }
    }
    return out.trim();
  }
  async function hasAlpha(blob) {
    try {
      const bmp = await createImageBitmap(blob);
      const k = Math.min(1, 256 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(bmp.width * k));
      cv.height = Math.max(1, Math.round(bmp.height * k));
      const ctx = cv.getContext("2d");
      ctx.drawImage(bmp, 0, 0, cv.width, cv.height);
      const d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true;
      return false;
    } catch (e) {
      return true;
    }
  }
  async function compressHwpx(buf, opt = {}) {
    const maxSide = opt.maxSide || 1600, quality = opt.quality || 0.75;
    const zip = await JSZip().loadAsync(buf);
    const names = Object.keys(zip.files).filter((n) => /^(BinData|Preview)\/[^/]+\.(png|jpe?g|bmp)$/i.test(n));
    let hpfTxt = zip.file("Contents/content.hpf") ? await zip.file("Contents/content.hpf").async("string") : "";
    let headTxt = zip.file("Contents/header.xml") ? await zip.file("Contents/header.xml").async("string") : "";
    let changed = 0, saved = 0, i = 0;
    for (const name of names) {
      i++;
      if (opt.onProgress) opt.onProgress("그림 " + i + "/" + names.length + " 처리 중");
      const data = await zip.file(name).async("uint8array");
      if (data.length < (opt.minBytes || 40 * 1024)) continue;
      const ext = extOf(name);
      const mime = ext === "png" ? "image/png" : ext === "bmp" ? "image/bmp" : "image/jpeg";
      const src2 = new Blob([data], { type: mime });
      let toJpg = ext !== "png";
      if (ext === "png" && !name.startsWith("Preview/")) toJpg = !await hasAlpha(src2);
      if (name.startsWith("Preview/")) toJpg = false;
      let r;
      try {
        r = await shrinkImage(src2, maxSide, quality, !toJpg);
      } catch (e) {
        continue;
      }
      const nb = new Uint8Array(await r.blob.arrayBuffer());
      if (nb.length >= data.length * 0.9) continue;
      const newExt = toJpg ? "jpg" : ext;
      if (newExt !== ext && name.startsWith("BinData/")) {
        const base2 = name.slice("BinData/".length).replace(/\.[^.]+$/, "");
        const newName = "BinData/" + base2 + "." + newExt;
        const oldHref = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        hpfTxt = hpfTxt.replace(new RegExp('<opf:item\\b[^>]*href="' + oldHref + '"[^>]*>', "g"), (tag) => tag.replace('href="' + name + '"', 'href="' + newName + '"').replace(/media-type="[^"]*"/, 'media-type="image/jpeg"'));
        headTxt = headTxt.replace(new RegExp('BinData="' + (base2 + "." + ext).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"([^>]*?)Format="[^"]*"', "g"), 'BinData="' + base2 + '.jpg"$1Format="jpg"');
        zip.remove(name);
        zip.file(newName, nb, { binary: true });
      } else {
        zip.file(name, nb, { binary: true });
      }
      changed++;
      saved += data.length - nb.length;
    }
    if (hpfTxt) zip.file("Contents/content.hpf", hpfTxt);
    if (headTxt) zip.file("Contents/header.xml", headTxt);
    const mt = zip.file("mimetype");
    if (mt) zip.file("mimetype", await mt.async("string"), { compression: "STORE" });
    const blob = await zip.generateAsync({ type: "blob", mimeType: "application/hwp+zip", compression: "DEFLATE", compressionOptions: { level: 9 } });
    return { blob, changed, total: names.length, saved };
  }
  function headerKey(x) {
    return x.replace(/<hh:binDataList[\s\S]*?<\/hh:binDataList>/, "").replace(/\bsecCnt="\d+"/, "").replace(/\s+/g, " ");
  }
  async function mergeHwpx(files2, onProgress) {
    const warn = [];
    const base2 = await JSZip().loadAsync(files2[0].buf);
    const b = await hpfOrder(base2);
    let hpfTxt = b.hpf;
    let headTxt = await base2.file("Contents/header.xml").async("string");
    const baseKey = headerKey(headTxt);
    let secN = Math.max(-1, ...Object.keys(base2.files).filter((n) => /^Contents\/section\d+\.xml$/i.test(n)).map((n) => parseInt(n.match(/section(\d+)/i)[1]))) + 1;
    let sameStyle = true;
    const addManifest = [], addSpine = [], addBinList = [];
    for (let k = 1; k < files2.length; k++) {
      if (onProgress) onProgress(k + 1 + "/" + files2.length + " 합치는 중");
      const z = await JSZip().loadAsync(files2[k].buf);
      const o = await hpfOrder(z);
      const hx = z.file("Contents/header.xml") ? await z.file("Contents/header.xml").async("string") : "";
      if (headerKey(hx) !== baseKey) {
        sameStyle = false;
        warn.push(files2[k].name);
      }
      const ren = {};
      for (const [id, href] of Object.entries(o.items)) {
        if (!/^BinData\//.test(href)) continue;
        const nid = id + "_m" + k;
        const ext = extOf(href);
        const nhref = "BinData/" + nid + "." + ext;
        const f = z.file(href);
        if (!f) continue;
        base2.file(nhref, await f.async("uint8array"), { binary: true });
        ren[id] = nid;
        const tag = (o.hpf.match(new RegExp('<opf:item\\b[^>]*\\bid="' + id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '"[^>]*>')) || [""])[0];
        const mt2 = (/media-type="([^"]*)"/.exec(tag) || [])[1] || "image/" + (ext === "jpg" ? "jpeg" : ext);
        addManifest.push('<opf:item id="' + nid + '" href="' + nhref + '" media-type="' + mt2 + '" isEmbeded="1"/>');
        addBinList.push({ nid, ext });
      }
      for (const s of o.sections) {
        const f = z.file(s);
        if (!f) continue;
        let x = await f.async("string");
        for (const [id, nid] of Object.entries(ren)) x = x.split('binaryItemIDRef="' + id + '"').join('binaryItemIDRef="' + nid + '"');
        const nm = "Contents/section" + secN + ".xml";
        base2.file(nm, x);
        addManifest.push('<opf:item id="section' + secN + '" href="' + nm + '" media-type="application/xml"/>');
        addSpine.push('<opf:itemref idref="section' + secN + '" linear="yes"/>');
        secN++;
      }
    }
    hpfTxt = hpfTxt.replace("</opf:manifest>", addManifest.join("") + "</opf:manifest>").replace("</opf:spine>", addSpine.join("") + "</opf:spine>");
    headTxt = headTxt.replace(/\bsecCnt="\d+"/, 'secCnt="' + secN + '"');
    if (/<hh:binDataList/.test(headTxt) && addBinList.length) {
      let cnt = +(/<hh:binDataList itemCnt="(\d+)"/.exec(headTxt) || [0, 0])[1];
      const items = addBinList.map((x) => '<hh:binItem id="' + cnt++ + '" Type="Embedding" BinData="' + x.nid + "." + x.ext + '" Format="' + x.ext + '"/>').join("");
      headTxt = headTxt.replace("</hh:binDataList>", items + "</hh:binDataList>").replace(/<hh:binDataList itemCnt="\d+"/, '<hh:binDataList itemCnt="' + cnt + '"');
    }
    base2.file("Contents/content.hpf", hpfTxt);
    base2.file("Contents/header.xml", headTxt);
    const mt = base2.file("mimetype");
    if (mt) base2.file("mimetype", await mt.async("string"), { compression: "STORE" });
    const blob = await base2.generateAsync({ type: "blob", mimeType: "application/hwp+zip", compression: "DEFLATE", compressionOptions: { level: 6 } });
    return { blob, sameStyle, warn };
  }

  // js/helper.js
  init_store();
  init_config();
  var base = () => "http://127.0.0.1:" + (state.settings.helperPort || 8765);
  var cache = { at: 0, info: null };
  async function pingSure() {
    const a = await ping(true);
    if (a) return a;
    await new Promise((r) => setTimeout(r, 600));
    return ping(true);
  }
  async function ping(force = false) {
    if (!force && Date.now() - cache.at < 15e3) return cache.info;
    let info = null;
    try {
      const ctl = new AbortController();
      const t2 = setTimeout(() => ctl.abort(), 3e3);
      const r = await fetch(base() + "/ping", { signal: ctl.signal });
      clearTimeout(t2);
      if (r.ok) info = await r.json();
    } catch (e) {
      info = null;
    }
    if (info) try {
      localStorage.setItem("ad_helper_seen", "1");
    } catch (e) {
    }
    cache = { at: Date.now(), info };
    return info;
  }
  async function err(r) {
    let msg = r.status + "";
    try {
      const j = await r.json();
      msg = j.error || msg;
    } catch (e) {
    }
    return new Error("한글 도우미 오류: " + msg);
  }
  async function upload(file) {
    const r = await fetchRetry(base() + "/upload", {
      method: "POST",
      headers: { "X-Filename": encodeURIComponent(file.name) },
      body: file
    });
    if (!r.ok) throw await err(r);
    return (await r.json()).id;
  }
  async function fetchRetry(url, opt) {
    try {
      return await fetch(url, opt);
    } catch (e) {
      await new Promise((r) => setTimeout(r, 800));
      return fetch(url, opt);
    }
  }
  function outName(r, fallback) {
    const cd = r.headers.get("X-Filename");
    return cd ? decodeURIComponent(cd) : fallback;
  }
  async function convert(file, to) {
    const id = await upload(file);
    const r = await fetch(base() + "/convert", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, to }) });
    if (!r.ok) throw await err(r);
    const blob = await r.blob();
    return { blob, name: outName(r, file.name.replace(/\.[^.]+$/, "") + "." + to) };
  }
  async function merge(files2, to, onProgress) {
    const ids = [];
    for (let i = 0; i < files2.length; i++) {
      if (onProgress) onProgress("도우미로 보내는 중 " + (i + 1) + "/" + files2.length);
      ids.push(await upload(files2[i]));
    }
    if (onProgress) onProgress("한글에서 합치는 중… (파일이 많으면 몇 분 걸립니다)");
    const r = await fetch(base() + "/merge", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids, to }) });
    if (!r.ok) throw await err(r);
    return { blob: await r.blob(), name: outName(r, "합친문서." + to) };
  }
  async function text(file) {
    const id = await upload(file);
    const r = await fetch(base() + "/text", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    if (!r.ok) throw await err(r);
    return (await r.json()).text || "";
  }
  async function setAutostart(on2) {
    const r = await fetch(base() + "/autostart?on=" + (on2 ? 1 : 0));
    if (!r.ok) throw await err(r);
    cache.at = 0;
    return (await r.json()).autostart;
  }
  async function getJ(path, ms = 2500) {
    const ctl = new AbortController();
    const t2 = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(base() + path, { signal: ctl.signal });
      if (!r.ok) throw await err(r);
      return await r.json();
    } finally {
      clearTimeout(t2);
    }
  }
  var extStatus = () => getJ("/ext/status");
  var extInstall = () => getJ("/ext/install", 6e4);
  var extOpen = () => getJ("/ext/open");
  async function quit() {
    try {
      await fetch(base() + "/quit");
    } catch (e) {
    }
    cache = { at: 0, info: null };
  }
  var HELPER_HELP = `AD 도우미 = 📌 바탕화면 비서(데스크앱처럼 늘 떠 있음) + 한글 변환.
※ 한글 변환만 놓고 보면 꼭 켜야 하는 건 아닙니다. HWPX 파일 줄이기·합치기, PDF·이미지 합치기는 도우미 없이 됩니다.
한글 도우미가 필요한 경우: HWP 파일 줄이기 · 한글 → PDF 변환 · HWP 파일 합치기 · 양식이 다른 HWPX 합치기
(한글에서 [다른 이름으로 저장 → HWPX]로 저장해 쓰면 HWP도 도우미 없이 처리됩니다.)

켜는 방법(윈도우 + 한컴오피스 한글 PC)
1) [⬇ 도우미 받기]로 AD-Hangul-Helper.exe 를 받아 더블클릭합니다. (설치 과정 없음)
2) Windows가 'PC 보호' 화면을 띄우면 [추가 정보] → [실행]을 누릅니다.
3) 처음 켤 때 '컴퓨터 켤 때 자동으로 같이 켤까요?'에 [예]를 누르면 다음부터 신경 쓸 필요가 없습니다.
4) 브라우저가 '로컬 네트워크 기기 접근'을 물으면 [허용]을 누릅니다.
※ 바탕화면에 비서가 나타나고, 뒤에서 한글 변환을 돕습니다. 비서를 오른쪽 클릭하면 숨기기·끄기가 있어요. 파일은 인터넷으로 나가지 않고 내 PC 안(127.0.0.1)에서만 오갑니다.`;
  async function avatarState(payload2) {
    const r = await fetch(base() + "/avatar/state", { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(payload2) });
    if (!r.ok) throw await err(r);
    return r.json();
  }
  async function avatarInbox() {
    const r = await fetch(base() + "/avatar/inbox");
    if (!r.ok) throw await err(r);
    return r.json();
  }
  async function avatarFile(id, name) {
    const r = await fetch(base() + "/avatar/file?id=" + encodeURIComponent(id));
    if (!r.ok) throw await err(r);
    const blob = await r.blob();
    return new File([blob], name || outName(r, "file"), { type: blob.type });
  }
  async function avatarShow(on2) {
    try {
      await fetch(base() + "/avatar/show?on=" + (on2 ? 1 : 0));
    } catch (e) {
    }
  }
  function helperSeen() {
    try {
      return localStorage.getItem("ad_helper_seen") === "1";
    } catch (e) {
      return false;
    }
  }
  function wake() {
    const f = document.createElement("iframe");
    f.style.display = "none";
    f.src = "adhelper://wake";
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 3e3);
  }
  async function wakeAndWait(sec = 15, onNote) {
    wake();
    for (let i = 0; i < sec * 2; i++) {
      await new Promise((r) => setTimeout(r, 500));
      if (onNote && i % 4 === 0) onNote("도우미를 깨우는 중… (브라우저가 열지 물으면 [항상 허용] → [열기])");
      const a = await ping(true);
      if (a) return a;
    }
    return null;
  }

  // js/filetools.js
  init_store();
  var IMG = ["png", "jpg", "jpeg", "gif", "bmp", "webp"];
  function ftype(f) {
    const e = extOf(f.name);
    if (e === "hwp") return "hwp";
    if (e === "hwpx") return "hwpx";
    if (e === "pdf") return "pdf";
    if (IMG.includes(e)) return "img";
    if (e === "xlsx" || e === "xlsm" || e === "csv") return "xls";
    return "etc";
  }
  var TYPE_LABEL = { hwp: "한글(HWP)", hwpx: "한글(HWPX)", pdf: "PDF", img: "이미지", xls: "엑셀", etc: "기타" };
  function actionsFor(files2) {
    const ts = files2.map(ftype);
    const all = (t2) => ts.every((x) => t2.includes(x));
    const any = (t2) => ts.some((x) => t2.includes(x));
    const out = [];
    if (any(["hwp", "hwpx"])) out.push({ key: "compress", icon: "🗜", label: "한글 파일 용량 줄이기", desc: (state.settings.compressTargetMB ? state.settings.compressTargetMB + "MB 이하가 될 때까지 사진을 줄입니다" : "문서 속 사진을 줄여 용량을 낮춥니다") + (any(["hwp"]) ? " (HWP는 한글 도우미 필요)" : ""), need: all(["hwp"]) });
    if (any(["hwp", "hwpx"]) || any(["img"])) out.push({ key: "pdf", icon: "📕", label: "PDF로 변환", desc: any(["hwp", "hwpx"]) ? "한글 파일 → PDF (한글 도우미 필요)" + (any(["img"]) ? ", 이미지 → PDF" : "") : "이미지를 PDF로", need: any(["hwp", "hwpx"]) });
    if (any(["pdf"])) out.push({ key: "pdfCompress", icon: "📉", label: "PDF 용량 줄이기", desc: (state.settings.compressTargetMB || 10) + "MB 이하가 될 때까지 속 사진을 줄입니다" });
    if (files2.length === 1 && all(["pdf"])) out.push({ key: "pdfSplit", icon: "✂️", label: "PDF 나누기", desc: "한 쪽씩, 또는 1-3, 4-6 처럼 원하는 범위로" });
    if (files2.length === 1 && all(["pdf"])) out.push({ key: "pdfEdit", icon: "🛠", label: "PDF 쪽 편집", desc: "순서 바꾸기·돌리기·지우기·뽑기, 쪽번호·워터마크(대외비 등)" });
    if (files2.length >= 2 && all(["pdf", "img"])) out.push({ key: "mergePdf", icon: "📎", label: "PDF 하나로 합치기", desc: "PDF·이미지를 고른 순서대로 이어 붙입니다" });
    if (files2.length >= 2 && all(["hwpx"])) out.push({ key: "mergeHwpx", icon: "🧩", label: "한글(HWPX) 하나로 합치기", desc: "같은 양식 파일은 바로, 양식이 다르면 한글 도우미로 합칩니다" });
    if (files2.length >= 2 && all(["hwp", "hwpx"]) && any(["hwp"])) out.push({ key: "mergeHwp", icon: "🧩", label: "한글 파일 하나로 합치기", desc: "한글 도우미가 쪽 나눔으로 이어 붙입니다", need: true });
    if (files2.length >= 2 && all(["hwp", "hwpx", "pdf", "img"]) && any(["hwp", "hwpx"]) && any(["pdf", "img"])) out.push({ key: "mergeMixed", icon: "📚", label: "모두 PDF로 바꿔 하나로 합치기", desc: "한글은 PDF로 바꾼 뒤 PDF·이미지와 합칩니다 (한글 도우미 필요)", need: true });
    if (any(["hwp"])) out.push({ key: "toHwpx", icon: "🔁", label: "HWP → HWPX 변환", desc: "한글 도우미 필요", need: true });
    if (files2.filter((f) => ftype(f) === "xls").length >= 2) out.push({ key: "xlsMerge", icon: "📊", label: "엑셀 하나로 취합", desc: "같은 양식 엑셀·CSV의 자료 줄을 한 시트로 모으고 학교명 열을 붙입니다" });
    if (liveCollects().length) out.push({ key: "toCollect", icon: "📋", label: "제출·취합 현황에 체크", desc: "파일 이름의 학교명을 찾아 제출로 표시합니다" });
    out.push({ key: "rename", icon: "🗂", label: "파일 이름 일괄 정리", desc: "학교명을 찾아 01_학교명_문서명 으로 바꾸고 가나다순 zip" });
    if (any(["img"])) out.push({ key: "imgShrink", icon: "🖼", label: "이미지 용량 줄이기", desc: "긴 변 " + state.settings.compressMaxSide + "px · JPG 로 저장" });
    if (any(["img"])) out.push({ key: "photoSheet", icon: "📸", label: "사진대지 만들기", desc: "A4 한 쪽에 2·4·6장씩 앉히고 설명을 붙여 PDF로" });
    if (any(["pdf"])) out.push({ key: "pdfToImg", icon: "🌄", label: "PDF → 이미지", desc: "쪽마다 JPG·PNG로 뽑습니다" });
    if (files2.some(canPrivScan)) out.push({ key: "privacy", icon: "🔎", label: "보내기 전 개인정보 점검", desc: "주민번호·휴대전화·계좌·전자우편 등을 찾아 위치를 알려 줍니다(찾기만 해요)" });
    out.push({ key: "attachList", icon: "🧾", label: "붙임 목록 만들기", desc: "「붙임  1. ○○ 1부.」 꼴로 만들어 복사합니다" });
    if (any(["pdf"])) out.push({ key: "pdfLock", icon: "🔒", label: "PDF 암호 걸기·풀기", desc: "내 PC의 AD 도우미가 처리합니다", need: true });
    if (any(["hwp", "hwpx", "pdf", "img", "xls", "etc"])) out.push({ key: "toGongmun", icon: "📄", label: "공문 작성 참고 자료로 보내기", desc: "[공문 작성] 화면의 참고 자료에 넣습니다" });
    if (all(["img"])) out.push({ key: "toMemo", icon: "📝", label: "메모로 저장", desc: "사진 메모로 등록합니다" });
    return out;
  }
  var hooks = {};
  function registerHook(key, fn) {
    hooks[key] = fn;
  }
  function fileListEl(files2, sortable) {
    const box = h('<div class="flist"></div>');
    const draw = () => {
      box.innerHTML = "";
      files2.forEach((f, i) => {
        const row2 = h('<div class="frow"><span class="ftag t-' + ftype(f) + '">' + TYPE_LABEL[ftype(f)] + '</span><span class="fname"></span><span class="fsize">' + fmtBytes(f.size) + "</span>" + (sortable ? '<button class="icon-btn" data-up title="위로">▲</button><button class="icon-btn" data-dn title="아래로">▼</button><button class="icon-btn" data-rm title="빼기">✕</button>' : "") + "</div>");
        $(".fname", row2).textContent = f.name;
        if (sortable) {
          $("[data-up]", row2).onclick = () => {
            if (i > 0) {
              [files2[i - 1], files2[i]] = [files2[i], files2[i - 1]];
              draw();
            }
          };
          $("[data-dn]", row2).onclick = () => {
            if (i < files2.length - 1) {
              [files2[i + 1], files2[i]] = [files2[i], files2[i + 1]];
              draw();
            }
          };
          $("[data-rm]", row2).onclick = () => {
            files2.splice(i, 1);
            draw();
          };
        }
        box.appendChild(row2);
      });
    };
    draw();
    box.redraw = draw;
    return box;
  }
  async function openFileActions(inFiles, preset = "") {
    const files2 = inFiles.slice();
    if (!files2.length) return;
    let info = await pingSure();
    const body = h('<div class="fa"></div>');
    body.appendChild(h('<p class="muted small">파일 ' + files2.length + "개 · 합칠 때는 아래 순서대로 이어 붙입니다.</p>"));
    const list2 = fileListEl(files2, files2.length > 1);
    body.appendChild(list2);
    if (files2.length > 1) {
      const sortRow = h('<div class="row gap"><button class="btn sm">이름순 정렬</button><button class="btn sm">이름 역순</button></div>');
      const coll2 = new Intl.Collator("ko", { numeric: true });
      sortRow.children[0].onclick = () => {
        files2.sort((a, b) => coll2.compare(a.name, b.name));
        list2.redraw();
      };
      sortRow.children[1].onclick = () => {
        files2.sort((a, b) => coll2.compare(b.name, a.name));
        list2.redraw();
      };
      body.appendChild(sortRow);
    }
    const acts = h('<div class="actgrid"></div>');
    for (const a of actionsFor(files2)) {
      const disabled = a.need && !info;
      const b = h('<button class="act' + (disabled ? " dim" : "") + '"><span class="ai">' + a.icon + "</span><b>" + esc(a.label) + "</b><small>" + esc(a.desc) + (disabled ? helperSeen() ? " — 누르면 도우미를 깨워요" : " — 도우미가 꺼져 있음" : "") + "</small></button>");
      b.onclick = async () => {
        if (disabled && !info) {
          if (!helperSeen()) {
            showHelperHelp();
            return;
          }
          acts.querySelectorAll("button").forEach((x) => x.disabled = true);
          const ok = await wakeAndWait(15, (m) => {
            prog.textContent = m;
          });
          acts.querySelectorAll("button").forEach((x) => x.disabled = false);
          if (!ok) {
            prog.textContent = "";
            toast("도우미가 깨어나지 않았어요. 바탕화면의 AD-Hangul-Helper를 한 번 실행해 주세요.", 6e3);
            return;
          }
          info = ok;
          acts.querySelectorAll(".act.dim").forEach((x) => {
            x.classList.remove("dim");
            const sm = x.querySelector("small");
            if (sm) sm.textContent = sm.textContent.replace(" — 도우미가 꺼져 있음", "");
          });
          stat2.innerHTML = "🟢 한글 도우미 연결됨";
        }
        acts.querySelectorAll("button").forEach((x) => x.disabled = true);
        try {
          await runAction(a.key, files2, (msg) => {
            prog.textContent = msg;
          });
        } catch (e) {
          console.error(e);
          prog.textContent = "";
          toast(e.message || String(e), 5e3);
        }
        acts.querySelectorAll("button").forEach((x) => x.disabled = false);
      };
      acts.appendChild(b);
    }
    body.appendChild(acts);
    const prog = h('<div class="prog muted"></div>');
    body.appendChild(prog);
    const stat2 = h('<p class="muted small">' + (info ? "🟢 한글 도우미 연결됨" : helperSeen() ? "⚪ 도우미가 잠들어 있어요 — 위 작업을 누르면 깨워서 바로 처리해요." : '⚪ 한글 도우미 꺼짐 — HWP 처리·PDF 변환은 도우미가 필요합니다. <a href="' + HELPER_EXE_URL + '">⬇ 도우미 받기</a> · <a href="#" data-help>켜는 방법</a>') + "</p>");
    body.appendChild(stat2);
    const help = $("[data-help]", body);
    if (help) help.onclick = (e) => {
      e.preventDefault();
      showHelperHelp();
    };
    const p = openModal({ title: "파일로 무엇을 할까요?", body, wide: true, buttons: [{ label: "닫기", value: null }] });
    if (preset) setTimeout(() => {
      const t2 = actionsFor(files2).findIndex((a) => a.key === preset);
      if (t2 >= 0) acts.children[t2].click();
    }, 50);
    return p;
  }
  function showHelperHelp() {
    openModal({ title: "한글 도우미 켜는 방법", body: '<p class="pre">' + esc(HELPER_HELP) + '</p><p class="small muted">도우미 파일: 저장소의 <code>helper/</code> 폴더</p>' });
  }
  async function outputs(list2) {
    if (list2.length <= 3) {
      list2.forEach((o, i) => setTimeout(() => download(o.blob, o.name), i * 400));
      return;
    }
    const zip = new window.JSZip();
    const used = /* @__PURE__ */ new Set();
    for (const o of list2) {
      let n = o.name, k = 2;
      while (used.has(n)) n = baseName(o.name) + "(" + k++ + ")." + extOf(o.name);
      used.add(n);
      zip.file(n, o.blob);
    }
    download(await zip.generateAsync({ type: "blob" }), "변환결과_" + list2.length + "개.zip");
  }
  async function imageToJpegBytes(file) {
    const r = await shrinkImage(file, 2400, 0.9, false);
    return { bytes: new Uint8Array(await r.blob.arrayBuffer()), w: r.w, h: r.h };
  }
  async function pdfFrom(items) {
    const { PDFDocument } = window.PDFLib;
    const out = await PDFDocument.create();
    for (const it of items) {
      if (it.kind === "pdf") {
        const src2 = await PDFDocument.load(await it.file.arrayBuffer(), { ignoreEncryption: true });
        const pages = await out.copyPages(src2, src2.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      } else {
        const { bytes, w, h: hh } = await imageToJpegBytes(it.file);
        const img2 = await out.embedJpg(bytes);
        const A4 = [595.28, 841.89];
        const land = w > hh;
        const [pw, ph] = land ? [A4[1], A4[0]] : A4;
        const m = 28;
        const k = Math.min((pw - m * 2) / w, (ph - m * 2) / hh);
        const page = out.addPage([pw, ph]);
        page.drawImage(img2, { x: (pw - w * k) / 2, y: (ph - hh * k) / 2, width: w * k, height: hh * k });
      }
    }
    return new Blob([await out.save()], { type: "application/pdf" });
  }
  var STEPS2 = [[2e3, 0.82, 60], [1600, 0.75, 40], [1400, 0.7, 30], [1200, 0.65, 20], [1e3, 0.6, 15], [850, 0.55, 10], [700, 0.5, 8]];
  function targetBytes() {
    const mb = +state.settings.compressTargetMB || 0;
    return mb ? mb * 1e3 * 1e3 * 0.97 : 0;
  }
  async function shrinkToTarget(buf, label, note, target) {
    const base2 = { maxSide: state.settings.compressMaxSide || 1600, quality: state.settings.compressQuality || 0.75 };
    if (!target) return compressHwpx(buf, { ...base2, onProgress: (m) => note(label + " · " + m) });
    let last = null;
    for (let i = 0; i < STEPS2.length; i++) {
      const [maxSide, quality, kb] = STEPS2[i];
      note(label + " · " + (i + 1) + "단계(사진 " + maxSide + "px) 줄이는 중…");
      last = await compressHwpx(buf, { maxSide, quality, minBytes: kb * 1024, onProgress: (m) => note(label + " · " + (i + 1) + "단계 " + m) });
      last.step = i + 1;
      last.maxSide = maxSide;
      if (last.blob.size <= target) return last;
    }
    last.missed = true;
    return last;
  }
  async function compressOne(f, note) {
    const target = targetBytes();
    if (ftype(f) === "hwpx") {
      if (target && f.size <= target) return { blob: f, name: f.name, before: f.size, after: f.size, changed: 0, already: true };
      const r2 = await shrinkToTarget(await f.arrayBuffer(), f.name, note, target);
      return { blob: r2.blob, name: baseName(f.name) + "_압축.hwpx", before: f.size, after: r2.blob.size, changed: r2.changed, step: r2.step, maxSide: r2.maxSide, missed: r2.missed };
    }
    if (target && f.size <= target) return { blob: f, name: f.name, before: f.size, after: f.size, changed: 0, already: true };
    note(f.name + " · HWPX로 바꾸는 중");
    const x = await convert(f, "hwpx");
    const xb = await x.blob.arrayBuffer();
    let goal = target ? target * 0.92 : 0, r = null, back = null;
    for (let tries = 0; tries < 3; tries++) {
      r = await shrinkToTarget(xb, f.name, note, goal);
      note(f.name + " · 다시 HWP로 저장 중");
      back = await convert(new File([r.blob], baseName(f.name) + ".hwpx"), "hwp");
      if (!target || back.blob.size <= target || r.missed) break;
      goal *= 0.85;
    }
    return { blob: back.blob, name: baseName(f.name) + "_압축.hwp", before: f.size, after: back.blob.size, changed: r.changed, step: r.step, maxSide: r.maxSide, missed: target && back.blob.size > target };
  }
  async function runAction(key, files2, note = () => {
  }) {
    if (key === "compress") {
      const outs = [], lines2 = [];
      const on2 = await ping(true);
      for (const f of files2.filter((f2) => ["hwp", "hwpx"].includes(ftype(f2)))) {
        if (ftype(f) === "hwp" && !on2) {
          lines2.push(f.name + ": 건너뜀 (HWP는 한글 도우미를 켜야 합니다)");
          continue;
        }
        const r = await compressOne(f, note);
        const mb = state.settings.compressTargetMB;
        if (r.already) {
          lines2.push("✅ " + f.name + ": 이미 " + fmtBytes(r.before) + " — " + mb + "MB 이하라 줄이지 않았습니다");
          continue;
        }
        lines2.push((r.missed ? "⚠ " : "✅ ") + f.name + ": " + fmtBytes(r.before) + " → " + fmtBytes(r.after) + (r.changed ? " (그림 " + r.changed + "장" + (r.step ? ", " + r.step + "단계·사진 " + r.maxSide + "px" : "") + ")" : " (줄일 그림 없음)") + (r.missed ? "\n   → 그림을 가장 많이 줄여도 " + mb + "MB를 넘습니다. 글·표·붙여 넣은 엑셀 개체가 큰 문서일 수 있어요. 문서를 둘로 나누거나 PDF로 바꿔 보세요." : ""));
        if (r.after < r.before) outs.push(r);
      }
      note(lines2.join("\n"));
      if (outs.length) await outputs(outs);
      else toast("더 줄일 그림이 없습니다.");
      return;
    }
    if (key === "pdf") {
      const outs = [];
      const imgs = files2.filter((f) => ftype(f) === "img");
      for (const f of files2.filter((f2) => ["hwp", "hwpx"].includes(ftype(f2)))) {
        note(f.name + " → PDF 변환 중");
        const r = await convert(f, "pdf");
        outs.push({ blob: r.blob, name: baseName(f.name) + ".pdf" });
      }
      if (imgs.length) {
        note("이미지 → PDF");
        outs.push({ blob: await pdfFrom(imgs.map((file) => ({ kind: "img", file }))), name: imgs.length === 1 ? baseName(imgs[0].name) + ".pdf" : "이미지_" + imgs.length + "장.pdf" });
      }
      note("완료: " + outs.length + "개");
      await outputs(outs);
      return;
    }
    if (key === "pdfCompress") {
      const outs = [], lines2 = [];
      const mb = state.settings.compressTargetMB || 10;
      for (const f of files2.filter((f2) => ftype(f2) === "pdf")) {
        const r = await compressPdf(f, mb, note);
        if (r.after >= r.before * 0.97) {
          lines2.push("· " + f.name + ": 더 줄일 사진이 없어요 (" + fmtBytes(r.before) + ")" + (r.before <= mb * 1048576 ? " — 이미 " + mb + "MB 이하예요" : ""));
          continue;
        }
        lines2.push((r.missed ? "⚠ " : "✅ ") + f.name + ": " + fmtBytes(r.before) + " → " + fmtBytes(r.after) + " (사진 " + r.changed + "장" + (r.step ? ", " + r.step + "단계·" + r.side + "px" : "") + ")" + (r.missed ? "\n   → 사진을 가장 많이 줄여도 " + mb + "MB를 넘어요. [PDF 나누기]로 둘로 나눠 보세요." : ""));
        outs.push(r);
      }
      note(lines2.join("\n"));
      if (outs.length) await outputs(outs);
      else toast("더 줄일 사진이 없어요.");
      return;
    }
    if (key === "pdfSplit") {
      const f = files2[0];
      let n = 0;
      try {
        n = await pageCount(f);
      } catch (e) {
        throw new Error("PDF를 열지 못했어요: " + e.message);
      }
      const r = await promptBox("✂️ PDF 나누기 (" + n + "쪽)", "나눌 범위 — 비우면 한 쪽씩 · 예) 1-3, 4-6, 7-", "");
      if (r === null) {
        note("");
        return;
      }
      const outs = await splitPdf(f, r, note);
      note("✅ " + outs.length + "개로 나눴어요" + (outs.length > 3 ? " (zip 하나로 받습니다)" : ""));
      await outputs(outs);
      return;
    }
    if (key === "pdfEdit") {
      note("");
      await openPdfEditor(files2[0]);
      return;
    }
    if (key === "mergePdf") {
      note("합치는 중…");
      const blob = await pdfFrom(files2.map((file) => ({ kind: ftype(file) === "pdf" ? "pdf" : "img", file })));
      note("완료: " + fmtBytes(blob.size));
      download(blob, "합친문서_" + files2.length + "개.pdf");
      return;
    }
    if (key === "mergeHwpx") {
      note("합치는 중…");
      const bufs = [];
      for (const f of files2) bufs.push({ name: f.name, buf: await f.arrayBuffer() });
      const r = await mergeHwpx(bufs, note);
      if (!r.sameStyle) {
        const info = await pingSure();
        if (info) {
          note("양식이 다른 파일이 있어 한글 도우미로 합칩니다…");
          const m = await merge(files2, "hwpx", note);
          download(m.blob, "합친문서_" + files2.length + "개.hwpx");
          note("완료 (한글로 합침)");
          return;
        }
        note("⚠ 양식(글자·문단 모양)이 첫 파일과 다른 파일이 있습니다: " + r.warn.slice(0, 5).join(", ") + (r.warn.length > 5 ? " 외" : "") + "\n그 파일의 글꼴·문단 모양이 달라 보일 수 있습니다. 정확히 합치려면 한글 도우미를 켜고 다시 하세요.");
      } else note("완료: " + fmtBytes(r.blob.size) + " (같은 양식 " + files2.length + "개)");
      download(r.blob, "합친문서_" + files2.length + "개.hwpx");
      return;
    }
    if (key === "mergeHwp") {
      const to = await chooseOut(["hwp", "hwpx", "pdf"]);
      if (!to) return;
      const r = await merge(files2, to, note);
      note("완료");
      download(r.blob, "합친문서_" + files2.length + "개." + to);
      return;
    }
    if (key === "mergeMixed") {
      const items = [];
      for (const f of files2) {
        const t2 = ftype(f);
        if (t2 === "hwp" || t2 === "hwpx") {
          note(f.name + " → PDF");
          const r = await convert(f, "pdf");
          items.push({ kind: "pdf", file: new File([r.blob], baseName(f.name) + ".pdf") });
        } else items.push({ kind: t2 === "pdf" ? "pdf" : "img", file: f });
      }
      note("PDF 합치는 중…");
      download(await pdfFrom(items), "합친문서_" + files2.length + "개.pdf");
      note("완료");
      return;
    }
    if (key === "toHwpx") {
      const outs = [];
      for (const f of files2.filter((f2) => ftype(f2) === "hwp")) {
        note(f.name + " → HWPX");
        const r = await convert(f, "hwpx");
        outs.push({ blob: r.blob, name: baseName(f.name) + ".hwpx" });
      }
      note("완료: " + outs.length + "개");
      await outputs(outs);
      return;
    }
    if (key === "imgShrink") {
      const outs = [], lines2 = [];
      for (const f of files2.filter((f2) => ftype(f2) === "img")) {
        const r = await shrinkImage(f, state.settings.compressMaxSide || 1600, state.settings.compressQuality || 0.75, false);
        lines2.push(f.name + ": " + fmtBytes(f.size) + " → " + fmtBytes(r.blob.size));
        outs.push({ blob: r.blob, name: baseName(f.name) + "_줄임.jpg" });
      }
      note(lines2.join("\n"));
      await outputs(outs);
      return;
    }
    if (key === "xlsMerge") {
      note("");
      await openXlsMerge(files2.filter((f) => ftype(f) === "xls"));
      return;
    }
    if (key === "toCollect") {
      note("");
      await sendToCollect(files2);
      return;
    }
    if (key === "privacy") {
      await runPrivacy(files2, note);
      return;
    }
    if (key === "photoSheet") {
      note("");
      await openPhotoSheet(files2.filter((f) => ftype(f) === "img"));
      return;
    }
    if (key === "pdfToImg") {
      note("");
      await openPdfToImg(files2.filter((f) => ftype(f) === "pdf"));
      return;
    }
    if (key === "attachList") {
      note("");
      await openAttachList(files2);
      return;
    }
    if (key === "pdfLock") {
      note("");
      await openPdfLock(files2.filter((f) => ftype(f) === "pdf"));
      return;
    }
    if (key === "rename") {
      const { openRename: openRename2 } = await Promise.resolve().then(() => (init_renamer(), renamer_exports));
      await openRename2(files2, { onMerge: (fs) => openFileActions(fs) });
      return;
    }
    if (key === "toGongmun" && hooks.toGongmun) {
      await hooks.toGongmun(files2);
      return;
    }
    if (key === "toMemo" && hooks.toMemo) {
      await hooks.toMemo(files2);
      return;
    }
  }
  function chooseOut(opts) {
    const body = h('<div class="row gap"></div>');
    return openModal({
      title: "어떤 형식으로 저장할까요?",
      body,
      buttons: opts.map((o) => ({ label: o.toUpperCase(), kind: o === "hwp" ? "primary" : "", value: o })).concat([{ label: "취소", value: null }])
    });
  }
  function renderFileTools(root3) {
    root3.innerHTML = "";
    const el = h(`<div class="page">
    <div class="page-head"><h2>🧰 파일 도구</h2><p class="muted">폴더 정리 · 엑셀 취합 · 개인정보 점검 · 사진대지 · 용량 줄이기 · 합치기. 화면 오른쪽 아래 비서에 파일을 끌어 놓아도 됩니다.</p></div>
    <div class="drop big slim" tabindex="0"><div class="drop-icon">📂</div><b>여기에 파일을 끌어 놓거나 눌러서 고르세요</b><span class="muted small">한글 · PDF · 엑셀 · 사진 (여러 개 가능) — 놓으면 그 파일로 할 수 있는 일을 보여 줍니다</span></div>
    <div class="card tidy-card" data-tidycard><div data-tidy></div></div>
    <div class="tools-wrap">
    <div class="card tools-card"><h3>📂 파일로 할 수 있는 일 <small class="muted">이름을 누르면 파일부터 고릅니다</small></h3>
      <div class="tool-groups">
        <section><h4>취합</h4>
          <button class="tool" data-tool="xlsMerge" data-accept=".xlsx,.xlsm,.csv"><b>📊 엑셀 하나로 취합</b><small>학교별로 받은 같은 양식 엑셀을 한 시트로 모으고 학교명 열을 붙입니다</small></button>
          <button class="tool" data-tool="toCollect"><b>📋 제출·취합 현황에 체크</b><small>파일 이름의 학교명을 찾아 제출로 표시합니다</small></button>
          <button class="tool" data-tool="rename"><b>🗂 파일 이름 일괄 정리</b><small>01_학교명_문서명 으로 바꿔 가나다순 zip</small></button>
          <button class="tool" data-tool="" data-accept=".hwp,.hwpx,.pdf,image/*"><b>🧩 한글·PDF 하나로 합치기</b><small>같은 양식 HWPX는 바로, HWP나 다른 양식은 한글 도우미로</small></button>
        </section>
        <section><h4>보내기 전</h4>
          <button class="tool" data-tool="privacy" data-accept=".hwp,.hwpx,.pdf,.xlsx,.xlsm,.csv,.docx,.txt"><b>🔎 개인정보 점검</b><small>주민번호·휴대전화·계좌·전자우편 등을 찾아 위치를 알려 줍니다</small></button>
          <button class="tool" data-tool="attachList"><b>🧾 붙임 목록 만들기</b><small>「붙임  1. ○○ 1부.」 꼴로 만들어 복사합니다</small></button>
          <button class="tool" data-tool="pdfLock" data-accept=".pdf"><b>🔒 PDF 암호 걸기·풀기</b><small>내 PC의 AD 도우미가 처리합니다</small></button>
          <button class="tool" data-tool="" data-accept=".hwp,.hwpx,.pdf,image/*"><b>🗜 용량 줄이기</b><small>한글·PDF·사진을 목표 용량 안으로</small></button>
        </section>
        <section><h4>사진 · PDF</h4>
          <button class="tool" data-tool="photoSheet" data-accept="image/*"><b>📸 사진대지 만들기</b><small>사진을 A4에 2·4·6장씩 앉히고 설명을 붙여 PDF로</small></button>
          <button class="tool" data-tool="pdfToImg" data-accept=".pdf"><b>🌄 PDF → 이미지</b><small>쪽마다 JPG·PNG로 뽑습니다</small></button>
          <button class="tool" data-tool="pdfEdit" data-accept=".pdf"><b>🛠 PDF 나누기 · 쪽 편집</b><small>순서·회전·삭제·쪽번호·워터마크(대외비 등)</small></button>
          <button class="tool" data-tool="pdf" data-accept=".hwp,.hwpx,image/*"><b>📕 PDF로 변환</b><small>한글은 내 PC의 한글로, 사진은 바로</small></button>
        </section>
      </div>
      <p class="muted small">HWP 처리와 PDF 암호만 내 PC의 AD 도우미가 하고, 나머지는 이 브라우저 안에서 끝납니다. 파일은 인터넷으로 나가지 않습니다.</p></div>
    <div class="card"><h3>🗜 용량 줄이기 설정</h3><p class="muted small">문서 속 사진만 줄이고 글·표·서식은 그대로 둡니다. <b>목표 용량</b>을 정하면 그 안에 들어올 때까지 단계적으로 더 줄입니다. HWPX는 브라우저에서 바로, HWP는 한글 도우미를 거칩니다.</p>
        <label class="lbl">목표 용량</label><select class="inp" data-target><option value="10">10MB 이하 (공문 붙임)</option><option value="5">5MB 이하</option><option value="3">3MB 이하</option><option value="0">목표 없음 — 아래 설정대로 한 번</option></select>
        <div data-manual><p class="muted small">목표 없음일 때: 사진 긴 변 <b data-ms></b>px</p>
        <label class="lbl">사진 최대 크기</label><select class="inp" data-maxside><option>1200</option><option>1600</option><option>2000</option><option>2400</option></select>
        <label class="lbl">사진 품질</label><select class="inp" data-q><option value="0.6">보통(작게)</option><option value="0.75">좋음</option><option value="0.85">아주 좋음</option></select></div></div>
    </div>
    <div class="card helper-card"><h3>🔌 AD 도우미 <small class="muted">바탕화면 비서 · 한글 변환 · 폴더 정리 · PDF 암호</small> <span data-st class="pill">확인 중…</span></h3>
      <div class="row gap wrap"><a class="btn primary" data-dl href="${HELPER_EXE_URL}">⬇ AD 도우미 받기 (Windows)</a><button class="btn" data-recheck>다시 확인</button>
        <button class="btn" data-auto hidden></button><button class="btn ghost" data-quit hidden>도우미 끄기</button>
        <span class="grow"></span><label class="lbl inline">포트</label><input class="inp" style="width:90px" data-port></div>
      <details class="helper-help" data-help><summary>설치 방법 · 도우미가 필요한 일</summary><p class="muted small pre">${esc(HELPER_HELP)}</p></details>
    </div>
  </div>`);
    root3.appendChild(el);
    drawTidy($("[data-tidy]", el));
    wireTools(el);
    $("[data-ms]", el).textContent = state.settings.compressMaxSide;
    const ms = $("[data-maxside]", el);
    ms.value = String(state.settings.compressMaxSide);
    ms.onchange = () => {
      state.settings.compressMaxSide = +ms.value;
      $("[data-ms]", el).textContent = ms.value;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
    };
    const q2 = $("[data-q]", el);
    q2.value = String(state.settings.compressQuality);
    q2.onchange = () => {
      state.settings.compressQuality = +q2.value;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
    };
    const tg = $("[data-target]", el);
    tg.value = String(state.settings.compressTargetMB ?? 10);
    const man = $("[data-manual]", el);
    man.hidden = +tg.value > 0;
    tg.onchange = () => {
      state.settings.compressTargetMB = +tg.value;
      man.hidden = +tg.value > 0;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
    };
    const port = $("[data-port]", el);
    port.value = state.settings.helperPort;
    port.onchange = () => {
      state.settings.helperPort = +port.value || 8765;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
      check2();
    };
    const drop = $(".drop", el);
    drop.onclick = async () => {
      const f = await pickFiles();
      if (f.length) openFileActions(f);
    };
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("over");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove("over");
      const f = Array.from(e.dataTransfer.files || []);
      if (f.length) openFileActions(f);
    });
    const st = $("[data-st]", el);
    let helpSet = false;
    const check2 = async () => {
      st.textContent = "확인 중…";
      const i = await ping(true);
      st.textContent = i ? "연결됨 (v" + i.version + (i.pywin32 ? "" : ", pywin32 없음") + ")" : "꺼짐";
      st.className = "pill " + (i ? "ok" : "off");
      if (!helpSet) {
        helpSet = true;
        $("[data-help]", el).open = !i;
      }
      const au = $("[data-auto]", el), qt = $("[data-quit]", el);
      au.hidden = qt.hidden = !i;
      $("[data-dl]", el).classList.toggle("primary", !i);
      if (i) {
        au.textContent = i.autostart ? "✅ 켤 때 자동 실행 중 (끄기)" : "컴퓨터 켤 때 자동 실행 켜기";
        au.onclick = async () => {
          try {
            await setAutostart(!i.autostart);
            toast(i.autostart ? "자동 실행을 껐습니다." : "다음부터 컴퓨터를 켜면 도우미도 같이 켜집니다.");
            check2();
          } catch (e) {
            toast(e.message, 5e3);
          }
        };
        qt.onclick = async () => {
          await quit();
          toast("도우미를 껐습니다.");
          setTimeout(check2, 800);
        };
      }
    };
    $("[data-recheck]", el).onclick = check2;
    check2();
    void $$;
  }

  // js/ai.js
  init_store();
  var MODEL_CATALOG = [
    ["gemini-3.8-flash", "권장 · 최신 Flash"],
    ["gemini-4-hydrogen", "Gemini 4 · 빠른 기본형(공문 작성용, 요금 더 높음)"],
    ["gemini-3.6-flash", "안정 · 대체 모델로 쓰기 좋음"],
    ["gemini-3.5-flash-lite", "경량 · 빠르고 저렴"],
    ["gemini-3.1-pro-preview", "고급 · 긴 계획서에 강함(권한 필요)"],
    ["gemini-2.5-pro", "구세대 고급"],
    ["gemini-2.5-flash", "구세대"]
  ];
  var SUCCESSORS = {
    "gemini-2.0-flash": "gemini-3.8-flash",
    "gemini-2.0-flash-lite": "gemini-3.5-flash-lite",
    "gemini-1.5-flash": "gemini-3.8-flash",
    "gemini-1.5-pro": "gemini-3.1-pro-preview",
    "gemini-pro": "gemini-3.8-flash",
    "gemini-3.7-flash": "gemini-3.8-flash",
    "gemini-3.5-flash": "gemini-3.6-flash",
    "gemini-3.1-flash-lite": "gemini-3.5-flash-lite"
  };
  var SAFE = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
  function resolveModel(n) {
    n = String(n || "").trim().replace(/^models\//, "");
    const seen = /* @__PURE__ */ new Set();
    while (SUCCESSORS[n] && !seen.has(n)) {
      seen.add(n);
      n = SUCCESSORS[n];
    }
    return n || SAFE[0];
  }
  async function listModels() {
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": state.settings.geminiKey.trim() } });
    const t2 = await r.text();
    if (!r.ok) throw new AIError(explain(r.status, t2), r.status, "http");
    const ms = (JSON.parse(t2).models || []).filter((m) => (m.supportedGenerationMethods || []).includes("generateContent")).map((m) => m.name.replace(/^models\//, "")).filter((n) => /^gemini-/.test(n) && !/(tts|image|embed|live|audio|vision|thinking|exp|robotics|computer|native)/i.test(n));
    const ver = (n) => {
      const m = /gemini-(\d+(?:\.\d+)?)/.exec(n);
      return m ? parseFloat(m[1]) : 0;
    };
    const tier = (n) => /flash-lite/.test(n) ? 2 : /flash/.test(n) ? 0 : /hydrogen/.test(n) ? 0.5 : /pro|carbon|argon/.test(n) ? 1 : 3;
    ms.sort((a, b) => tier(a) - tier(b) || ver(b) - ver(a) || /preview|latest/.test(a) - /preview|latest/.test(b) || a.length - b.length);
    return ms;
  }
  async function autoPickModels() {
    const ms = await listModels();
    if (!ms.length) throw new AIError("이 키로 쓸 수 있는 Gemini 모델이 없습니다.");
    const flash = ms.filter((n) => /flash/.test(n) && !/preview/.test(n));
    const main2 = flash[0] || ms[0];
    const fb = flash.find((n) => n !== main2) || ms.find((n) => n !== main2) || "";
    state.settings.model = main2;
    state.settings.fallbackModel = fb;
    state.settings.modelList = ms.slice(0, 30);
    return { main: main2, fb, list: ms };
  }
  var autoTried = false;
  function hasKey() {
    return !!(state.settings.geminiKey || "").trim();
  }
  var AIError = class extends Error {
    constructor(msg, code = 0, kind = "") {
      super(msg);
      this.code = code;
      this.kind = kind;
    }
  };
  function explain(code, body) {
    const b = String(body || "");
    if (code === 400 && /API key not valid|API_KEY_INVALID/i.test(b)) return "API 키가 올바르지 않습니다. [설정]에서 키를 다시 넣어 주세요.";
    if (code === 400) return "요청 형식 오류(400): " + b.slice(0, 160);
    if (code === 401 || code === 403) return "권한이 없습니다(" + code + "). 키 또는 모델 접근 권한을 확인하세요.";
    if (code === 404) return "모델을 찾을 수 없습니다(404).";
    if (code === 429) return /per day|PerDay/i.test(b) ? "오늘 사용 한도를 다 썼습니다(429). 내일 다시 하거나 다른 모델을 고르세요." : "요청이 많아 잠시 막혔습니다(429). 잠시 뒤 다시 시도하세요.";
    if (code >= 500) return "Google 서버 오류(" + code + "). 잠시 뒤 다시 시도하세요.";
    return "오류(" + code + "): " + b.slice(0, 160);
  }
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  var noThink = /* @__PURE__ */ new Set();
  function thinkingFor(model, quick) {
    if (noThink.has(model)) return null;
    const m = String(model);
    if (/gemini-2\.5-flash/.test(m)) return { thinkingBudget: quick ? 0 : 1024 };
    if (/gemini-2\.5-pro/.test(m)) return { thinkingBudget: 1024 };
    if (/gemini-(3|4)/.test(m)) {
      const canMinimal = /flash-lite/.test(m) || /gemini-3(\.[0-6])?-flash/.test(m);
      return { thinkingLevel: quick && canMinimal ? "minimal" : "low" };
    }
    return null;
  }
  async function callOnce(model, system, contents, opt, signal) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
    const body = {
      contents,
      generationConfig: { temperature: opt.temperature ?? 0.35, maxOutputTokens: opt.maxTokens || 8192 }
    };
    const think = thinkingFor(model, opt.quick);
    if (think) body.generationConfig.thinkingConfig = think;
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (opt.json) {
      body.generationConfig.responseMimeType = "application/json";
      if (opt.schema) body.generationConfig.responseSchema = opt.schema;
    }
    const ctl = new AbortController();
    let timedOut = false;
    const timer2 = setTimeout(() => {
      timedOut = true;
      ctl.abort();
    }, opt.timeoutMs || 9e4);
    const onOuter = () => ctl.abort();
    if (signal) {
      if (signal.aborted) ctl.abort();
      else signal.addEventListener("abort", onOuter);
    }
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        signal: ctl.signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": state.settings.geminiKey.trim() },
        body: JSON.stringify(body)
      });
    } catch (e) {
      clearTimeout(timer2);
      if (timedOut) throw new AIError("응답이 " + Math.round((opt.timeoutMs || 9e4) / 1e3) + "초 넘게 오지 않았습니다(인터넷·기관 방화벽 확인).", 0, "timeout");
      if (e.name === "AbortError") throw new AIError("취소했습니다.", 0, "cancel");
      throw new AIError("인터넷 연결 또는 기관 방화벽 때문에 Google AI에 접속하지 못했습니다.", 0, "net");
    }
    let txt;
    try {
      txt = await res.text();
    } finally {
      clearTimeout(timer2);
      if (signal) signal.removeEventListener("abort", onOuter);
    }
    if (!res.ok) {
      if (res.status === 400 && think && /thinking/i.test(txt)) {
        noThink.add(model);
        return callOnce(model, system, contents, opt, signal);
      }
      throw new AIError(explain(res.status, txt), res.status, "http");
    }
    let data;
    try {
      data = JSON.parse(txt);
    } catch (e) {
      throw new AIError("응답을 읽지 못했습니다.", 0, "parse");
    }
    const cand = (data.candidates || [])[0];
    if (!cand) {
      const why = data.promptFeedback && data.promptFeedback.blockReason;
      throw new AIError(why ? "안전 정책으로 응답이 차단되었습니다(" + why + ")." : "빈 응답입니다.", 0, "empty");
    }
    const out = ((cand.content || {}).parts || []).map((p) => p.text || "").join("");
    if (!out.trim()) throw new AIError(cand.finishReason === "SAFETY" ? "안전 정책으로 응답이 차단되었습니다." : "빈 응답입니다.", 0, "empty");
    return { text: out, finish: cand.finishReason || "", model };
  }
  async function generate({ system = "", contents, json = false, schema = null, temperature, maxTokens, signal, onNote, timeoutMs, quick = false, check = null }) {
    if (!hasKey()) throw new AIError("Gemini API 키가 없습니다. [설정]에서 키를 넣거나, [요청문 복사]로 다른 AI 사이트를 이용하세요.", 0, "nokey");
    const chain = [];
    const lite = quick ? (state.settings.modelList || []).find((n) => /flash-lite/.test(n) && !/preview/.test(n)) || "gemini-3.5-flash-lite" : null;
    for (const m of [lite, state.settings.model, state.settings.fallbackModel, ...SAFE]) {
      if (!m) continue;
      const r = resolveModel(m);
      if (r && !chain.includes(r)) chain.push(r);
    }
    let last = null;
    for (const model of quick ? chain.slice(0, 4) : chain) {
      for (let attempt = 0; attempt < (quick ? 2 : 3); attempt++) {
        try {
          if (onNote) onNote(model + (attempt ? " · 다시 시도 " + attempt : "") + " 호출 중…");
          const r = await callOnce(model, system, contents, { json, schema, temperature, maxTokens, timeoutMs, quick }, signal);
          if (check && !check(r)) throw new AIError("AI 답을 읽지 못했습니다.", 0, "format");
          if (model !== resolveModel(state.settings.model)) {
            if (last && (last.code === 404 || last.code === 403)) {
              state.settings.model = model;
              Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
            }
            if (onNote) onNote("대체 모델 " + model + " 로 작성했습니다.");
          }
          state.settings.aiOkAt = (/* @__PURE__ */ new Date()).toISOString();
          state.settings.aiOkModel = model;
          return r;
        } catch (e) {
          last = e;
          if (e.kind === "cancel" || e.kind === "timeout" && !quick) throw e;
          if (e.kind === "timeout") break;   // 빠른 정리: 늦으면 다음 모델로
          if (e.code === 401 || e.code === 400 && (!quick || /API 키/.test(e.message))) throw e;
          if (e.code === 400) break;
          if (e.code === 404 || e.code === 403) break;
          if (e.code === 429 && /한도/.test(e.message)) break;
          if (e.kind === "net") {
            if (attempt === 0) {
              await sleep(1500);
              continue;
            }
            throw e;
          }
          if (e.code === 429 && attempt < 2) {
            await sleep([4e3, 1e4][attempt]);
            continue;
          }
          if (e.code >= 500 && attempt < 1) {
            await sleep(3e3);
            continue;
          }
          break;
        }
      }
    }
    if (last && (last.code === 404 || last.code === 403) && !autoTried) {
      autoTried = true;
      try {
        if (onNote) onNote("쓸 수 있는 모델을 찾는 중…");
        await autoPickModels();
        Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
        return await generate({ system, contents, json, schema, temperature, maxTokens, signal, onNote, timeoutMs, quick, check });
      } catch (e) {
        last = e;
      }
    }
    throw last || new AIError("AI 호출에 실패했습니다.");
  }
  function textPart(t2) {
    return { text: t2 };
  }
  function dataPart(mime, b64) {
    return { inline_data: { mime_type: mime, data: b64 } };
  }
  var MASK_RULES = [
    ["주민번호", /\b\d{6}[-–]\d{7}\b/g],
    ["휴대전화", /\b01[016789][-. ]?\d{3,4}[-. ]?\d{4}\b/g],
    ["전자우편", /[\w.+-]+@[\w-]+\.[\w.]{2,}/g],
    ["번호", /\b(?!19\d{2}|20\d{2})\d{2,3}-\d{2,6}-\d{2,8}\b/g]
  ];
  function maskKeep(text2, table2) {
    text2 = String(text2 || "");
    if (!state.settings.maskPersonal) return text2;
    for (const [label, re] of MASK_RULES) {
      text2 = text2.replace(re, (raw) => {
        for (const [k, v] of Object.entries(table2)) if (v === raw) return k;
        const n = 1 + Object.keys(table2).filter((k) => k.startsWith("〔" + label)).length;
        const key = "〔" + label + n + "〕";
        table2[key] = raw;
        return key;
      });
    }
    return text2;
  }
  function unmask(text2, table2) {
    text2 = String(text2 || "");
    for (const [key, val] of Object.entries(table2 || {})) {
      const m = /^〔(\D+)(\d+)〕$/.exec(key);
      if (!m) {
        text2 = text2.split(key).join(val);
        continue;
      }
      const re = new RegExp("[〔\\[【(]\\s*" + m[1] + "\\s*" + m[2] + "\\s*[〕\\]】)]", "g");
      text2 = text2.replace(re, () => val);
    }
    return text2;
  }
  var MASK_NOTE = "〔휴대전화1〕, 〔번호1〕, 〔전자우편1〕 같은 표시는 가려 둔 연락처다. 지우거나 바꾸지 말고 글자 그대로 옮겨 적는다.";
  var AI_SITES = [
    { key: "gemini", name: "Gemini", url: "https://gemini.google.com/app", color: "#4f7cff" },
    { key: "claude", name: "Claude", url: "https://claude.ai/new", color: "#d97757" },
    { key: "gpt", name: "ChatGPT", url: "https://chatgpt.com/", color: "#10a37f" }
  ];

  // js/avatar.js
  init_config();

  // js/native.js
  init_store();
  init_util();
  init_config();
  var on = false;
  var pushT = null;
  var pollT = null;
  var lastPush = "";
  var handlers = {};
  var fails = 0;
  var listeners2 = [];
  var nativeOn = () => on;
  var edu = null;
  var eduState = () => edu;
  function setEdu(e) {
    const k = JSON.stringify(e && e.counts) + (e && e.stale);
    if (k === JSON.stringify(edu && edu.counts) + (edu && edu.stale)) {
      edu = e;
      return;
    }
    edu = e;
    window.dispatchEvent(new CustomEvent("desk:edufine", { detail: e }));
  }
  function onNative(fn) {
    listeners2.push(fn);
  }
  function css(name) {
    return getComputedStyle(document.documentElement).getPropertyValue("--" + name).trim();
  }
  function payload() {
    const s = state.settings, t2 = todayStr(), lim = ymd(addDays(/* @__PURE__ */ new Date(), 10));
    const live2 = (x) => !x.done && !x.hidden;
    const map = (kind) => (x) => ({ id: x.id, kind, title: x.title || "", date: x.date || "", end_date: x.end_date || "", time: x.time || "", place: x.place || "", prio: x.prio || "", repeat: x.repeat || "", submit: x.submit || "" });
    const mon = addDays(/* @__PURE__ */ new Date(), -((/* @__PURE__ */ new Date()).getDay() + 6) % 7), monS = ymd(mon);
    const doneWeek = [...state.deadlines, ...state.tasks, ...state.schedules].filter((x) => !x.hidden && x.done && x.doneAt && ymd(new Date(x.doneAt)) >= monS).length;
    const items = [
      ...state.deadlines.filter((x) => live2(x) && x.date && x.date <= lim).map(map("deadline")),
      ...state.schedules.filter((x) => live2(x) && x.date && x.date <= lim && (x.end_date || x.date) >= t2).map(map("schedule")),
      ...state.tasks.filter((x) => live2(x) && (!x.date || x.date <= lim)).map(map("task"))
    ].slice(0, 150);
    const n = (s.userName || "").trim();
    return {
      on: !!s.avatarOn,
      char: s.avatarChar === "f" ? "f" : "m",
      name: (s.avatarName || "").trim() || (s.avatarChar === "f" ? "비비" : "바이브"),
      call: n ? n + " " + (s.userCall || "선생님") : s.userCall || "선생님",
      appUrl: location.origin + location.pathname,
      compressMB: state.settings.compressTargetMB || 10,
      browser: /Whale\//.test(navigator.userAgent) ? "whale" : /Edg\//.test(navigator.userAgent) ? "edge" : "chrome",
      theme: Object.fromEntries(["bg", "card", "fg", "sub", "accent", "border", "danger", "ok", "warn"].map((k) => [k, css(k)])),
      doneWeek,
      items
    };
  }
  async function push(force) {
    if (!on) return;
    const p = payload(), key = JSON.stringify(p);
    if (!force && key === lastPush) return;
    try {
      await avatarState(p);
      lastPush = key;
      fails = 0;
    } catch (e) {
      miss();
    }
  }
  function miss() {
    if (++fails >= 3) setOn(false);
  }
  function setOn(v) {
    if (v === on) return;
    on = v;
    document.body.classList.toggle("native-av", on);
    if (on) push(true);
    listeners2.forEach((f) => f(on));
  }
  async function poll() {
    clearTimeout(pollT);
    if (on) {
      try {
        const r = await avatarInbox();
        fails = 0;
        if (r.avatar && !r.avatar.running) setOn(false);
        if ("edufine" in r) setEdu(r.edufine);
        for (const c of r.cmds || []) await run(c);
      } catch (e) {
        miss();
      }
    }
    pollT = setTimeout(poll, document.visibilityState === "visible" ? 1500 : 5e3);
  }
  async function check() {
    const info = await ping(true);
    if (info && info.avatar && info.avatar.running) {
      fails = 0;
      setOn(true);
    } else if (info) setOn(false);
    else miss();
  }
  async function run(c) {
    const h2 = handlers;
    try {
      if (c.type === "open") {
        h2.go && h2.go("home");
        setTimeout(() => window.dispatchEvent(new CustomEvent("desk:open", { detail: c.id })), 80);
      } else if (c.type === "go") h2.go && h2.go(c.view || "home");
      else if (c.type === "paste") window.dispatchEvent(new CustomEvent("desk:paste", { detail: c.text }));
      else if (c.type === "done") {
        const f = h2.findIt && h2.findIt(c.id);
        if (f && !f.item.done) {
          h2.toggleDone(f.item, f.kind);
          toast("✓ 완료: " + f.item.title);
        }
      } else if (c.type === "snooze" || c.type === "snoozeMany") {
        // 비서의 [미루기]: days(1=다음 근무일, 2, 7) 또는 to(YYYY-MM-DD)
        const ids = c.ids || [c.id];
        let n = 0;
        for (const id of ids) {
          const f = h2.findIt && h2.findIt(id);
          if (f && !f.item.done && h2.snooze) {
            h2.snooze(f.item, c.to ? 0 : c.days || 1, c.to || void 0);
            n++;
          }
        }
        if (n > 1) toast(n + "건을 미뤘습니다.");
      } else if (c.type === "doneMany") {
        let n = 0;
        for (const id of c.ids || []) {
          const f = h2.findIt && h2.findIt(id);
          if (f && !f.item.done) {
            h2.toggleDone(f.item, f.kind);
            n++;
          }
        }
        if (n) toast("✓ " + n + "건 완료했습니다.");
      } else if (c.type === "yeobi") {
        const f = h2.findIt && h2.findIt(c.id);
        if (h2.openYeobi) h2.openYeobi(f ? f.item : null);
      } else if (c.type === "char") {
        state.settings.avatarChar = c.char === "f" ? "f" : "m";
        state.settings.profileAt = (/* @__PURE__ */ new Date()).toISOString();
        save("profile");
      } else if (c.type === "avatarOff") {
        h2.setAvatarOn && h2.setAvatarOn(false);
        toast("비서를 숨겼어요. 위쪽 [🙋 비서 켜기]로 다시 부를 수 있어요.", 5e3);
      } else if (c.type === "tidied") {
        window.dispatchEvent(new CustomEvent("desk:tidied"));
      } else if (c.type === "files") {
        const files2 = [];
        for (const f of c.files || []) files2.push(await avatarFile(f.id, f.name));
        if (files2.length && h2.openFileActions) h2.openFileActions(files2);
      }
    } catch (e) {
      toast("비서 명령 처리 실패: " + e.message, 5e3);
    }
  }
  function initNative(hs) {
    handlers = hs;
    if (IS_DEMO || document.body.classList.contains("phone")) return;
    check().then(() => poll());
    setInterval(check, 3e4);
    onChange(() => {
      clearTimeout(pushT);
      pushT = setTimeout(() => push(false), 700);
    });
    const now = () => {
      if (document.visibilityState === "visible") {
        check();
        poll();
      }
    };
    document.addEventListener("visibilitychange", now);
    window.addEventListener("focus", now);
  }
  function nativeShow(v) {
    if (on) {
      avatarShow(v);
      push(true);
    }
  }
  async function recheckNative() {
    await check();
    return on;
  }

  // js/avatar.js
  var avatarName = () => (state.settings.avatarName || "").trim() || AVATAR_NAMES[state.settings.avatarChar === "f" ? "f" : "m"];
  var root = null;
  var img = null;
  var bubble = null;
  var panel = null;
  var expr = "normal";
  var hold = 0;
  var timer = null;
  var IDLE = ["normal", "normal", "normal", "think", "coffee", "note", "search", "ok", "happy"];
  var src = (e) => new URL("assets/avatar/" + (state.settings.avatarChar === "f" ? "f" : "m") + "_" + e + ".png", location.href).href;
  var nav = () => {
  };
  function setNavigator(fn) {
    nav = fn;
  }
  function initAvatar() {
    root = h(`<div id="avatar" title="클릭: 오늘 브리핑 · 파일을 끌어 놓으면 변환·합치기">
    <div class="av-bubble" hidden></div>
    <div class="av-drop-hint">여기에 놓기</div>
    <img class="av-img" alt="비서" draggable="false">
    <div class="av-shadow"></div>
  </div>`);
    document.body.appendChild(root);
    img = $(".av-img", root);
    bubble = $(".av-bubble", root);
    for (const e of ["normal", "normal_b", "happy", "wave", "point", "surprise", "ok", "think"]) {
      const i = new Image();
      i.src = src(e);
    }
    setExpr("wave", 2500);
    let drag = null;
    img.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, r: root.getBoundingClientRect(), moved: false };
      img.setPointerCapture(e.pointerId);
    });
    img.addEventListener("pointermove", (e) => {
      if (!drag || pipWin) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
      if (drag.moved) {
        const right = Math.max(0, window.innerWidth - (drag.r.right + dx));
        const bottom = Math.max(0, window.innerHeight - (drag.r.bottom + dy));
        root.style.right = Math.min(window.innerWidth - 80, right) + "px";
        root.style.bottom = Math.min(window.innerHeight - 80, bottom) + "px";
      }
    });
    img.addEventListener("pointerup", () => {
      if (drag && !drag.moved) togglePanel();
      else if (drag && !pipWin) {
        state.settings.avatarPos = { right: root.style.right, bottom: root.style.bottom };
        save("settings");
      }
      drag = null;
    });
    img.addEventListener("mouseenter", () => {
      if (!hold) setExpr("happy", 1200);
      root.classList.add("hop");
      setTimeout(() => root.classList.remove("hop"), 500);
    });
    let dc = 0;
    root.addEventListener("dragenter", (e) => {
      e.preventDefault();
      dc++;
      root.classList.add("dropping");
      setExpr("surprise", 99999);
    });
    root.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    });
    root.addEventListener("dragleave", () => {
      dc = Math.max(0, dc - 1);
      if (!dc) {
        root.classList.remove("dropping");
        hold = 0;
        setExpr("normal");
      }
    });
    root.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      dc = 0;
      root.classList.remove("dropping");
      hold = 0;
      const files2 = Array.from(e.dataTransfer.files || []);
      if (pipWin) lastDoc = pipWin.document;
      if (files2.length) {
        setExpr("ok", 2e3);
        say("파일 " + files2.length + "개를 받았어요. 무엇을 할까요?", 4);
        openFileActions(files2);
      } else {
        const t2 = e.dataTransfer.getData("text/plain");
        if (t2 && t2.trim()) {
          setExpr("note", 2e3);
          window.dispatchEvent(new CustomEvent("desk:paste", { detail: t2 }));
        }
      }
    });
    applyAvatar();
    clearInterval(timer);
    timer = setInterval(tick, 900);
    setTimeout(() => greet(), 1200);
  }
  function applyAvatar() {
    if (!root) return;
    root.hidden = !state.settings.avatarOn;
    const p = state.settings.avatarPos;
    if (p) {
      root.style.right = p.right;
      root.style.bottom = p.bottom;
    }
    img.src = src(expr);
    if (!state.settings.avatarOn && panel) closePanel();
  }
  function setAvatarOn(on2) {
    if (!on2 && pipWin) {
      try {
        pipWin.close();
      } catch (e) {
      }
    }
    state.settings.avatarOn = on2;
    save("settings");
    applyAvatar();
    nativeShow(on2);
    if (on2) {
      setExpr("wave", 2500);
      say(call() + ", 다시 왔어요!", 4);
    }
  }
  function call() {
    const n = (state.settings.userName || "").trim();
    return n ? n + " " + (state.settings.userCall || "선생님") : state.settings.userCall || "선생님";
  }
  function setExpr(e, ms = 0) {
    expr = e;
    if (img) img.src = src(e);
    hold = ms ? Date.now() + ms : 0;
  }
  var lastIdle = 0;
  var blinkAt = Date.now() + 3e3;
  function tick() {
    if (!root || root.hidden) return;
    const now = Date.now();
    if (hold && now < hold) return;
    if (hold && now >= hold) {
      hold = 0;
      setExpr("normal");
    }
    if (now > blinkAt && expr === "normal") {
      img.src = src("normal_b");
      setTimeout(() => {
        if (expr === "normal") img.src = src("normal");
      }, 180);
      blinkAt = now + 2500 + Math.random() * 4e3;
    }
    if (now - lastIdle > 25e3) {
      lastIdle = now;
      const c = counts();
      const e = c.overdue ? "worry" : IDLE[Math.floor(Math.random() * IDLE.length)];
      if (e !== "normal") setExpr(e, 3500);
    }
  }
  function say(text2, sec = 6) {
    if (!bubble || root.hidden) return;
    bubble.innerHTML = esc(text2).replace(/\n/g, "<br>");
    bubble.hidden = false;
    clearTimeout(bubble._t);
    bubble._t = setTimeout(() => bubble.hidden = true, sec * 1e3);
    setExpr(Math.random() < 0.5 ? "point" : "normal_t", Math.min(3e3, sec * 1e3));
  }
  function counts() {
    const t2 = todayStr(), today = /* @__PURE__ */ new Date();
    const live2 = (a) => a.filter((x) => !x.done && !x.hidden);
    const dl = live2(state.deadlines), sc = live2(state.schedules), tk = live2(state.tasks);
    return {
      overdue: dl.filter((x) => x.date && x.date < t2).length + tk.filter((x) => x.date && x.date < t2).length,
      todayDl: dl.filter((x) => x.date === t2),
      todaySc: sc.filter((x) => x.date === t2 || x.end_date && x.date <= t2 && t2 <= x.end_date),
      soon: dl.filter((x) => {
        const d = parseDate(x.date);
        return d && diffDays(d, today) > 0 && diffDays(d, today) <= 3;
      }),
      tasks: tk.filter((x) => !x.date || x.date <= t2)
    };
  }
  function greet() {
    const c = counts();
    const hr = (/* @__PURE__ */ new Date()).getHours();
    const hi = hr < 11 ? "좋은 아침이에요" : hr < 17 ? "안녕하세요" : "오늘도 수고 많으셨어요";
    let msg = call() + ", " + hi + "!";
    const bits = [];
    if (c.todaySc.length) bits.push("오늘 일정 " + c.todaySc.length + "건");
    if (c.todayDl.length) bits.push("오늘 마감 " + c.todayDl.length + "건");
    if (c.overdue) bits.push("기한 지난 일 " + c.overdue + "건");
    if (bits.length) msg += "\n" + bits.join(" · ") + " 있어요.";
    else msg += "\n파일을 저한테 끌어 놓으면 변환·합치기를 도와드려요.";
    say(msg, 8);
    if (c.overdue) setTimeout(() => setExpr("worry", 3e3), 8200);
    setTimeout(() => {
      const k = "ad_pop_hint", t2 = todayStr();
      if (nativeOn() || IS_DEMO || document.body.classList.contains("phone") || pipWin) return;
      try {
        if (localStorage.getItem(k) === t2) return;
        localStorage.setItem(k, t2);
      } catch (e) {
        return;
      }
      setExpr("point", 4e3);
      say("저를 바탕화면으로 꺼내 주실래요?\n브라우저를 닫아도 옆에 있을게요.\n위쪽 [📌 바탕화면에 띄우기]를 눌러 주세요!", 10);
    }, 9500);
  }
  function row(x, kind) {
    const t2 = todayStr();
    let left = "";
    if (kind === "일정") left = x.time || "종일";
    else if (x.date) {
      const d = parseDate(x.date);
      const n = d ? diffDays(d, /* @__PURE__ */ new Date()) : 0;
      left = x.date < t2 ? "D+" + -n : n === 0 ? "오늘" : "D-" + n;
    } else left = x.prio && x.prio !== "보통" ? x.prio : "—";
    const meta = [kind === "일정" ? "" : x.date ? dateLabel(x.date) + (x.time ? " " + x.time : "") : "", x.place || ""].filter(Boolean).join(" · ");
    return '<div class="av-row k-' + kind + '" data-id="' + esc(x.id) + '"><span class="av-when' + (x.date && x.date < t2 && kind !== "일정" ? " over" : "") + '">' + esc(left) + '</span><div class="av-txt"><b>' + esc(x.title) + "</b>" + (meta ? "<small>" + esc(meta) + "</small>" : "") + '</div><button class="chk" data-done title="완료">✓</button></div>';
  }
  function group(kind, icon, title, items, max = 6) {
    if (!items.length) return "";
    return '<section class="av-group g-' + kind + '"><div class="av-gh"><span>' + icon + " " + title + "</span><b>" + items.length + "</b></div>" + items.slice(0, max).map((x) => row(x, kind === "지남" ? state.deadlines.includes(x) ? "마감" : "업무" : kind)).join("") + (items.length > max ? '<div class="av-more">외 ' + (items.length - max) + "건</div>" : "") + "</section>";
  }
  function togglePanel() {
    if (panel) closePanel();
    else openPanel();
  }
  function closePanel() {
    if (panel) {
      panel.remove();
      panel = null;
      fitPip();
    }
  }
  function openPanel() {
    closePanel();
    const c = counts();
    const t2 = todayStr();
    const overdue = state.deadlines.concat(state.tasks).filter((x) => !x.done && !x.hidden && x.date && x.date < t2);
    panel = h(`<div class="av-panel">
    <div class="av-head"><img src="${src("wave")}" alt=""><div><b>${esc(avatarName())}</b><small>${esc(call())}의 오늘</small></div><button class="btn sm ghost av-pin" data-pin title="${pipWin ? "바탕화면 창을 닫고 앱 안으로 돌아가기" : "브라우저를 닫아도 바탕화면에 비서가 떠 있어요"}">${pipWin ? "📥 앱 안으로" : "📌 바탕화면으로"}</button><button class="icon-btn" data-x>✕</button></div>
    <div class="av-body">
      <div class="av-sum">${[["일정", c.todaySc.length, "📅"], ["마감", c.todayDl.length, "⏰"], ["3일 안", c.soon.length, "⌛"], ["할 일", c.tasks.length, "☑"], ["지남", overdue.length, "⚠"]].map(([l, n, i]) => '<span class="' + (l === "지남" && n ? "warn" : n ? "" : "zero") + '">' + i + " " + l + " <b>" + n + "</b></span>").join("")}</div>
      ${group("지남", "⚠", "기한 지남", overdue, 5)}
      ${group("일정", "📅", "오늘 일정", [...c.todaySc].sort((a, b) => (a.time || "99").localeCompare(b.time || "99")))}
      ${group("마감", "⏰", "오늘 마감", c.todayDl)}
      ${group("마감", "⌛", "3일 안 마감", c.soon)}
      ${group("업무", "☑", "할 일", c.tasks)}
      ${!overdue.length && !c.todaySc.length && !c.todayDl.length && !c.soon.length && !c.tasks.length ? '<p class="av-empty">오늘은 챙길 일이 없어요 👍</p>' : ""}
      <textarea class="inp av-in" rows="2" placeholder="여기에 공문·메시지를 붙여 넣으면 마감/일정/업무로 정리해요 (Ctrl+Enter)"></textarea>
      <div class="av-btns">
        <button class="btn sm" data-go="gongmun">📄 공문 작성</button><button class="btn sm" data-go="files">🧰 파일 도구</button>
        <button class="btn sm" data-go="yeobi">🚗 여비정산</button><button class="btn sm" data-go="schedule">📅 달력</button>
      </div>
      <div class="av-btns ai">${AI_SITES.map((s) => '<a class="btn sm" target="_blank" rel="noopener" href="' + s.url + '" style="--c:' + s.color + '">' + s.name + "</a>").join("")}</div>
      <div class="av-foot"><label class="small"><input type="radio" name="avc" value="m"> 바이브</label><label class="small"><input type="radio" name="avc" value="f"> 비비</label><span class="grow"></span><button class="btn sm ghost" data-off>비서 끄기</button></div>
    </div></div>`);
    if (pipWin) {
      panel.classList.add("in-pip");
      pipWin.document.body.appendChild(panel);
      fitPip();
    } else {
      document.body.appendChild(panel);
      const r = root.getBoundingClientRect();
      panel.style.right = Math.max(8, window.innerWidth - r.right) + "px";
      panel.style.bottom = Math.max(8, window.innerHeight - r.top + 6) + "px";
    }
    $("[data-x]", panel).onclick = closePanel;
    $("[data-pin]", panel).onclick = () => {
      closePanel();
      if (pipWin) pipWin.close();
      else window.dispatchEvent(new CustomEvent("desk:popav"));
    };
    panel.querySelectorAll("[data-done]").forEach((b) => b.onclick = () => {
      const id = b.closest("[data-id]").dataset.id;
      const f = findIt(id);
      if (f && !f.item.done) toggleDone(f.item, f.kind);
      setExpr("ok", 2e3);
      say("완료 처리했어요. 수고하셨어요!", 3);
      openPanel();
    });
    panel.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
      nav(b.dataset.go);
      closePanel();
      if (pipWin) {
        try {
          window.focus();
        } catch (e) {
        }
        toast("앱 화면에서 열었어요. 작업 표시줄의 브라우저를 눌러 주세요.", 4e3);
      }
    });
    panel.querySelectorAll(".av-txt").forEach((t3) => {
      t3.style.cursor = "pointer";
      t3.onclick = () => window.dispatchEvent(new CustomEvent("desk:open", { detail: t3.closest("[data-id]").dataset.id }));
    });
    const ta = $(".av-in", panel);
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && ta.value.trim()) {
        window.dispatchEvent(new CustomEvent("desk:paste", { detail: ta.value }));
        closePanel();
      }
    });
    panel.querySelectorAll("[name=avc]").forEach((r2) => {
      r2.checked = r2.value === (state.settings.avatarChar || "m");
      r2.onchange = () => {
        state.settings.avatarChar = r2.value;
        save("settings");
        applyAvatar();
        setExpr("wave", 2e3);
        openPanel();
      };
    });
    $("[data-off]", panel).onclick = () => setAvatarOn(false);
    setExpr("wave", 2e3);
  }
  var pipWin = null;
  var lastDoc = document;
  var SMALL = [230, 300];
  var PANEL = [400, 640];
  var MODAL = [600, 720];
  var pipSupported = () => "documentPictureInPicture" in window;
  var isPopped = () => !!pipWin;
  var pipListeners = [];
  function onPipChange(fn) {
    pipListeners.push(fn);
  }
  UI.host = () => pipWin && lastDoc === pipWin.document ? pipWin.document : document;
  UI.onModal = (d) => {
    if (pipWin && d === pipWin.document) fitPip();
  };
  function syncTheme() {
    if (!pipWin) return;
    const a = document.documentElement, b = pipWin.document.documentElement;
    b.setAttribute("style", a.getAttribute("style") || "");
    b.className = a.className;
  }
  var wantSize = null;
  function fitPip() {
    if (!pipWin) return;
    const d = pipWin.document;
    const want = d.querySelector(".modal-back") ? MODAL : panel ? PANEL : SMALL;
    wantSize = want;
    tryResize();
  }
  function tryResize() {
    if (!pipWin || !wantSize) return;
    const [w, hh] = wantSize;
    if (Math.abs(pipWin.outerWidth - w) < 8 && Math.abs(pipWin.outerHeight - hh) < 8) {
      wantSize = null;
      return;
    }
    try {
      pipWin.resizeTo(w, hh);
      wantSize = null;
    } catch (e) {
    }
  }
  async function popOut() {
    if (pipWin) return;
    if (!pipSupported()) {
      toast("이 브라우저는 바탕화면 띄우기를 지원하지 않아요. 크롬 또는 엣지(최신)에서 써 주세요.", 6e3);
      return;
    }
    if (!state.settings.avatarOn) setAvatarOn(true);
    closePanel();
    let w;
    try {
      w = await window.documentPictureInPicture.requestWindow({ width: SMALL[0], height: SMALL[1] });
    } catch (e) {
      toast("창을 띄우지 못했어요: 화면을 한 번 클릭한 뒤 다시 눌러 주세요.", 5e3);
      return;
    }
    pipWin = w;
    lastDoc = w.document;
    const d = w.document;
    d.title = "AD 비서";
    for (const l of document.querySelectorAll("link[rel=stylesheet]")) {
      const n = d.createElement("link");
      n.rel = "stylesheet";
      n.href = l.href;
      d.head.appendChild(n);
    }
    for (const st of document.querySelectorAll("style")) d.head.appendChild(st.cloneNode(true));
    syncTheme();
    d.body.classList.add("pip-body");
    root.classList.add("in-pip");
    d.body.appendChild(root);
    const mark = () => {
      lastDoc = d;
      setTimeout(tryResize, 0);
    };
    d.addEventListener("pointerdown", mark, true);
    d.addEventListener("keydown", mark, true);
    d.addEventListener("dragenter", () => {
      lastDoc = d;
    }, true);
    d.addEventListener("paste", (e) => {
      if (e.target.closest && e.target.closest("input,textarea,[contenteditable]")) return;
      const t2 = e.clipboardData && e.clipboardData.getData("text/plain");
      if (t2 && t2.trim()) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("desk:paste", { detail: t2 }));
      }
    });
    w.addEventListener("pagehide", () => {
      for (const m of d.querySelectorAll(".modal-back")) m.querySelector("[data-x]")?.click();
      if (panel && panel.ownerDocument === d) {
        panel.remove();
        panel = null;
      }
      root.classList.remove("in-pip");
      document.body.appendChild(root);
      pipWin = null;
      lastDoc = document;
      applyAvatar();
      pipListeners.forEach((f) => f(false));
    });
    img.src = src(expr);
    setExpr("wave", 2500);
    say("여기 있을게요! 파일을 저한테 끌어 놓거나, 저를 눌러 오늘 할 일을 보세요.", 6);
    pipListeners.forEach((f) => f(true));
  }
  function popIn() {
    if (pipWin) pipWin.close();
  }
  new MutationObserver(syncTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
  window.addEventListener("focus", () => {
    lastDoc = document;
  });
  document.addEventListener("pointerdown", () => {
    lastDoc = document;
  }, true);
  function armAutoPop() {
    return;
    const go2 = (e) => {
      if (pipWin || !state.settings.avatarPip || nativeOn() || document.body.classList.contains("landing-on")) return;
      if (e.target.closest && e.target.closest("[data-pin],[data-popav]")) return;
      document.removeEventListener("pointerdown", go2, true);
      popOut();
    };
    document.addEventListener("pointerdown", go2, true);
  }

  // js/views/desk.js
  init_util();
  init_store();

  // js/analyze.js
  init_util();
  var KW_DEADLINE = [
    "제출",
    "마감",
    "기한",
    "까지",
    "회신",
    "보고",
    "납부",
    "접수마감",
    "신청마감",
    "제출기한",
    "제출기일",
    "완료기한",
    "송부",
    "회신요망",
    "제출바랍니다",
    "제출하여",
    "기일",
    "마감일"
  ];
  var KW_SCHEDULE = [
    "회의",
    "일정",
    "행사",
    "출장",
    "방문",
    "개최",
    "실시",
    "진행",
    "간담회",
    "협의회",
    "워크숍",
    "워크샵",
    "연수",
    "교육",
    "설명회",
    "면담",
    "점검",
    "심사",
    "평가회",
    "발표회",
    "총회",
    "위원회",
    "세미나",
    "특강",
    "당직",
    "근무"
  ];
  var KW_TASK = ["처리", "작성", "검토", "확인", "정리", "준비", "요청", "협조", "조치", "추진", "수정", "보완", "점검사항", "업무", "담당"];
  var KW_URGENT = ["긴급", "즉시", "당장", "시급", "촉박", "독촉", "최종", "필히", "반드시", "지급", "속히"];
  var KW_HIGH = ["중요", "필수", "우선", "핵심", "주요"];
  var TITLE_KEY = [
    "제출",
    "보고",
    "개최",
    "실시",
    "신청",
    "안내",
    "알림",
    "요청",
    "협조",
    "계획",
    "결과",
    "운영",
    "추진",
    "시행",
    "공고",
    "모집",
    "선정",
    "점검",
    "평가",
    "교육",
    "연수",
    "회의",
    "행사",
    "변경",
    "연기",
    "취소",
    "확정"
  ];
  var NOISE_PREFIX = ["붙임", "첨부", "관련", "수신", "발신", "참조", "문서번호", "담당", "문의", "연락처", "끝.", "이상", "상기", "위와", "아래와", "다음과"];
  var ORG_SUFFIX = ["교육청", "교육지원청", "도청", "시청", "군청", "구청", "청", "부", "처", "원", "공사", "공단", "협회", "재단", "센터", "학교", "대학교"];
  var PLACE_SUFFIX = [
    "회의실",
    "대회의실",
    "소회의실",
    "강당",
    "체육관",
    "교실",
    "연수원",
    "청사",
    "별관",
    "본관",
    "신관",
    "회관",
    "센터",
    "홀",
    "룸",
    "실",
    "운동장",
    "도서관",
    "시청각실",
    "세미나실",
    "다목적실",
    "식당",
    "호텔",
    "컨벤션",
    "캠퍼스",
    "층"
  ];
  var WD_MAP = { 월: 0, 화: 1, 수: 2, 목: 3, 금: 4, 토: 5, 일: 6 };
  var norm = (s) => String(s || "").replace(/[ \t]+/g, " ").trim();
  function cleanTitle(s) {
    s = norm(s);
    s = s.replace(/^[-*•●■▶>\s]+/, "");
    s = s.replace(/^(제목|건명|과제명|사업명|공고명)\s*[:：]\s*/, "");
    s = s.replace(/\s*\.+$/, "");
    return s.trim();
  }
  function mkDate(y, m, d) {
    const x = new Date(y, m - 1, d);
    return x.getFullYear() === y && x.getMonth() === m - 1 && x.getDate() === d ? x : null;
  }
  var monIdx = (d) => (d.getDay() + 6) % 7;
  function extractDates(text2) {
    const t2 = String(text2 || "");
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const cands = [];
    const blank = (m2) => " ".repeat(m2.length);
    let masked = t2.replace(/(관련|근거|호|제)\s*[:：]?[^\n]{0,40}?\(\s*\d{4}\s*[.\-]\s*\d{1,2}\s*[.\-]\s*\d{1,2}\s*\.?\s*\)/g, blank);
    masked = masked.replace(/[가-힣A-Za-z]+\s*-\s*\d+\s*\(\s*\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\.?\s*\)/g, blank);
    const add = (d, score, pos) => {
      if (d) cands.push({ d, score, pos });
    };
    const dueHint = (tail, head = "") => /까지|기한|시한|마감|限/.test(tail + head) || /^\s*\.?\s*(?:\([월화수목금토일]\))?\s*한(?![가-힣])/.test(tail);
    let m;
    const re1 = /(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?/g;
    while (m = re1.exec(masked)) {
      let d = mkDate(+m[1], +m[2], +m[3]);
      if (!d) continue;
      const fx = fixYear(m[0], masked.slice(re1.lastIndex, re1.lastIndex + 8));
      if (fx) d = parseDate(fx.right);
      let sc = 50;
      if (dueHint(masked.slice(re1.lastIndex, re1.lastIndex + 14), masked.slice(Math.max(0, m.index - 14), m.index))) sc += 60;
      add(d, sc, m.index);
    }
    const re2 = /(?<!\d)(\d{1,2})\s*([./월])\s*(\d{1,2})\s*(일)?(?!\d)/g;
    while (m = re2.exec(masked)) {
      const mo = +m[1], dd = +m[3];
      if (!(mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31)) continue;
      const after = masked.slice(m.index + m[0].length - (m[4] ? 1 : 0));
      if (m[2] !== "월" && !m[4] && /^(?:(?:만|천|백|억|조)\s?(?:원|명|개|건)|(?:원|명|개|배|점|회|건|%|％|kg|km|cm|mm|시간|분기|학년|학기)(?![가-힣]))/.test(masked.slice(m.index + m[0].length))) continue;
      void after;
      let d = mkDate(today.getFullYear(), mo, dd);
      if (!d) continue;
      if ((d - today) / 864e5 < -180) d = mkDate(today.getFullYear() + 1, mo, dd) || d;
      let sc = 40;
      if (dueHint(masked.slice(re2.lastIndex, re2.lastIndex + 14))) sc += 60;
      add(d, sc, m.index);
    }
    for (const [pat, off] of [[/오늘|금일|당일/, 0], [/내일|익일|명일/, 1], [/모레|내일모레/, 2], [/글피/, 3], [/어제|전일/, -1]]) {
      const r = pat.exec(masked);
      if (r) add(addDays(today, off), 55, r.index);
    }
    m = /(\d{1,2})\s*일\s*(뒤|후)/.exec(masked);
    if (m) add(addDays(today, +m[1]), 55, m.index);
    m = /(이번\s*주|금주|다음\s*주|차주|내주|담주)?\s*([월화수목금토일])\s*요일/.exec(masked);
    if (m) {
      const wk = m[1] || "", target = WD_MAP[m[2]];
      const mon2 = addDays(today, -monIdx(today));
      let d2;
      if (/다음|차주|내주|담주/.test(wk)) d2 = addDays(mon2, 7 + target);
      else if (/이번|금주/.test(wk)) d2 = addDays(mon2, target);
      else d2 = addDays(today, (target - monIdx(today) + 7) % 7);
      add(d2, 58, m.index);
    }
    m = /(이번|금|다음|차|내)\s*달\s*(말|초|중순)/.exec(masked);
    if (m) {
      let base2 = new Date(today.getFullYear(), today.getMonth(), 1);
      if (/다음|차|내/.test(m[1])) base2 = new Date(base2.getFullYear(), base2.getMonth() + 1, 1);
      if (m[2] === "말") add(new Date(base2.getFullYear(), base2.getMonth() + 1, 0), 45, m.index);
      else if (m[2] === "초") add(base2, 45, m.index);
      else add(new Date(base2.getFullYear(), base2.getMonth(), 15), 45, m.index);
    }
    let tm = "";
    m = /(오전|오후|아침|저녁|밤)?\s*(\d{1,2})\s*(?::|시(?!간))\s*(\d{1,2})?\s*분?/.exec(t2);
    if (m) {
      let hh = +m[2];
      const mm = +(m[3] || 0);
      const ap = m[1] || "";
      if (/오후|저녁|밤/.test(ap) && hh < 12) hh += 12;
      if (ap === "오전" && hh === 12) hh = 0;
      if (hh <= 23 && mm <= 59) tm = pad(hh) + ":" + pad(mm);
    }
    if (!cands.length) return { date: "", time: tm };
    cands.sort((a, b) => b.score - a.score || a.pos - b.pos);
    return { date: ymd(cands[0].d), time: tm };
  }
  // '2026.2.12.(금)'처럼 요일이 그해와 안 맞고 앞뒤 해와 맞으면 연도 오타로 봄
  function fixYear(ds, tail) {
    const a = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(ds), w = /^\s*\.?\s*\(\s*([월화수목금토일])\s*\)/.exec(tail || "");
    if (!a || !w) return null;
    const day = (y) => {
      const d = mkDate(y, +a[2], +a[3]);
      return d && "일월화수목금토"[d.getDay()] === w[1] ? ymd(d) : "";
    };
    if (day(+a[1])) return null;
    const right = day(+a[1] + 1) || day(+a[1] - 1);
    const was = mkDate(+a[1], +a[2], +a[3]);
    return right && was ? { wrong: ymd(was), right, wd: w[1] } : null;
  }
  function yearFixes(text2) {
    const out = [], re = /\d{4}\s*[.\-/년]\s*\d{1,2}\s*[.\-/월]\s*\d{1,2}\s*일?/g;
    let m;
    while (m = re.exec(String(text2 || ""))) {
      const f = fixYear(m[0], text2.slice(re.lastIndex, re.lastIndex + 8));
      if (f) out.push(f);
    }
    return out;
  }
  // '2027. 2. 3.(수) ~ 2. 5.(금)'의 끝나는 날
  function rangeEnd(text2, date) {
    const re = /(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*[.일]?\s*(?:\([월화수목금토일]\))?\s*[~∼～\-–]\s*(?:(\d{4})\s*[.\-/년]\s*)?(?:(\d{1,2})\s*[.\-/월]\s*)?(\d{1,2})\s*[.일(]/g;
    let m;
    while (m = re.exec(String(text2 || ""))) {
      const a = mkDate(+m[1], +m[2], +m[3]), b = mkDate(+(m[4] || m[1]), +(m[5] || m[2]), +m[6]);
      if (a && b && ymd(a) === date && b > a) return ymd(b);
    }
    return "";
  }
  function fillEnd(items, text2) {
    return items.map((x) => {
      const ok = /^\d{4}-\d{2}-\d{2}$/.test(x.end_date || "") && x.end_date > x.date;
      return { ...x, end_date: x.kind !== "일정" || !x.date ? "" : ok ? x.end_date : rangeEnd(text2, x.date) };
    });
  }
  function applyYearFix(items, text2) {
    items = fillEnd(items, text2);
    const fx = yearFixes(text2);
    return items.map((x) => {
      const f = fx.find((y) => y.wrong === x.date || y.right === x.date);
      if (!f) return x;
      const k = (d) => d.split("-").map(Number).join(". ") + ".";
      return { ...x, date: f.right, memo: "⚠ 글에는 " + k(f.wrong) + "(" + f.wd + ")인데 " + f.wd + "요일은 " + k(f.right) + "이라 연도를 고쳐 넣음(확인 필요)" + (x.memo ? "\n" + x.memo : "") };
    });
  }
  // 공문 본문에서 무엇에 관한 글인지: 「○○ 현황」 → 붙임 이름 차례로 찾음
  function docTitle(text2) {
    const t2 = String(text2 || ""), names = [];
    const add = (n) => {
      n = n.replace(/\([^)]*(?:시도명|학교명|기관명|서식|양식)[^)]*\)/g, " ").replace(/^\s*20\d{2}\s*(?:학년도|년도|년)\s*/, "").replace(/\s+/g, " ").trim();
      if (n.length >= 4 && !names.includes(n)) names.push(n);
    };
    let m;
    const q = /[「『｢]([^」』｣\n]{4,80})[」』｣]\s*(현황|계획|결과|실적)?/g;
    while (m = q.exec(t2)) if (!/(?:법|법률|시행령|규칙|조례|규정|훈령|예규)$/.test(m[1].trim())) add(m[1] + (m[2] ? " " + m[2] : ""));
    if (!names.length) {
      const at = t2.search(/(?:^|\n)\s*붙\s*임/);
      if (at >= 0) for (const ln of t2.slice(at).split("\n")) if (m = /^\s*(?:붙\s*임\s*[:：]?)?\s*(?:\d+\s*[.)]\s*)?(.{4,80}?)\s*\d+\s*부/.exec(ln)) add(m[1]);
    }
    if (!names.length) return "";
    const act = /제출/.test(t2) ? "제출" : /회신/.test(t2) ? "회신" : /신청/.test(t2) ? "신청" : "", more = names.length > 1 ? " 외 " + (names.length - 1) + "건" : "";
    return clip(names[0], 34) + more + (act && !names[0].endsWith(act) ? " " + act : "");
  }
  function extractPlace(text2) {
    const t2 = String(text2 || "");
    let m;
    const re = /([가-힣A-Za-z0-9\s()\-]{2,30}?)\s*(?:에서|에서요|에서 개최|에서 실시)/g;
    while (m = re.exec(t2)) {
      let c = norm(m[1]);
      c = c.replace(/^.*?(?:일시|시간|장소)\s*[:：]\s*/, "");
      c = c.split("\n").pop().trim();
      c = c.replace(/^.*?(?:오전|오후|아침|저녁|밤)?\s*\d{1,2}\s*[:시]\s*\d{0,2}\s*분?\s*/, "");
      c = c.replace(/^\s*(오늘|금일|내일|모레|명일|익일|글피|어제)\s*/, "");
      c = c.replace(/^\s*\d{1,4}\s*[.\-/년월일]+\s*/, "").replace(/^\s*\(?[월화수목금토일]\)?\s*/, "").trim();
      if (c.length >= 2 && c.length <= 28 && PLACE_SUFFIX.some((s) => c.endsWith(s))) return c;
    }
    m = /(?:장소|위치|회의장소|개최장소)\s*[:：]\s*([^\n]{2,80})/.exec(t2);
    if (m) {
      const parts = cleanTitle(m[1]).split(/\s*[,，/]\s*|\s{2,}/).map((x) => x.trim()).filter(Boolean);
      const isWhen = (x) => /^(?:20\d{2}\s*[.\-년]|\d{1,2}\s*[.월]\s*\d{1,2}|\(?[월화수목금토일]\)|\d{1,2}\s*[:시])/.test(x) || /^[\d\s.:~\-()월화수목금토일년시분]+$/.test(x);
      const c = (parts.find((x) => !isWhen(x)) || "").split("(")[0].trim();
      if (c) return c.slice(0, 30);
    }
    const re3 = new RegExp("([가-힣A-Za-z0-9]+(?:\\s[가-힣A-Za-z0-9]+){0,3}?(?:" + PLACE_SUFFIX.join("|") + "))", "g");
    while (m = re3.exec(t2)) {
      const c = norm(m[1]);
      if (ORG_SUFFIX.some((s) => c.endsWith(s)) && !["회의실", "대회의실", "강당", "센터", "회관"].some((p) => c.endsWith(p))) continue;
      if (c.length >= 3 && c.length <= 28) return c;
    }
    return "";
  }
  function sentences(text2) {
    const out = [];
    for (let ln of String(text2 || "").split("\n")) {
      ln = ln.trim();
      if (!ln) continue;
      for (const p of ln.split(/(?<=[^\d][.!?])\s+|(?<=하오니)\s+|(?<=바랍니다)\s+/)) if (p.trim()) out.push(p.trim());
    }
    return out;
  }
  function compress(s) {
    s = cleanTitle(s);
    s = s.replace(/^\s*\d+\s*[.)]\s*/, "").replace(/^\s*[가나다라마바사아자차카타파하]\s*[.)]\s*/, "");
    s = s.replace(/(아래와 같이|다음과 같이|붙임과 같이|위와 같이|하기와 같이)\s*/g, "");
    s = s.replace(/\s*(하오니|하니|하였으니|되오니|이오니)[^\n]*$/, "");
    s = s.replace(/(을|를)\s*(개최|실시|시행|운영|추진|제출|보고|안내|공고|모집)[가-힣]*[^\n]*$/, " $2");
    s = s.replace(/\s*(바랍니다|바람니다|바람|주시기 바랍니다|해 주시기 바랍니다)[\s.]*$/, "");
    s = s.replace(/\s*(합니다|입니다|됩니다|드립니다|하겠습니다)[\s.]*$/, "");
    s = s.replace(/\s*(안내드립니다|알려드립니다|통보합니다|요청합니다)[\s.]*$/, "");
    s = s.replace(/(을|를)\s+(?=\S)/g, " ");
    s = s.replace(/(하여|하고|하며|하니|해|한|할|하는|하도록)[\s.]*$/, "").replace(/\s*(주시기|주시길|주시어|주기)[\s.]*$/, "");
    s = s.replace(/\s*(?:\d{4}\.\s*)?\d{1,2}\.\s*\d{1,2}\.?\s*(?:\([월화수목금토일]\))?\s*(?:까지|한)\s*/g, " ").replace(/\s*\d{1,2}월\s*\d{1,2}일\s*(?:\([월화수목금토일]\))?\s*까지\s*/g, " ");
    s = s.replace(/\s*\d{1,2}\.\s*\d{1,2}\.?\s*(?:\([월화수목금토일]\))?\s*$/, "").replace(/\s+\d{1,2}\.?$/, "");
    return s.replace(/\s+/g, " ").replace(/^[ .,·]+|[ .,·]+$/g, "");
  }
  function extractTitle(text2) {
    const t2 = String(text2 || "");
    let m = /(?:^|\n)\s*(?:제\s*목|건\s*명|과제명|사업명|공고명)\s*[:：]\s*([^\n]{2,80})/.exec(t2);
    if (m) {
      const v = cleanTitle(m[1]);
      if (v) return v.slice(0, 70);
    }
    for (const re of [/^\s*【\s*([^】\n]{3,70})\s*】/m, /^\s*\[\s*([^\]\n]{3,70})\s*\]/m, /^\s*〔\s*([^〕\n]{3,70})\s*〕/m, /^\s*<\s*([^>\n]{3,70})\s*>/m]) {
      m = re.exec(t2);
      if (m) {
        const v = cleanTitle(m[1]);
        if (v && !/^\d+$/.test(v)) return v.slice(0, 70);
      }
    }
    const dt = docTitle(t2);
    if (dt) return dt;
    const ss = sentences(t2);
    if (!ss.length) return clip(t2, 40);
    let best = "", bestSc = -999;
    ss.forEach((s, i) => {
      const raw = cleanTitle(s);
      if (!raw || raw.length < 4) return;
      if (NOISE_PREFIX.some((p) => raw.startsWith(p))) return;
      if (/^\d{4}[.\-]\d{1,2}/.test(raw) || /^(\d+|[가-힣])\s*[.)]\s*$/.test(raw)) return;
      let sc = 0;
      for (const k of TITLE_KEY) if (raw.includes(k)) sc += 12;
      if (/(안내|알림|공고|계획|결과|보고서|요청)$/.test(compress(raw))) sc += 10;
      const ln = raw.length;
      if (ln >= 8 && ln <= 45) sc += 14;
      else if (ln <= 60) sc += 6;
      else sc -= (ln - 60) * 0.3;
      sc += Math.max(0, 8 - i * 2);
      if (/^\d{4}(년|학년도)/.test(raw)) sc += 8;
      if (/연락처|전화|담당자|☎|팩스/.test(raw)) sc -= 25;
      if (sc > bestSc) {
        bestSc = sc;
        best = raw;
      }
    });
    if (!best) best = ss[0];
    let out = compress(best);
    if (out.length < 4) out = cleanTitle(best);
    return out.slice(0, 70);
  }
  function classify(text2) {
    const t2 = String(text2 || "");
    let d = KW_DEADLINE.filter((k2) => t2.includes(k2)).length * 3;
    let s = KW_SCHEDULE.filter((k2) => t2.includes(k2)).length * 3;
    const k = KW_TASK.filter((x) => t2.includes(x)).length * 2;
    if (/까지\s*(제출|회신|보고|송부|납부|신청|완료)/.test(t2)) d += 12;
    if (/(제출|회신|납부)\s*기한/.test(t2)) d += 10;
    if (/(일시|시간)\s*[:：]/.test(t2) && /(장소)\s*[:：]/.test(t2)) s += 12;
    if (/(개최|실시)(하오니|합니다|예정)/.test(t2)) s += 8;
    if (t2.trim().length <= 18 && d + s + k === 0) return "메모";
    const best = [["마감", d], ["일정", s], ["업무", k]].sort((a, b) => b[1] - a[1])[0];
    return best[1] <= 0 ? "메모" : best[0];
  }
  function guessPrio(text2) {
    const t2 = String(text2 || "");
    if (KW_URGENT.some((k) => t2.includes(k))) return "긴급";
    if (KW_HIGH.some((k) => t2.includes(k))) return "높음";
    return "보통";
  }
  function analyze(text2) {
    const t2 = String(text2 || "").trim();
    const kind = classify(t2);
    let title = extractTitle(t2);
    let { date, time } = extractDates(t2);
    const place = kind !== "메모" ? extractPlace(t2) : "";
    if (kind === "마감" && date && !time) time = "18:00";
    if (kind === "메모" && t2.length <= 30) title = cleanTitle(t2);
    return { kind, title: title || clip(t2, 40), body: t2, date, time, place, prio: guessPrio(t2) };
  }

  // AI 없이도 글을 여러 건으로 나눔: 날짜가 있는 문장마다 마감/일정 한 건
  function analyzeMany(text2) {
    const t2 = String(text2 || "").trim(), base = analyze(t2), memo = keyLines(t2), out = [];
    const DAY = "(?:20\\d{2}\\s*[.\\-/년]\\s*)?\\d{1,2}\\s*(?:[./]|월)\\s*\\d{1,2}\\s*(?:일|\\.)?|오늘|금일|내일|명일|모레|(?:이번|금|다음|차)\\s*주|[월화수목금토일]요일";
    const hasDay = new RegExp(DAY), due = /까지|기한|마감|한\s*(?:제출|회신)/, meet = /일시|일정|개최|회의|협의회|연수|설명회|행사|워크숍|평가회|간담회|시상식|출장|참석|집합|면담/;
    for (const ln of t2.split("\n").flatMap((l) => l.split(/(?<=[다요오함음됨임]\.)\s+|(?<=[!?])\s+/))) {
      const s2 = ln.trim();
      if (s2.length < 5 || !hasDay.test(s2) || /^\W*(?:관련|근거|문서번호|시행)/.test(s2)) continue;
      const kind = due.test(s2) ? "마감" : meet.test(s2) ? "일정" : "";
      if (!kind) continue;
      const { date, time } = extractDates(s2);
      if (!date || out.some((x) => x.date === date && x.kind === kind)) continue;
      let title = compress(s2.replace(/^[^가-힣A-Za-z0-9]+/, "").replace(/^(?:제출\s*)?(?:기한|마감|일\s*시|일정|제출일)\s*(?:및\s*장소)?\s*[:：]\s*/, "").replace(new RegExp("(?:" + DAY + ")\\s*(?:\\([월화수목금토일]\\))?", "g"), " ").replace(/(?:오전|오후)?\s*\d{1,2}\s*(?::\s*\d{2}|시(?:\s*\d{1,2}\s*분)?)(?:\s*[~\-]\s*\d{1,2}:\d{2})?/g, " ").replace(/까지|부터/g, " "));
      title = tidyTitle(title);
      const label = /^\W*(?:(?:\d{1,2}|[가-하])\s*[.)]\s*)?(?:제출|신청|접수|회신)?\s*(?:기한|마감|기간|일\s*시|일정|제출일)[^:：\n]{0,8}[:：]/.test(s2);
      if (label || title.replace(/[^가-힣A-Za-z]/g, "").length < 5 || /^장소/.test(title)) title = base.title;
      out.push({ kind, title: title.slice(0, 45), date, time: time || (kind === "마감" ? "18:00" : ""), place: kind === "일정" ? extractPlace(t2).replace(/^\d{1,2}\s*(?:분)?에\s*/, "") : "", prio: base.prio, memo });
      if (out.length >= 6) break;
    }
    return applyYearFix(out.length ? out : [{ ...base, title: (tidyTitle(base.title) || base.title).slice(0, 45), memo }], t2);
  }
  // 말투를 걷어 제목답게
  function tidyTitle(t2) {
    return String(t2).replace(/^(?:안녕하세요[^,.!]*[,.!]?\s*)/, "").replace(/^(?:(?:그리고|또한|또|아울러|그럼|혹시|다름이\s*아니라|다름\s*아니라|참고로)[,\s]*)+/, "").replace(/^(?:에|에는|은|는)\s+/, "").replace(/^\S+(?:\s\S+){0,3}(?:실|관|청|장|홀|센터)에서\s+(?=\S+\s*\S*(?:회의|협의회|연수|설명회))/, "").replace(/\s*(?:이|가)\s*(?:있으니|있습니다|있어요|있으므로|예정이니).*$/, "").replace(/\s*(?:꼭\s*|한번\s*)?(?:좀\s*)?(?:해|하여|보내|알려)?\s*(?:주시기|주실\s*수|주세요|주시면|바랍니다|부탁).*$/, "").replace(/여부는\s/, "여부 ").replace(/\s{2,}/g, " ").replace(/[\s,.~·\-]+$/, "").trim();
  }
  // 본문에 넣을 핵심 줄(대상·장소·제출 방법·붙임 등)
  function keyLines(t2) {
    const out = [], ls = String(t2 || "").split("\n").map((x) => x.trim()).filter(Boolean);
    const strip = (x) => x.replace(/^[\s\-·•○◦▪*※□■]+/, "").replace(/^(?:\d{1,2}|[가-하])\s*[.)]\s*/, "").trim();
    const KEY = /^(?:조사|제출|신청|참가|참석|지원|모집|행사|회의)?\s*(?:일\s*시|시간|장\s*소|대\s*상|기\s*한|서식|방법|내용|기간|준비물|주제|유의\s*사항|협조\s*사항|참고|문의|담당)/;
    const push = (x) => {
      x = "- " + clip(x.replace(/\s+/g, " "), 110);
      if (!out.includes(x)) out.push(x);
    };
    for (let i = 0; i < ls.length; i++) {
      const x = strip(ls[i]);
      if (!KEY.test(x)) continue;
      if (/^[^:：]{2,14}[:：]\s*\S/.test(x)) push(x);
      else if (x.length <= 14 && /^[가-하]\s*[.)]/.test(ls[i])) {
        const sub = [];
        while (i + 1 < ls.length && /^\d{1,2}\s*\)/.test(ls[i + 1]) && sub.length < 5) sub.push(strip(ls[++i]));
        if (sub.length && sub.every((y) => /^[^:：]{2,14}[:：]/.test(y))) sub.forEach(push);
        else for (const y of sub) push(x.replace(/[:：]\s*$/, "") + ": " + y);
      }
      if (out.length >= 8) break;
    }
    return out.slice(0, 8).join("\n");
  }
  var RAW_MARK = "── 받은 글 ──";
  // 저장된 내용을 핵심/원문으로 나눔(예전에 통째로 들어간 글도 핵심만 뽑아 보여 줌)
  function splitBody(b) {
    b = String(b || "");
    const at = b.indexOf(RAW_MARK);
    if (at >= 0) return { memo: b.slice(0, at).trim(), raw: b.slice(at + RAW_MARK.length).trim() };
    if (b.length > 250) {
      const k = keyLines(b);
      if (k) return { memo: k, raw: b };
    }
    return { memo: b, raw: "" };
  }

  // js/holidays.js
  init_store();
  init_util();
  var BASE = {
    // 2025
    "2025-01-01": "신정",
    "2025-01-27": "임시공휴일",
    "2025-01-28": "설날 연휴",
    "2025-01-29": "설날",
    "2025-01-30": "설날 연휴",
    "2025-03-01": "삼일절",
    "2025-03-03": "대체공휴일",
    "2025-05-05": "어린이날·부처님오신날",
    "2025-05-06": "대체공휴일",
    "2025-06-03": "대통령선거일",
    "2025-06-06": "현충일",
    "2025-08-15": "광복절",
    "2025-10-03": "개천절",
    "2025-10-05": "추석 연휴",
    "2025-10-06": "추석",
    "2025-10-07": "추석 연휴",
    "2025-10-08": "대체공휴일",
    "2025-10-09": "한글날",
    "2025-12-25": "성탄절",
    // 2026
    "2026-01-01": "신정",
    "2026-02-16": "설날 연휴",
    "2026-02-17": "설날",
    "2026-02-18": "설날 연휴",
    "2026-03-01": "삼일절",
    "2026-03-02": "대체공휴일",
    "2026-05-01": "노동절",
    "2026-05-05": "어린이날",
    "2026-05-24": "부처님오신날",
    "2026-05-25": "대체공휴일",
    "2026-06-03": "전국동시지방선거",
    "2026-06-06": "현충일",
    "2026-07-17": "제헌절",
    "2026-08-15": "광복절",
    "2026-08-17": "대체공휴일",
    "2026-09-24": "추석 연휴",
    "2026-09-25": "추석",
    "2026-09-26": "추석 연휴",
    "2026-10-03": "개천절",
    "2026-10-05": "대체공휴일",
    "2026-10-09": "한글날",
    "2026-12-25": "성탄절",
    // 2027
    "2027-01-01": "신정",
    "2027-02-06": "설날 연휴",
    "2027-02-07": "설날",
    "2027-02-08": "설날 연휴",
    "2027-02-09": "대체공휴일",
    "2027-03-01": "삼일절",
    "2027-05-01": "노동절",
    "2027-05-03": "대체공휴일",
    "2027-05-05": "어린이날",
    "2027-05-13": "부처님오신날",
    "2027-06-06": "현충일",
    "2027-07-17": "제헌절",
    "2027-07-19": "대체공휴일",
    "2027-08-15": "광복절",
    "2027-08-16": "대체공휴일",
    "2027-09-14": "추석 연휴",
    "2027-09-15": "추석",
    "2027-09-16": "추석 연휴",
    "2027-10-03": "개천절",
    "2027-10-04": "대체공휴일",
    "2027-10-09": "한글날",
    "2027-10-11": "대체공휴일",
    "2027-12-25": "성탄절",
    "2027-12-27": "대체공휴일",
    // 2028
    "2028-01-01": "신정",
    "2028-01-26": "설날 연휴",
    "2028-01-27": "설날",
    "2028-01-28": "설날 연휴",
    "2028-03-01": "삼일절",
    "2028-04-12": "국회의원선거",
    "2028-05-01": "노동절",
    "2028-05-02": "부처님오신날",
    "2028-05-05": "어린이날",
    "2028-06-06": "현충일",
    "2028-07-17": "제헌절",
    "2028-08-15": "광복절",
    "2028-10-02": "추석 연휴",
    "2028-10-03": "추석·개천절",
    "2028-10-04": "추석 연휴",
    "2028-10-05": "대체공휴일",
    "2028-10-09": "한글날",
    "2028-12-25": "성탄절"
  };
  function holidayName(ds) {
    const extra = state.settings.extraHolidays || {};
    return extra[ds] || BASE[ds] || "";
  }
  function isOff(d) {
    const dt = typeof d === "string" ? parseDate(d) : d;
    if (!dt) return false;
    const w = dt.getDay();
    return w === 0 || w === 6 || !!holidayName(ymd(dt));
  }
  function addWorkdays(d, n) {
    let x = typeof d === "string" ? parseDate(d) : new Date(d);
    const step = n < 0 ? -1 : 1;
    let left = Math.abs(n);
    while (left > 0) {
      x = addDays(x, step);
      if (!isOff(x)) left--;
    }
    return x;
  }
  function toWorkday(d, dir = -1) {
    let x = typeof d === "string" ? parseDate(d) : new Date(d);
    let guard = 0;
    while (isOff(x) && guard++ < 20) x = addDays(x, dir);
    return x;
  }
  function workdaysBetween(a, b) {
    let x = parseDate(a), y = parseDate(b);
    if (!x || !y) return 0;
    let sign = 1;
    if (y < x) {
      [x, y] = [y, x];
      sign = -1;
    }
    let n = 0;
    for (let d = addDays(x, 1); d <= y; d = addDays(d, 1)) if (!isOff(d)) n++;
    return n * sign;
  }
  var HOLIDAY_YEARS = "2025~2028";

  // js/views/desk.js
  var nav2 = () => {
  };
  function setDeskNavigator(fn) {
    nav2 = fn;
  }
  var PRIOS = ["긴급", "높음", "보통", "낮음"];
  var PR = { 긴급: 0, 높음: 1, 보통: 2, 낮음: 3 };
  var TIMES = [""].concat(Array.from({ length: 48 }, (_, i) => String(Math.floor(i / 2)).padStart(2, "0") + ":" + (i % 2 ? "30" : "00")));
  var timeOpts = (v) => TIMES.map((t2) => "<option" + (t2 === v ? " selected" : "") + ' value="' + t2 + '">' + (t2 || "시간 없음") + "</option>").join("");
  var prioOpts = (v) => PRIOS.map((p) => "<option" + (p === v ? " selected" : "") + ">" + p + "</option>").join("");
  var live = (a) => a.filter((x) => !x.done && !x.hidden);
  var lastSnooze = null;
  function snooze(it, days, toDate) {
    const base2 = parseDate(it.date) || /* @__PURE__ */ new Date();
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const from = base2 < today ? today : base2;
    let nd = toDate ? parseDate(toDate) : addDays(from, days);
    if (!toDate && days === 1) nd = toWorkday(nd, 1);
    if (!nd) return;
    lastSnooze = { it, date: it.date, end: it.end_date };
    const shift = Math.round((nd - base2) / 864e5);
    it.date = ymd(nd);
    if (it.end_date) {
      const e = parseDate(it.end_date);
      if (e) it.end_date = ymd(addDays(e, shift));
    }
    for (const k of ["deadlines", "schedules", "tasks"]) for (const x of state[k]) if (x !== it && (x.link_id === it.id || it.link_id && x.id === it.link_id)) x.date = it.date;
    save("snooze");
    toast(clip(it.title, 20) + " → " + dateLabel(it.date) + "로 미뤘습니다 (Ctrl+Z 되돌리기)", 3500);
  }
  function undoSnooze() {
    if (!lastSnooze) return false;
    const { it, date, end } = lastSnooze;
    it.date = date;
    it.end_date = end;
    lastSnooze = null;
    save("snooze");
    toast("미루기를 되돌렸습니다.");
    return true;
  }
  async function pickSnoozeDate(it) {
    const body = h('<div><div class="row gap wrap snz">' + [["모레", 2], ["3일 뒤", 3], ["다음 주 월요일", "mon"], ["다음 달 1일", "m1"]].map(([l, v]) => '<button class="btn sm" data-v="' + v + '">' + l + "</button>").join("") + '</div><label class="lbl">날짜 고르기</label><input type="date" class="inp"></div>');
    $("input", body).value = it.date || todayStr();
    const r = await openModal({
      title: "언제로 미룰까요?",
      body,
      buttons: [{ label: "취소", value: null }, { label: "이 날짜로", kind: "primary", onClick: (b) => ({ to: $("input", b).value }) }],
      onOpen: (b, close) => $$("[data-v]", b).forEach((x) => x.onclick = () => close({ v: x.dataset.v }))
    });
    if (!r) return;
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    if (r.to) return snooze(it, 0, r.to);
    if (r.v === "mon") return snooze(it, 0, ymd(addDays(today, 7 - (today.getDay() + 6) % 7)));
    if (r.v === "m1") return snooze(it, 0, ymd(new Date(today.getFullYear(), today.getMonth() + 1, 1)));
    snooze(it, +r.v);
  }
  async function showDetail(it, kind) {
    const linked = [...state.deadlines, ...state.schedules, ...state.tasks].find((x) => x !== it && (x.link_id === it.id || it.link_id && x.id === it.link_id));
    const rows = [
      ["종류", kind + (it.done ? " · ✅ 완료" : "")],
      ["날짜", it.date ? dateLabel(it.date) + (it.end_date ? " ~ " + dateLabel(it.end_date) : "") + "  " + ddayText(it.date) : ""],
      ["시간", it.time],
      ["장소", it.place],
      ["중요도", it.prio && it.prio !== "보통" ? it.prio : ""],
      ["반복", it.repeat],
      ["연결", linked ? (state.deadlines.includes(linked) ? "마감" : state.schedules.includes(linked) ? "일정" : "업무") + " · " + linked.title : ""],
      ["등록", it.ts]
    ].filter((r2) => r2[1]);
    const body = h(`<div class="detail">
    <div class="dt-meta">${rows.map(([k, v]) => "<span>" + esc(k) + "</span><b>" + esc(v) + "</b>").join("")}</div>
    <div class="dt-body">${it.body ? esc(splitBody(it.body).memo) + (splitBody(it.body).raw ? '<details class="dt-raw"><summary>📄 받은 글 전체 보기</summary><div>' + esc(splitBody(it.body).raw) + "</div></details>" : "") : '<span class="muted">내용 없음 — [고치기]에서 넣을 수 있어요.</span>'}</div>
    <div class="thumbs big" data-th></div>
  </div>`);
    if ((it.images || []).length) loadThumbs($("[data-th]", body), it.images);
    const live2 = !it.done && kind !== "메모";
    const r = await openModal({
      title: it.title || "(제목 없음)",
      body,
      wide: true,
      buttons: [
        ...it.body ? [{ label: "내용 복사", onClick: async () => {
          await copyText(splitBody(it.body).memo);
          toast("핵심 내용을 복사했습니다.");
          return false;
        } }] : [],
        ...live2 ? [{ label: "내일로", value: "s1" }, { label: "+1주", value: "s7" }] : [],
        ...kind !== "메모" ? [{ label: it.done ? "완료 취소" : "✓ 완료", value: "done" }] : [],
        { label: "✎ 고치기", kind: "primary", value: "edit" }
      ]
    });
    if (r === "edit") editItem(kind, it);
    if (r === "done") toggleDone(it, kind);
    if (r === "s1") snooze(it, 1);
    if (r === "s7") snooze(it, 7);
  }
  window.addEventListener("desk:open", (e) => {
    const f = findIt(e.detail);
    if (f) showDetail(f.item, f.kind);
  });
  function findIt(id) {
    for (const [k, key] of [["마감", "deadlines"], ["일정", "schedules"], ["업무", "tasks"], ["메모", "memos"]]) {
      const it = state[key].find((x) => x.id === id);
      if (it) return { kind: k, item: it };
    }
    return null;
  }
  function itemCard(it, kind, opt = {}) {
    const t2 = todayStr();
    const over = !it.done && it.date && it.date < t2 && kind !== "일정" && kind !== "메모";
    const dd = it.date && kind !== "메모" ? ddayText(it.date) : "";
    const meta = [it.date ? dateLabel(it.date) + (it.end_date ? "~" + dateLabel(it.end_date) : "") : "", it.time, it.place, it.repeat ? "🔁" + it.repeat : "", it.submit || ""].filter(Boolean).join(" · ");
    const el = h('<div class="item p' + (PR[it.prio] ?? 2) + (it.done ? " done" : "") + (over ? " over" : "") + (kind === "메모" ? " memo" : "") + '"><div class="item-in"><button class="chk" title="완료">' + (it.done ? "✓" : "") + '</button><div class="item-main"><div class="item-title"></div><div class="item-meta"></div>' + (it.body && opt.body !== false ? '<div class="item-body"></div>' : "") + '<div class="thumbs"></div></div><div class="item-side">' + (dd ? '<span class="dd' + (over ? " red" : dd === "D-DAY" ? " today" : "") + '">' + dd + "</span>" : "") + (it.prio && it.prio !== "보통" && kind !== "메모" ? '<span class="pr">' + it.prio + "</span>" : "") + (!it.done && kind !== "메모" ? '<span class="snz-btns"><button class="btn xs" data-s1 title="내일로 미루기">내일</button><button class="btn xs" data-s7 title="1주 뒤로 미루기">+1주</button><button class="btn xs" data-sx title="날짜 골라 미루기">⋯</button></span>' : "") + '<button class="icon-btn" data-e title="고치기">✎</button><button class="icon-btn" data-d title="지우기">🗑</button></div></div></div>');
    $(".item-title", el).textContent = it.title || "(제목 없음)";
    $(".item-meta", el).textContent = [kind && opt.showKind ? kind : "", meta].filter(Boolean).join(" · ");
    if (it.body && opt.body !== false) $(".item-body", el).textContent = clip(splitBody(it.body).memo, 160);
    $(".chk", el).onclick = () => toggleDone(it, kind);
    $("[data-e]", el).onclick = () => editItem(kind, it);
    const tt = $(".item-title", el);
    tt.classList.add("clickable");
    tt.title = "눌러서 자세히 보기";
    tt.onclick = () => showDetail(it, kind);
    const mt = $(".item-meta", el);
    if (mt) {
      mt.classList.add("clickable");
      mt.onclick = () => showDetail(it, kind);
    }
    if ($("[data-s1]", el)) {
      $("[data-s1]", el).onclick = () => snooze(it, 1);
      $("[data-s7]", el).onclick = () => snooze(it, 7);
      $("[data-sx]", el).onclick = () => pickSnoozeDate(it);
    }
    $("[data-d]", el).onclick = async () => {
      if (await confirmBox("“" + clip(it.title, 30) + "”을(를) 지울까요? (휴지통에 " + TRASH_DAYS + "일 보관)", "지우기", true)) {
        trashItem(it);
        toast("휴지통으로 옮겼습니다. " + TRASH_DAYS + "일 안에 되살릴 수 있어요.", 3500);
      }
    };
    if ((it.images || []).length) loadThumbs($(".thumbs", el), it.images);
    return el;
  }
  var thumbUrls = /* @__PURE__ */ new Map();
  function thumbUrl(n) {
    if (!thumbUrls.has(n)) thumbUrls.set(n, imgGet(n).then((b) => b ? URL.createObjectURL(b) : "").catch(() => ""));
    return thumbUrls.get(n);
  }
  async function loadThumbs(box, names) {
    for (const n of names.slice(0, 6)) {
      const u = await thumbUrl(n);
      if (!u) continue;
      const im = document.createElement("img");
      im.src = u;
      im.onclick = () => openModal({ title: "이미지", wide: true, body: '<img style="max-width:100%" src="' + im.src + '">' });
      box.appendChild(im);
    }
  }
  function nextDate(s, rule) {
    const d = parseDate(s);
    if (!d) return "";
    if (rule === "매일") return ymd(addDays(d, 1));
    if (rule === "매주") return ymd(addDays(d, 7));
    if (rule === "매월") {
      const n = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), 28));
      const last = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
      n.setDate(Math.min(d.getDate(), last));
      return ymd(n);
    }
    if (rule === "매년") return ymd(new Date(d.getFullYear() + 1, d.getMonth(), d.getDate()));
    return "";
  }
  function toggleDone(it, kind) {
    it.done = !it.done;
    if (it.done) it.doneAt = (/* @__PURE__ */ new Date()).toISOString();
    else {
      delete it.doneAt;
      delete it.autoDone;
    }
    if (it.done && it.repeat && it.date) {
      const nd = nextDate(it.date, it.repeat);
      if (nd && makeNext(it, kind, nd)) toast("다음 회차(" + dateLabel(nd) + ")를 만들었습니다.");
    }
    save("done");
  }
  function editItem(kind, it, preset) {
    const isNew = !it;
    const v = it || { title: "", body: "", date: "", time: "", end_date: "", place: "", prio: "보통", repeat: "", ...preset || {} };
    const sp = isNew ? { memo: v.body || "", raw: "" } : splitBody(v.body);
    const body = h(`<div class="form">
    <div class="row gap"><label class="lbl inline">종류</label><select class="inp" data-k>${["마감", "일정", "업무", "메모"].map((k) => "<option" + (k === kind ? " selected" : "") + ">" + k + "</option>").join("")}</select>
    <label class="lbl inline">중요도</label><select class="inp" data-prio>${prioOpts(v.prio || "보통")}</select></div>
    <label class="lbl">제목</label><input class="inp" data-title>
    <div class="two"><div><label class="lbl">날짜</label><input type="date" class="inp" data-date></div><div><label class="lbl">시간</label><select class="inp" data-time>${timeOpts(v.time || "")}</select></div></div>
    <div class="two"><div><label class="lbl">종료일(기간 일정)</label><input type="date" class="inp" data-end></div><div><label class="lbl">반복</label><select class="inp" data-rep>${["", "매일", "매주", "매월", "매년"].map((r) => "<option" + (r === (v.repeat || "") ? " selected" : "") + ' value="' + r + '">' + (r || "반복 없음") + "</option>").join("")}</select></div></div>
    <label class="lbl">장소</label><input class="inp" data-place>
    <label class="lbl">내용</label><textarea class="inp" rows="6" data-body></textarea>
    ${sp.raw ? '<details class="dt-raw small"><summary>📄 받은 글 전체 보기</summary><div>' + esc(sp.raw) + "</div></details>" : ""}
    ${isNew ? '<label class="small"><input type="checkbox" data-alsodl> 일정이면 같은 날 마감도 함께 만들기</label>' : ""}
  </div>`);
    $("[data-title]", body).value = v.title || "";
    $("[data-date]", body).value = v.date || "";
    $("[data-end]", body).value = v.end_date || "";
    $("[data-place]", body).value = v.place || "";
    $("[data-body]", body).value = sp.memo;
    return openModal({
      title: isNew ? "새 항목" : "고치기",
      body,
      wide: true,
      buttons: [{ label: "취소", value: null }, {
        label: isNew ? "등록" : "저장",
        kind: "primary",
        onClick: (b) => {
          const k2 = $("[data-k]", b).value;
          const data = {
            title: $("[data-title]", b).value.trim() || clip(firstLine($("[data-body]", b).value), 50),
            body: $("[data-body]", b).value + (sp.raw ? "\n\n" + RAW_MARK + "\n" + sp.raw : ""),
            date: $("[data-date]", b).value,
            time: $("[data-time]", b).value,
            end_date: $("[data-end]", b).value,
            place: $("[data-place]", b).value.trim(),
            prio: $("[data-prio]", b).value,
            repeat: $("[data-rep]", b).value
          };
          if (!data.title) {
            toast("제목을 넣어 주세요.");
            return false;
          }
          if (data.end_date && data.date && data.end_date < data.date) {
            toast("종료일이 시작일보다 빠릅니다.");
            return false;
          }
          if (isNew) {
            const it2 = addItem(k2, data);
            const also = $("[data-alsodl]", b);
            if (also && also.checked && k2 === "일정" && data.date) {
              const dl = addItem("마감", { ...data, time: data.time || "18:00", link_id: it2.id });
              it2.link_id = dl.id;
            }
            toast(k2 + " 등록: " + clip(data.title, 30));
          } else if (k2 !== kind) {
            removeItem(it);
            addItem(k2, { ...it, ...data, id: it.id });
            toast(k2 + "(으)로 옮겼습니다.");
          } else {
            Object.assign(it, data);
            save("edit");
            toast("저장했습니다.");
          }
          return true;
        }
      }]
    });
  }
  var AI_SCHEMA = {
    type: "OBJECT",
    properties: {
      items: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            kind: { type: "STRING", enum: ["마감", "일정", "업무", "메모"] },
            title: { type: "STRING" },
            date: { type: "STRING" },
            end_date: { type: "STRING" },
            time: { type: "STRING" },
            place: { type: "STRING" },
            prio: { type: "STRING", enum: PRIOS },
            memo: { type: "STRING" }
          },
          required: ["kind", "title", "date", "memo"]
        }
      }
    },
    required: ["items"]
  };
  var AI_SYS = () => "너는 교육청·학교 행정 업무 비서다. 붙여넣은 공문·메신저 글에서 사용자가 챙겨야 할 것을 뽑는다. 마감: 제출·회신·보고 기한이 있는 일. 일정: 회의·행사·출장·연수처럼 그 시각에 가야 하는 일. 업무: 날짜 없는 할 일이나 준비할 일. 메모: 나머지 참고 내용. 오늘은 " + todayStr() + "(" + "일월화수목금토"[(/* @__PURE__ */ new Date()).getDay()] + `)이다. 날짜는 YYYY-MM-DD, 시간은 HH:MM(24시간). 연도가 없으면 가장 가까운 앞날로 본다. '관련: 부서-1234(2026. 9. 1.)' 같은 문서번호 속 날짜는 기한이 아니다. 제목은 25자 안팎의 명사형(예: 2027 운영계획 제출). 한 글에 할 일이 여러 개면 나눈다. 마감에 시간이 없으면 18:00. 없는 값은 빈 문자열. 긴급·필수·즉시 같은 말이 있으면 prio를 긴급/높음으로. 장소는 건물·방 이름만(날짜·시간 빼고). 참석 대상 명단·인사말·연락처는 항목으로 만들지 않는다. 공문 하나로 여러 서식을 같은 날까지 내면 한 건으로 묶고, 제목은 무엇을 내는지로 쓴다('제출기한/방법' 같은 항목 이름을 제목으로 쓰지 않는다). 조사 대상 기간(예: 2026.3.1.~2027.2.28.)은 일정이 아니다. memo에는 그 일을 할 때 꼭 필요한 내용만 1~4줄로 짧게 정리한다(대상, 제출 서식, 준비물, 유의 사항 등. 줄마다 "- "로 시작). 글을 통째로 옮기지 않는다. title·date·place에 이미 있는 내용은 되풀이하지 않는다. 결과는 {"items":[...]} JSON만 쓴다.
[예시] 글: "* 일시 및 장소: 2026. 12. 8.(화) 10:00~15:00, 부산아시아드시티 1층 누리움홀 ** 10시까지 참석자 등록" → [{"kind":"일정","title":"하반기 시민감사관 워크숍","date":"2026-12-08","time":"10:00","end_date":"","place":"부산아시아드시티 1층 누리움홀","prio":"보통"}] / 글: "운영계획을 12. 18.(금)까지 업무관리시스템으로 제출, 붙임 서식 작성" → [{"kind":"마감","title":"운영계획 제출(업무관리시스템)","date":"2026-12-18","time":"18:00",...}]`;
  function rowEl(r) {
    const el = h(`<div class="pc-row"><input type="checkbox" class="pc-on" checked>
    <select class="inp sm pc-k">${["마감", "일정", "업무", "메모"].map((k) => "<option" + (k === r.kind ? " selected" : "") + ">" + k + "</option>").join("")}</select>
    <input class="inp sm pc-t" placeholder="제목"><input type="date" class="inp sm pc-d"><span class="pc-to">~</span><input type="date" class="inp sm pc-e" title="끝나는 날"><select class="inp sm pc-tm">${timeOpts(r.time || "")}</select>
    <input class="inp sm pc-p" placeholder="장소"><select class="inp sm pc-pr">${prioOpts(r.prio || "보통")}</select></div>`);
    $(".pc-t", el).value = r.title || "";
    $(".pc-d", el).value = r.date || "";
    $(".pc-p", el).value = r.place || "";
    if (r.time && !TIMES.includes(r.time)) $(".pc-tm", el).appendChild(h('<option selected value="' + esc(r.time) + '">' + esc(r.time) + "</option>"));
    $(".pc-e", el).value = r.end_date || "";
    const showEnd = () => el.classList.toggle("one-day", $(".pc-k", el).value !== "일정" && !$(".pc-e", el).value);
    $(".pc-k", el).addEventListener("change", showEnd);
    showEnd();
    el._memo = r.memo || "";
    if (el._memo) el.appendChild(h('<div class="pc-memo small muted">' + esc(el._memo) + "</div>"));
    return el;
  }
  // 공문에서 제출 방법·담당자·연락처 뽑기(없으면 빈 글)
  function submitInfo(t) {
    t = String(t || "");
    const bits = [];
    const hows = [[/업무\s*관리\s*시스템|K-?에듀파인|에듀파인\s*(?:문서|공문)?\s*(?:으로)?\s*(?:회신|제출|보고)/, "업무관리시스템"], [/공문\s*(?:으로\s*)?(?:회신|제출|보고)/, "공문 회신"], [/구글\s*(?:폼|설문)|설문\s*(?:링크|조사\s*(?:링크|참여))|forms\.gle|docs\.google\.com\/forms/i, "온라인 설문"], [/업무\s*포털\s*메신저|메신저(?:로)?\s*(?:제출|회신|송부)/, "메신저"], [/전자\s*우편|이메일|e-?mail|메일(?:로)?\s*(?:제출|회신|송부|발송)/i, "메일"], [/팩스|FAX/i, "팩스"], [/전자\s*문서(?:로)?\s*(?:제출|회신|발송)/, "전자문서"], [/(?:나이스|NEIS)\)?\s*(?:에|로|으로)?\s*(?:직접\s*)?(?:제출|입력|등록|신청)/i, "나이스"], [/방문\s*제출|직접\s*제출/, "방문 제출"], [/우편\s*(?:제출|발송)|등기/, "우편"]];
    for (const [re, name] of hows) if (re.test(t) && !bits.includes(name)) bits.push(name);
    const out = [];
    if (bits.length) out.push("📮 " + bits.slice(0, 2).join("·"));
    const who = t.match(/(?:담당\s*자?|문의(?:\s*처)?|연락\s*처)\s*[:：)\]]?\s*(?:[가-힣]+(?:과|팀|센터)\s*)?([가-힣]{2,4})\s*(장학관|장학사|주무관|사무관|연구사|연구관|교사|팀장|과장|선생님)/);
    if (who) out.push("👤 " + who[1] + " " + who[2]);
    const tel = t.match(/(?:☎|전화|연락처|tel|TEL|Tel|\()?\s*(0\d{1,2})[-.)\s]\s?(\d{3,4})[-.\s](\d{4})/);
    if (tel) out.push("☎ " + tel[1] + "-" + tel[2] + "-" + tel[3]);
    const mail = t.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/);
    if (mail) out.push("✉ " + mail[0]);
    const url = t.match(/https?:\/\/(?:forms\.gle|docs\.google\.com\/forms|naver\.me|bit\.ly|is\.gd|v\.gd)[\w\-./?=&%#~+:]*/i);
    if (url) out.push("🔗 " + url[0].replace(/[)\].,]+$/, ""));
    return out.join(" · ");
  }
  async function pasteClassify(text2) {
    text2 = String(text2 || "").trim();
    if (!text2) return;
    const local = analyzeMany(text2);
    const subInfo = submitInfo(text2);
    const useAI = hasKey();
    let touched = false, busy = false;
    const body = h(`<div class="pc">
    <div class="pc-status small" data-st>${useAI ? "✨ AI가 정리하는 중…" : "⚠ 이 브라우저에는 AI 키가 없어서 AI 없이 나눈 결과입니다. 고친 뒤 [등록]을 누르세요."}</div>
    <div class="pc-list" data-list></div>
    <div class="row gap" style="margin:6px 0"><label class="small" style="flex:0 0 auto">제출·담당</label><input class="inp sm" data-sub style="flex:1" placeholder="제출 방법 · 담당자 · 연락처 (등록하는 항목에 함께 적어 둠)"></div>
    <div class="row gap"><button class="btn sm" data-add>＋ 줄 추가</button><span class="grow"></span><button class="btn sm" data-ai hidden>AI 결과로 바꾸기</button></div>
    <div class="muted small" style="text-align:right">빌드 ${APP.build}</div><details class="small"><summary>붙여넣은 글 보기</summary><pre class="pre scroll small">${esc(text2)}</pre></details>
    ${useAI ? "" : '<p class="muted small">💡 [설정 → AI]에 Gemini API 키를 넣으면 붙여 넣자마자 AI가 여러 건으로 나눠 정리해 줍니다.</p>'}
  </div>`);
    const list2 = $("[data-list]", body);
    $("[data-sub]", body).value = subInfo;
    const fill = (rows2) => {
      list2.innerHTML = "";
      rows2.forEach((r) => list2.appendChild(rowEl(r)));
      touched = false;
    };
    fill(local);
    list2.addEventListener("input", () => {
      touched = true;
    });
    $("[data-add]", body).onclick = () => {
      list2.appendChild(rowEl({ kind: "업무", title: "" }));
      touched = true;
    };
    const result = openModal({
      title: "📥 붙여넣은 글 등록",
      body,
      wide: true,
      buttons: [{ label: "취소", value: null }, {
        label: "등록",
        kind: "primary",
        onClick: (b) => {
          if (busy && !touched) {
            toast("✨ AI가 아직 정리하고 있어요. 다 되면 눌러 주세요. 바로 넣으려면 [그만두고 이대로 등록]을 누르세요.", 4e3);
            return false;
          }
          const rows2 = $$(".pc-row", b).filter((r) => $(".pc-on", r).checked).map((r) => ({
            kind: $(".pc-k", r).value,
            title: $(".pc-t", r).value.trim(),
            date: $(".pc-d", r).value,
            time: $(".pc-tm", r).value,
            place: $(".pc-p", r).value.trim(),
            prio: $(".pc-pr", r).value,
            end_date: $(".pc-e", r).value > $(".pc-d", r).value ? $(".pc-e", r).value : "",
            memo: r._memo || "",
            submit: ($("[data-sub]", b).value || "").trim()
          })).filter((r) => r.title);
          if (!rows2.length) {
            toast("등록할 항목을 골라 주세요.");
            return false;
          }
          return rows2;
        }
      }]
    });
    const st = $("[data-st]", body);
    const runAI = () => {
      busy = true;
      const table2 = {};
      const readItems = (t3) => {
        t3 = String(t3 || "").replace(/^\s*```(?:json)?|```\s*$/g, "").trim();
        for (const c of [t3, t3.slice(t3.search(/[[{]/), Math.max(t3.lastIndexOf("}"), t3.lastIndexOf("]")) + 1)]) {
          try {
            const j = JSON.parse(c), a = Array.isArray(j) ? j : Array.isArray(j.items) ? j.items : j.title ? [j] : null;
            if (a) return a.filter((x) => x && x.title);
          } catch (e) {
          }
        }
        return null;
      };
      const ctl = new AbortController();
      const t0 = Date.now();
      let note = "Gemini에 보내는 중";
      const tick2 = () => {
        if (!body.isConnected) {
          clearInterval(iv);
          ctl.abort();
          return;
        }
        st.innerHTML = "✨ AI가 정리하는 중… <b>" + Math.round((Date.now() - t0) / 1e3) + "초</b> · " + esc(note) + ' <button class="btn xs" data-stop>그만두고 이대로 등록</button>';
        const stop = $("[data-stop]", st);
        if (stop) stop.onclick = () => ctl.abort();
      };
      const iv = setInterval(tick2, 1e3);
      tick2();
      const done = (html) => {
        busy = false;
        clearInterval(iv);
        st.innerHTML = html;
        const re = $("[data-retry]", st);
        if (re) re.onclick = runAI;
      };
      generate({ system: AI_SYS(), contents: [{ role: "user", parts: [textPart(maskKeep(text2.slice(0, 8e3), table2))] }], json: true, schema: AI_SCHEMA, temperature: 0.1, maxTokens: 4096, signal: ctl.signal, timeoutMs: 15e3, quick: true, check: (r) => !!readItems(r.text), onNote: (m) => {
        note = m;
      } }).then((r) => {
        let items = readItems(r.text) || [];
        items = items.map((x) => ({ ...x, kind: ["마감", "일정", "업무", "메모"].includes(x.kind) ? x.kind : "업무", title: unmask(x.title, table2), memo: unmask(x.memo || "", table2).slice(0, 600), place: unmask(x.place || "", table2), date: /^\d{4}-\d{2}-\d{2}$/.test(x.date || "") ? x.date : "", time: /^\d{2}:\d{2}$/.test(x.time || "") ? x.time : "" }));
        const km = keyLines(text2);
        items = applyYearFix(items.map((x) => ({ ...x, memo: x.memo.trim() || km })), text2);
        if (!body.isConnected) return;
        const sec = Math.round((Date.now() - t0) / 1e3);
        if (!items.length) return done('AI가 뽑을 항목을 찾지 못해 규칙으로 읽은 결과를 그대로 둡니다. <button class="btn xs" data-retry>다시 시도</button>');
        const apply = () => {
          fill(items);
          done("✅ AI가 <b>" + items.length + "건</b>으로 정리했습니다(" + sec + "초). 확인 후 [등록]을 누르세요.");
          $("[data-ai]", body).hidden = true;
        };
        if (touched) {
          done("✨ AI 결과(" + items.length + "건)가 왔습니다. 고치던 내용을 바꾸려면 [AI 결과로 바꾸기]를 누르세요.");
          const btn = $("[data-ai]", body);
          btn.hidden = false;
          btn.onclick = apply;
        } else apply();
      }).catch((e) => {
        if (!body.isConnected) return;
        done((e.kind === "cancel" ? "⏹ AI 정리를 그만뒀습니다." : "⚠ AI 정리 실패: " + esc(e.message)) + ' AI 없이 나눈 결과예요. 고친 뒤 등록하거나 <button class="btn xs" data-retry>다시 시도</button>');
      });
    };
    if (useAI) runAI();
    const rows = await result;
    if (!rows) return;
    for (const r of rows) addItem(r.kind, { ...r, time: r.time || (r.kind === "마감" && r.date ? "18:00" : ""), memo: void 0, body: r.memo ? r.memo + "\n\n" + RAW_MARK + "\n" + text2 : text2 });
    toast(rows.length + "건 등록했습니다: " + rows.map((r) => r.kind).join("·"));
  }
  var eduDraw = null;
  window.addEventListener("desk:edufine", () => {
    if (eduDraw) eduDraw();
  });
  function renderHome(el) {
    const t2 = todayStr(), now = /* @__PURE__ */ new Date();
    const overdue = live(state.deadlines.concat(state.tasks)).filter((x) => x.date && x.date < t2);
    const todaySc = live(state.schedules).filter((x) => x.date === t2 || x.end_date && x.date <= t2 && t2 <= x.end_date).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
    const upSc = live(state.schedules).filter((x) => {
      const d = parseDate(x.date);
      return d && x.date > t2 && diffDays(d, now) <= 7;
    }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const week = live(state.deadlines).filter((x) => {
      const d = parseDate(x.date);
      return d && diffDays(d, now) >= 0 && diffDays(d, now) <= 7;
    }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const tasks = live(state.tasks).filter((x) => !x.date || x.date >= t2).sort((a, b) => (PR[a.prio] ?? 2) - (PR[b.prio] ?? 2));
    const todayList = [];
    for (const [kind, arr] of [["일정", state.schedules], ["마감", state.deadlines], ["업무", state.tasks]]) {
      for (const x of arr) {
        if (x.hidden) continue;
        let ok;
        if (kind === "일정") ok = x.date === t2 || x.end_date && x.date <= t2 && t2 <= x.end_date;
        else ok = x.date && (x.date === t2 || x.date < t2 && !x.done) || !x.date && ["긴급", "높음"].includes(x.prio) && !x.done;
        if (ok) todayList.push([kind, x]);
      }
    }
    todayList.sort((a, b) => a[1].done - b[1].done || ((a[1].date === t2) - (b[1].date === t2)) * -1 || (a[1].time || "99").localeCompare(b[1].time || "99") || (PR[a[1].prio] ?? 2) - (PR[b[1].prio] ?? 2));
    const tmr = ymd(addDays(now, 1));
    const tmrN = [...state.schedules, ...state.deadlines, ...state.tasks].filter((x) => !x.done && !x.hidden && x.date === tmr).length;
    const doneN = todayList.filter((e) => e[1].done).length;
    const nm = (state.settings.userName || "").trim();
    const hol = holidayName(t2);
    const hi = now.getHours() < 11 ? "좋은 아침이에요" : now.getHours() < 17 ? "좋은 오후예요" : "오늘도 수고 많으셨어요";
    el.innerHTML = "";
    const page = h(`<div class="page home">
    <div class="hero"><button class="daypage${hol || now.getDay() === 0 ? " sun" : now.getDay() === 6 ? " sat" : ""}" data-daypage title="일정(달력) 열기"><span class="dp-top">${now.getFullYear()}년 ${now.getMonth() + 1}월</span><span class="dp-day">${now.getDate()}</span><span class="dp-wd">${weekdayKo(now)}요일${hol ? " · " + esc(hol) : ""}</span></button>
      <div class="hero-main"><div class="hero-date">${hi}</div>
      <h2>${esc(nm ? nm + " " + (state.settings.userCall || "선생님") : "오늘")}, 무엇부터 할까요?</h2>
      <div class="stats"><button data-stat="schedule" title="일정(달력)으로 가기"><b>${todaySc.length}</b>오늘 일정</button><button data-stat="deadline" title="마감 목록으로 가기"><b>${week.length}</b>7일 안 마감</button><button data-stat="task" title="업무 목록으로 가기"><b>${tasks.length}</b>할 일</button><button data-stat="over" class="${overdue.length ? "red" : ""}" title="기한 지난 일 보기"><b>${overdue.length}</b>기한 지남</button><button data-stat="edu" class="edu" hidden title="에듀파인 열기"><b>0</b>에듀파인 결재</button></div></div>
      <div class="hero-links pc-only">
        <button class="tile" data-go="gongmun"><span>📄</span><b>공문 작업실</b><small>AI 작성·수정·점검</small></button>
        <button class="tile" data-go="files"><span>🧰</span><b>파일 도구</b><small>용량 줄이기·PDF·합치기</small></button>
        <button class="tile" data-tidy title="등록한 폴더에 흩어진 파일을 종류별 폴더로 한 번에 정리"><span>🧹</span><b>폴더 정리</b><small>흩어진 파일 한 번에</small></button>
        <button class="tile" data-go="yeobi"><span>🚗</span><b>여비정산</b><small>출장문서 생성기</small></button>
        <button class="tile" data-go="qr"><span>🔳</span><b>QR · 짧은 주소</b><small>긴 링크 줄이기·QR</small></button>
      </div></div>
    <div class="card today-card"><div class="row between wrap gap"><h3>🔥 오늘 할 일 <span class="pill today-pill">${todayList.length - doneN}건 남음 · ${doneN}/${todayList.length} 완료 · 내일 ${tmrN}건</span></h3>
      <div class="progress"><i style="width:${todayList.length ? Math.round(doneN / todayList.length * 100) : 0}%"></i></div></div><div data-l="today"></div></div>
    <div class="card paste-card"><div class="row between"><h3>📥 붙여넣어 등록</h3><span class="muted small">공문·메신저 글을 붙여 넣으면 마감/일정/업무로 정리합니다 (Ctrl+Enter)</span></div>
      <textarea class="inp" rows="3" data-paste placeholder="예) 2027학년도 학교운동부 운영계획을 12. 18.(금)까지 업무관리시스템으로 제출하여 주시기 바랍니다."></textarea>
      <div class="row gap"><button class="btn primary" data-go-paste>정리해서 등록</button><button class="btn" data-new>＋ 직접 추가</button></div></div>
    <div class="grid2">
      <div class="card"><h3>📅 다가오는 일정 <small class="muted">내일부터 7일</small></h3><div data-l="sc"></div></div>
      <div class="card"><h3>⏰ 7일 안 마감</h3><div data-l="dl"></div></div>
      <div class="card"><h3>☑ 할 일</h3><div data-l="tk"></div></div>
      <div class="card"><h3>📝 최근 메모</h3><div data-l="ov"></div></div>
    </div>
    ${lySoon().length ? `<div class="card ly-soon"><div class="row between"><h3>🗂 작년 이맘때 한 일 <small class="muted">앞으로 3주 · 올해 아직 없음</small></h3><button class="btn sm" data-go="lastyear">모두 보기</button></div>${lySoon().slice(0, 6).map((r) => `<div class="ly-row" data-ly="${r.id}"><span class="pill">${r.kind}</span><div class="ly-main"><b>${esc(r.nextTitle || r.title)}</b><div class="muted small">작년 ${esc(r.date.slice(5).replace("-", ". "))}. → 올해 ${esc(r.next.slice(5).replace("-", ". "))}.</div></div><button class="btn sm primary" data-ly-add>＋ 올해로</button></div>`).join("")}</div>` : ""}
    <div class="card"><h3>🤖 AI 바로가기</h3><div class="ai-links">${AI_SITES.map((s) => '<a class="ai-link" style="--c:' + s.color + '" href="' + s.url + '" target="_blank" rel="noopener"><b>' + s.name + "</b><small>새 탭에서 열기</small></a>").join("")}</div></div>
  </div>`);
    el.appendChild(page);
    const fill = (key, arr, kind, empty) => {
      const box = $("[data-l=" + key + "]", page);
      if (!arr.length) {
        box.innerHTML = '<p class="muted small">' + empty + "</p>";
        return;
      }
      arr.slice(0, 8).forEach((x) => box.appendChild(itemCard(x, typeof kind === "function" ? kind(x) : kind, { body: false, showKind: typeof kind === "function" })));
      if (arr.length > 8) box.appendChild(h('<p class="muted small">외 ' + (arr.length - 8) + "건</p>"));
    };
    const tbox = $("[data-l=today]", page);
    if (!todayList.length) tbox.appendChild(emptyState("coffee", "오늘 챙길 일이 없어요", "아래에 공문·메신저 글을 붙여 넣거나 [＋ 빠른 등록]으로 할 일을 더하세요."));
    todayList.forEach(([k, x]) => tbox.appendChild(itemCard(x, k, { body: false, showKind: true })));
    fill("sc", upSc, "일정", "다가오는 일정이 없습니다.");
    fill("dl", week, "마감", "7일 안 마감이 없습니다.");
    fill("tk", tasks.filter((x) => !todayList.some((e) => e[1] === x)), "업무", "할 일이 없습니다.");
    fill("ov", live(state.memos).sort((a, b) => b.pinned - a.pinned || String(b.ts).localeCompare(String(a.ts))).slice(0, 4), "메모", "메모가 없습니다.");
    $$("[data-go]", page).forEach((b) => b.onclick = () => nav2(b.dataset.go));
    $("[data-daypage]", page).onclick = () => nav2("schedule");
    $("[data-tidy]", page).onclick = () => quickTidy();
    notifyBar(page);
    const eduBtn = $("[data-stat=edu]", page);
    const drawEdu = () => {
      const e = eduState(), c = e && !e.stale && e.counts;
      eduBtn.hidden = !c;
      if (!c) return;
      eduBtn.classList.toggle("red", !!c.urgent);
      eduBtn.innerHTML = "<b>" + (c.approval ?? c.progress ?? 0) + "</b>" + (c.approval != null ? "에듀파인 결재" + (c.urgent ? " (긴급 " + c.urgent + ")" : "") : "에듀파인 문서진행");
      eduBtn.title = "에듀파인 열기 · 문서진행 " + (c.progress || 0) + " · 발송대기 " + (c.outbox || 0) + " · 메일 " + (c.mail || 0);
    };
    drawEdu();
    eduDraw = () => {
      if (page.isConnected) drawEdu();
    };
    $$("[data-stat]", page).forEach((b) => b.onclick = () => {
      const k = b.dataset.stat;
      if (k === "edu") return window.open("https://klef.pen.go.kr/", "_blank", "noopener");
      if (k !== "over") return nav2(k);
      if (!overdue.length) return toast("기한 지난 일이 없어요 👍");
      showList("⚠ 기한 지난 일 " + overdue.length + "건", overdue.sort((a, b2) => a.date.localeCompare(b2.date)).map((x) => [state.deadlines.includes(x) ? "마감" : "업무", x]));
    });
    const ta = $("[data-paste]", page);
    const go2 = () => {
      if (ta.value.trim()) {
        pasteClassify(ta.value);
        ta.value = "";
      }
    };
    $("[data-go-paste]", page).onclick = go2;
    $$("[data-ly-add]", page).forEach((b) => b.onclick = () => {
      const r = (state.lastYear && state.lastYear.items || []).find((x) => x.id === b.closest("[data-ly]").dataset.ly);
      if (!r) return;
      lyAdd(r);
      toast("＋ " + (r.nextTitle || r.title) + " → " + r.next.slice(5).replace("-", ". ") + ".");
      renderHome(el);
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) go2();
    });
    $("[data-new]", page).onclick = () => editItem("업무", null);
  }
  function showList(title, pairs) {
    const body = h('<div class="list-modal"></div>');
    const draw = () => {
      body.innerHTML = "";
      const live2 = pairs.filter(([, x]) => !x.done);
      if (!live2.length) {
        body.innerHTML = '<p class="muted">모두 처리했어요 👍</p>';
        return;
      }
      live2.forEach(([k, x]) => body.appendChild(itemCard(x, k, { body: false, showKind: true })));
    };
    draw();
    const off = onChange(() => setTimeout(draw, 0));
    openModal({ title, body, wide: true, buttons: [{ label: "닫기", value: null }] }).then(off);
  }
  var listFilter = { 마감: { show: "open", q: "" }, 업무: { show: "open", q: "" } };
  function renderList(el, kind) {
    const f = listFilter[kind];
    const arr = state[KIND_KEY[kind]];
    el.innerHTML = "";
    const page = h(`<div class="page"><div class="page-head"><h2>${kind === "마감" ? "⏰ 마감" : "☑ 업무"}</h2></div>
    <div class="card addbar"><input class="inp grow" data-t placeholder="${kind === "마감" ? "제출할 것 (예: 운영계획 제출)" : "할 일 (예: 강사수당 품의)"}">
      <input type="date" class="inp" data-d><select class="inp" data-tm>${timeOpts(kind === "마감" ? "18:00" : "")}</select><select class="inp" data-p>${prioOpts("보통")}</select><button class="btn primary" data-add>추가</button></div>
    <div class="row gap filt"><div class="seg">${[["open", "진행"], ["done", "완료"], ["all", "전체"]].map(([k, l]) => '<button data-s="' + k + '" class="' + (f.show === k ? "on" : "") + '">' + l + "</button>").join("")}</div>
      <input class="inp" data-q placeholder="검색" value="${esc(f.q)}"><span class="grow"></span><button class="btn sm" data-clean>완료 항목 정리</button></div>
    <div data-list></div></div>`);
    el.appendChild(page);
    const add = () => {
      const t2 = $("[data-t]", page).value.trim();
      if (!t2) return;
      addItem(kind, { title: t2, date: $("[data-d]", page).value, time: $("[data-tm]", page).value, prio: $("[data-p]", page).value });
      toast(kind + " 등록: " + clip(t2, 30));
    };
    $("[data-add]", page).onclick = add;
    $("[data-t]", page).addEventListener("keydown", (e) => {
      if (e.key === "Enter") add();
    });
    $$("[data-s]", page).forEach((b) => b.onclick = () => {
      f.show = b.dataset.s;
      renderList(el, kind);
    });
    const q2 = $("[data-q]", page);
    q2.oninput = () => {
      f.q = q2.value;
      draw();
    };
    $("[data-clean]", page).onclick = async () => {
      const n = arr.filter((x) => x.done).length;
      if (!n) return toast("완료 항목이 없습니다.");
      if (await confirmBox("완료된 " + kind + " " + n + "건을 지울까요? (휴지통에 " + TRASH_DAYS + "일 보관)", "지우기", true)) {
        arr.filter((x) => x.done).forEach((x) => trashPut(KIND_KEY[kind], x));
        state[KIND_KEY[kind]] = arr.filter((x) => !x.done);
        save("clean");
        toast(n + "건을 휴지통으로 옮겼습니다.");
      }
    };
    const draw = () => {
      const box = $("[data-list]", page);
      box.innerHTML = "";
      let list2 = arr.filter((x) => !x.hidden && (f.show === "all" || (f.show === "done" ? x.done : !x.done)));
      if (f.q.trim()) list2 = list2.filter((x) => (x.title + " " + x.body + " " + x.place).includes(f.q.trim()));
      list2.sort((a, b) => a.done - b.done || ((a.date || "9999") + (a.time || "99")).localeCompare((b.date || "9999") + (b.time || "99")) || (PR[a.prio] ?? 2) - (PR[b.prio] ?? 2));
      if (!list2.length) box.appendChild(f.q.trim() ? emptyState("search", "찾은 것이 없어요", "다른 낱말로 찾아보세요.") : f.show === "done" ? emptyState("note", "완료한 " + kind + "이(가) 아직 없어요", "끝낸 일에 ✓를 누르면 여기에 모입니다.") : emptyState("ok", kind === "마감" ? "진행 중인 마감이 없어요" : "남은 할 일이 없어요", "위 칸에 적고 [추가]를 누르거나, 홈에서 공문을 붙여 넣으면 저절로 등록됩니다."));
      list2.forEach((x) => box.appendChild(itemCard(x, kind)));
    };
    draw();
  }
  var calMonth = null;
  var calSel = null;
  var isPhone = () => document.body.classList.contains("phone") || window.innerWidth < 700;
  function calView() {
    try {
      return localStorage.getItem("ad_cal_view") || (isPhone() ? "list" : "month");
    } catch (e) {
      return "month";
    }
  }
  function showDay(ds, items, el) {
    const body = h('<div class="list-modal"></div>');
    const draw = () => {
      body.innerHTML = "";
      const its = dayItems(ds);
      if (!its.length) body.innerHTML = '<p class="muted">이 날은 항목이 없어요.</p>';
      its.forEach(([k, x, g]) => body.appendChild(g ? ghostRow(x, k) : itemCard(x, k, { showKind: true, body: false })));
    };
    draw();
    const off = onChange(() => setTimeout(draw, 0));
    openModal({
      title: "📅 " + dateLabel(ds) + (ds === todayStr() ? " (오늘)" : ""),
      body,
      wide: true,
      buttons: [{ label: "+ 이 날 일정 추가", onClick: () => {
        editItem("일정", null, { date: ds });
        return false;
      } }, { label: "닫기", value: null }]
    }).then(off);
  }
  function dayMap(from, to) {
    const byDay = {};
    const put = (ds, x, k, ghost) => {
      (byDay[ds] = byDay[ds] || []).push(ghost ? [k, x, true] : [k, x]);
    };
    for (const x of state.schedules) {
      if (x.hidden) continue;
      if (x.end_date && x.end_date > x.date) {
        let d = parseDate(x.date);
        const e = parseDate(x.end_date);
        let n = 0;
        while (d <= e && n++ < 62) {
          put(ymd(d), x, "일정");
          d = addDays(d, 1);
        }
      } else if (x.date) put(x.date, x, "일정");
    }
    for (const x of state.deadlines) if (x.date && !x.hidden) put(x.date, x, "마감");
    for (const x of state.tasks) if (x.date && !x.hidden) put(x.date, x, "업무");
    if (from && to) {
      for (const [k, arr] of [["일정", state.schedules], ["마감", state.deadlines], ["업무", state.tasks]]) {
        for (const x of arr) {
          if (x.hidden || x.done || !x.repeat || !x.date) continue;
          let d = x.date, n = 0;
          while (n++ < 400) {
            d = nextDate(d, x.repeat);
            if (!d || d > to) break;
            if (d >= from && !arr.some((y) => y !== x && y.date === d && y.title === x.title)) put(d, x, k, true);
          }
        }
      }
    }
    for (const k in byDay) byDay[k].sort((a, b) => (a[1].done ? 1 : 0) - (b[1].done ? 1 : 0) || (a[1].time || "99").localeCompare(b[1].time || "99"));
    return byDay;
  }
  function dayItems(ds) {
    return dayMap(ds, ds)[ds] || [];
  }
  function renderAgenda(box, y, m) {
    const mo = y + "-" + String(m + 1).padStart(2, "0");
    const byDay = dayMap(mo + "-01", mo + "-31"), t2 = todayStr();
    const days = Object.keys(byDay).filter((d) => d.startsWith(mo)).sort();
    box.innerHTML = "";
    if (!days.length) {
      box.innerHTML = '<p class="muted card">이 달에는 등록된 항목이 없어요.</p>';
      return;
    }
    let todayEl = null;
    for (const ds of days) {
      const its = byDay[ds];
      const allDone = its.every(([, x]) => x.done);
      const hn = holidayName(ds);
      const g = h('<div class="ag-day' + (ds === t2 ? " today" : "") + (ds < t2 ? " past" : "") + '"><div class="ag-h"><b>' + esc(dateLabel(ds)) + "</b>" + (ds === t2 ? ' <span class="pill">오늘</span>' : "") + (hn ? ' <span class="hol-n">' + esc(hn) + "</span>" : "") + ' <span class="muted small">' + its.length + "건" + (allDone ? " · 모두 완료" : "") + "</span></div></div>");
      its.forEach(([k, x, gh]) => g.appendChild(gh ? ghostRow(x, k) : itemCard(x, k, { showKind: true, body: false })));
      if (ds < t2 && allDone) g.classList.add("fold");
      g.querySelector(".ag-h").onclick = () => g.classList.toggle("fold");
      box.appendChild(g);
      if (!todayEl && ds >= t2) todayEl = g;
    }
    if (todayEl) setTimeout(() => todayEl.scrollIntoView({ block: "start", behavior: "smooth" }), 60);
  }
  function renderSchedule(el) {
    const now = /* @__PURE__ */ new Date();
    if (!calMonth) calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (!calSel) calSel = todayStr();
    el.innerHTML = "";
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const page = h(`<div class="page"><div class="page-head row between"><h2>📅 일정</h2>
    <div class="row gap"><button class="btn sm" data-prev>◀</button><b class="cal-title">${y}년 ${m + 1}월</b><button class="btn sm" data-next>▶</button><button class="btn sm" data-today>오늘</button><button class="btn sm" data-view>${calView() === "list" ? "🗓 달력" : "☰ 목록"}</button><button class="btn sm" data-ics title="구글·네이버 캘린더로 가져갈 파일(.ics)">⬇ 캘린더 파일</button><button class="btn sm" data-print>인쇄</button></div></div>
    <div class="cal-wrap"><div class="cal">${"일월화수목금토".split("").map((d, i) => '<div class="cal-h' + (i === 0 ? " sun" : i === 6 ? " sat" : "") + '">' + d + "</div>").join("")}</div>
    <div class="cal-side card"><h3 data-seltitle></h3>
      <div class="addbar col"><input class="inp" data-t placeholder="일정 제목 (예: 학교체육 협의회)"><div class="row gap"><select class="inp" data-tm>${timeOpts("")}</select><input class="inp grow" data-pl placeholder="장소"></div>
      <div class="row gap wrap"><label class="small"><input type="checkbox" data-dl> 마감도 등록</label><span class="grow"></span><button class="btn sm" data-more>자세히</button><button class="btn primary sm" data-add>추가</button></div></div>
      <div data-day></div></div></div></div>`);
    el.appendChild(page);
    $("[data-view]", page).onclick = () => {
      try {
        localStorage.setItem("ad_cal_view", calView() === "list" ? "month" : "list");
      } catch (e) {
      }
      renderSchedule(el);
    };
    const listMode = calView() === "list";
    page.classList.toggle("cal-list", listMode);
    if (listMode) {
      $(".cal", page).replaceWith(h('<div class="agenda" data-agenda></div>'));
      renderAgenda($("[data-agenda]", page), y, m);
    }
    const cal = $(".cal", page);
    const first = new Date(y, m, 1);
    const start2 = addDays(first, -first.getDay());
    const t2 = todayStr();
    const byDay = dayMap(ymd(start2), ymd(addDays(start2, 41)));
    for (let i = 0; i < (listMode ? 0 : 42); i++) {
      const d = addDays(start2, i), ds = ymd(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const items = byDay[ds] || [];
      const hn = holidayName(ds);
      const cell2 = h('<div class="cal-d' + (d.getMonth() !== m ? " out" : "") + (ds === t2 ? " today" : "") + (ds === calSel ? " sel" : "") + (d.getDay() === 0 || hn ? " sun" : d.getDay() === 6 ? " sat" : "") + '"><span class="n">' + d.getDate() + "</span>" + (hn ? '<span class="hol-n">' + esc(hn) + "</span>" : "") + "</div>");
      const phone = isPhone();
      items.slice(0, 4).forEach(([k, x, gh]) => {
        const ev = h('<div class="ev k-' + k + (x.done ? " done" : "") + (gh ? " ghost" : "") + '" title="' + esc((gh ? "🔁 " + x.repeat + " 예정 · " : "") + (x.time ? x.time + " " : "") + x.title) + '">' + (x.time ? '<span class="ev-t">' + esc(x.time) + "</span> " : "") + '<span class="ev-n">' + esc(x.title) + "</span></div>");
        ev.onclick = (e) => {
          e.stopPropagation();
          calSel = ds;
          if (phone) showDay(ds);
          else showDetail(x, k);
        };
        cell2.appendChild(ev);
      });
      if (items.length > 4) cell2.appendChild(h('<div class="ev more">+' + (items.length - 4) + "</div>"));
      cell2.onclick = () => {
        calSel = ds;
        if (phone) {
          $$(".cal-d.sel", page).forEach((c) => c.classList.remove("sel"));
          cell2.classList.add("sel");
          showDay(ds);
        } else renderSchedule(el);
      };
      cell2.ondblclick = () => editItem("일정", null, { date: ds });
      cal.appendChild(cell2);
    }
    $("[data-seltitle]", page).textContent = dateLabel(calSel) + " " + (calSel === t2 ? "(오늘)" : "");
    const day = $("[data-day]", page);
    const its = dayItems(calSel);
    if (!its.length) day.innerHTML = '<p class="muted small">이 날 항목이 없습니다. 위에서 추가하거나 달력 날짜를 두 번 누르세요.</p>';
    its.forEach(([k, x, gh]) => day.appendChild(gh ? ghostRow(x, k) : itemCard(x, k, { showKind: true, body: false })));
    $("[data-prev]", page).onclick = () => {
      calMonth = new Date(y, m - 1, 1);
      renderSchedule(el);
    };
    $("[data-next]", page).onclick = () => {
      calMonth = new Date(y, m + 1, 1);
      renderSchedule(el);
    };
    $("[data-today]", page).onclick = () => {
      calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
      calSel = t2;
      renderSchedule(el);
    };
    $("[data-print]", page).onclick = () => window.print();
    $("[data-ics]", page).onclick = () => exportIcs(y, m);
    const add = () => {
      const ti = $("[data-t]", page).value.trim();
      if (!ti) return;
      const sc = addItem("일정", { title: ti, date: calSel, time: $("[data-tm]", page).value, place: $("[data-pl]", page).value.trim() });
      if ($("[data-dl]", page).checked) {
        const dl = addItem("마감", { title: ti, date: calSel, time: sc.time || "18:00", place: sc.place, link_id: sc.id });
        sc.link_id = dl.id;
        save("link");
      }
      toast("일정 등록: " + clip(ti, 30));
    };
    $("[data-add]", page).onclick = add;
    $("[data-t]", page).addEventListener("keydown", (e) => {
      if (e.key === "Enter") add();
    });
    $("[data-more]", page).onclick = () => editItem("일정", null, { date: calSel, title: $("[data-t]", page).value });
  }
  var memoImgs = [];
  registerHook("toMemo", async (files2) => {
    const names = [];
    for (const f of files2) names.push(await saveImage(f));
    addItem("메모", { title: "사진 메모 " + names.length + "장", images: names });
    toast("메모로 저장했습니다.");
    nav2("memo");
  });
  async function saveImage(file) {
    const r = await shrinkImage(file, 1600, 0.85, false);
    const name = "img_web_" + newId("m");
    await imgPut(name, r.blob);
    return name;
  }
  function renderMemo(el) {
    el.innerHTML = "";
    const page = h(`<div class="page"><div class="page-head"><h2>📝 메모</h2></div>
    <div class="card"><input class="inp" data-t placeholder="제목 (비우면 첫 줄)"><textarea class="inp" rows="4" data-b placeholder="메모 내용 · 이미지는 Ctrl+V 또는 끌어 놓기"></textarea>
      <div class="thumbs" data-th></div><div class="row gap"><button class="btn sm" data-img>🖼 이미지</button><span class="grow"></span><button class="btn" data-sort title="받은 메시지·공문을 마감·일정·업무로 나눠 등록">✨ 일정·마감으로 정리</button><button class="btn primary" data-add>그대로 메모 저장</button></div></div>
    <div class="row gap filt"><input class="inp" data-q placeholder="검색"></div><div data-list class="memo-grid"></div></div>`);
    el.appendChild(page);
    const th = $("[data-th]", page);
    const drawTh = async () => {
      th.innerHTML = "";
      for (const n of memoImgs) {
        const u = await thumbUrl(n);
        if (!u) continue;
        const w = h('<span class="th"><img><button class="icon-btn">✕</button></span>');
        $("img", w).src = u;
        $("button", w).onclick = () => {
          memoImgs = memoImgs.filter((x) => x !== n);
          imgDel(n);
          drawTh();
        };
        th.appendChild(w);
      }
    };
    const addImgs = async (fs) => {
      for (const f of fs) if ((f.type || "").startsWith("image/")) memoImgs.push(await saveImage(f));
      drawTh();
    };
    const b = $("[data-b]", page);
    b.addEventListener("paste", (e) => {
      const fs = Array.from(e.clipboardData.files || []);
      if (fs.length) {
        e.preventDefault();
        addImgs(fs);
      }
    });
    b.addEventListener("drop", (e) => {
      const fs = Array.from(e.dataTransfer.files || []);
      if (fs.length) {
        e.preventDefault();
        e.stopPropagation();
        addImgs(fs);
      }
    });
    $("[data-img]", page).onclick = async () => addImgs(await pickFiles("image/*"));
    $("[data-sort]", page).onclick = () => {
      if (!b.value.trim()) return toast("정리할 글을 먼저 넣어 주세요.");
      pasteClassify(b.value);
      b.value = "";
    };
    $("[data-add]", page).onclick = () => {
      const body = b.value.trim();
      const title = $("[data-t]", page).value.trim() || clip(firstLine(body), 50) || (memoImgs.length ? "사진 메모 " + memoImgs.length + "장" : "");
      if (!title) return;
      addItem("메모", { title, body, images: memoImgs.slice(), pinned: false });
      memoImgs = [];
      toast("메모 저장");
    };
    drawTh();
    const draw = () => {
      const box = $("[data-list]", page);
      box.innerHTML = "";
      const q2 = $("[data-q]", page).value.trim();
      const list2 = state.memos.filter((x) => !q2 || (x.title + x.body).includes(q2)).sort((a, b2) => b2.pinned - a.pinned || String(b2.ts).localeCompare(String(a.ts)));
      if (!list2.length) box.appendChild(q2 ? emptyState("search", "찾은 메모가 없어요", "다른 낱말로 찾아보세요.") : emptyState("note", "메모가 없어요", "위 칸에 적어 두세요. 캡처한 그림은 Ctrl+V로 바로 붙습니다."));
      for (const x of list2) {
        const c = itemCard(x, "메모");
        const pin = h('<button class="icon-btn" title="고정">' + (x.pinned ? "📌" : "📍") + "</button>");
        pin.onclick = () => {
          x.pinned = !x.pinned;
          save("pin");
        };
        const cp = h('<button class="icon-btn" title="복사">⧉</button>');
        cp.onclick = async () => {
          await copyText(x.body || x.title);
          toast("복사했습니다.");
        };
        $(".item-side", c).prepend(pin, cp);
        if (x.body) {
          const bodyEl = $(".item-body", c);
          bodyEl.textContent = x.body;
          if (x.body.length > 220 || x.body.split("\n").length > 6) {
            bodyEl.classList.add("fold");
            const more = h('<button class="btn xs more-btn">더 보기 ▾</button>');
            more.onclick = () => {
              const open = bodyEl.classList.toggle("fold");
              more.textContent = open ? "더 보기 ▾" : "접기 ▴";
            };
            bodyEl.after(more);
          }
        }
        box.appendChild(c);
      }
    };
    $("[data-q]", page).oninput = draw;
    draw();
  }
  function renderSnippets(el) {
    el.innerHTML = "";
    const page = h(`<div class="page"><div class="page-head"><h2>📌 자주 쓰는 문구</h2><p class="muted">누르면 바로 복사됩니다.</p></div>
    <div class="card"><input class="inp" data-t placeholder="이름 (예: 협조 끝맺음)"><textarea class="inp" rows="3" data-b placeholder="문구"></textarea><div class="row"><span class="grow"></span><button class="btn primary" data-add>저장</button></div></div>
    <div class="row gap filt"><input class="inp" data-q placeholder="검색"></div><div data-list class="snip-grid"></div></div>`);
    el.appendChild(page);
    $("[data-add]", page).onclick = () => {
      const body = $("[data-b]", page).value.trim();
      if (!body) return;
      state.snippets.push({ id: newId("sn"), title: $("[data-t]", page).value.trim() || clip(body, 30), body, pinned: false, used: 0, ts: nowStamp() });
      save("snip");
      toast("문구 저장");
    };
    const draw = () => {
      const box = $("[data-list]", page);
      box.innerHTML = "";
      const q2 = $("[data-q]", page).value.trim();
      const list2 = state.snippets.filter((x) => !q2 || (x.title + x.body).includes(q2)).sort((a, b) => b.pinned - a.pinned || (b.used || 0) - (a.used || 0));
      if (!list2.length) box.appendChild(q2 ? emptyState("search", "찾은 문구가 없어요", "다른 낱말로 찾아보세요.") : emptyState("point", "자주 쓰는 문구가 없어요", "공문 끝맺음·붙임 표기처럼 자주 쓰는 글을 저장해 두면 누를 때마다 복사됩니다."));
      for (const x of list2) {
        const c = h('<div class="snip"><div class="snip-t"></div><div class="snip-b"></div><div class="row gap"><small class="muted">' + (x.used || 0) + '회</small><span class="grow"></span><button class="icon-btn" data-p>' + (x.pinned ? "📌" : "📍") + '</button><button class="icon-btn" data-e>✎</button><button class="icon-btn" data-d>🗑</button></div></div>');
        $(".snip-t", c).textContent = x.title;
        $(".snip-b", c).textContent = x.body;
        c.onclick = async (e) => {
          if (e.target.closest("button")) return;
          await copyText(x.body);
          x.used = (x.used || 0) + 1;
          save("snip-use");
          toast("복사: " + clip(x.title, 20));
        };
        $("[data-p]", c).onclick = () => {
          x.pinned = !x.pinned;
          save("snip");
        };
        $("[data-d]", c).onclick = async () => {
          if (await confirmBox("이 문구를 지울까요? (휴지통에 " + TRASH_DAYS + "일 보관)", "지우기", true)) trashFrom("snippets", x);
        };
        $("[data-e]", c).onclick = async () => {
          const bd = h('<div class="form"><label class="lbl">이름</label><input class="inp" data-t><label class="lbl">문구</label><textarea class="inp" rows="6" data-b></textarea></div>');
          $("[data-t]", bd).value = x.title;
          $("[data-b]", bd).value = x.body;
          const r = await openModal({ title: "문구 고치기", body: bd, buttons: [{ label: "취소", value: null }, { label: "저장", kind: "primary", onClick: (b) => ({ t: $("[data-t]", b).value, b: $("[data-b]", b).value }) }] });
          if (r) {
            x.title = r.t;
            x.body = r.b;
            save("snip");
          }
        };
        box.appendChild(c);
      }
    };
    $("[data-q]", page).oninput = draw;
    draw();
  }
  var CF = [["name", "이름"], ["org", "기관"], ["dept", "부서"], ["rank", "직위"], ["mobile", "휴대전화"], ["office", "사무실"], ["email", "이메일"], ["addr", "주소"], ["memo", "비고"]];
  var ALIAS = {
    name: ["이름", "성명", "담당자", "성함", "name"],
    org: ["기관", "학교", "소속", "기관명", "학교명"],
    dept: ["부서", "과", "팀", "부서명"],
    rank: ["직위", "직급", "직책"],
    mobile: ["휴대전화", "휴대폰", "핸드폰", "휴대", "연락처", "mobile"],
    office: ["사무실", "전화", "내선", "직통", "유선"],
    email: ["이메일", "메일", "email", "전자우편"],
    addr: ["주소"],
    memo: ["비고", "메모"]
  };
  function matchHeader(n) {
    const k = String(n || "").replace(/\s+/g, "").toLowerCase();
    for (const [f, al] of Object.entries(ALIAS)) if (al.some((a) => k === a.toLowerCase())) return f;
    for (const [f, al] of Object.entries(ALIAS)) if (al.some((a) => k.includes(a.toLowerCase()))) return f;
    return null;
  }
  function parseTable(text2) {
    const sep = text2.includes("	") ? "	" : ",";
    const rows = text2.replace(/\r/g, "").split("\n").filter((l) => l.trim()).map((l) => {
      if (sep === "	") return l.split("	");
      const out = [];
      let cur2 = "", q2 = false;
      for (const ch of l) {
        if (ch === '"') q2 = !q2;
        else if (ch === "," && !q2) {
          out.push(cur2);
          cur2 = "";
        } else cur2 += ch;
      }
      out.push(cur2);
      return out;
    });
    if (!rows.length) return [];
    const map = rows[0].map(matchHeader);
    if (!map.some(Boolean)) return [];
    return rows.slice(1).map((r) => {
      const c = { id: newId("ct"), fav: false };
      CF.forEach(([k]) => c[k] = "");
      map.forEach((f, i) => {
        if (f && r[i] != null) c[f] = (c[f] ? c[f] + " " : "") + r[i].trim();
      });
      return c;
    }).filter((c) => c.name || c.mobile || c.office);
  }
  function renderContacts(el) {
    el.innerHTML = "";
    const page = h(`<div class="page"><div class="page-head"><h2>👥 연락처</h2></div>
    <div class="row gap filt"><input class="inp grow" data-q placeholder="이름·기관·부서·번호 검색"><button class="btn primary" data-add>＋ 추가</button><button class="btn" data-imp>엑셀 붙여넣기·CSV 불러오기</button><button class="btn" data-exp>CSV 내보내기</button></div>
    <div class="card tablewrap"><table class="tbl"><thead><tr><th>★</th>${CF.slice(0, 7).map(([, l]) => "<th>" + l + "</th>").join("")}<th></th></tr></thead><tbody></tbody></table></div></div>`);
    el.appendChild(page);
    const draw = () => {
      const q2 = $("[data-q]", page).value.trim();
      const tb = $("tbody", page);
      tb.innerHTML = "";
      const list2 = state.contacts.filter((c) => !q2 || CF.some(([k]) => String(c[k] || "").includes(q2))).sort((a, b) => b.fav - a.fav || String(a.name).localeCompare(String(b.name), "ko"));
      for (const c of list2) {
        const tr = h('<tr><td><button class="icon-btn">' + (c.fav ? "★" : "☆") + "</button></td>" + CF.slice(0, 7).map(([k]) => '<td class="' + (["mobile", "office", "email"].includes(k) ? "cp" : "") + '" data-k="' + k + '">' + esc(c[k] || "") + "</td>").join("") + '<td><button class="icon-btn" data-e>✎</button><button class="icon-btn" data-d>🗑</button></td></tr>');
        $("button", tr).onclick = () => {
          c.fav = !c.fav;
          save("ct");
        };
        $$(".cp", tr).forEach((td) => td.onclick = async () => {
          if (td.textContent) {
            await copyText(td.textContent);
            toast("복사: " + td.textContent);
          }
        });
        $("[data-e]", tr).onclick = () => editContact(c);
        $("[data-d]", tr).onclick = async () => {
          if (await confirmBox(c.name + " 연락처를 지울까요? (휴지통에 " + TRASH_DAYS + "일 보관)", "지우기", true)) trashFrom("contacts", c);
        };
        tb.appendChild(tr);
      }
      if (!list2.length) tb.innerHTML = '<tr><td colspan="9" class="muted empty">연락처가 없습니다.</td></tr>';
    };
    $("[data-q]", page).oninput = draw;
    $("[data-add]", page).onclick = () => editContact(null);
    $("[data-exp]", page).onclick = () => {
      const rows = [CF.map((x) => x[1])].concat(state.contacts.map((c) => CF.map(([k]) => '"' + String(c[k] || "").replace(/"/g, '""') + '"')));
      download(new Blob(["\uFEFF" + rows.map((r) => r.join(",")).join("\r\n")], { type: "text/csv" }), "연락처_" + todayStr() + ".csv");
    };
    $("[data-imp]", page).onclick = async () => {
      const bd = h('<div><p class="muted small">엑셀에서 머리줄(이름·기관·부서·휴대전화…)까지 포함해 복사한 뒤 아래에 붙여 넣거나, CSV 파일을 고르세요.</p><textarea class="inp" rows="8" style="width:100%"></textarea><button class="btn sm">CSV 파일 고르기</button></div>');
      $("button", bd).onclick = async () => {
        const f = await pickFiles(".csv,.txt", false);
        if (f[0]) {
          let t2 = await f[0].text();
          if (t2.includes("�")) t2 = new TextDecoder("euc-kr").decode(await f[0].arrayBuffer());
          $("textarea", bd).value = t2;
        }
      };
      const txt = await openModal({ title: "연락처 불러오기", body: bd, wide: true, buttons: [{ label: "취소", value: null }, { label: "불러오기", kind: "primary", onClick: (b) => $("textarea", b).value }] });
      if (!txt) return;
      const rows = parseTable(txt);
      if (!rows.length) return toast("머리줄(이름·전화 등)을 찾지 못했습니다.", 4e3);
      state.contacts.push(...rows);
      save("ct");
      toast(rows.length + "명 불러왔습니다.");
    };
    draw();
  }
  async function editContact(c) {
    const bd = h('<div class="form grid2f">' + CF.map(([k, l]) => '<div><label class="lbl">' + l + '</label><input class="inp" data-k="' + k + '"></div>').join("") + "</div>");
    CF.forEach(([k]) => $("[data-k=" + k + "]", bd).value = c ? c[k] || "" : "");
    const r = await openModal({ title: c ? "연락처 고치기" : "연락처 추가", body: bd, wide: true, buttons: [{ label: "취소", value: null }, { label: "저장", kind: "primary", onClick: (b) => Object.fromEntries(CF.map(([k]) => [k, $("[data-k=" + k + "]", b).value.trim()])) }] });
    if (!r) return;
    if (!r.name && !r.mobile && !r.office) return toast("이름이나 번호를 넣어 주세요.");
    if (c) Object.assign(c, r);
    else state.contacts.push({ id: newId("ct"), fav: false, ...r });
    save("ct");
  }
  var YEOBI_URL = "https://heatlove-1.github.io/yeobi-app/";
  var yeobiPrefill = null;
  // 일정에서 바로 여비: 날짜·시간·장소·제목을 여비 앱 주소에 실어 보냄(여비 앱이 받아서 채움)
  function openYeobi(it) {
    yeobiPrefill = it ? { date: it.date || "", time: it.time || "", dest: it.place || "", title: it.title || "" } : null;
    go("yeobi");
  }
  function renderYeobi(el) {
    el.innerHTML = "";
    let src = YEOBI_URL, note = "";
    if (yeobiPrefill) {
      const q = new URLSearchParams({ from: "ad", ...yeobiPrefill });
      src = YEOBI_URL + "?" + q.toString();
      note = '<p class="small" style="margin:4px 0 0">📅 <b>' + esc(yeobiPrefill.title || "") + "</b> " + esc([yeobiPrefill.date, yeobiPrefill.time, yeobiPrefill.dest].filter(Boolean).join(" · ")) + " 일정으로 채워 열었어요.</p>";
      yeobiPrefill = null;
    }
    const page = h(`<div class="page yeobi"><div class="page-head row between"><div><h2>🚗 여비정산 · 출장문서 생성기</h2><p class="muted small">아래 화면에서 바로 쓰거나, 새 탭으로 크게 여세요. (데이터는 여비정산 앱 쪽에 따로 저장됩니다)</p>${note}</div>
    <a class="btn primary" href="${src}" target="_blank" rel="noopener">새 탭에서 열기 ↗</a></div>
    <iframe class="yeobi-frame" src="${src}" title="여비정산 출장문서 생성기" loading="lazy" allow="clipboard-write"></iframe></div>`);
    el.appendChild(page);
  }

  // js/views/gongmun.js
  init_util();
  init_store();

  // js/gongmun-rules.js
  var NOTATION_RULES = `[표기 규칙(행정업무운영편람)]
- 항목 부호는 1. → 가. → 1) → 가) → (1) → (가) → ① → ㉮ 순서로 쓰고, 아래 단계는 윗단계 글자 위치에서 두 칸씩 들여 쓴다. 같은 단계의 항목이 하나뿐이면 부호를 붙이지 않는다. 한 항목 안의 단순 나열은 '-', 덧붙이는 설명은 '※'로 쓴다.
- 날짜는 '2026. 10. 23.(금)', 시간은 24시간제 '17:00', 시간 범위는 '10:00~14:00'으로 쓴다. 요일은 실제 달력과 맞아야 한다.
- 금액은 '금1,234,000원(금일백이십삼만사천원)'처럼 쓴다. 표나 산식 안의 금액은 숫자만 써도 된다. 산출 내역은 '20,000원x90명=1,800,000원'처럼 쓴다.
- 붙임이 있으면 '붙임  1. 문서명 1부.' 형식으로 쓰고(하나뿐이면 번호 없이 '붙임  문서명 1부.'), 붙임 마지막 줄 끝에 두 칸을 띄우고 '끝.'을 쓴다. 붙임이 없으면 본문 마지막 줄 끝에 '  끝.'을 쓴다.
- 표가 필요하면 각 행을 세로줄(|)로 구분해 쓴다.
- 마크다운 기호(별표, 샵, 코드블록)는 쓰지 않는다.
- '본 공문은 ○○에서 …까지 발송' 같은 발송 범위 문구는 프로그램이 자동으로 덧붙이므로 쓰지 않는다.
- ${MASK_NOTE}`;
  var BASE_RULE = `사용자가 제공한 사실만 쓴다. 없는 문서번호·날짜·예산·인원·법령·연락처는 만들지 말고 [확인 필요: 무엇]으로 표시한다.
한국어 공문서 문체로 간결하고 공식적으로 쓰고, 마크다운 기호는 쓰지 않는다. 숫자와 예산은 임의로 바꾸지 않는다.
'해당 없음'으로 적힌 항목(일시·장소·대상 등)은 문서에 쓰지 않는다.
${MASK_NOTE}`;
  var SOURCE_RULES = `[자료 사용 규칙]
- '담을 내용'은 작성자가 직접 적은 사실이므로 가장 우선한다. 참고 자료와 다르면 '담을 내용'을 따른다.
- 참고 자료(첨부 파일·붙여넣은 글·캡처)끼리 내용이 다르면 임의로 고르지 말고 [확인 필요: 무엇]으로 표시한다.
- '형식 참고' 글은 구성과 문체만 본다. 그 안의 날짜·기한·금액·대상·이름·문서번호는 지난 문서의 것이므로 쓰지 않는다.
- 자료에 없는 문서번호·날짜·금액·인원·연락처는 만들지 않는다.`;
  var SYSTEM_WRITE = "너는 대한민국 시·도교육청과 학교의 공문(기안문), 내부결재, 에듀파인 품의, 계획서·보고서, 가정통신문, 회의록 작성 전문가다. 입력된 사실만으로 실제 행정문서처럼 명확하고 간결하게 작성한다. 입력·자료에 없는 문서번호·날짜·금액·인원·법령·연락처는 만들지 않고 [확인 필요: 무엇]으로 표시한다.\n" + NOTATION_RULES;
  var KINDS = [
    { key: "cover", icon: "📄", label: "공문(기안문)", desc: "내부결재·학교 발송·협조·외부 기관·상급기관 제출" },
    { key: "edufine", icon: "💳", label: "에듀파인 품의", desc: "지출품의·수당 지급·예산 교부 표지공문" },
    { key: "plan", icon: "🗂", label: "계획(안)", desc: "운영 계획·행사·연수·공모사업 계획서" },
    { key: "report", icon: "📊", label: "결과 보고서", desc: "계획 대비 실적·예산 집행·성과와 환류" },
    { key: "notice", icon: "🏠", label: "가정통신문", desc: "학부모 안내·동의서·회신 요청" },
    { key: "minutes", icon: "🗒", label: "회의록", desc: "협의회·위원회 회의 결과 정리" },
    { key: "refine", icon: "✏️", label: "기존 문서 다듬기", desc: "맞춤법·공문체·서식 정리, 수정 내역 표시" }
  ];
  var KIND_LABEL = Object.fromEntries(KINDS.map((k) => [k.key, k.label]));
  var DOC_TYPES = ["내부결재", "학교·교육지원청 발송", "타 부서 협조(대내)", "외부 기관 발송", "상급기관 제출·보고"];
  var BODY_FORMS = [
    "자동(내용에 맞게)",
    "붙임과 같이(간단)",
    "안내·알림",
    "신청·제출 요청",
    "협조 요청",
    "회의·행사 개최",
    "예산 교부·지급",
    "자료 제출·회신",
    "의뢰·질의"
  ];
  var DOC_TYPE_INFO = {
    "내부결재": {
      recv: "내부결재",
      hint: "결재받아 시행하는 문서 · 끝맺음 ‘…하고자 합니다.’ · 발송 범위 문구 없음",
      guide: "결재권자의 승인을 받아 시행하려는 내부 문서다(수신: 내부결재). 2번 항목은 '…을 다음과 같이 …하고자 합니다.' 또는 '…을 붙임과 같이 수립하여 시행하고자 합니다.'로 끝낸다. 결재를 받아 곧바로 내보내는 일(요구자료 제출, 결과 보고)은 '…을 다음과 같이 제출합니다.'처럼 '…합니다.'로 끝낸다. 받는 쪽에 부탁하는 표현('…하여 주시기 바랍니다')은 쓰지 않는다."
    },
    "학교·교육지원청 발송": {
      recv: "수신자 참조",
      hint: "교육청 → 학교·교육지원청 · 끝맺음 ‘…하니, …하여 주시기 바랍니다.’ · 발송 범위 문구 사용",
      guide: "교육청이 학교와 교육지원청에 보내는 시행문이다(수신: 수신자 참조). 2번 항목은 '(목적) 「사업·행사명」을 다음과 같이 안내(개최·교부·요청)하니, ○○에서는 …하여 주시기 바랍니다.'로 끝낸다. 누가 무엇을 해야 하는지 드러나게 쓴다. 예: '희망하는 학교에서는 기한 내에 신청하여', '해당 학교에서는 사업 목적에 맞게 집행하여', '업무 담당자가 참석할 수 있도록 협조하여'. 학교와 교육지원청이 할 일이 다르면 '제출기한 및 절차'나 '행정사항'에서 나누어 쓴다."
    },
    "타 부서 협조(대내)": {
      recv: "○○과장",
      hint: "같은 기관의 다른 부서 · 수신 ‘○○과장’ · 끝맺음 ‘…요청드리니 협조하여 주시기 바랍니다.’",
      guide: "같은 기관의 다른 부서에 보내는 협조문이다(수신: ○○과장). 2번 항목은 '…와 관련하여, …을 요청드리니 협조하여 주시기 바랍니다.'로 끝내고, 아래에 '가. 요청사항', '나. 제출기한'처럼 꼭 필요한 것만 쓴다."
    },
    "외부 기관 발송": {
      recv: "기관명",
      hint: "협회·업체·다른 기관 · 첫 항목 ‘귀 기관의 무궁한 발전을 기원합니다.’",
      guide: "교육청·학교 밖의 기관이나 단체에 보내는 문서다. 1번 항목은 '귀 기관의 무궁한 발전을 기원합니다.'로 쓴다. 관련 문서가 있으면 2번에 '관련: …'을 쓰고, 그다음 항목에 용건을 '우리 교육청(본교)에서 추진하는 …을 의뢰(요청)하니 …하여 주시기 바랍니다.'처럼 한두 문장으로 쓴다."
    },
    "상급기관 제출·보고": {
      recv: "○○교육지원청교육장",
      hint: "학교 → 교육지원청·교육청 · 끝맺음 ‘…을 붙임과 같이 제출합니다.’",
      guide: "학교나 교육지원청이 상급기관의 요청에 따라 자료를 내는 문서다. 2번 항목은 '위 호와 관련하여 …을 붙임과 같이 제출합니다(보고합니다).'로 끝낸다. 세부 항목은 꼭 필요할 때만 쓴다."
    }
  };
  var BODY_FORM_INFO = {
    "자동(내용에 맞게)": {
      hint: "내용을 보고 알맞은 형태로 씁니다.",
      guide: "내용에 가장 잘 맞는 형태로 쓴다. 붙임 문서를 올리거나 내기만 하는 문서는 두 문장으로 끝내고, 일시·장소·대상·기한처럼 알릴 것이 있으면 2번 아래에 가. 나. 다.로 쓴다.",
      facts: ["무엇을 하는 공문인지", "일시·기간·기한", "장소", "대상", "주요 내용", "행정사항(유의점)", "붙임 문서명"]
    },
    "붙임과 같이(간단)": {
      hint: "두 문장 + 붙임. 세부 항목 없음 (계획 수립, 결과 보고, 서류 제출)",
      guide: "본문은 두 항목으로 끝낸다. 2번 항목 한 문장에 무엇을 붙임과 같이 하는지만 쓰고 세부 항목(가. 나.)은 만들지 않는다. 내용은 붙임 문서가 말한다.",
      facts: ["무엇을(계획(안)·결과·신청서 등)", "붙임 문서명"]
    },
    "안내·알림": {
      hint: "가. 개요  나. 대상  다. 기간·방법  라. 문의",
      guide: "2번 항목 첫 문장에 목적과 「사업·행사명」을 쓰고, 아래에 가. 나. 다.로 '항목명: 내용'을 쓴다. 자주 쓰는 항목: 사업(행사)명 또는 개요, 대상, 기간·일시, 장소, 참여(신청) 방법, 문의. 입력에 있는 것만 쓰고 순서는 읽는 사람이 궁금한 순서로 한다.",
      facts: ["안내할 사업·행사명", "목적(한 줄)", "대상", "기간·일시", "장소", "참여·신청 방법", "문의처", "붙임 문서명"]
    },
    "신청·제출 요청": {
      hint: "가. 개요  나. 제출기한 및 절차  다. 행정사항",
      guide: "받는 쪽이 서류나 자료를 내야 하는 문서다. '제출기한 및 절차'를 반드시 두고 단계마다 '학교 → 교육지원청: 날짜까지 방법', '교육지원청 → 본청: 날짜까지 방법'처럼 쓴다. 제출 서류(서식)와 행정사항(유의점)을 따로 항목으로 둔다. 제목 앞에는 말머리를 붙인다: 희망하는 곳만 내면 (희망제출) 또는 (희망신청), 대상 모두가 내야 하면 (의무제출), 기한이 급하면 (긴급의무제출).",
      facts: ["제출할 것(서류·자료)", "제출 대상", "제출 기한과 절차(학교→교육지원청→본청)", "제출 방법(공문·교데통 등)", "행정사항(유의점)", "붙임 문서명"]
    },
    "협조 요청": {
      hint: "가. 행사·사업 개요  나. 협조 요청 사항",
      guide: "'가. (행사·사업) 개요'에 일시·장소·대상을 1) 2) 3)으로 쓰고, '나. 협조 요청 사항'에 누가 언제까지 무엇을 해 주어야 하는지 1) 2) 3)으로 쓴다. 사전 모임이 있으면 그 사이에 항목을 하나 더 둔다.",
      facts: ["협조를 구하는 일", "관련 행사·사업 개요(일시·장소·대상)", "협조 요청 사항(누가·언제까지·무엇을)", "유의점", "붙임 문서명"]
    },
    "회의·행사 개최": {
      hint: "가. 일시  나. 장소  다. 대상  라. 내용  마. 행정사항",
      guide: "2번 아래에 '가. 일시', '나. 장소', '다. 대상', '라. 내용', '마. 행정사항' 순으로 쓴다. 대상·내용·행정사항이 여러 개면 항목명만 쓰고 줄을 바꿔 '-'로 나열한다.",
      facts: ["회의·행사명", "일시", "장소", "대상(참석자)", "내용(안건)", "행정사항"]
    },
    "예산 교부·지급": {
      hint: "가. 사업명  나. 대상  다. 금액  라. 용도·내역  마. 행정사항",
      guide: "'가. 사업명', '나. 교부(지급)대상', '다. 교부(지급)금액', '라. 주요 사용 용도(지급내역)', '마. 행정사항' 순으로 쓴다. 총액은 '금0,000,000원(금○○원)'으로 쓰고, 산식이 있으면 '단가x인원=합계'로 밝힌다. 입력에 없는 금액은 계산해서 만들지 않는다.",
      facts: ["사업명", "교부·지급 대상", "금액(교당·총액)", "사용 용도 또는 산출 내역", "행정사항", "붙임 문서명"]
    },
    "자료 제출·회신": {
      hint: "가. 요구자료  나. 답변내용  다. 제출방법",
      guide: "요구받은 자료를 내는 문서다. '1. 관련'에 요구한 곳과 요구 문서를 쓰고, 2번 아래에 '가. 요구자료', '나. 답변내용', '다. 제출방법'을 쓴다. 답변이 길면 '[붙임 2] 참조'처럼 붙임으로 넘긴다.",
      facts: ["요구한 곳과 요구 문서", "요구(제출) 자료", "답변 내용", "제출 방법", "붙임 문서명"]
    },
    "의뢰·질의": {
      hint: "용건 한두 문장 + 붙임",
      guide: "용건을 한두 문장으로 쓰고 세부 내용은 붙임 문서로 넘긴다. 회신이 필요하면 기한을 문장 안에 넣는다.",
      facts: ["의뢰·질의할 내용", "회신 기한", "붙임 문서명"]
    }
  };
  var EX = {
    IN_ATTACH: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 20○○년 ○○ 사업 운영 계획(안)을 붙임과 같이 수립하여 시행하고자 합니다.

붙임  1. ○○ 사업 운영 계획(안) 1부.
      2. ○○ 사업 신청서 1부.  끝.`,
    IN_MEETING: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 20○○학년도 ○○ 관련 협의회를 다음과 같이 실시하고자 합니다.
  가. 일시: 20○○. ○. ○.(○) 10:00~13:00
  나. 장소: ○○교육청 별관 ○층 ○○센터
  다. 대상: 본청 ○○ 담당 장학관 및 장학사(○명), ○○ 관계자
  라. 내용
    - ○○ 기본 운영 계획 수립
    - 종목별 운영 및 규칙 구체화
  마. 행정사항
    - 회의자료 당일 배부 예정.  끝.`,
    IN_PAY: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 20○○년 ○월 ○○ 검토수당을 다음과 같이 지급하고자 합니다.
  가. 지급대상: ○○ 모니터링단 ○명
  나. 검토내용: ○○ 공개 여부 및 충실도 모니터링
  다. 지급금액: 금○○○,000원(금○○만원)
    - 내역: ○○,000원x○명=○○○,000원

붙임  1. ○○ 모니터링단 명단 1부.
      2. ○월 결과 보고서 1부.  끝.`,
    IN_REPLY: `1. 관련: ○○○ 의원실(요구서 번호-○○○○)
2. ○○○ 의원실 요구자료를 다음과 같이 제출합니다.
  가. 요구자료
    - ○○ 신고 및 조치 현황
  나. 답변내용: [붙임 2, 3] 참조
  다. 제출방법: 이메일 제출

붙임  1. ○○○ 의원실 요구서 1부.
      2. ○○○ 의원실 요구 답변서 1부.
      3. 첨부자료 1부.  끝.`,
    SC_NOTICE: `1. 관련: 교육부 ○○과-○○○○(20○○. ○. ○.)
2. 교육부에서 ○○ 개선 방안 도출 등을 위한 「20○○년 ○○ 만족도 조사」를 실시하니 해당 학교에서는 적극 참여할 수 있도록 협조하여 주시기 바랍니다.
  가. 조사기간: 20○○. ○. ○.(○) 24:00
  나. 참여대상: 20○○년 ○○ 운영학교 학생, 학부모, 담당교사
  다. 참여방법: ○○ 홈페이지 로그인 후 배너 또는 팝업창 클릭, [붙임] 참조
  라. 문    의: ○○ 담당자(☎ ○○○-○○○-○○○○)

붙임  20○○년 ○○ 만족도 조사 참여 방법 1부.  끝.`,
    SC_APPLY: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. 학생들의 ○○ 향상 및 ○○ 여건 개선을 위해 「20○○년 ○○ 지원 사업」을 다음과 같이 안내하니, 희망하는 학교에서는 기한 내에 신청하여 주시기 바랍니다.
  가. 사업 개요
    1) 사업명: ○○ 지원 사업
    2) 대상: 관내 국·공·사립 ○○학교 전체
    3) 교당 지원액: 금○,000,000원(금○백만원)
    ※ 교당 지원액 및 지원 학교 수는 신청 학교 수 등에 따라 변경될 수 있음
  나. 제출기한 및 절차
    1) 신청 학교 → 교육지원청: 20○○. ○. ○.(○)까지 교데통 제출(서식, 파일)
    2) 교육지원청 → 본청: 20○○. ○. ○.(○)까지 공문 제출
    3) 제출 서류: ○○ 지원 신청서 1부
  다. 행정사항
    1) ○○ 구입에만 집행하며, 인건비·간식비 등으로 사용 금지

붙임  1. ○○ 지원 사업 운영 계획 1부.
      2. ○○ 지원 사업 신청서(서식1, 2) 1부.  끝.`,
    SC_MEETING: `1. 관련: 20○○ ○○교육 주요업무계획(20○○. ○. ○.)
2. 20○○학년도 제○차 ○○ 대책 협의회를 다음과 같이 개최하니, 업무 담당자가 참석할 수 있도록 협조하여 주시기 바랍니다.
  가. 일시: 20○○. ○. ○.(○) 10:00~14:00
  나. 장소: ○○교육청 별관 ○층 ○○센터
  다. 대상
    - 본청: ○○ 담당 장학관, 장학사(○명)
    - 교육지원청: ○○ 담당 장학사(○명)
  라. 내용
    - 20○○학년도 ○○ 운영 관련 협의
  마. 행정사항
    - 회의자료 당일 배부 예정.  끝.`,
    SC_COOP: `1. 관련: ○○과-○○○○(20○○. ○. ○.) 「20○○년 ○○ 개최 안내」
2. 20○○년 ○○ 개최와 관련하여 다음과 같이 ○○ 운영을 요청하오니 원활한 행사 운영을 위하여 협조하여 주시기 바랍니다.
  가. 행사 개요
    1) 일시: 20○○. ○. ○.(○) 09:00~12:30
    2) 장소: ○○경기장
    3) 대상: 관내 초등학생 및 중학생, 교사, 보호자 등
  나. 협조 요청 사항
    1) 내용: 사전 워크숍 참석 및 본 행사 ○○ 운영
    2) 집결 및 안내: 행사 당일 08:30까지 운영본부 등록

붙임  20○○년 ○○ 운영 교사 명단 1부.  끝.`,
    SC_BUDGET: `1. 관련: ○○과-○○○○(20○○. ○. ○.)
2. ○○ 증진을 위한 「20○○학년도 ○○ 사업」 운영예산을 다음과 같이 교부하오니, 해당 학교에서는 사업 목적에 맞게 집행하여 주시기 바랍니다.
  가. 사업명: 20○○학년도 ○○ 사업
  나. 교부대상: 대상학교 ○○교
  다. 교부금액: 교당 ○,000,000원(총 ○○교, 총액 ○○,000,000원)
  라. 주요 사용 용도: ○○ 수당, 강사비, 자료비 등
  마. 행정사항
    1) 본 예산은 목적사업비로 타 용도 사용을 금하며, 관련 지침을 준수하여 집행

붙임  20○○학년도 ○○ 운영학교 선정 결과 1부.  끝.`,
    DEPT: `1. 관련: ○○과-○○○○(20○○. ○. ○., "20○○년 ○○ 계획 알림")
2. 20○○년 ○○ 계획에 포함된 ○○과 관련하여, ○○ 작성을 요청드리니 협조하여 주시기 바랍니다.
  가. 요청사항: [붙임] 서식 작성 후 ○○과로 송부
  나. 제출기한: 20○○. ○. ○.(○)

붙임  ○○ 작성 서식 1부.  끝.`,
    OUT: `1. 귀 기관의 무궁한 발전을 기원합니다.
2. 우리 교육청에서 추진하는 20○○학년도 ○○ 운영 원가계산을 의뢰하니 빠른 시일 내에 회신하여 주시기 바랍니다.

붙임  20○○학년도 ○○ 용역 과업지시서 1부.  끝.`,
    UP: `1. 관련: ○○교육지원청 ○○과-○○○○(20○○. ○. ○.)
2. 위 호와 관련하여 본교의 ○○ 신청서를 붙임과 같이 제출합니다.

붙임  ○○ 신청서 1부.  끝.`
  };
  var EXACT = {
    "내부결재|붙임과 같이(간단)": [EX.IN_ATTACH],
    "내부결재|회의·행사 개최": [EX.IN_MEETING],
    "내부결재|예산 교부·지급": [EX.IN_PAY],
    "내부결재|자료 제출·회신": [EX.IN_REPLY],
    "학교·교육지원청 발송|안내·알림": [EX.SC_NOTICE],
    "학교·교육지원청 발송|신청·제출 요청": [EX.SC_APPLY],
    "학교·교육지원청 발송|협조 요청": [EX.SC_COOP],
    "학교·교육지원청 발송|회의·행사 개최": [EX.SC_MEETING],
    "학교·교육지원청 발송|예산 교부·지급": [EX.SC_BUDGET],
    "타 부서 협조(대내)|협조 요청": [EX.DEPT],
    "타 부서 협조(대내)|신청·제출 요청": [EX.DEPT],
    "외부 기관 발송|의뢰·질의": [EX.OUT],
    "상급기관 제출·보고|붙임과 같이(간단)": [EX.UP],
    "상급기관 제출·보고|자료 제출·회신": [EX.UP]
  };
  var TYPE_EX = { "내부결재": [EX.IN_ATTACH], "학교·교육지원청 발송": [EX.SC_NOTICE, EX.SC_APPLY], "타 부서 협조(대내)": [EX.DEPT], "외부 기관 발송": [EX.OUT], "상급기관 제출·보고": [EX.UP] };
  var FORM_EX = { "붙임과 같이(간단)": EX.IN_ATTACH, "안내·알림": EX.SC_NOTICE, "신청·제출 요청": EX.SC_APPLY, "협조 요청": EX.SC_COOP, "회의·행사 개최": EX.SC_MEETING, "예산 교부·지급": EX.SC_BUDGET, "자료 제출·회신": EX.IN_REPLY, "의뢰·질의": EX.OUT };
  function officialExamples(type, form) {
    const ex = EXACT[type + "|" + form];
    if (ex) return ex.map((e) => ["이 구분·형태의 예시", e]);
    const out = [];
    const def = TYPE_EX[type] || [];
    if (form === BODY_FORMS[0]) return def.map((e) => ["이 구분의 예시", e]);
    if (def.length) out.push(["이 구분의 끝맺음 예시", def[0]]);
    const o = FORM_EX[form];
    if (o && !out.some((x) => x[1] === o)) out.push(["이 본문 형태의 항목 예시(2번 항목의 끝맺음은 위 구분에 맞게 바꿀 것)", o]);
    return out;
  }
  function officialSkeleton(type, form, basis) {
    const ex = officialExamples(type, form);
    if (!ex.length) return "";
    let t2 = ex[0][1];
    if ((basis || "").trim()) t2 = t2.replace(/^1\. 관련: .*$/m, "1. 관련: " + basis.trim());
    return t2 + "\n";
  }
  var COVER_RULES = `[표지 공문 본문 쓰는 법]
1. 본문은 '1. 관련: 부서명-문서번호(시행일)'로 시작하고, 용건은 '2.' 한 항목에 담는다. 목적·기대효과·예산을 3. 4. 항목으로 따로 늘어놓지 않는다. 관련 문서가 입력·자료에 없으면 '관련' 항목을 지어내지 말고 빼며, 이때 하나 남은 용건 항목은 번호 없이 쓴다.
2. 2번 항목의 첫 문장은 한 문장으로 '무엇을 어떻게 한다(해 달라)'를 밝힌다. 목적은 그 문장 앞머리에 짧게 넣는다.
3. 세부 내용은 2번 아래에 '가. 나. 다.'로 쓰되 '항목명: 내용' 형태의 개조식으로 쓴다. 끝은 명사형(~예정, ~금지, ~권장, ~제출, ~참조)으로 맺는다.
4. 한 항목 안에서 여러 개를 나열할 때는 '1) 2) 3)'이나 '-'를 쓰고, 덧붙이는 설명은 '※'로 쓴다.
5. 자세한 내용은 붙임 문서에 있으므로 일시·장소·대상·기한·방법·금액·행정사항처럼 꼭 필요한 것만 쓴다. 추진 배경, 기대효과, 일반적인 설명은 쓰지 않는다.
6. 입력·자료에 없는 항목은 만들지 않는다. 꼭 있어야 하는 값이 없을 때만 그 자리에 [확인 필요: 무엇]이라고 쓴다.`;
  var EDUFINE_RULES = `[에듀파인 품의 표지공문 쓰는 법]
- 구성: 1. 관련 → 2. 목적 문장(…을 다음과 같이 구입(지급·교부)하고자 합니다.) → 가. 사업명(연수명)·일시·장소·대상 → 금액(소요예산) → 예산과목 → 붙임(1. 지출품의서 1부. …)
- 금액 항목('금액:' 또는 '소요예산:')은 '금3,000,000원(금삼백만원)'으로 쓰고, 바로 아래 하위 항목 '- 내역:'에 산출식을 쓴다. 내역을 가·나 같은 별도 항목으로 만들지 않는다.
- 산출식은 '단가x수량단위=합계' 형식이다. 예: '- 내역: 20,000원x90명=1,800,000원'.
- 캡처나 엑셀의 표(품명, 수량, 단위, 단가, 금액 열)는 읽어서 산출식으로 바꾼다. 품목이 여러 개면 줄을 나눠 '품명: 단가x수량=금액'으로 쓰고 합계를 금액 항목에 쓴다. 단가x수량이 합계와 맞지 않으면 [확인 필요]로 표시한다.
- 예산과목은 내역 다음 줄에 쉼표로 나열한다(예: 교수학습활동지원, 교육과정운영, 교육과정운영지원).`;
  var EDUFINE_EX = `제목: 2026년 제1차 학교체육진흥위원회 참석수당 지급
1. 관련: 인성체육급식과-19397(2026. 9. 1.), -18841(2026. 8. 25.)
2. 2026년 제1차 학교체육진흥위원회 개최에 따른 참석수당을 다음과 같이 지급하고자 합니다.
  가. 일시: 2026. 8. 28.(금) 15:00~17:00
  나. 장소: 부산광역시교육청 별관2 1층 다용도회의실 1
  다. 금액: 금600,000원(금육십만원)
    - 내역: 100,000원x6명=600,000원
  라. 지급대상: ○○○ 등 6명
  마. 예산과목: 교수학습활동지원, 교육과정운영, 교육과정운영지원

붙임  1. 지출품의서 1부.
      2. 참석수당 지급내역 1부.  끝.

제목: 2026학년도 학교체육 담당자 실기 역량 강화 직무연수 물품 구입
1. 관련: 인성체육급식과-19797(2026. 9. 4.)
2. 2026학년도 학교체육 담당자 실기 역량 강화 직무연수 연수물품을 다음과 같이 구입하고자 합니다.
  가. 연수명: 2026학년도 학교체육 담당자 실기 역량 강화 직무연수
  나. 일시 및 장소: 2026. 9. 18.(금)~9. 20.(일), 부산외국어대학교 외 3개소
  다. 물품 내역: <붙임2> 물품 구입 내역 참조
    1) 재료구입(셔틀콕 외 6종): 2,050,000원
    2) 현수막(1종): 540,000원
    3) 합계: 금2,590,000원(금이백오십구만원)
  라. 예산과목: 교수학습활동지원, 교육과정운영, 교육과정운영지원

붙임  1. 지출품의서 1부.
      2. 물품구입 내역 1부.  끝.`;
  var PLAN_TYPES = ["일반 사업 계획", "행사·대회 운영", "체험학습·현장학습", "연수·교육·강의", "공모·예산 지원사업", "위원회·협의회 운영"];
  var REPORT_TYPES = ["일반 사업 결과", "행사·대회 결과", "체험학습 결과", "연수·교육 결과"];
  var TYPE_HINTS = {
    "일반 사업 계획": "추진 배경 3가지 이상, 사업 개요 표, 추진 일정(월·주별), 역할 분담, 안전·유의사항, 기대효과를 구체적으로 쓴다.",
    "행사·대회 운영": "참가 대상과 신청 방법, 시간대별 일정표, 경기(행사) 방법, 심사·시상, 안전관리와 응급 대응, 역할 분담표(담당|업무), 사후 정리를 포함한다.",
    "체험학습·현장학습": "사전 교육, 이동 방법과 인솔 체계, 안전관리·응급 대응·비상 연락망, 보험 가입, 학부모 안내(가정통신문), 우천 시 대책, 사후 평가를 포함한다.",
    "연수·교육·강의": "연수 목적, 강사·대상·일시·장소, 시간표(시간|내용|강사), 운영 방법, 준비물과 시설, 만족도 조사와 환류를 포함한다.",
    "공모·예산 지원사업": "사업 목적, 사업 내용, 월별 추진 일정, 항목별 예산 산출 근거 표, 성과 관리 지표, 정산 계획을 포함한다.",
    "위원회·협의회 운영": "설치 근거(규정), 구성과 역할, 운영 일정, 심의 안건, 회의록 작성·결과 처리 방법을 포함한다.",
    "일반 사업 결과": "계획 대비 실적(표), 주요 활동, 예산 집행 결과(계획|집행|잔액), 성과, 문제점과 개선(환류) 방안을 쓴다.",
    "행사·대회 결과": "실시 개요, 계획 대비 실적 표, 참가 현황, 시상 결과, 운영상 성과와 문제점, 다음 행사 개선 방안을 쓴다.",
    "체험학습 결과": "실시 개요, 이동·인솔 결과, 안전사고 여부, 학생·학부모 반응(수치가 있을 때만), 개선 사항을 쓴다.",
    "연수·교육 결과": "실시 개요, 참석 현황, 연수 내용, 만족도 결과(수치가 있을 때만), 활용 계획과 개선점을 쓴다."
  };
  var PLAN_PROMPT = `운영계획은 보통 제목, 1. 근거, 2. 추진 배경 및 목적, 3. 사업 개요, 4. 세부 추진 계획, 5. 소요 예산, 6. 행정사항, 7. 기대효과 순으로 구성하되 주제에 맞게 조정한다.
- 추진 배경 및 목적은 3개 항목 이상으로 쓴다.
- 사업 개요에는 행사(사업)명, 일시, 장소, 대상, 운영 방식, 주관 또는 담당을 넣는다.
- 세부 추진 계획에는 사전 준비, 안전 관리, 당일 운영, 역할 분담, 사후 정리를 넣되 사업 성격에 맞지 않는 것은 뺀다.
- 기대효과는 3개 항목 이상으로 쓴다. 붙임 문서는 실제로 필요한 서식 2~4개를 제안한다.
- 각 세부 항목은 누가·언제·어디서·어떻게가 드러나게 구체적으로 쓰되, 입력에 없는 수치·고유명사는 만들지 않는다.
- 예산이 입력되지 않았으면 금액이나 '비예산'을 지어 쓰지 말고 '[확인 필요: 소요 예산]'으로 쓴다.`;
  var REPORT_PROMPT = `결과보고서 구성 예시: 제목, 1. 추진 개요, 2. 추진 실적, 3. 예산 집행 결과, 4. 주요 성과, 5. 문제점 및 개선 방안(환류).
- 계획 대비 실적은 구분하여 쓰고, 실적이 주어지지 않은 항목은 [실적 확인 필요]로 표시한다.
- 예산의 계획액·집행액·잔액은 계산할 수 있으면 계산하되 단위가 불명확하면 확인 필요로 표시한다.
- 성과와 만족도는 입력된 근거(수치·반응)가 있을 때만 쓴다. 추진 배경·기대효과처럼 계획서에 쓰는 항목은 넣지 않는다.`;
  var NOTICE_PROMPT = `가정통신문은 제목, 인사말(계절·학교 소식 한두 문장), 안내 내용(일시·장소·대상·준비물·비용 등), 협조·회신 요청, 날짜와 학교장 명의 순으로 쓴다.
- 학부모가 쉽게 이해하도록 쉬운 말로, 존댓말(…합니다, …바랍니다)로 쓴다. 행정 용어는 풀어 쓴다.
- 안내 내용은 ○ 또는 1. 2.로 짧게 나누어 쓰고, 표가 필요하면 '|'로 쓴다.
- 회신·동의가 필요하면 맨 아래에 '----- 자르는 선 -----' 다음 회신서(학년 반 번호 이름, 동의 여부 □동의 □미동의, 보호자 서명)를 넣는다.
- 날짜는 '2026. 10. 23.', 학교장 명의는 입력된 학교명으로 '○○학교장'을 쓴다. 학교명이 없으면 [확인 필요: 학교명].`;
  var MINUTES_PROMPT = `회의록은 제목, 1. 회의 개요(일시, 장소, 참석자, 작성자), 2. 안건, 3. 협의 내용(안건별), 4. 협의 결과(결정 사항), 5. 향후 조치 계획(담당|조치 내용|기한 표) 순으로 쓴다.
- 발언 메모를 그대로 옮기지 말고 안건별로 요지를 정리한다. 누가 말했는지는 입력에 있을 때만 쓴다.
- 결정되지 않은 사항은 '추후 재협의'로 쓰고 지어내지 않는다.`;
  function lines(...a) {
    return a.filter((x) => x !== null && x !== void 0).join("\n");
  }
  function factsTemplate(form) {
    return (BODY_FORM_INFO[form] || BODY_FORM_INFO[BODY_FORMS[0]]).facts.map((x) => x + ": ").join("\n");
  }
  function buildTask(d) {
    const title = (d.title || "").trim();
    const titleRule = title ? "입력된 제목을 그대로 쓴다" : "내용에 맞는 제목을 지어 쓴다. '…안내', '…알림', '…협조 요청', '…제출', '…계획(안)'처럼 명사로 끝낸다";
    if (d.kind === "cover") {
      const info = DOC_TYPE_INFO[d.docType] || DOC_TYPE_INFO["내부결재"];
      const form = BODY_FORM_INFO[d.bodyForm] ? d.bodyForm : BODY_FORMS[0];
      const out = [
        "'" + d.docType + "' 공문의 본문(표지 공문)을 작성하세요.",
        "",
        COVER_RULES,
        "",
        "[결재·발송 구분: " + d.docType + "]",
        info.guide,
        "",
        "[본문 형태: " + form + "]",
        BODY_FORM_INFO[form].guide
      ];
      const ex = officialExamples(d.docType, form);
      if (ex.length) {
        out.push("", "[형식 예시] 구성·항목 부호·문체만 따른다. ○○ 자리와 예시 속 낱말은 옮겨 쓰지 말고 입력된 사실로 쓴다.");
        ex.forEach(([lb, e], i) => out.push("(예시 " + (i + 1) + " — " + lb + ")", e, ""));
      }
      out.push("", SOURCE_RULES, "", "[출력 형식]", "첫 줄에 '제목: …'을 쓴다(" + titleRule + "). 한 줄을 띄운 뒤 본문을 '1.'부터 붙임과 '끝.'까지 쓴다. 수신·경유·발신명의·시행일자 줄과 설명은 쓰지 않는다.");
      return out.join("\n");
    }
    if (d.kind === "edufine") {
      return lines(
        "에듀파인 재정문서(지출품의·수당 지급·예산 교부)의 표지공문 본문을 작성하세요.",
        "",
        COVER_RULES,
        "",
        EDUFINE_RULES,
        "",
        "[형식 예시] 구성·문체만 따르고 날짜·금액·이름은 옮겨 쓰지 않는다.",
        EDUFINE_EX,
        "",
        SOURCE_RULES,
        "",
        "[출력 형식]",
        "첫 줄에 '제목: …'을 쓴다(" + titleRule + "). 한 줄을 띄운 뒤 본문을 '1.'부터 붙임과 '끝.'까지 쓴다. 설명은 쓰지 않는다."
      );
    }
    if (d.kind === "plan" || d.kind === "report") {
      const isPlan = d.kind === "plan";
      return lines(
        "다음 자료를 바탕으로 학교 교육행정 실무자가 바로 편집해 쓸 수 있는 완성도 높은 " + (isPlan ? "운영 계획(안)" : "결과 보고서") + "를 작성하세요.",
        isPlan ? PLAN_PROMPT : REPORT_PROMPT,
        d.planType ? "[사업 유형: " + d.planType + "] " + (TYPE_HINTS[d.planType] || "") : "",
        (d.formatRef || "").trim() ? "[내 양식(틀) 적용] '형식 참고'로 준 양식의 항목 순서·번호 체계·표의 열 구성을 그대로 유지하고, 이전 연도의 날짜·인원·금액은 입력 정보로 교체한다. 괄호 안 작성 안내는 남기지 않는다." : "",
        "",
        SOURCE_RULES,
        "",
        "[출력 형식]",
        "첫 줄에 제목만 쓴다(" + titleRule + "). 한 줄을 띄운 뒤 '1.'부터 본문을 쓰고, 붙임이 있으면 붙임과 '끝.'까지 쓴다."
      );
    }
    if (d.kind === "notice") {
      return lines(
        "다음 자료를 바탕으로 학부모에게 보내는 가정통신문을 작성하세요.",
        NOTICE_PROMPT,
        "",
        SOURCE_RULES,
        "",
        "[출력 형식]",
        "첫 줄에 제목만 쓴다(" + titleRule + "). 한 줄 띄운 뒤 본문을 쓴다. 설명은 쓰지 않는다."
      );
    }
    if (d.kind === "minutes") {
      return lines(
        "다음 메모와 자료를 바탕으로 회의록을 작성하세요.",
        MINUTES_PROMPT,
        "",
        SOURCE_RULES,
        "",
        "[출력 형식]",
        "첫 줄에 제목만 쓴다(" + titleRule + "). 한 줄 띄운 뒤 '1.'부터 쓴다."
      );
    }
    return "";
  }
  function buildUserMessage(d, masked) {
    const m = (s) => masked ? masked(s) : s;
    const out = [];
    out.push("[문서 종류] " + (KIND_LABEL[d.kind] || "") + (d.kind === "cover" ? " / " + d.docType + " / " + d.bodyForm : "") + (d.planType ? " / " + d.planType : ""));
    if ((d.title || "").trim()) out.push("[제목] " + d.title.trim());
    if ((d.recipient || "").trim()) out.push("[수신·대상] " + m(d.recipient.trim()));
    if ((d.basis || "").trim()) out.push("[관련 근거] " + m(d.basis.trim()));
    if ((d.dept || "").trim()) out.push("[담당 부서·학교] " + m(d.dept.trim()));
    if ((d.school || "").trim()) out.push("[학교명] " + d.school.trim());
    if ((d.attachNames || "").trim()) out.push("[붙임 문서명] " + m(d.attachNames.trim()));
    out.push("", "[담을 내용 — 작성자가 직접 적은 사실(가장 우선)]", m((d.facts || "").trim()) || "(없음 — 참고 자료에서 찾아 쓸 것)");
    if ((d.material || "").trim()) out.push("", "[참고 자료 — 붙여넣은 글·첨부 파일에서 읽은 글]", m(d.material.trim()));
    if ((d.formatRef || "").trim()) out.push("", "[형식 참고 — 구성과 문체만 참고, 사실은 가져오지 말 것]", m(d.formatRef.trim()));
    return out.join("\n");
  }
  function buildExternalPrompt(d, attachList = []) {
    const parts = [
      "아래 [작성 지시]와 [표기 규칙]에 따라 문서를 작성해 주세요. 설명 없이 결과 문서만 출력해 주세요.",
      "",
      "[작성 지시]",
      buildTask(d),
      "",
      NOTATION_RULES.replace("- " + MASK_NOTE, ""),
      "",
      buildUserMessage(d)
    ];
    if (attachList.length) parts.push("", "[함께 올린 파일] " + attachList.join(", ") + " — 이 대화창에 직접 첨부해 주세요.");
    return parts.join("\n");
  }
  var REFINES = [
    ["더 간결하게(개조식)", "개조식으로 더 간결하게 줄이세요. 사실·숫자·날짜는 그대로 둡니다."],
    ["행정사항 추가", "행정사항 항목을 추가하고 유의점을 1) 2)로 나누어 정리하세요."],
    ["제출기한·절차 추가", "제출기한 및 절차 항목을 추가하세요(학교 → 교육지원청 → 본청)."],
    ["문의처 추가", "문의처 항목을 마지막 항목으로 추가하세요."],
    ["내부결재용으로", "내부결재용으로 바꾸세요(2번 항목을 ‘…하고자 합니다.’로 끝내고 협조 요청 표현은 삭제)."],
    ["학교 발송용으로", "학교 발송용으로 바꾸세요(2번 항목을 ‘…하니, …하여 주시기 바랍니다.’로 끝냄)."],
    ["맞춤법·띄어쓰기만", "의미·사실·숫자는 바꾸지 말고 맞춤법, 띄어쓰기, 공문체만 바로잡으세요."]
  ];
  var EDIT_LOG_MARK = "=====수정 내역=====";
  var EDIT_PRINCIPLES = `[가장 중요한 원칙]
1. 수정 요청을 가장 우선해서, 하나도 빠뜨리지 않고 반영한다. 요청에 적힌 날짜·시간·금액·인원·문구는 작성자가 직접 지시한 사실이다.
2. 요청이 특정한 곳을 가리키면 그곳만 고치고 나머지는 글자·숫자·순서를 그대로 둔다. 문서 전체에 대한 요청이면 전체에 적용하되 사실·숫자·날짜·고유명사·문서번호는 바꾸지 않는다.
3. 지우거나 넣은 뒤에는 항목 부호(가. 나. 다. / 1) 2) 3))를 차례대로 다시 매긴다. 붙임을 넣거나 빼면 붙임 번호와 '끝.' 자리도 맞춘다.
4. 요청을 실행하는 데 꼭 필요한데 주어지지 않은 값만 [확인 필요: 무엇]으로 쓴다.
5. 날짜에 요일을 붙일 때는 실제 달력에 맞춘다.`;
  var EDIT_OUTPUT = `
[출력 형식]
- 먼저 고친 문서를 쓴다. 머리말·설명·코드블록 없이 문서만 쓴다.
- 그다음 줄에 정확히 '${EDIT_LOG_MARK}'이라고 쓴다.
- 그 아래에 수정 요청 하나마다 한 줄씩 '반영: 무엇을 어떻게' 또는 '미반영: 무엇을, 왜'라고 쓴다.`;
  var EDIT_SYSTEM = "너는 교육행정 공문·문서 교정 담당자다. 작성자가 준 [현재 문서]를 [수정 요청]대로 고친다.\n\n" + EDIT_PRINCIPLES + "\n" + NOTATION_RULES + EDIT_OUTPUT;
  function editRequestText(doc, request) {
    const items = String(request || "").split("\n").map((s) => s.trim()).filter(Boolean);
    const req = items.length <= 1 ? "(요청 1) " + (items[0] || "") : items.map((s, i) => "(요청 " + (i + 1) + ") " + s).join("\n");
    return "[현재 문서 시작]\n" + doc.replace(/\n+$/, "") + "\n[현재 문서 끝]\n\n[수정 요청] — 아래 요청을 하나도 빠뜨리지 말고 반영하세요.\n" + req + "\n\n고친 문서 전체를 쓰고, 이어서 '" + EDIT_LOG_MARK + "'과 요청별 반영 결과를 쓰세요.";
  }
  function splitEditResult(text2) {
    text2 = String(text2 || "").replace(/\r\n?/g, "\n");
    let m = /^[ \t]*[=\-─━]{3,}[ \t]*수정[ \t]*내역[ \t]*[=\-─━]{3,}[ \t]*$/m.exec(text2);
    if (!m) {
      const all = [...text2.matchAll(/^[ \t]*[[【<]?[ \t]*수정[ \t]*내역[ \t]*[\]】>]?[ \t]*[:：]?[ \t]*$/gm)];
      m = all.length ? all[all.length - 1] : null;
    }
    let doc = text2, log = "";
    if (m) {
      doc = text2.slice(0, m.index);
      log = text2.slice(m.index + m[0].length);
    }
    doc = doc.replace(/^[ \t]*\[현재 문서 (?:시작|끝)\][ \t]*\n?/gm, "");
    return { doc: doc.replace(/^\n+|\n+$/g, ""), log: log.trim() };
  }
  function diffLines(before, after) {
    const prep = (t2) => String(t2 || "").split("\n").map((x) => x.replace(/\s+$/, "")).filter((x) => x.trim());
    const a = prep(before), b = prep(after);
    const ka = a.map((x) => x.trim().replace(/\s+/g, " ")), kb = b.map((x) => x.trim().replace(/\s+/g, " "));
    const n = a.length, mm = b.length;
    const L2 = Array.from({ length: n + 1 }, () => new Int32Array(mm + 1));
    for (let i2 = n - 1; i2 >= 0; i2--) for (let j2 = mm - 1; j2 >= 0; j2--) L2[i2][j2] = ka[i2] === kb[j2] ? L2[i2 + 1][j2 + 1] + 1 : Math.max(L2[i2 + 1][j2], L2[i2][j2 + 1]);
    const out = [];
    let i = 0, j = 0, rem = 0, add = 0;
    while (i < n && j < mm) {
      if (ka[i] === kb[j]) {
        i++;
        j++;
      } else if (L2[i + 1][j] >= L2[i][j + 1]) {
        out.push("－ " + a[i].trim());
        rem++;
        i++;
      } else {
        out.push("＋ " + b[j].trim());
        add++;
        j++;
      }
    }
    while (i < n) {
      out.push("－ " + a[i++].trim());
      rem++;
    }
    while (j < mm) {
      out.push("＋ " + b[j++].trim());
      add++;
    }
    return { rem, add, text: out.join("\n") };
  }
  var KO_DIGIT = "영일이삼사오육칠팔구";
  var KO_SMALL = ["", "십", "백", "천"];
  var KO_BIG = ["", "만", "억", "조", "경"];
  function numKorean(n) {
    n = Math.trunc(Number(n));
    if (!n) return "영";
    let sign = n < 0 ? "마이너스 " : "";
    n = Math.abs(n);
    let out = "", g = 0;
    while (n > 0 && g < KO_BIG.length) {
      const part = n % 1e4;
      if (part) {
        let chunk = "";
        String(part).split("").reverse().forEach((ch, i) => {
          const d = +ch;
          if (d) chunk = KO_DIGIT[d] + KO_SMALL[i] + chunk;
        });
        out = chunk + KO_BIG[g] + out;
      }
      n = Math.floor(n / 1e4);
      g++;
    }
    return sign + out;
  }
  var comma = (n) => Number(n).toLocaleString("en-US");
  function annotateAmounts(text2) {
    return String(text2 || "").split("\n").map((line2) => line2.includes("|") || /x|×|\*/.test(line2) && /=/.test(line2) ? line2 : line2.replace(/(금)?(?<![\d,.])(\d{1,3}(?:,\d{3})+|\d{4,})\s*원(?!\s*\()/g, (m0, g, digits) => {
      const v = parseInt(digits.replace(/,/g, ""), 10);
      return isNaN(v) ? m0 : "금" + comma(v) + "원(금" + numKorean(v) + "원)";
    })).join("\n");
  }
  var ITEM_PATTERNS = [/^\d{1,2}\.(?:\s|$)/, /^[가-하]\.(?:\s|$)/, /^\d{1,2}\)(?:\s|$)/, /^[가-하]\)(?:\s|$)/, /^\(\d{1,2}\)(?:\s|$)/, /^\([가-하]\)(?:\s|$)/, /^[①-⑳]/, /^[㉮-㉻]/];
  function itemLevel(line2) {
    const s = String(line2).trim();
    for (let i = 0; i < ITEM_PATTERNS.length; i++) if (ITEM_PATTERNS[i].test(s)) return i;
    return null;
  }
  function stripMarkdown(t2) {
    return String(t2 || "").replace(/^\s*```.*$/gm, "").replace(/^\s{0,3}#{1,6}\s*/gm, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*\*\*|__/g, "").replace(/^(\s*)[*+]\s+/gm, "$1- ");
  }
  function normalizeDates(t2) {
    return t2.replace(/\b(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\b(?!\.)/g, (m, y, mo, d) => y + ". " + +mo + ". " + +d + ".");
  }
  function normalizeTimes(t2) {
    t2 = t2.replace(/(오전|오후)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/g, (m, ap, hh, mi) => {
      let h2 = +hh;
      if (ap === "오후" && h2 < 12) h2 += 12;
      if (ap === "오전" && h2 === 12) h2 = 0;
      return String(h2 % 24).padStart(2, "0") + ":" + String(+(mi || 0) % 60).padStart(2, "0");
    });
    return t2.replace(/(?<![\d:])(\d{1,2})\s*시\s*(\d{1,2})\s*분/g, (m, hh, mi) => String(+hh % 24).padStart(2, "0") + ":" + String(+mi % 60).padStart(2, "0"));
  }
  function thousands(t2) {
    return t2.replace(/(?<![\d,.])(\d{4,})\s*원/g, (m, d) => comma(d) + "원");
  }
  function normalizeItems(t2) {
    return t2.split("\n").map((ln) => {
      if (ln.includes("|")) return ln;
      const lv = itemLevel(ln);
      if (lv === null) {
        return ln;
      }
      return "  ".repeat(lv) + ln.trim();
    }).join("\n");
  }
  function normalizeAttach(t2) {
    const out = [];
    let inA = false;
    for (const ln of t2.split("\n")) {
      const m = /^\s*붙임\s*[:：]?\s*(.*)$/.exec(ln);
      const dot = (x) => x.replace(/(\d+\s*부)\s*$/, "$1.");
      if (m && !/^\s*붙임과/.test(ln)) {
        out.push("붙임  " + dot(m[1]));
        inA = true;
        continue;
      }
      if (inA && /^\s*\d{1,2}\.\s/.test(ln)) {
        out.push("      " + dot(ln.trim()));
        continue;
      }
      if (ln.trim()) inA = false;
      out.push(ln);
    }
    return out.join("\n");
  }
  var END_RE = /[ \t]*끝\.[ \t]*$/;
  function stripEnd(t2) {
    const L2 = String(t2 || "").replace(/\s+$/, "").split("\n");
    while (L2.length && !L2[L2.length - 1].trim()) L2.pop();
    if (L2.length) {
      L2[L2.length - 1] = L2[L2.length - 1].replace(END_RE, "");
      if (!L2[L2.length - 1].trim()) L2.pop();
    }
    return L2.join("\n").replace(/\s+$/, "");
  }
  function ensureEnd(t2) {
    const body = stripEnd(t2);
    if (!body) return t2;
    const L2 = body.split("\n");
    if (L2[L2.length - 1].includes("|")) L2.push("끝.");
    else L2[L2.length - 1] = L2[L2.length - 1].replace(/\s+$/, "") + "  끝.";
    return L2.join("\n") + "\n";
  }
  var WDS = "일월화수목금토";
  function realWd(y, m, d) {
    const x = new Date(y, m - 1, d);
    return x.getMonth() === m - 1 ? WDS[x.getDay()] : null;
  }
  function defYear(t2) {
    const m = /20\d{2}/.exec(t2 || "");
    return m ? +m[0] : (/* @__PURE__ */ new Date()).getFullYear();
  }
  function weekdayMismatches(t2) {
    const out = [];
    for (const m of String(t2 || "").matchAll(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*\(([월화수목금토일])\)/g)) {
      const r = realWd(+m[1], +m[2], +m[3]);
      if (r && r !== m[4]) out.push(m[0].trim() + " → 실제 " + r + "요일");
    }
    const y0 = defYear(t2);
    for (const m of String(t2 || "").matchAll(/(?:(20\d{2})\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*\(([월화수목금토일])\)/g)) {
      const r = realWd(m[1] ? +m[1] : y0, +m[2], +m[3]);
      if (r && r !== m[4]) out.push(m[0].trim() + " → 실제 " + r + "요일");
    }
    return out;
  }
  function fixWeekdays(t2) {
    let n = 0;
    t2 = String(t2 || "").replace(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*\(([월화수목금토일])\)/g, (m0, y, mo, d, w) => {
      const r = realWd(+y, +mo, +d);
      if (r && r !== w) {
        n++;
        return m0.slice(0, -2) + r + ")";
      }
      return m0;
    });
    const y0 = defYear(t2);
    t2 = t2.replace(/(?<![\d.]\s?)(?<!20\d{2}\.\s{0,2})\b(\d{1,2})\.\s*(\d{1,2})\.\s*\(([월화수목금토일])\)/g, (m0, mo, d, w) => {
      const r = realWd(y0, +mo, +d);
      if (r && r !== w) {
        n++;
        return m0.slice(0, -2) + r + ")";
      }
      return m0;
    });
    return { text: t2, count: n };
  }
  var SCOPE_RE = /^\s*[“"‘']?\s*본 공문은\s.*발송\s*[”"’']?\s*$/;
  function applyScope(text2, phrase = "") {
    const body = String(text2 || "").split("\n").filter((l) => !SCOPE_RE.test(l)).join("\n").replace(/\s+$/, "");
    const out = phrase ? body ? body + "\n\n" + phrase : phrase : body;
    return out ? out + "\n" : "";
  }
  var SCHOOL_LEVELS = ["유", "초", "중", "고", "특수"];
  var SINGLE = { 유: "유치원", 초: "초등학교", 중: "중학교", 고: "고등학교", 특수: "특수학교" };
  function buildScope(levels, sender, mode, reach) {
    sender = (sender || "").trim() || "시교육청";
    let target;
    if (mode === "office") target = "교육(지원)청";
    else {
      const p = SCHOOL_LEVELS.filter((k) => (levels || []).includes(k));
      const lv = !p.length ? "" : p.length === 1 ? SINGLE[p[0]] : p.join("·") + (["초", "고"].includes(p[p.length - 1]) ? "등학교" : "학교");
      if (reach === "해당") target = lv ? "해당 " + lv : "해당학교";
      else if (lv) target = "전 " + lv;
      else return "";
    }
    return "“본 공문은 " + sender + "에서 " + target + "까지 발송”";
  }
  function formatCleanup(text2, { end = true, scope = "" } = {}) {
    const notes = [];
    let t2 = applyScope(text2, "");
    t2 = stripMarkdown(t2);
    t2 = normalizeDates(t2);
    const before = t2;
    t2 = normalizeTimes(t2);
    if (t2 !== before) notes.push("시간을 24시간제로 바꿨습니다");
    t2 = thousands(t2);
    t2 = normalizeItems(t2);
    t2 = normalizeAttach(t2);
    t2 = t2.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim() + "\n";
    const fw = fixWeekdays(t2);
    t2 = fw.text;
    if (fw.count) notes.push("요일 " + fw.count + "곳을 날짜에 맞게 고쳤습니다");
    if (end) t2 = ensureEnd(t2);
    if (scope) t2 = applyScope(t2, scope);
    return { text: t2, notes };
  }
  var HEADER_LINE_RE = /^\s*[[【(]?\s*(제\s*목|수\s*신(?:\s*자)?|경\s*유|발\s*신(?:\s*명\s*의)?|시\s*행(?:\s*일\s*자)?|문\s*서\s*번\s*호)\s*[\]】)]?\s*(?:[:：]\s*|\s{2,}|\t\s*|$)(.*)$/;
  function splitHeader(text2) {
    const L2 = stripMarkdown(text2).replace(/\r\n?/g, "\n").split("\n");
    let title = "", recv = "", i = 0;
    for (; i < L2.length; i++) {
      const s = L2[i].trim();
      if (!s) continue;
      if (itemLevel(s) !== null) break;
      const m = HEADER_LINE_RE.exec(s);
      if (!m) break;
      const key = m[1].replace(/\s+/g, "");
      if (key === "제목" && !title) title = m[2].trim();
      else if (key.startsWith("수신") && !recv) recv = m[2].trim();
    }
    let rest = L2.slice(i);
    if (!title && rest.length) {
      const head = rest[0].trim();
      const nxt = (rest.slice(1).find((x) => x.trim()) || "").trim();
      if (head && itemLevel(head) === null && !head.includes("|") && head.length <= 90 && !/^(붙임|※|-)/.test(head) && /^(1\.\s|○|가정|안녕)/.test(nxt)) {
        title = head;
        rest = rest.slice(1);
      }
    }
    return { title, recv, body: rest.join("\n").replace(/^\n+|\n+$/g, "") };
  }
  function orderErrors(L2) {
    const errs = [];
    let eh = null, en = null;
    for (const ln of L2) {
      const s = ln.trim();
      if (/^\d{1,2}\.\s/.test(s)) {
        eh = en = null;
        continue;
      }
      let m = /^([가-하])\.\s/.exec(s);
      if (m) {
        const idx = "가나다라마바사아자차카타파하".indexOf(m[1]);
        if (idx === 0) eh = 1;
        else if (eh === null || idx !== eh) {
          errs.push("‘" + ("가나다라마바사아자차카타파하"[eh ?? 0] || "가") + ".’ 차례에 ‘" + m[1] + ".’");
          eh = idx + 1;
        } else eh++;
        en = null;
        continue;
      }
      m = /^(\d{1,2})\)\s/.exec(s);
      if (m) {
        const n = +m[1];
        if (n === 1) en = 2;
        else if (en === null || n !== en) {
          errs.push("‘" + (en || 1) + ")’ 차례에 ‘" + n + ")’");
          en = n + 1;
        } else en++;
      }
    }
    return errs;
  }
  function checkDoc(body, { kind = "cover", docType = "내부결재", title = "", basis = "" } = {}) {
    const text2 = applyScope(body || "", "").replace(/\s+$/, "");
    if (!text2.trim()) return [["오류", "본문이 비어 있습니다."]];
    const issues = [];
    const L2 = text2.split("\n"), nonempty = L2.filter((l) => l.trim());
    const cover = kind === "cover" || kind === "edufine";
    const first = nonempty[0].trim();
    const att = L2.findIndex((l) => /^\s*붙임(\s|$)/.test(l));
    const main2 = att >= 0 ? L2.slice(0, att) : L2;
    const attach = att >= 0 ? L2.slice(att).filter((l) => l.trim()) : [];
    const mainText = main2.join("\n"), flat = mainText.replace(/\s+/g, " ");
    if (cover) {
      if (HEADER_LINE_RE.test(first) && itemLevel(first) === null) issues.push(["주의", "본문 첫 줄에 제목·수신 줄이 있습니다. 제목은 위쪽 제목 칸에 따로 적습니다."]);
      const nums = [...mainText.matchAll(/^(\d{1,2})\.\s/gm)].map((m) => +m[1]);
      if (nums.length && nums.join() !== nums.map((_, i) => i + 1).join()) issues.push(["확인", "항목 번호가 [" + nums.join(", ") + "] 순서입니다. 번호 누락·중복을 확인하세요."]);
      if (nums.length > 3) issues.push(["안내", "최상위 항목이 " + nums.length + "개입니다. 표지 공문은 보통 1. 관련, 2. 용건 두 항목으로 쓰고 세부 내용은 가. 나. 다.로 둡니다."]);
      if (kind === "cover" && docType === "내부결재" && /주시[기길]\s*바랍니다/.test(flat)) issues.push(["확인", "내부결재인데 ‘…주시기 바랍니다’ 표현이 있습니다. 발송 문서라면 결재·발송 구분을 바꾸세요."]);
      if (kind === "cover" && ["학교·교육지원청 발송", "타 부서 협조(대내)", "외부 기관 발송"].includes(docType) && !flat.includes("바랍니다") && /하고자\s*합니다/.test(flat)) issues.push(["확인", "발송 문서인데 ‘…하고자 합니다’(내부결재 표현)로 끝납니다."]);
      if (kind === "cover" && docType === "외부 기관 발송" && !flat.includes("귀 기관")) issues.push(["안내", "외부 기관 문서는 보통 '1. 귀 기관의 무궁한 발전을 기원합니다.'로 시작합니다."]);
      const docNums = [...String(basis || "").matchAll(/-\s*(\d{2,6})/g)].map((m) => m[1]);
      if (docNums.length && !docNums.some((n) => mainText.includes(n))) issues.push(["확인", "관련 근거에 적은 문서번호가 본문에 없습니다."]);
    }
    const ord = orderErrors(main2);
    if (ord.length) issues.push(["확인", "항목 부호 순서를 확인하세요: " + ord.slice(0, 3).join(", ")]);
    const todo = (text2.match(/\[(?:확인 필요|실적 확인 필요|판독 불가)[^\]]*\]/g) || []).length;
    if (todo) issues.push(["확인", "[확인 필요] 표시가 " + todo + "곳 있습니다. 결재 전에 모두 채우세요."]);
    const blanks = L2.filter((l) => /○{2,}|20○○|○\.\s*○\.|\(○\)/.test(l)).length;
    if (blanks) issues.push(["확인", "채우지 않은 ○○ 빈칸이 " + blanks + "줄에 남아 있습니다."]);
    if (/〔(?:주민번호|휴대전화|전자우편|번호)\d+〕/.test(text2)) issues.push(["확인", "가려 둔 연락처 표시(〔번호1〕 등)가 남아 있습니다."]);
    if (/\*\*|^#{1,6}\s|```/m.test(text2)) issues.push(["주의", "마크다운 기호가 남아 있습니다. [서식 정리]를 누르세요."]);
    if (/\b20\d{2}-\d{1,2}-\d{1,2}\b/.test(text2)) issues.push(["주의", "2026-10-12 형태의 날짜가 있습니다. 공문 표기는 2026. 10. 12. 입니다."]);
    if (/(오전|오후)\s*\d{1,2}\s*시/.test(text2)) issues.push(["주의", "‘오전/오후 ○시’ 표기가 있습니다. 공문은 24시간제(17:00)로 씁니다."]);
    if (/(?<![\d,.])\d{4,}\s*원/.test(text2)) issues.push(["주의", "천 단위 구분(,)이 없는 금액이 있습니다."]);
    const noKo = [...mainText.matchAll(/(?<![\d,.])(\d{1,3}(?:,\d{3})+)\s*원(?!\s*\()/g)].filter((m) => !/[x×=]/.test(mainText.slice(Math.max(0, m.index - 12), m.index + 20))).length;
    if (cover && noKo) issues.push(["안내", "한글 병기가 없는 금액이 " + noKo + "건 있습니다. [금액 한글 병기]를 쓸 수 있습니다."]);
    for (const b of weekdayMismatches(text2)) issues.push(["주의", "요일 불일치: " + b]);
    if (cover || kind === "plan" || kind === "report") {
      if (!/끝\.\s*$/.test(nonempty[nonempty.length - 1])) issues.push(["주의", "마지막 줄 끝에 '끝.' 표시가 없습니다. [서식 정리]를 누르세요."]);
      if ((text2.match(/(?:^|\s)끝\.\s*$/gm) || []).length > 1) issues.push(["확인", "'끝.' 표시가 두 번 이상 있습니다."]);
    }
    if (attach.length) {
      const bad = [], ordN = [];
      for (const ln of attach) {
        let core = ln.replace(END_RE, "").trim().replace(/^붙임\s*/, "");
        const m = /^(\d{1,2})\.\s*(.*)$/.exec(core);
        if (m) {
          ordN.push(+m[1]);
          core = m[2];
        }
        if (core && !/\d+\s*부\.?$/.test(core)) bad.push(core.slice(0, 20));
      }
      if (bad.length) issues.push(["안내", "붙임 줄이 '○○ 1부.'로 끝나지 않습니다: " + bad.slice(0, 3).join(" / ")]);
      if (ordN.length && ordN.join() !== ordN.map((_, i) => i + 1).join()) issues.push(["확인", "붙임 번호가 [" + ordN.join(", ") + "] 순서입니다."]);
      if (attach.length === 1 && ordN.length) issues.push(["안내", "붙임이 하나뿐이면 번호 없이 '붙임  ○○ 1부.'로 씁니다."]);
    } else if (cover && /붙임과 같이|\[붙임|<붙임|붙임\s*참조/.test(mainText)) issues.push(["확인", "본문에서 붙임을 가리키는데 붙임 줄이 없습니다."]);
    for (const [re, fmt2] of [[/제\s*(\d{1,3})\s*차/g, "제$차"], [/(20\d{2})\s*학년도/g, "$학년도"]]) {
      const t1 = new Set([...String(title).matchAll(re)].map((m) => m[1])), b1 = new Set([...mainText.matchAll(re)].map((m) => m[1]));
      if (t1.size && b1.size && ![...t1].some((x) => b1.has(x))) issues.push(["확인", "제목은 ‘" + [...t1].map((x) => fmt2.replace("$", x)).join(", ") + "’인데 본문은 ‘" + [...b1].map((x) => fmt2.replace("$", x)).join(", ") + "’입니다."]);
    }
    const hits = (re, src2 = text2) => [...new Set([...src2.matchAll(re)].map((m) => m[0].trim()))];
    const DATE_RULES = [
      [/(?<!\d)(?:19|20)\d{2}\.\d{1,2}\.\d{1,2}\.?/g, "연·월·일 사이를 한 칸씩 띄웁니다(2026. 12. 6.)"],
      [/(?<!\d)(?:19|20)\d{2}\. 0\d\.|(?<!\d)(?:19|20)\d{2}\. \d{1,2}\. 0\d(?!\d)/g, "월·일 앞에 0을 쓰지 않습니다(2026. 3. 2.)"],
      [/(?<!\d)(?:19|20)\d{2}\. \d{1,2}\. \d{1,2}(?![\d.])/g, "일 뒤에도 온점을 찍습니다(2026. 12. 6.)"],
      [/[\d.:()가-힣]*\d[.)]?(?:[ \t]+[~∼][ \t]*|[ \t]*[~∼][ \t]+)\d[\d.: ]*/g, "기간·시간의 물결표는 앞뒤를 붙입니다(2026. 3. 2.~12. 31., 10:00~12:00)"],
      [/(?<![가-힣\d])[천만백]원(?![가-힣])|\d\s*천원|\d\s*만원/g, "금액 단위는 띄어 씁니다(천 원, 5만 원)"],
      [/(?<![\d:])\d:\d{2}(?!\d)/g, "시가 한 자리면 앞에 0을 씁니다(09:00)"]
    ];
    for (const [re, why] of DATE_RULES) {
      const f = hits(re);
      if (f.length) issues.push(["주의", why + ": " + f.slice(0, 3).join(", ") + (f.length > 3 ? " 외 " + (f.length - 3) + "곳" : "")]);
    }
    if (cover && /(?:19|20)\d{2}년\s?\d{1,2}월\s?\d{1,2}일/.test(text2)) issues.push(["주의", "‘2026년 12월 6일’ 꼴이 있습니다. 공문은 숫자와 온점(2026. 12. 6.)으로 씁니다."]);
    if (L2.some((l) => /^\s*(첨부|별첨)\s*[:：]?/.test(l))) issues.push(["주의", "‘첨부/별첨’ 대신 ‘붙임’으로 쓰고 두 칸 띄운 뒤 이름과 수량을 적습니다(붙임  계획서 1부.)."]);
    const PRIV = [
      ["주민등록번호", /(?<!\d)\d{6}\s?-\s?[1-4]\d{6}(?!\d)/g],
      ["휴대전화", /(?<!\d)01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}(?!\d)/g],
      ["전자우편", /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g],
      ["학년·반과 이름", /\d\s?학년\s?\d{1,2}\s?반\s?(?:\d{1,2}\s?번\s?)?(?!학생|담임|교사|전체|대상|모두)[가-힣]{2,4}(?=[\s,)(]|$)/gm],
      ["생년월일", /(?:19|20)\d{2}\.\s?\d{1,2}\.\s?\d{1,2}\.?\s?생|(?:19|20)\d{2}년\s?\d{1,2}월\s?\d{1,2}일\s?생/g],
      ["상세 주소", /[가-힣]{1,8}(?:로|길)\s?\d{1,4}(?:-\d{1,4})?(?:번길\s?\d{1,4})?\s?,?\s?\d{1,4}\s?(?:동|호)(?![가-힣])/g]
    ];
    const priv = PRIV.map(([n, re]) => [n, hits(re).length]).filter((x) => x[1]);
    if (priv.length) issues.push([priv.some((x) => x[0] === "주민등록번호") ? "오류" : "확인", "개인정보로 보이는 내용이 있습니다(" + priv.map(([n, c]) => n + " " + c + "곳").join(", ") + "). 발송·공개 문서라면 지우거나 가리세요."]);
    for (const ln of L2) {
      const tot = [...ln.matchAll(/(\d+)\s*명\s*(?:전원|중|가운데)|(?:응답자|대상|총|전체)\s*(\d+)\s*명/g)].map((m) => +(m[1] || m[2]));
      if (!tot.length) continue;
      for (const m of ln.matchAll(/(\d+)\s*명[,·\s]*\(?\s*(\d+(?:\.\d+)?)\s*%/g)) {
        const n = +m[1], pct = +m[2], N = tot[0];
        if (n !== N && N > 0 && Math.abs(n / N * 100 - pct) > 0.6) issues.push(["확인", `${n}명은 ${N}명의 ${(n / N * 100).toFixed(1)}%인데 ${pct}%로 적혀 있습니다: ${ln.trim().slice(0, 40)}`]);
      }
    }
    if (!issues.length) issues.push(["양호", "자동 점검에서 걸러진 항목이 없습니다. 사실·날짜·금액은 직접 확인하세요."]);
    return issues;
  }

  // js/views/gongmun.js
  var DEF = {
    kind: "cover",
    docType: "내부결재",
    bodyForm: BODY_FORMS[0],
    planType: PLAN_TYPES[0],
    title: "",
    recipient: "",
    basis: "",
    dept: "",
    school: "",
    attachNames: "",
    facts: "",
    material: "",
    formatRef: "",
    scopeOn: false,
    levels: [],
    scopeMode: "school",
    reach: "전",
    doc: "",
    log: "",
    maskTable: {}
  };
  var gm = null;
  var files = [];
  var undo = [];
  var busy = null;
  var lastExternal = "write";
  var root2 = null;
  var nav3 = () => {
  };
  function setGmNavigator(fn) {
    nav3 = fn;
  }
  function ensure() {
    if (!gm) gm = { ...DEF, ...state.gmDraft || {} };
    if (!gm.dept && state.settings.userDept) gm.dept = state.settings.userDept;
    return gm;
  }
  var persist = debounce(() => {
    state.gmDraft = { ...gm };
    save("gm");
  }, 600);
  registerHook("toGongmun", async (fs) => {
    ensure();
    nav3("gongmun");
    await addFiles(fs);
  });
  registerHook("attachToGongmun", async (line2) => {
    ensure();
    gm.facts = (gm.facts ? String(gm.facts).replace(/\s+$/, "") + "\n" : "") + line2;
    state.gmDraft = { ...gm };
    save("gm");
    nav3("gongmun");
  });
  function renderGongmun(el) {
    root2 = el;
    ensure();
    el.innerHTML = "";
    const kindsHtml = KINDS.map((k) => '<button class="kind" data-kind="' + k.key + '"><span>' + k.icon + "</span><b>" + k.label + "</b><small>" + k.desc + "</small></button>").join("");
    const page = h(`<div class="page gm">
  <div class="page-head"><h2>📄 공문 작업실</h2><p class="muted">왼쪽에 내용을 넣고 [AI로 작성] → 오른쪽 용지에서 바로 고치거나 [수정 요청]. API가 막히면 [요청문 복사]로 다른 AI에서 받아 와 붙여 넣으세요.</p></div>
  <div class="gm-kinds">${kindsHtml}</div>
  <div class="gm-grid">
   <section class="gm-left">
    <div class="card" data-sub></div>
    <div class="card">
      <h3>② 기본 정보</h3>
      <label class="lbl">제목 <small class="muted">비워 두면 AI가 짓습니다</small></label><input class="inp" data-f="title" placeholder="예: 2026학년도 학교체육 담당자 협의회 개최">
      <div data-recvrow><label class="lbl">수신</label><input class="inp" data-f="recipient" placeholder="내부결재 / 수신자 참조 / ○○과장"></div>
      <label class="lbl">관련 근거 <small class="muted">문서번호</small></label><input class="inp" data-f="basis" placeholder="예: 인성체육급식과-21604(2026. 10. 12.)">
      <div class="two"><div><label class="lbl" data-deptlbl>담당 부서</label><input class="inp" data-f="dept" placeholder="예: 인성체육급식과"></div>
      <div><label class="lbl">붙임 문서명</label><input class="inp" data-f="attachNames" placeholder="예: 운영 계획 1부, 신청서 1부"></div></div>
    </div>
    <div class="card">
      <div class="row between"><h3>③ 담을 내용 <small class="muted">작성자가 확인한 사실 — 가장 우선</small></h3><button class="btn sm" data-facts>항목 틀 넣기</button></div>
      <textarea class="inp" rows="8" data-f="facts" placeholder="예) 12. 9.(수) 15:00 별관 회의실, 학교체육 담당 장학사 12명 협의회, 안건: 2027 운영계획, 예산 없음"></textarea>
      <div class="hint small muted" data-hint></div>
    </div>
    <div class="card">
      <div class="row between"><h3>④ 참고 자료 <small class="muted">관련 공문·캡처·엑셀</small></h3><button class="btn sm" data-addfile>파일 넣기</button></div>
      <div class="drop small-drop" data-drop>파일·글을 끌어 놓거나, 여기를 누른 뒤 <b>Ctrl+V</b>로 캡처·글 붙여넣기<br><span class="muted small">PDF·이미지는 AI가 직접 읽고, HWPX·DOCX·XLSX·TXT는 글을 뽑아 보냅니다 (HWP는 한글 도우미)</span></div>
      <div class="flist" data-files></div>
      <details><summary>붙여넣은 글 (관련 공문 본문 등)</summary><textarea class="inp" rows="5" data-f="material" placeholder="받은 공문, 메신저 내용, 계획서 일부 등을 붙여 넣으세요"></textarea></details>
      <details><summary>형식 참고 — 지난 공문·내 양식 (구성·문체만 따름)</summary><textarea class="inp" rows="5" data-f="formatRef" placeholder="작년 공문이나 내 양식을 붙여 넣으면 그 구성을 따릅니다. 날짜·금액은 가져오지 않습니다."></textarea></details>
    </div>
    <div class="card" data-scopecard>
      <label class="row gap"><input type="checkbox" data-scopeon> <b>발송 범위 문구</b> <small class="muted">본문 끝 “본 공문은 … 발송”</small></label>
      <div data-scopebox class="row gap wrap"></div>
    </div>
   </section>
   <section class="gm-right">
    <div class="gm-bar">
      <button class="btn primary" data-write>✨ AI로 작성</button>
      <div class="split"><button class="btn" data-ext="write">📋 요청문 복사</button>${AI_SITES.map((s) => '<button class="btn site" data-site="' + s.key + '" style="--c:' + s.color + '" title="요청문을 복사하고 ' + s.name + ' 열기">' + s.name + "</button>").join("")}</div>
      <span class="grow"></span><span class="muted small" data-status></span><button class="btn sm danger" data-cancel hidden>취소</button>
    </div>
    <div class="paper">
      <input class="paper-title" data-f="title" placeholder="제목">
      <div class="paper-recv" data-recvline></div>
      <textarea class="paper-body" data-doc spellcheck="false" placeholder="여기에 결과가 나옵니다. 직접 쓰거나 고쳐도 됩니다.&#10;&#10;[기본 틀 넣기]로 형식 예시를 넣고 ○○ 자리를 채워도 됩니다."></textarea>
    </div>
    <div class="gm-bar wrap">
      <button class="btn" data-tidy title="항목 들여쓰기·날짜·24시간제·요일·붙임·끝.">🧹 서식 정리</button>
      <button class="btn" data-won>₩ 금액 한글 병기</button>
      <button class="btn" data-check>✅ 점검</button>
      <button class="btn" data-skel>기본 틀 넣기</button>
      <button class="btn" data-undo>↶ 되돌리기</button>
      <span class="grow"></span>
      <button class="btn" data-copy="all">복사</button><button class="btn" data-copy="hwp" title="한글에 붙이면 줄·들여쓰기 유지">한글용 복사</button><button class="btn" data-copy="title">제목만</button><button class="btn" data-copy="body">본문만</button>
      <button class="btn" data-hwpx>⬇ HWPX</button><button class="btn" data-store>보관</button><button class="btn" data-hist>보관함</button>
    </div>
    <div class="card refine">
      <div class="row between"><h3>✏️ 수정 요청 <small class="muted">한 줄에 하나씩 — 요청한 곳만 고치고 [수정 내역]을 보여 줍니다</small></h3></div>
      <div class="chips" data-chips>${REFINES.map(([l, t2]) => '<button class="chip" data-t="' + esc(t2) + '">' + esc(l) + "</button>").join("")}</div>
      <textarea class="inp" rows="3" data-req placeholder="예) 일시를 12. 10.(목) 14:00으로 변경&#10;행정사항에 '주차 공간 협소, 대중교통 이용' 추가"></textarea>
      <div class="row gap"><button class="btn primary" data-edit>✨ AI로 고치기</button><div class="split"><button class="btn" data-ext="edit">📋 수정 요청문 복사</button>${AI_SITES.map((s) => '<button class="btn site" data-site2="' + s.key + '" style="--c:' + s.color + '">' + s.name + "</button>").join("")}</div></div>
    </div>
    <div class="card paste" data-pastebox hidden>
      <h3>📥 다른 AI의 답 붙여넣기 <small class="muted" data-pastemode></small></h3>
      <p class="muted small">Gemini·Claude·ChatGPT에 요청문을 붙여 넣고(Ctrl+V) 받은 답을 통째로 복사해 여기에 붙여 넣으세요. 제목 분리·서식 정리·가린 연락처 되살리기·수정 내역까지 똑같이 처리합니다.</p>
      <textarea class="inp" rows="6" data-ans placeholder="받은 답을 여기에 붙여 넣기"></textarea>
      <div class="row gap"><button class="btn primary" data-apply>문서에 넣기</button><button class="btn ghost" data-closepaste>닫기</button></div>
    </div>
    <div class="card" data-out hidden></div>
   </section>
  </div></div>`);
    el.appendChild(page);
    bind(page);
    drawKind(page);
    drawFiles(page);
  }
  function bind(p) {
    $$("[data-f]", p).forEach((inp) => {
      inp.value = gm[inp.dataset.f] || "";
      inp.addEventListener("input", () => {
        gm[inp.dataset.f] = inp.value;
        $$('[data-f="' + inp.dataset.f + '"]', p).forEach((o) => {
          if (o !== inp) o.value = inp.value;
        });
        if (inp.dataset.f === "recipient") drawRecvLine(p);
        persist();
      });
    });
    const doc = $("[data-doc]", p);
    doc.value = gm.doc || "";
    doc.addEventListener("input", () => {
      gm.doc = doc.value;
      persist();
    });
    doc.addEventListener("focus", () => pushUndo());
    $$("[data-kind]", p).forEach((b) => b.onclick = () => {
      gm.kind = b.dataset.kind;
      persist();
      drawKind(p);
    });
    $("[data-facts]", p).onclick = () => {
      const t2 = gm.kind === "cover" ? factsTemplate(gm.bodyForm) : FACTS[gm.kind] || "";
      const ta = $("[data-f=facts]", p);
      ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + t2;
      gm.facts = ta.value;
      persist();
      ta.focus();
    };
    $("[data-addfile]", p).onclick = async () => addFiles(await pickFiles(".pdf,.png,.jpg,.jpeg,.gif,.webp,.bmp,.hwp,.hwpx,.docx,.xlsx,.txt,.csv,.md"));
    const drop = $("[data-drop]", p);
    drop.tabIndex = 0;
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("over");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove("over");
      const fs = Array.from(e.dataTransfer.files || []);
      if (fs.length) return addFiles(fs);
      const t2 = e.dataTransfer.getData("text/plain");
      if (t2 && t2.trim()) {
        const ta = $("[data-f=material]", p);
        ta.value = (ta.value ? ta.value + "\n\n" : "") + t2;
        gm.material = ta.value;
        ta.closest("details").open = true;
        persist();
        toast("붙여넣은 글에 넣었습니다.");
      }
    });
    drop.addEventListener("paste", (e) => {
      const fs = Array.from(e.clipboardData.files || []);
      if (fs.length) {
        e.preventDefault();
        addFiles(fs.map((f, i) => f.name === "image.png" ? new File([f], "캡처" + (files.length + i + 1) + ".png", { type: f.type }) : f));
      } else {
        const t2 = e.clipboardData.getData("text");
        if (t2) {
          e.preventDefault();
          const ta = $("[data-f=material]", p);
          ta.value = (ta.value ? ta.value + "\n\n" : "") + t2;
          gm.material = ta.value;
          ta.closest("details").open = true;
          persist();
        }
      }
    });
    drop.onclick = () => drop.focus();
    $("[data-scopeon]", p).onchange = (e) => {
      gm.scopeOn = e.target.checked;
      persist();
      drawScope(p);
    };
    $("[data-write]", p).onclick = () => aiWrite(p);
    $("[data-edit]", p).onclick = () => aiEdit(p);
    $("[data-cancel]", p).onclick = () => {
      if (busy) busy.abort();
    };
    $$("[data-ext]", p).forEach((b) => b.onclick = () => external(p, b.dataset.ext, null));
    $$("[data-site]", p).forEach((b) => b.onclick = () => external(p, "write", b.dataset.site));
    $$("[data-site2]", p).forEach((b) => b.onclick = () => external(p, "edit", b.dataset.site2));
    $("[data-apply]", p).onclick = () => applyAnswer(p);
    $("[data-closepaste]", p).onclick = () => $("[data-pastebox]", p).hidden = true;
    $$("[data-chips] .chip", p).forEach((c) => c.onclick = () => {
      const ta = $("[data-req]", p);
      ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + c.dataset.t;
      ta.focus();
    });
    $("[data-tidy]", p).onclick = () => {
      if (!getDoc(p).trim()) return toast("문서가 비어 있습니다.");
      pushUndo();
      const cover = gm.kind === "cover" || gm.kind === "edufine";
      const r = formatCleanup(getDoc(p), { end: gm.kind !== "notice" && gm.kind !== "minutes", scope: cover ? scopePhrase() : "" });
      setDoc(p, r.text);
      toast("서식을 정리했습니다" + (r.notes.length ? " · " + r.notes.join(", ") : ""));
    };
    $("[data-won]", p).onclick = () => {
      pushUndo();
      const t2 = annotateAmounts(getDoc(p));
      if (t2 === getDoc(p)) toast("병기할 금액이 없습니다.");
      else {
        setDoc(p, t2);
        toast("금액에 한글을 병기했습니다.");
      }
    };
    $("[data-check]", p).onclick = () => showCheck(p);
    $("[data-skel]", p).onclick = async () => {
      let t2 = "";
      if (gm.kind === "cover") t2 = officialSkeleton(gm.docType, gm.bodyForm, gm.basis);
      else t2 = SKEL[gm.kind] || "";
      if (!t2) return toast("이 종류는 기본 틀이 없습니다.");
      if (getDoc(p).trim() && !await confirmBox("지금 문서를 기본 틀로 바꿀까요? (되돌리기 가능)")) return;
      pushUndo();
      setDoc(p, t2);
    };
    $("[data-undo]", p).onclick = () => {
      if (!undo.length) return toast("되돌릴 것이 없습니다.");
      setDoc(p, undo.pop(), false);
      toast("되돌렸습니다.");
    };
    $$("[data-copy]", p).forEach((b) => b.onclick = async () => {
      const k = b.dataset.copy;
      const full = exportText();
      const t2 = k === "title" ? gm.title : k === "body" ? getDoc(p) : full;
      if (!t2.trim()) return toast("복사할 내용이 없습니다.");
      const ok = k === "hwp" ? await copyRich(full) : await copyText(t2);
      toast(ok ? "복사했습니다." : "복사하지 못했습니다.");
    });
    $("[data-hwpx]", p).onclick = async () => {
      if (!getDoc(p).trim()) return toast("문서가 비어 있습니다.");
      const head = gm.kind === "cover" || gm.kind === "edufine" ? [["수신", gm.recipient], ["(경유)", ""]] : [];
      const blob = await buildDocHwpx(gm.title || "문서", getDoc(p), head.filter((x) => x[1]));
      download(blob, safeName(gm.title || KIND_LABEL[gm.kind]) + ".hwpx");
    };
    $("[data-store]", p).onclick = () => {
      if (!getDoc(p).trim()) return toast("문서가 비어 있습니다.");
      state.gmHistory.unshift({ id: newId("gm"), at: nowStamp(), kind: gm.kind, docType: gm.docType, bodyForm: gm.bodyForm, title: gm.title, recipient: gm.recipient, basis: gm.basis, doc: getDoc(p) });
      state.gmHistory = state.gmHistory.slice(0, 60);
      save("gm");
      toast("보관함에 넣었습니다.");
    };
    $("[data-hist]", p).onclick = () => openHistory(p);
  }
  var FACTS = {
    edufine: "사업명(연수명): \n일시·장소: \n대상·인원: \n구입 품목 또는 지급 내역(단가x수량): \n총액: \n지급처: \n예산과목: \n붙임: 지출품의서 1부, ",
    plan: "사업명: \n일시·기간: \n장소: \n대상·인원: \n주관·협조: \n예산·재원: \n주요 내용: \n",
    report: "근거(계획): \n실시 일시·기간: \n장소: \n참여 대상·인원(계획 대비): \n주요 실적: \n예산 집행(계획/집행/잔액): \n성과·만족도(수치가 있을 때만): \n문제점·개선: \n",
    notice: "학교명: \n안내 내용: \n일시·장소: \n대상: \n준비물·비용: \n회신·동의 필요 여부(기한): \n문의: \n",
    minutes: "회의명: \n일시·장소: \n참석자: \n작성자: \n안건: \n발언·협의 메모: \n결정 사항: \n",
    refine: ""
  };
  var SKEL = {
    plan: "○○ 운영 계획(안)\n\n1. 근거\n  가. 관련 공문·법령: [ ]\n2. 추진 배경 및 목적\n  가. 추진 배경\n  나. 추진 목적\n3. 사업 개요\n  가. 사업명:\n  나. 일시:\n  다. 장소:\n  라. 대상:\n4. 세부 추진 계획\n  가. 사전 준비\n  나. 운영\n  다. 사후 정리\n5. 소요 예산\n6. 행정사항\n7. 기대효과\n\n붙임  1. [붙임 서식명] 1부.  끝.\n",
    report: "○○ 결과 보고서\n\n1. 추진 개요\n2. 추진 실적\n3. 예산 집행 결과\n4. 주요 성과\n5. 문제점 및 개선 방안(환류)  끝.\n",
    notice: "○○ 안내\n\n학부모님, 안녕하십니까?\n\n1. 일시:\n2. 장소:\n3. 대상:\n4. 준비물:\n\n2026.  .  .\n\n○○학교장\n",
    minutes: "○○ 회의록\n\n1. 회의 개요\n  가. 일시:\n  나. 장소:\n  다. 참석자:\n2. 안건\n3. 협의 내용\n4. 협의 결과\n5. 향후 조치 계획\n담당 | 조치 내용 | 기한\n",
    edufine: "1. 관련: ○○과-○○○○(20○○. ○. ○.)\n2. ○○을 다음과 같이 지급하고자 합니다.\n  가. 일시:\n  나. 장소:\n  다. 금액: 금○○○,000원(금○○만원)\n    - 내역: ○○,000원x○명=○○○,000원\n  라. 예산과목:\n\n붙임  1. 지출품의서 1부.\n      2. ○○ 내역 1부.  끝.\n"
  };
  function getDoc(p) {
    return $("[data-doc]", p || root2).value;
  }
  function setDoc(p, t2, push2 = true) {
    const ta = $("[data-doc]", p || root2);
    if (push2 && ta.value !== t2) pushUndo();
    ta.value = t2;
    gm.doc = t2;
    persist();
  }
  function pushUndo() {
    const cur2 = gm.doc || "";
    if (undo[undo.length - 1] !== cur2) {
      undo.push(cur2);
      if (undo.length > 40) undo.shift();
    }
  }
  function scopePhrase() {
    if (!gm.scopeOn) return "";
    return buildScope(gm.levels, state.settings.gmSender, gm.scopeMode, gm.reach);
  }
  function exportText() {
    const body = (gm.doc || "").replace(/\n+$/, "");
    const head = [];
    if (gm.title) head.push(gm.title, "");
    if ((gm.kind === "cover" || gm.kind === "edufine") && gm.recipient) head.push("수신  " + gm.recipient, "");
    return head.join("\n") + (head.length ? "\n" : "") + body + "\n";
  }
  function drawKind(p) {
    $$("[data-kind]", p).forEach((b) => b.classList.toggle("on", b.dataset.kind === gm.kind));
    const sub = $("[data-sub]", p);
    const k = gm.kind;
    let html = "<h3>① " + esc(KIND_LABEL[k]) + "</h3>";
    if (k === "cover") {
      html += '<label class="lbl">결재·발송 구분</label><select class="inp" data-s="docType">' + DOC_TYPES.map((t2) => "<option>" + t2 + "</option>").join("") + '</select><label class="lbl">본문 형태</label><select class="inp" data-s="bodyForm">' + BODY_FORMS.map((t2) => "<option>" + t2 + "</option>").join("") + "</select>";
    } else if (k === "plan" || k === "report") {
      const list2 = k === "plan" ? PLAN_TYPES : REPORT_TYPES;
      if (!list2.includes(gm.planType)) gm.planType = list2[0];
      html += '<label class="lbl">사업 유형</label><select class="inp" data-s="planType">' + list2.map((t2) => "<option>" + t2 + "</option>").join("") + "</select>";
    } else if (k === "refine") {
      html += '<p class="muted small">오른쪽 용지에 기존 문서를 붙여 넣고 아래 [수정 요청]에 원하는 것을 적으세요. 요청이 없으면 맞춤법·공문체·서식만 다듬습니다.</p>';
    }
    html += '<div class="hint small muted" data-subhint></div>';
    sub.innerHTML = html;
    $$("[data-s]", sub).forEach((s) => {
      s.value = gm[s.dataset.s];
      s.onchange = () => {
        gm[s.dataset.s] = s.value;
        if (s.dataset.s === "docType") {
          gm.recipient = DOC_TYPE_INFO[s.value].recv;
          $$("[data-f=recipient]", p).forEach((i) => i.value = gm.recipient);
          gm.scopeOn = s.value === "학교·교육지원청 발송";
        }
        persist();
        drawKind(p);
      };
    });
    const hint = $("[data-subhint]", sub);
    if (k === "cover") hint.textContent = "▸ " + DOC_TYPE_INFO[gm.docType].hint + "\n▸ " + BODY_FORM_INFO[gm.bodyForm].hint;
    else if (k === "plan" || k === "report") hint.textContent = "▸ " + (TYPE_HINTS[gm.planType] || "");
    else if (k === "edufine") hint.textContent = "▸ 캡처·엑셀의 품목표를 넣으면 “단가x수량=합계” 산출식으로 바꿉니다. 예산과목은 내역 다음 줄.";
    else if (k === "notice") hint.textContent = "▸ 학부모가 읽기 쉬운 말로, 회신이 필요하면 자르는 선 아래 회신서를 붙입니다.";
    else if (k === "minutes") hint.textContent = "▸ 발언 메모를 안건별 요지·결정 사항·향후 조치 표로 정리합니다.";
    const cover = k === "cover" || k === "edufine";
    $("[data-recvrow]", p).hidden = !cover;
    $("[data-scopecard]", p).hidden = k !== "cover";
    $("[data-deptlbl]", p).textContent = k === "notice" ? "학교명" : "담당 부서";
    $("[data-write]", p).textContent = k === "refine" ? "✨ AI로 다듬기" : "✨ AI로 작성";
    $("[data-hint]", p).textContent = k === "cover" ? "자주 쓰는 항목: " + BODY_FORM_INFO[gm.bodyForm].facts.join(" · ") : "";
    if (cover && !gm.recipient && k === "cover") {
      gm.recipient = DOC_TYPE_INFO[gm.docType].recv;
      $$("[data-f=recipient]", p).forEach((i) => i.value = gm.recipient);
    }
    $("[data-scopeon]", p).checked = !!gm.scopeOn;
    drawScope(p);
    drawRecvLine(p);
  }
  function drawRecvLine(p) {
    const cover = gm.kind === "cover" || gm.kind === "edufine";
    $("[data-recvline]", p).textContent = cover && gm.recipient ? "수신  " + gm.recipient : "";
  }
  function drawScope(p) {
    const box = $("[data-scopebox]", p);
    box.hidden = !gm.scopeOn;
    if (!gm.scopeOn) return;
    box.innerHTML = SCHOOL_LEVELS.map((l) => '<label class="small"><input type="checkbox" data-lv="' + l + '"' + (gm.levels.includes(l) ? " checked" : "") + "> " + l + "</label>").join("") + '<select class="inp sm" data-reach><option value="전">전 학교까지</option><option value="해당">해당 학교까지</option><option value="office">교육(지원)청까지</option></select><input class="inp sm" data-sender placeholder="발신 약칭" style="width:110px"><div class="small muted w100" data-scopeprev></div>';
    const prev = () => {
      $("[data-scopeprev]", box).textContent = scopePhrase() || "학교급을 고르세요";
    };
    $$("[data-lv]", box).forEach((c) => c.onchange = () => {
      gm.levels = $$("[data-lv]", box).filter((x) => x.checked).map((x) => x.dataset.lv);
      persist();
      prev();
    });
    const rs = $("[data-reach]", box);
    rs.value = gm.scopeMode === "office" ? "office" : gm.reach;
    rs.onchange = () => {
      if (rs.value === "office") gm.scopeMode = "office";
      else {
        gm.scopeMode = "school";
        gm.reach = rs.value;
      }
      persist();
      prev();
    };
    const sd = $("[data-sender]", box);
    sd.value = state.settings.gmSender || "시교육청";
    sd.oninput = () => {
      state.settings.gmSender = sd.value;
      save("settings");
      prev();
    };
    prev();
  }
  async function addFiles(fs) {
    if (!fs || !fs.length) return;
    const p = root2;
    for (const f of fs) {
      const e = extOf(f.name);
      try {
        if (["png", "jpg", "jpeg", "gif", "webp", "bmp"].includes(e) || (f.type || "").startsWith("image/")) {
          const r = await shrinkImage(f, 2e3, 0.85, false);
          files.push({ name: f.name, kind: "inline", mime: "image/jpeg", b64: bytesToB64(new Uint8Array(await r.blob.arrayBuffer())), size: r.blob.size });
        } else if (e === "pdf") {
          if (f.size > 18 * 1024 * 1024) {
            toast(f.name + ": PDF가 너무 큽니다(18MB 이하).");
            continue;
          }
          files.push({ name: f.name, kind: "inline", mime: "application/pdf", b64: bytesToB64(new Uint8Array(await f.arrayBuffer())), size: f.size });
        } else if (e === "hwpx") {
          files.push({ name: f.name, kind: "text", text: await hwpxText(await f.arrayBuffer()), size: f.size });
        } else if (e === "docx") {
          files.push({ name: f.name, kind: "text", text: await docxText(await f.arrayBuffer()), size: f.size });
        } else if (e === "xlsx") {
          files.push({ name: f.name, kind: "text", text: await xlsxText(await f.arrayBuffer()), size: f.size });
        } else if (["txt", "csv", "md", "tsv", "json"].includes(e)) {
          files.push({ name: f.name, kind: "text", text: (await f.text()).slice(0, 6e4), size: f.size });
        } else if (e === "hwp") {
          if (await ping()) files.push({ name: f.name, kind: "text", text: await text(f), size: f.size });
          else {
            toast("HWP는 한글 도우미를 켜거나, 한글에서 HWPX로 저장해 넣어 주세요.", 5e3);
            continue;
          }
        } else {
          toast(f.name + ": 읽을 수 없는 형식입니다.");
          continue;
        }
      } catch (err2) {
        console.error(err2);
        toast(f.name + ": 읽지 못했습니다 — " + err2.message, 5e3);
      }
    }
    if (p && p.isConnected) drawFiles(p);
    toast("참고 자료 " + files.length + "개");
  }
  function drawFiles(p) {
    const box = $("[data-files]", p);
    box.innerHTML = "";
    files.forEach((f, i) => {
      const row2 = h('<div class="frow"><span class="ftag">' + (f.kind === "inline" ? f.mime === "application/pdf" ? "PDF" : "그림" : "글") + '</span><span class="fname"></span><span class="fsize">' + (f.kind === "text" ? f.text.length.toLocaleString() + "자" : fmtBytes(f.size)) + "</span>" + (f.kind === "text" ? '<button class="icon-btn" data-v title="내용 보기">👁</button>' : "") + '<button class="icon-btn" data-rm title="빼기">✕</button></div>');
      $(".fname", row2).textContent = f.name;
      $("[data-rm]", row2).onclick = () => {
        files.splice(i, 1);
        drawFiles(p);
      };
      const v = $("[data-v]", row2);
      if (v) v.onclick = () => openModal({ title: f.name, wide: true, body: '<pre class="pre scroll">' + esc(f.text.slice(0, 2e4)) + "</pre>" });
      box.appendChild(row2);
    });
  }
  function setBusy(p, label) {
    const st = $("[data-status]", p), cancel = $("[data-cancel]", p);
    $$("[data-write],[data-edit]", p).forEach((b) => b.disabled = !!label);
    st.textContent = label || "";
    cancel.hidden = !label;
    p.classList.toggle("busy", !!label);
  }
  function dataFor() {
    const textFiles = files.filter((f) => f.kind === "text");
    const material = [gm.material, ...textFiles.map((f) => "〈" + f.name + "〉\n" + f.text.slice(0, 3e4))].filter((x) => (x || "").trim()).join("\n\n");
    return { ...gm, dept: gm.kind === "notice" ? "" : gm.dept, school: gm.kind === "notice" ? gm.dept : "", material };
  }
  async function aiWrite(p) {
    if (gm.kind === "refine") {
      if (!$("[data-req]", p).value.trim()) $("[data-req]", p).value = "맞춤법, 띄어쓰기, 공문체를 바로잡고 표기 규칙에 맞게 정리하세요. 의미·사실·숫자는 바꾸지 마세요.";
      return aiEdit(p);
    }
    const d = dataFor();
    if (!d.facts.trim() && !d.material.trim() && !files.length) return toast("③ 담을 내용이나 ④ 참고 자료를 넣어 주세요.");
    if (!hasKey()) return askExternal(p, "write", "Gemini API 키가 없어 요청문 방식으로 진행합니다.");
    gm.maskTable = {};
    const mk = (s) => maskKeep(s, gm.maskTable);
    const parts = [textPart(buildTask(d) + "\n\n" + buildUserMessage(d, mk))];
    for (const f of files.filter((f2) => f2.kind === "inline")) parts.push(textPart("〈첨부: " + f.name + "〉"), dataPart(f.mime, f.b64));
    busy = new AbortController();
    setBusy(p, "AI 작성 중…");
    try {
      const r = await generate({ system: SYSTEM_WRITE, contents: [{ role: "user", parts }], signal: busy.signal, onNote: (m) => setBusy(p, m) });
      takeWritten(p, unmask(r.text, gm.maskTable), r.finish === "MAX_TOKENS" ? "응답이 길이 제한으로 끊겼습니다. 끝부분을 확인하세요." : "");
      toast("작성했습니다 (" + r.model + ")");
    } catch (e) {
      if (e.kind === "cancel") toast("취소했습니다.");
      else askExternal(p, "write", e.message);
    } finally {
      busy = null;
      setBusy(p, "");
    }
  }
  function takeWritten(p, text2, warn = "") {
    const { title, recv, body } = splitHeader(text2);
    if (title && !gm.title.trim()) {
      gm.title = title;
      $$("[data-f=title]", p).forEach((i) => i.value = title);
    }
    if (recv && (gm.kind === "cover" || gm.kind === "edufine") && !gm.recipient.trim()) {
      gm.recipient = recv;
      $$("[data-f=recipient]", p).forEach((i) => i.value = recv);
      drawRecvLine(p);
    }
    const cover = gm.kind === "cover" || gm.kind === "edufine";
    const end = !["notice", "minutes"].includes(gm.kind);
    const r = formatCleanup(body, { end, scope: cover ? scopePhrase() : "" });
    setDoc(p, r.text);
    showCheck(p, warn ? [["주의", warn]] : []);
  }
  async function aiEdit(p) {
    const doc = getDoc(p);
    if (!doc.trim()) return toast("고칠 문서가 없습니다. 용지에 문서를 넣어 주세요.");
    const req = $("[data-req]", p).value.trim();
    if (!req) return toast("수정 요청을 적어 주세요.");
    if (!hasKey()) return askExternal(p, "edit", "Gemini API 키가 없어 요청문 방식으로 진행합니다.");
    gm.maskTable = gm.maskTable || {};
    busy = new AbortController();
    setBusy(p, "AI가 고치는 중…");
    try {
      const user = editRequestText(maskKeep(applyScope(doc, ""), gm.maskTable), maskKeep(req, gm.maskTable));
      const r = await generate({ system: EDIT_SYSTEM, contents: [{ role: "user", parts: [textPart(user)] }], signal: busy.signal, onNote: (m) => setBusy(p, m), temperature: 0.2 });
      if (r.finish === "MAX_TOKENS") {
        toast("응답이 끊겨 적용하지 않았습니다. 요청을 나눠 보세요.", 5e3);
        return;
      }
      takeEdited(p, doc, unmask(r.text, gm.maskTable));
    } catch (e) {
      if (e.kind === "cancel") toast("취소했습니다.");
      else askExternal(p, "edit", e.message);
    } finally {
      busy = null;
      setBusy(p, "");
    }
  }
  function takeEdited(p, before, text2) {
    const { doc, log } = splitEditResult(text2);
    const cover = gm.kind === "cover" || gm.kind === "edufine";
    let out = doc;
    const hd = splitHeader(out);
    if (hd.title && hd.body.trim()) {
      out = hd.body;
      if (hd.title !== gm.title) {
        gm.title = hd.title;
        $$("[data-f=title]", p).forEach((i) => i.value = hd.title);
      }
    }
    if (cover) out = applyScope(out, scopePhrase());
    setDoc(p, out.replace(/\n*$/, "\n"));
    const df = diffLines(before, out);
    const box = $("[data-out]", p);
    box.hidden = false;
    box.innerHTML = "<h3>수정 내역</h3>" + (log ? '<pre class="pre">' + esc(log) + "</pre>" : '<p class="muted small">AI가 수정 내역을 적지 않았습니다.</p>') + "<details" + (df.rem + df.add ? " open" : "") + "><summary>실제로 바뀐 줄 — 빠짐 " + df.rem + " · 새로 " + df.add + '</summary><pre class="pre diff">' + esc(df.text || "바뀐 줄이 없습니다.") + "</pre></details>";
    $("[data-req]", p).value = "";
    toast(df.rem + df.add ? "고쳤습니다. 아래 수정 내역을 확인하세요." : "바뀐 줄이 없습니다.");
  }
  function externalPrompt(mode) {
    gm.maskTable = gm.maskTable || {};
    const mk = (s) => maskKeep(s, gm.maskTable);
    if (mode === "edit") {
      const doc = getDoc();
      const req = $("[data-req]", root2).value.trim() || "맞춤법, 띄어쓰기, 공문체를 바로잡고 표기 규칙에 맞게 정리하세요. 의미·사실·숫자는 바꾸지 마세요.";
      return EDIT_SYSTEM + "\n\n" + editRequestText(mk(applyScope(doc, "")), mk(req));
    }
    const d = dataFor();
    const masked = { ...d, facts: mk(d.facts), material: mk(d.material), formatRef: mk(d.formatRef), basis: mk(d.basis), recipient: mk(d.recipient) };
    return buildExternalPrompt(masked, files.filter((f) => f.kind === "inline").map((f) => f.name));
  }
  async function external(p, mode, siteKey) {
    if (mode === "edit" && !getDoc(p).trim()) return toast("고칠 문서가 없습니다.");
    if (mode === "write" && gm.kind === "refine") mode = "edit";
    const text2 = externalPrompt(mode);
    const ok = await copyText(text2);
    lastExternal = mode;
    const box = $("[data-pastebox]", p);
    box.hidden = false;
    $("[data-pastemode]", p).textContent = mode === "edit" ? "(수정 요청의 답)" : "(작성 요청의 답)";
    if (siteKey) {
      const s = AI_SITES.find((x) => x.key === siteKey);
      window.open(s.url, "_blank", "noopener");
      toast(ok ? "요청문을 복사했습니다. " + s.name + " 입력창에 Ctrl+V 하세요." + (files.some((f) => f.kind === "inline") ? " PDF·그림은 그 창에 직접 첨부하세요." : "") : "복사하지 못했습니다.", 6e3);
    } else toast(ok ? "요청문을 복사했습니다. AI 사이트에 붙여 넣으세요." : "복사하지 못했습니다.", 4e3);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  function askExternal(p, mode, why) {
    const body = h('<div><p class="pre"></p><p>대신 <b>요청문을 복사</b>해 다른 AI에서 받아 올까요? 받은 답은 아래 [다른 AI의 답 붙여넣기]에 넣으면 됩니다.</p><div class="row gap wrap">' + AI_SITES.map((s) => '<button class="btn site" style="--c:' + s.color + '" data-k="' + s.key + '">' + s.name + " 열기</button>").join("") + '<button class="btn" data-k="">복사만</button></div></div>');
    $("p", body).textContent = why;
    openModal({
      title: "AI 호출이 되지 않았습니다",
      body,
      buttons: [{ label: "닫기", value: null }],
      onOpen: (b, close) => $$("[data-k]", b).forEach((x) => x.onclick = () => {
        close(null);
        external(p, mode, x.dataset.k || null);
      })
    });
  }
  function applyAnswer(p) {
    const ta = $("[data-ans]", p);
    const t2 = ta.value.trim();
    if (!t2) return toast("받은 답을 붙여 넣어 주세요.");
    const txt = unmask(t2.replace(/^```[a-z]*\n?|```$/gm, ""), gm.maskTable);
    if (lastExternal === "edit") takeEdited(p, getDoc(p), txt);
    else takeWritten(p, txt);
    ta.value = "";
    $("[data-pastebox]", p).hidden = true;
    toast("문서에 넣었습니다.");
  }
  function showCheck(p, extra = []) {
    const list2 = extra.concat(checkDoc(getDoc(p), { kind: gm.kind, docType: gm.docType, title: gm.title, basis: gm.basis }));
    const box = $("[data-out]", p);
    box.hidden = false;
    box.innerHTML = '<h3>자동 점검</h3><ul class="checks">' + list2.map(([g, m]) => '<li class="g-' + esc(g) + '"><b>' + esc(g) + "</b> " + esc(m) + "</li>").join("") + "</ul>";
  }
  function openHistory(p) {
    const body = h('<div class="hist"></div>');
    const draw = () => {
      body.innerHTML = state.gmHistory.length ? "" : '<p class="muted">보관한 문서가 없습니다. [보관]을 누르면 여기에 쌓입니다.</p>';
      state.gmHistory.forEach((x, i) => {
        const row2 = h('<div class="hrow"><div><b></b><small></small></div><button class="btn sm" data-o>열기</button><button class="icon-btn" data-d>✕</button></div>');
        $("b", row2).textContent = x.title || "(제목 없음)";
        $("small", row2).textContent = x.at + " · " + (KIND_LABEL[x.kind] || "") + (x.docType && x.kind === "cover" ? " · " + x.docType : "");
        $("[data-o]", row2).onclick = () => {
          Object.assign(gm, { kind: x.kind, docType: x.docType || gm.docType, bodyForm: x.bodyForm || gm.bodyForm, title: x.title, recipient: x.recipient || "", basis: x.basis || "" });
          pushUndo();
          gm.doc = x.doc;
          persist();
          renderGongmun(root2);
          toast("불러왔습니다.");
          document.querySelector(".modal-back [data-x]").click();
        };
        $("[data-d]", row2).onclick = () => {
          state.gmHistory.splice(i, 1);
          save("gm");
          draw();
        };
        body.appendChild(row2);
      });
    };
    draw();
    openModal({ title: "공문 보관함", body, wide: true });
  }

  // js/views/settings.js
  init_util();
  init_store();
  init_config();

  // js/sync.js
  init_store();
  init_util();

  // js/qr.js
  var ECC_M = { ord: 0, fmt: 0 };
  var ECC_CW = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
  var NUM_BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  function rawModules(v) {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) {
      const n = Math.floor(v / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (v >= 7) r -= 36;
    }
    return r;
  }
  var dataCw = (v) => Math.floor(rawModules(v) / 8) - ECC_CW[v] * NUM_BLOCKS[v];
  function rsMul(x, y) {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = z << 1 ^ (z >>> 7) * 285;
      z ^= (y >>> i & 1) * x;
    }
    return z & 255;
  }
  function rsDivisor(deg) {
    const res = new Array(deg).fill(0);
    res[deg - 1] = 1;
    let root3 = 1;
    for (let i = 0; i < deg; i++) {
      for (let j = 0; j < res.length; j++) {
        res[j] = rsMul(res[j], root3);
        if (j + 1 < res.length) res[j] ^= res[j + 1];
      }
      root3 = rsMul(root3, 2);
    }
    return res;
  }
  function rsRemainder(data, div) {
    const res = div.map(() => 0);
    for (const b of data) {
      const f = b ^ res.shift();
      res.push(0);
      div.forEach((c, i) => {
        res[i] ^= rsMul(c, f);
      });
    }
    return res;
  }
  function alignPos(v) {
    if (v === 1) return [];
    const n = Math.floor(v / 7) + 2;
    const step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2;
    const res = [6];
    for (let p = v * 4 + 10; res.length < n; p -= step) res.splice(1, 0, p);
    return res;
  }
  function qrMatrix(text2) {
    const bytes = Array.from(new TextEncoder().encode(text2));
    let v = 1;
    for (; v <= 40; v++) {
      const cc = v < 10 ? 8 : 16;
      if (4 + cc + bytes.length * 8 <= dataCw(v) * 8) break;
    }
    if (v > 40) throw new Error("QR에 담기에 너무 깁니다.");
    const bits = [];
    const put = (val, len) => {
      for (let i2 = len - 1; i2 >= 0; i2--) bits.push(val >>> i2 & 1);
    };
    put(4, 4);
    put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach((b) => put(b, 8));
    const cap = dataCw(v) * 8;
    put(0, Math.min(4, cap - bits.length));
    put(0, (8 - bits.length % 8) % 8);
    for (let pad2 = 236; bits.length < cap; pad2 ^= 236 ^ 17) put(pad2, 8);
    const data = [];
    for (let i2 = 0; i2 < bits.length; i2 += 8) data.push(bits.slice(i2, i2 + 8).reduce((a, b) => a << 1 | b, 0));
    const nb = NUM_BLOCKS[v], ecl = ECC_CW[v], raw = Math.floor(rawModules(v) / 8);
    const nShort = nb - raw % nb, shortLen = Math.floor(raw / nb);
    const div = rsDivisor(ecl);
    const blocks = [];
    for (let i2 = 0, k = 0; i2 < nb; i2++) {
      const dat = data.slice(k, k + shortLen - ecl + (i2 < nShort ? 0 : 1));
      k += dat.length;
      const ecc = rsRemainder(dat, div);
      if (i2 < nShort) dat.push(0);
      blocks.push(dat.concat(ecc));
    }
    const all = [];
    for (let i2 = 0; i2 < blocks[0].length; i2++) blocks.forEach((b, j) => {
      if (i2 !== shortLen - ecl || j >= nShort) all.push(b[i2]);
    });
    const size = v * 4 + 17;
    const M = Array.from({ length: size }, () => new Array(size).fill(false));
    const F = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, d) => {
      M[y][x] = d;
      F[y][x] = true;
    };
    for (let i2 = 0; i2 < size; i2++) {
      set(6, i2, i2 % 2 === 0);
      set(i2, 6, i2 % 2 === 0);
    }
    const finder = (x, y) => {
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy;
        if (xx >= 0 && xx < size && yy >= 0 && yy < size) set(xx, yy, d !== 2 && d !== 4);
      }
    };
    finder(3, 3);
    finder(size - 4, 3);
    finder(3, size - 4);
    const ap = alignPos(v);
    ap.forEach((a, i2) => ap.forEach((b, j) => {
      if (i2 === 0 && j === 0 || i2 === 0 && j === ap.length - 1 || i2 === ap.length - 1 && j === 0) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
    const drawFormat = (mask) => {
      const d0 = ECC_M.fmt << 3 | mask;
      let rem = d0;
      for (let i2 = 0; i2 < 10; i2++) rem = rem << 1 ^ (rem >>> 9) * 1335;
      const b = (d0 << 10 | rem) ^ 21522;
      const g = (i2) => (b >>> i2 & 1) !== 0;
      for (let i2 = 0; i2 <= 5; i2++) set(8, i2, g(i2));
      set(8, 7, g(6));
      set(8, 8, g(7));
      set(7, 8, g(8));
      for (let i2 = 9; i2 < 15; i2++) set(14 - i2, 8, g(i2));
      for (let i2 = 0; i2 < 8; i2++) set(size - 1 - i2, 8, g(i2));
      for (let i2 = 8; i2 < 15; i2++) set(8, size - 15 + i2, g(i2));
      set(8, size - 8, true);
    };
    drawFormat(0);
    if (v >= 7) {
      let rem = v;
      for (let i2 = 0; i2 < 12; i2++) rem = rem << 1 ^ (rem >>> 11) * 7973;
      const b = v << 12 | rem;
      for (let i2 = 0; i2 < 18; i2++) {
        const bit = (b >>> i2 & 1) !== 0, a = size - 11 + i2 % 3, c = Math.floor(i2 / 3);
        set(a, c, bit);
        set(c, a, bit);
      }
    }
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) {
        const x = right - j, up = (right + 1 & 2) === 0, y = up ? size - 1 - vert : vert;
        if (!F[y][x] && i < all.length * 8) {
          M[y][x] = (all[i >>> 3] >>> 7 - (i & 7) & 1) !== 0;
          i++;
        }
      }
    }
    const maskFn = [
      (x, y) => (x + y) % 2 === 0,
      (x, y) => y % 2 === 0,
      (x) => x % 3 === 0,
      (x, y) => (x + y) % 3 === 0,
      (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
      (x, y) => x * y % 2 + x * y % 3 === 0,
      (x, y) => (x * y % 2 + x * y % 3) % 2 === 0,
      (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0
    ];
    const apply = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && maskFn[m](x, y)) M[y][x] = !M[y][x];
    };
    const penalty = () => {
      let p = 0;
      const runs = (line2) => {
        let s = 0, c = 0, prev = null;
        for (const b of line2) {
          if (b === prev) c++;
          else {
            if (c >= 5) s += c - 2;
            c = 1;
            prev = b;
          }
        }
        if (c >= 5) s += c - 2;
        return s;
      };
      for (let y = 0; y < size; y++) p += runs(M[y]);
      for (let x = 0; x < size; x++) p += runs(M.map((r) => r[x]));
      for (let y = 0; y < size - 1; y++) for (let x = 0; x < size - 1; x++) {
        const c = M[y][x];
        if (c === M[y][x + 1] && c === M[y + 1][x] && c === M[y + 1][x + 1]) p += 3;
      }
      const pat = [true, false, true, true, true, false, true];
      const chk = (get, n) => {
        for (let k = 0; k + 7 <= n; k++) {
          let ok = true;
          for (let t2 = 0; t2 < 7; t2++) if (get(k + t2) !== pat[t2]) {
            ok = false;
            break;
          }
          if (ok) p += 40;
        }
      };
      for (let y = 0; y < size; y++) chk((k) => M[y][k], size);
      for (let x = 0; x < size; x++) chk((k) => M[k][x], size);
      let dark = 0;
      M.forEach((r) => r.forEach((b) => {
        if (b) dark++;
      }));
      const tot = size * size;
      p += Math.floor(Math.abs(dark * 20 - tot * 10) / tot) * 10;
      return p;
    };
    let best = 0, bestP = Infinity;
    for (let m = 0; m < 8; m++) {
      apply(m);
      drawFormat(m);
      const pp = penalty();
      if (pp < bestP) {
        bestP = pp;
        best = m;
      }
      apply(m);
    }
    apply(best);
    drawFormat(best);
    return M;
  }
  function qrSvg(text2, px = 220) {
    const M = qrMatrix(text2), n = M.length, q2 = 4, s = n + q2 * 2;
    let d = "";
    M.forEach((row2, y) => row2.forEach((b, x) => {
      if (b) d += "M" + (x + q2) + " " + (y + q2) + "h1v1h-1z";
    }));
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + px + '" height="' + px + '" viewBox="0 0 ' + s + " " + s + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }

  // js/sync.js
  init_config();
  var SYNC_KEYS = DATA_KEYS;
  var PROFILE_KEYS = ["userName", "userCall", "userDept", "gmSender", "avatarChar", "avatarName"];
  function localProfile() {
    const s = state.settings;
    const p = Object.fromEntries(PROFILE_KEYS.map((k) => [k, s[k] ?? ""]));
    p.at = s.profileAt || "";
    p.set = !!s.onboarded;
    return p;
  }
  function pickProfile(local, remote) {
    if (!remote) return local;
    if (!local.set || !local.userName && remote.userName) return remote;
    if (!remote.set || !remote.userName && local.userName) return local;
    return (local.at || "") >= (remote.at || "") ? local : remote;
  }
  function applyProfile(p) {
    if (!p) return;
    const s = state.settings;
    for (const k of PROFILE_KEYS) if (p[k] !== void 0) s[k] = p[k];
    s.profileAt = p.at || s.profileAt || "";
    if (p.set) s.onboarded = true;
  }
  var SHARED_KEYS = ["theme", "model", "fallbackModel", "modelList", "notify", "preAlertMin", "extraHolidays", "maskPersonal", "compressTargetMB", "aiLinks", "shareAiKey"];
  function localPrefs() {
    const s = state.settings, o = {};
    for (const k of SHARED_KEYS) if (s[k] !== void 0) o[k] = s[k];
    if (s.shareAiKey && s.geminiKey) o.geminiKey = s.geminiKey;
    return o;
  }
  function mergePrefs(local, base2, remote) {
    if (!remote) return local;
    if (!base2) return { ...local, ...remote };
    const out = {};
    const keys = /* @__PURE__ */ new Set([...Object.keys(local), ...Object.keys(remote), ...Object.keys(base2)]);
    for (const k of keys) {
      const l = local[k], b = base2[k], r = remote[k];
      const v = same(l, b) ? r : same(r, b) ? l : l;
      if (v !== void 0) out[k] = v;
    }
    if (!out.shareAiKey) delete out.geminiKey;
    return out;
  }
  function applyPrefs(p) {
    const s = state.settings;
    for (const k of SHARED_KEYS) if (p[k] !== void 0) s[k] = p[k];
    if (p.shareAiKey && p.geminiKey) s.geminiKey = p.geminiKey;
    try {
      applyTheme();
    } catch (e) {
    }
  }
  var busy2 = false;
  var lastAt = 0;
  var listeners3 = /* @__PURE__ */ new Set();
  function onSyncStatus(fn) {
    listeners3.add(fn);
  }
  function status(s) {
    for (const f of listeners3) try {
      f(s);
    } catch (e) {
    }
  }
  function newKey() {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    return Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
  }
  var isConnected = () => !!(state.settings.syncUrl && state.settings.syncKey) && !IS_DEMO;
  function scriptCode(key) {
    return `// ${APP.name} · ${APP.sub} 동기화 (구글 앱스크립트) — ${APP.credit}
// 이 코드는 내 구글 드라이브에 '${APP.name}_동기화.json' 파일 하나를 만들어 자료를 보관합니다.
// 아래 KEY 는 내 앱에서 만든 비밀 열쇠입니다. 다른 사람에게 알려 주지 마세요.
const KEY = '${key}';
const FILE_NAME = '${APP.name}_동기화.json';

// 처음 한 번: 위쪽 함수 목록에서 '권한확인'을 고르고 ▶ 실행 → 권한 허용. (그 뒤 배포)
function 권한확인() {
  const f = getFile_();
  Logger.log('준비 완료: ' + f.getName() + ' 파일을 만들었습니다. 이제 [배포 → 새 배포]를 하세요.');
}

function doGet() {
  return out({ ok: true, app: 'AD sync', msg: '동기화 주소가 맞습니다. 이 주소를 앱의 [설정 → 폰·PC 동기화]에 붙여 넣으세요.' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return out({ ok: false, error: '요청 형식 오류' }); }
  if (req.key !== KEY) return out({ ok: false, error: '비밀 열쇠가 맞지 않습니다' });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const f = getFile_();
    const cur = JSON.parse(f.getBlob().getDataAsString() || '{"rev":0}');
    if (req.action === 'get') return out({ ok: true, rev: cur.rev || 0, at: cur.at || '', data: cur.data || null });
    if (req.action === 'put') {
      if ((cur.rev || 0) !== (req.baseRev || 0)) return out({ ok: false, conflict: true, rev: cur.rev || 0, data: cur.data || null });
      backupDaily_(f, cur);
      const next = { rev: (cur.rev || 0) + 1, at: new Date().toISOString(), device: req.device || '', data: req.data };
      f.setContent(JSON.stringify(next));
      return out({ ok: true, rev: next.rev, at: next.at });
    }
    return out({ ok: false, error: '알 수 없는 요청' });
  } finally {
    lock.releaseLock();
  }
}

function getFile_() {
  const it = DriveApp.getFilesByName(FILE_NAME);
  if (it.hasNext()) return it.next();
  return DriveApp.createFile(FILE_NAME, '{"rev":0}', MimeType.PLAIN_TEXT);
}

// 하루에 한 번, 바꾸기 전 자료를 '…_백업_날짜.json' 으로 남깁니다(최근 7개).
function backupDaily_(f, cur) {
  if (!cur.at || !cur.data) return;
  const day = cur.at.slice(0, 10);
  const name = FILE_NAME.replace('.json', '_백업_' + day + '.json');
  if (DriveApp.getFilesByName(name).hasNext()) return;
  DriveApp.createFile(name, JSON.stringify(cur), MimeType.PLAIN_TEXT);
  const olds = [];
  const it = DriveApp.searchFiles("title contains '" + FILE_NAME.replace('.json', '_백업_') + "' and trashed = false");
  while (it.hasNext()) olds.push(it.next());
  olds.sort(function (a, b) { return b.getName() < a.getName() ? -1 : 1; });
  olds.slice(7).forEach(function (x) { x.setTrashed(true); });
}

function out(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
`;
  }
  async function call2(body, url = state.settings.syncUrl, key = state.settings.syncKey) {
    let r;
    try {
      r = await fetch(url, { method: "POST", body: JSON.stringify({ key, device: deviceName(), ...body }), redirect: "follow" });
    } catch (e) {
      throw new Error("동기화 주소에 접속하지 못했습니다(인터넷·주소 확인).");
    }
    const t2 = await r.text();
    let j;
    try {
      j = JSON.parse(t2);
    } catch (e) {
      if (/<html|<!DOCTYPE/i.test(t2)) throw new Error("구글 로그인 화면이 돌아왔습니다. 배포할 때 [액세스 권한: 모든 사용자]로 했는지 확인하세요.");
      throw new Error("응답을 읽지 못했습니다.");
    }
    if (!j.ok && !j.conflict) throw new Error(j.error || "동기화 오류");
    return j;
  }
  function deviceName() {
    const ua = navigator.userAgent;
    return /iPhone|iPad/.test(ua) ? "아이폰" : /Android/.test(ua) ? "안드로이드" : /Windows/.test(ua) ? "PC(윈도우)" : "PC";
  }
  async function testConnection(url, key) {
    const j = await call2({ action: "get" }, url, key);
    return j;
  }
  var pick = () => Object.fromEntries(SYNC_KEYS.map((k) => [k, state[k] || []]));
  var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  function merge3(local, base2, remote) {
    const out = {};
    for (const k of SYNC_KEYS) {
      const L2 = new Map((local[k] || []).map((x) => [x.id, x]));
      const R = new Map(((remote || {})[k] || []).map((x) => [x.id, x]));
      const B = new Map(((base2 || {})[k] || []).map((x) => [x.id, x]));
      const ids = [];
      for (const m of [L2, R]) for (const id of m.keys()) if (!ids.includes(id)) ids.push(id);
      const res = [];
      for (const id of ids) {
        const l = L2.get(id), r = R.get(id), b = B.get(id);
        let v;
        if (!base2) v = l || r;
        else if (same(l, b)) v = r;
        else if (same(r, b)) v = l;
        else v = l || r;
        if (v) res.push(v);
      }
      out[k] = res;
    }
    return out;
  }
  async function syncNow({ silent = false } = {}) {
    if (!isConnected() || busy2) return false;
    busy2 = true;
    status({ state: "busy" });
    try {
      await flush();
      const base2 = await kvGet("syncBase");
      const basePrefs = await kvGet("syncBasePrefs");
      let remote = await call2({ action: "get" });
      for (let tries = 0; tries < 4; tries++) {
        const merged = merge3(pick(), base2, remote.data);
        const prof = pickProfile(localProfile(), (remote.data || {}).profile);
        const prefs = mergePrefs(localPrefs(), basePrefs, (remote.data || {}).prefs);
        const changedRemote = !same(merged, Object.fromEntries(SYNC_KEYS.map((k) => [k, (remote.data || {})[k] || []]))) || !same(prof, (remote.data || {}).profile) || !same(prefs, (remote.data || {}).prefs);
        merged.profile = prof;
        merged.prefs = prefs;
        let rev = remote.rev;
        if (changedRemote || !remote.data) {
          const put = await call2({ action: "put", baseRev: remote.rev, data: merged });
          if (put.conflict) {
            remote = put;
            continue;
          }
          rev = put.rev;
        }
        const profChanged = !same(prof, localProfile());
        const prefsChanged = !same(prefs, localPrefs());
        const changedLocal = !same(Object.fromEntries(SYNC_KEYS.map((k) => [k, merged[k]])), pick()) || profChanged || prefsChanged;
        for (const k of SYNC_KEYS) state[k] = merged[k];
        if (profChanged) applyProfile(prof);
        if (prefsChanged) applyPrefs(prefs);
        delete merged.profile;
        delete merged.prefs;
        await kvSet("syncBasePrefs", prefs);
        await kvSet("syncBase", merged);
        state.settings.syncRev = rev;
        state.settings.lastSync = nowStamp();
        save(changedLocal ? "import" : "sync");
        lastAt = Date.now();
        status({ state: "ok", at: state.settings.lastSync });
        if (!silent) toast("동기화했습니다" + (changedLocal ? " (다른 기기의 변경을 받았습니다)" : ""));
        return true;
      }
      throw new Error("다른 기기와 동시에 바뀌어 잠시 뒤 다시 시도합니다.");
    } catch (e) {
      status({ state: "err", msg: e.message });
      if (!silent) toast("동기화 실패: " + e.message, 6e3);
      return false;
    } finally {
      busy2 = false;
    }
  }
  var t = null;
  function initAutoSync(onChange2) {
    if (IS_DEMO) return;
    onChange2((reason) => {
      if (!isConnected() || ["sync", "import", "settings", "gm"].includes(reason)) return;
      clearTimeout(t);
      t = setTimeout(() => syncNow({ silent: true }), 2e4);
    });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && Date.now() - lastAt > 6e4) syncNow({ silent: true });
    });
    setInterval(() => {
      if (!document.hidden) syncNow({ silent: true });
    }, 5 * 6e4);
    setTimeout(() => syncNow({ silent: true }), 1500);
  }
  var b64u = (s) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  var unb64u = (s) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));
  function connectLink() {
    const base2 = location.protocol.startsWith("http") ? location.origin + location.pathname : "https://heatlove-1.github.io/admin-desk/";
    return base2 + "#sync=" + b64u(JSON.stringify({ u: state.settings.syncUrl, k: state.settings.syncKey }));
  }
  function showConnectQR() {
    const link = connectLink();
    const body = h('<div class="qrbox"><div data-qr></div><ol class="small steps"><li>폰 카메라로 이 QR을 찍어 링크를 엽니다.</li><li>"이 기기를 동기화에 연결할까요?"에서 [연결]을 누릅니다.</li><li>폰 브라우저 메뉴에서 <b>홈 화면에 추가</b>를 하면 아이콘으로 씁니다.</li></ol><p class="small muted">이 QR에는 비밀 열쇠가 들어 있어요. 다른 사람에게 보여 주지 마세요.</p><button class="btn sm" data-c>링크 복사(메일로 보내기용)</button></div>');
    $("[data-qr]", body).innerHTML = qrSvg(link, 240);
    $("[data-c]", body).onclick = async () => {
      await copyText(link);
      toast("링크를 복사했습니다.");
    };
    openModal({ title: "📱 폰(다른 기기) 연결", body });
  }
  async function handleConnectHash(hash = location.hash) {
    const m = /#sync=([A-Za-z0-9_-]+)/.exec(hash);
    if (!m) return false;
    history.replaceState(null, "", location.pathname + location.search + "#home");
    let info;
    try {
      info = JSON.parse(unb64u(m[1]));
    } catch (e) {
      toast("연결 링크가 올바르지 않습니다.");
      return false;
    }
    const ok = await openModal({
      title: "이 기기를 동기화에 연결할까요?",
      body: '<p>PC에서 쓰던 자료를 이 기기와 맞춥니다. 이 기기에 이미 있는 자료는 합쳐집니다.</p><p class="small muted">' + esc(String(info.u || "").slice(0, 60)) + "…</p>",
      buttons: [{ label: "취소", value: false }, { label: "연결", kind: "primary", value: true }]
    });
    if (!ok) return true;
    state.settings.syncUrl = info.u;
    state.settings.syncKey = info.k;
    await kvSet("syncBase", null);
    await kvSet("syncBasePrefs", null);
    save("settings");
    await syncNow();
    return true;
  }

  // js/views/settings.js
  init_store();
  init_util();
  var EXT_ZIP = "extension/edufine.zip";
  async function drawExt(box) {
    let st = null;
    try {
      st = await extStatus();
    } catch (e) {
      st = null;
    }
    if (!st) {
      box.innerHTML = `<p>AD 도우미가 켜져 있으면 <b>설치 파일 준비 → 자동 업데이트</b>까지 해 줍니다. 도우미 없이 설치하려면:</p>
      <p><a class="btn sm" href="${EXT_ZIP}" download>⬇ 알리미 zip 받기</a> <span class="muted">압축을 푼 뒤 아래 3~5단계대로 설치하세요. (이 방법은 새 버전이 나오면 다시 받아야 해요)</span></p>` + STEPS3("압축을 푼 폴더");
      return;
    }
    const on2 = st.connected;
    box.innerHTML = (on2 ? `<p class="ok-line">✅ 설치되어 비서와 연결됨 <b>v${esc(on2)}</b> · 새 버전은 도우미가 알아서 바꿔 줘요.</p>
      <details><summary>다시 설치하기</summary>` : "") + `<ol class="steps">
      <li><button class="btn sm primary" data-ext-prep>① 설치 파일 준비</button> <span data-ext-st class="muted">${st.version ? "준비됨 v" + esc(st.version) : ""}</span>
        <div data-ext-path ${st.version ? "" : "hidden"} style="margin-top:6px"><code>${esc(st.dir)}</code>
          <button class="btn sm" data-ext-copy>경로 복사</button> <button class="btn sm ghost" data-ext-open>폴더 열기</button></div></li>
      <li><button class="btn sm" data-ext-url>② chrome://extensions 주소 복사</button> → 크롬 새 탭 주소창에 붙여 넣고 Enter</li>
      <li>오른쪽 위 <b>개발자 모드</b>를 켭니다.</li>
      <li><b>압축해제된 확장 프로그램 로드</b> → 폴더 고르는 창 위쪽 주소칸에 <b>Ctrl+V</b>(①에서 복사한 경로) → Enter → <b>폴더 선택</b></li>
      <li>툴바의 🧩 퍼즐 → 에듀파인 알리미 <b>📌 고정</b> → 에듀파인에 로그인하면 끝!</li></ol>
     <p class="muted">예전에 따로 받은 알리미가 있으면 그건 <b>삭제</b>하세요(두 개가 같이 울려요). 처음 한 번만 설치하면, 다음부터는 도우미가 새 버전으로 바꾸고 알리미가 스스로 다시 켜집니다.</p>` + (on2 ? "</details>" : "");
    const stEl = $("[data-ext-st]", box), pathEl = $("[data-ext-path]", box);
    $("[data-ext-prep]", box).onclick = async (e) => {
      e.target.disabled = true;
      stEl.textContent = "받는 중…";
      try {
        const r = await extInstall();
        stEl.textContent = "✅ 준비됨 v" + r.version;
        pathEl.hidden = false;
        $("code", pathEl).textContent = r.dir;
        await copyText(r.dir);
        toast("폴더 경로를 복사해 두었어요.");
      } catch (er) {
        stEl.textContent = "⚠ " + er.message + " — 도우미를 최신으로 바꾼 뒤 다시 눌러 주세요.";
      }
      e.target.disabled = false;
    };
    $("[data-ext-copy]", box).onclick = async () => {
      await copyText($("code", pathEl).textContent);
      toast("경로를 복사했어요.");
    };
    $("[data-ext-open]", box).onclick = () => extOpen().catch((er) => toast(er.message));
    $("[data-ext-url]", box).onclick = async () => {
      await copyText("chrome://extensions");
      toast("복사했어요. 크롬 새 탭 주소창에 붙여 넣으세요.", 4e3);
    };
  }
  var STEPS3 = (where) => `<ol class="steps" start="3"><li><code>chrome://extensions</code> 를 크롬 주소창에 넣고 오른쪽 위 <b>개발자 모드</b> 켜기</li>
  <li><b>압축해제된 확장 프로그램 로드</b> → ${where} 선택</li><li>🧩 퍼즐 → 에듀파인 알리미 <b>📌 고정</b> → 에듀파인 로그인</li></ol>`;
  function renderSettings(el) {
    const s = state.settings;
    el.innerHTML = "";
    const page = h(`<div class="page settings"><div class="page-head"><h2>⚙ 설정</h2></div>
  <div class="grid2">
   <div class="card"><h3>👤 사용자 · 비서</h3>
     <div class="two"><div><label class="lbl">이름</label><input class="inp" data-s="userName" placeholder="예: 길동"></div><div><label class="lbl">부르는 말</label><input class="inp" data-s="userCall" placeholder="선생님 / 장학사님"></div></div>
     <label class="lbl">소속·부서</label><input class="inp" data-s="userDept" placeholder="예: 인성체육급식과">
     <label class="row gap"><input type="checkbox" data-c="avatarOn"> 화면 비서(아바타) 켜기</label>
     <div class="two"><div><label class="lbl">캐릭터</label><select class="inp" data-s="avatarChar"><option value="m">남 · 바이브</option><option value="f">여 · 비비</option></select></div><div><label class="lbl">비서 이름 <small>(비우면 바이브·비비)</small></label><input class="inp" data-s="avatarName" placeholder="바이브 / 비비"></div></div>
     <div class="pop-box"><b>📌 바탕화면 비서</b> <span class="pill" data-navst>확인 중…</span>
       <p class="muted small">브라우저를 닫아도 비서가 바탕화면에 늘 떠 있어요.</p>
       <div class="row gap wrap"><button class="btn sm primary" data-navdl>📌 바탕화면에 꺼내기</button></div></div>
     <button class="btn sm" data-avreset>비서 위치 처음대로</button>
     <p class="muted small">이름은 이 브라우저에만 저장되고 AI에는 보내지 않습니다.</p></div>
   <div class="card"><h3>🎨 화면</h3>
     <label class="lbl">테마</label><div class="themes">${THEMES.map((t2) => '<button class="theme-sw" data-theme="' + t2.key + '" style="--b:' + t2.bg + ";--a:" + t2.accent + ";--c:" + t2.card + '" title="' + t2.name + '"><i></i><span>' + t2.name + "</span></button>").join("")}</div>
     <label class="lbl">글자 크기 <b data-fsv></b></label><input type="range" min="12" max="20" data-fs>
     <label class="row gap"><input type="checkbox" data-c="notify"> 일정·마감 알림 (이 탭이 열려 있을 때)</label>
     <div class="two"><div><label class="lbl">일정 미리 알림(분 전)</label><input type="number" class="inp" data-n="preAlertMin" min="0" max="120"></div></div></div>
   <div class="card"><h3>✨ AI (Gemini API)</h3>
     <p class="muted small">키는 이 브라우저에만 저장되고 백업 파일에는 들어가지 않습니다. 키가 없거나 호출이 막히면 [요청문 복사 → Gemini/Claude/ChatGPT]로 쓸 수 있습니다.</p>
     <label class="lbl">API 키 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" class="small">키 받기 ↗</a></label>
     <div class="row gap"><input class="inp grow" type="password" data-s="geminiKey" autocomplete="off" placeholder="AIza…"><button class="btn sm" data-show>보기</button><button class="btn sm" data-test>연결 확인</button></div>
     <div class="two"><div><label class="lbl">기본 모델</label><input class="inp" list="models" data-s="model"></div><div><label class="lbl">대체 모델</label><input class="inp" list="models" data-s="fallbackModel"></div></div>
     <datalist id="models">${(s.modelList && s.modelList.length ? s.modelList.map((m) => [m, "내 키로 사용 가능"]) : MODEL_CATALOG).map(([m, n]) => '<option value="' + m + '">' + n + "</option>").join("")}</datalist>
     <div class="row gap wrap"><button class="btn sm" data-models>🔎 내 키로 쓸 수 있는 모델 불러오기(자동 선택)</button><span class="small muted" data-aistat>${s.aiOkAt ? "마지막 성공: " + esc(s.aiOkModel || "") + " · " + esc(isNaN(new Date(s.aiOkAt)) ? String(s.aiOkAt).slice(0, 16) : ymd(new Date(s.aiOkAt)) + " " + pad(new Date(s.aiOkAt).getHours()) + ":" + pad(new Date(s.aiOkAt).getMinutes())) : "아직 성공 기록 없음"}</span></div>
     <label class="row gap"><input type="checkbox" data-c="maskPersonal"> 휴대전화·이메일·주민번호는 가려서 보내고 결과에서 되살리기</label>
     <label class="lbl">발송 범위 문구 발신 약칭</label><input class="inp" data-s="gmSender" placeholder="시교육청"></div>
   <div class="card sync-card" data-synccard><h3>📱 폰·PC 동기화 <small class="muted">내 구글 드라이브에 보관</small></h3><div data-syncbody></div></div>
   <div class="card"><h3>💾 백업 · 옮기기</h3>
     <p class="muted small">모든 자료는 <b>이 PC의 이 브라우저</b>에만 저장됩니다. 다른 PC·브라우저로 옮기거나 지우기 전에는 백업 파일을 받아 두세요. 하루 한 번 자동 백업(7일치)도 브라우저 안에 남깁니다.</p>
     <div class="row gap wrap"><button class="btn primary" data-exp>백업 파일 받기</button><button class="btn" data-imp>백업 불러오기</button><button class="btn" data-auto>자동 백업에서 되살리기</button><a class="btn ghost" href="#trash">🗑 휴지통</a></div>
     <h4>데스크앱(Compact Desk)에서 옮겨 오기</h4>
     <p class="muted small">데스크앱 폴더의 <code>compact_desk_data.json</code>을 고르면 마감·일정·업무·메모·문구·연락처를 가져옵니다. (메모 사진은 아래 [데스크앱 메모 사진 가져오기]로 따로 옮깁니다)</p>
     <div class="row gap"><button class="btn" data-desk="merge">합쳐서 가져오기</button><button class="btn" data-desk="replace">바꿔서 가져오기</button></div>
     <p class="muted small" data-photonote></p><button class="btn" data-photos>🖼 데스크앱 메모 사진 가져오기</button>
     <p class="muted small" data-cnt></p></div>
   <div class="card" data-autostart><h3>🖥 컴퓨터 켤 때 자동으로 열기</h3>
     <p class="muted small">웹앱은 스스로 켜지지 못해서, 윈도우 '시작프로그램' 폴더에 바로가기를 넣어 두는 방식으로 켭니다.</p>
     <ol class="small steps">
       <li><button class="btn sm primary" data-shortcut>바로가기 파일 받기</button> (${esc(APP.name)}.url)</li>
       <li><b>Win + R</b> → <code>shell:startup</code> 입력 → 열린 폴더에 받은 파일을 옮겨 넣기</li>
       <li>다음부터 컴퓨터를 켜면 기본 브라우저로 자동으로 열립니다.</li></ol>
     <p class="small"><button class="btn sm" data-install>앱으로 설치(별도 창)</button> <span class="muted">크롬·엣지에서 설치하면 작업표시줄에 고정하고 따로 창으로 쓸 수 있습니다. 설치 후에는 시작프로그램 폴더에 설치된 앱 바로가기를 넣으면 됩니다.</span></p>
     <p class="small muted">AD 도우미(바탕화면 비서)는 처음 실행할 때 스스로 '컴퓨터 켤 때 같이 켜기'를 켭니다. 끄고 켜기는 [파일 도구] 화면이나 비서 오른쪽 클릭 메뉴에서 바꿉니다.</p>
     <details class="small"><summary>데스크앱과 달라지는 점</summary><p class="muted pre">· 알림은 이 화면(탭이나 설치한 앱 창)이 열려 있을 때 울립니다. 닫혀 있으면 울리지 않습니다.
· 트레이 아이콘·항상 위·창 투명도는 브라우저에서는 할 수 없습니다.
· 자료는 이 브라우저에만 저장됩니다. 다른 PC에서 쓰려면 백업 파일로 옮기세요.</p></details></div>
   <div class="card" data-extcard><h3>🧩 에듀파인 알리미 <small class="muted">크롬 확장 · 부산 K-에듀파인</small></h3>
     <p class="muted small">에듀파인의 결재·문서진행·발송대기 건수를 크롬 툴바에 띄우고, 새 결재와 로그아웃 임박을 바탕화면 비서가 알려 줍니다.</p>
     <div data-extbody class="small muted">확인 중…</div></div>
   <div class="card"><h3>ℹ ${esc(fullName())}</h3>
     <p>버전 ${APP.version} · 빌드 ${APP.build}${IS_DEMO ? " · <b>데모 체험 중</b>" : ""}</p>
     <p><a href="${APP.instaUrl}" target="_blank" rel="noopener">✦ ${esc(APP.credit)} · ${esc(APP.insta)}</a></p>
     <div class="row gap wrap"><a class="btn sm" href="#intro">소개 화면 보기</a><a class="btn sm" href="?demo=1#home" target="_blank" rel="noopener">데모 새 탭으로 열기</a></div></div>
  </div></div>`);
    el.appendChild(page);
    drawExt($("[data-extbody]", page));
    $$("[data-s]", page).forEach((i) => {
      i.value = s[i.dataset.s] ?? "";
      i.addEventListener("change", () => {
        s[i.dataset.s] = i.value.trim();
        if (i.dataset.s === "geminiKey" && s.geminiKey) autoPickModels().then((r) => {
          save("settings");
          toast("✅ 키 확인 · 모델 자동 선택: " + r.main, 4e3);
          renderSettings(el);
        }).catch((e) => toast("키 확인 실패: " + e.message, 7e3));
        if (PROFILE_KEYS.includes(i.dataset.s)) {
          s.profileAt = (/* @__PURE__ */ new Date()).toISOString();
          save("profile");
        } else save("settings");
        if (i.dataset.s.startsWith("avatar")) applyAvatar();
      });
    });
    $$("[data-c]", page).forEach((i) => {
      i.checked = !!s[i.dataset.c];
      i.onchange = () => {
        if (i.dataset.c === "avatarOn") return setAvatarOn(i.checked);
        s[i.dataset.c] = i.checked;
        save("settings");
        if (i.dataset.c === "notify" && i.checked && "Notification" in window && Notification.permission === "default") Notification.requestPermission();
      };
    });
    $$("[data-n]", page).forEach((i) => {
      i.value = s[i.dataset.n];
      i.onchange = () => {
        s[i.dataset.n] = +i.value || 0;
        save("settings");
      };
    });
    {
      const st = $("[data-navst]", page), dl = $("[data-navdl]", page);
      const draw = (v) => {
        st.textContent = v ? "🟢 바탕화면에 있음" : "⚪ 아직 안 꺼냄";
        st.classList.toggle("ok", v);
        dl.hidden = v;
      };
      draw(nativeOn());
      recheckNative().then(draw);
      dl.onclick = () => document.querySelector("[data-popav]")?.click();
    }
    $("[data-avreset]", page).onclick = () => {
      delete s.avatarPos;
      save("settings");
      const a = document.getElementById("avatar");
      if (a) {
        a.style.right = "";
        a.style.bottom = "";
      }
    };
    $$("[data-theme]", page).forEach((b) => {
      b.classList.toggle("on", b.dataset.theme === s.theme);
      b.onclick = () => {
        s.theme = b.dataset.theme;
        save("settings");
        applyTheme();
        renderSettings(el);
      };
    });
    const fs = $("[data-fs]", page);
    fs.value = s.fontSize;
    $("[data-fsv]", page).textContent = s.fontSize + "px";
    fs.oninput = () => {
      s.fontSize = +fs.value;
      $("[data-fsv]", page).textContent = fs.value + "px";
      applyTheme();
      save("settings");
    };
    $("[data-show]", page).onclick = () => {
      const k = $("[data-s=geminiKey]", page);
      k.type = k.type === "password" ? "text" : "password";
    };
    $("[data-test]", page).onclick = async () => {
      if (!hasKey()) return toast("키를 먼저 넣어 주세요.");
      toast("확인 중…");
      try {
        const r = await generate({ contents: [{ role: "user", parts: [textPart('"연결됨" 한 단어로만 답하세요.')] }], maxTokens: 512, timeoutMs: 3e4, quick: true });
        toast("✅ " + r.model + " 연결됨", 3500);
        renderSettings(el);
      } catch (e) {
        toast("❌ " + e.message, 7e3);
      }
    };
    $("[data-models]", page).onclick = async () => {
      if (!hasKey()) return toast("키를 먼저 넣어 주세요.");
      toast("모델 목록을 불러오는 중…");
      try {
        const r = await autoPickModels();
        save("settings");
        toast("✅ 기본 " + r.main + (r.fb ? " · 대체 " + r.fb : "") + " (모두 " + r.list.length + "개)", 5e3);
        renderSettings(el);
      } catch (e) {
        toast("❌ " + e.message, 7e3);
      }
    };
    $("[data-shortcut]", page).onclick = () => {
      const url = location.origin + location.pathname;
      download(new Blob(["[InternetShortcut]\r\nURL=" + url + "\r\n"], { type: "application/octet-stream" }), APP.name + ".url");
    };
    $("[data-install]", page).onclick = async () => {
      const ev = window.__installPrompt;
      if (ev) {
        ev.prompt();
        window.__installPrompt = null;
      } else toast("주소창 오른쪽의 [설치] 아이콘(⊕)을 누르거나, 메뉴 ⋮ → [앱 설치]를 고르세요.", 6e3);
    };
    drawSync(page);
    drawPhotos(page);
    const cnt = () => {
      $("[data-cnt]", page).textContent = "지금: 마감 " + state.deadlines.length + " · 일정 " + state.schedules.length + " · 업무 " + state.tasks.length + " · 메모 " + state.memos.length + " · 문구 " + state.snippets.length + " · 연락처 " + state.contacts.length;
    };
    cnt();
    $("[data-exp]", page).onclick = async () => {
      await flush();
      download(new Blob([JSON.stringify(exportObject(), null, 1)], { type: "application/json" }), "AD_백업_" + todayStr() + ".json");
    };
    const imp = async (mode) => {
      const f = (await pickFiles(".json", false))[0];
      if (!f) return;
      try {
        const d = JSON.parse(await f.text());
        if (mode === "replace" && !await confirmBox("지금 자료를 이 파일 내용으로 바꿀까요? (먼저 백업 파일을 받아 두기를 권합니다)", "바꾸기", true)) return;
        const found = importObject(d, mode);
        toast("불러왔습니다: " + found.length + "종류", 3500);
        cnt();
      } catch (e) {
        toast("불러오지 못했습니다: " + e.message, 5e3);
      }
    };
    $("[data-imp]", page).onclick = () => imp("replace");
    $$("[data-desk]", page).forEach((b) => b.onclick = () => imp(b.dataset.desk));
    $("[data-auto]", page).onclick = async () => {
      const list2 = await listBackups();
      if (!list2.length) return toast("자동 백업이 아직 없습니다.");
      const bd = h("<div>" + list2.map((b, i) => '<div class="hrow"><div><b>' + esc(b.at) + "</b><small>마감 " + b.data.deadlines.length + " · 일정 " + b.data.schedules.length + " · 업무 " + b.data.tasks.length + " · 메모 " + b.data.memos.length + '</small></div><button class="btn sm" data-i="' + i + '">되살리기</button></div>').join("") + "</div>");
      openModal({
        title: "자동 백업",
        body: bd,
        onOpen: (b, close) => $$("[data-i]", b).forEach((x) => x.onclick = async () => {
          if (!await confirmBox("이 시점으로 되돌릴까요?", "되돌리기", true)) return;
          applyData(list2[+x.dataset.i].data);
          save("restore");
          close(null);
          toast("되살렸습니다.");
          cnt();
        })
      });
    };
  }
  function drawSync(page) {
    const box = $("[data-syncbody]", page);
    const s = state.settings;
    if (IS_DEMO) {
      box.innerHTML = '<p class="muted small">데모에서는 동기화를 쓸 수 없습니다.</p>';
      return;
    }
    if (isConnected()) {
      box.innerHTML = "<p>🟢 <b>연결됨</b> · 마지막 동기화 <span data-last>" + esc(s.lastSync || "-") + '</span></p><p class="muted small">고친 뒤 20초 안에, 켤 때, 5분마다 자동으로 맞춥니다. 다른 브라우저(엣지·웨일)나 폰도 [연결 QR]의 링크를 한 번 열면 같아집니다.</p><p class="small">같이 맞추는 것: 할 일·메모 등 자료, 이름, <b>테마·AI 모델·알림·추가 휴일</b><br><span class="muted">기기마다 따로: 글자 크기, 화면 비서 켜기·위치, 메모 사진</span></p><label class="row gap small"><input type="checkbox" data-sharekey ' + (s.shareAiKey ? "checked" : "") + '> Gemini 키도 함께 맞추기 <span class="muted">(내 구글 드라이브 파일에 저장됨 · 드라이브 공유에 주의)</span></label><div class="row gap wrap"><button class="btn primary" data-now>지금 동기화</button><button class="btn" data-qr>📱 연결 QR·링크</button><button class="btn ghost" data-off>연결 끊기</button></div>';
      $("[data-now]", box).onclick = async () => {
        await syncNow();
        drawSync(page);
      };
      $("[data-qr]", box).onclick = () => showConnectQR();
      $("[data-sharekey]", box).onchange = (e) => {
        s.shareAiKey = e.target.checked;
        save("settings");
        toast(s.shareAiKey ? "다음 동기화부터 다른 기기에도 Gemini 키가 들어가요." : "이제 Gemini 키는 기기마다 따로예요.", 4e3);
        syncNow({ silent: true });
      };
      $("[data-off]", box).onclick = async () => {
        if (!await confirmBox("이 기기의 동기화 연결을 끊을까요? (자료는 이 기기와 구글 드라이브에 그대로 남습니다)", "끊기")) return;
        s.syncUrl = "";
        s.lastSync = "";
        await kvSet("syncBase", null);
        await kvSet("syncBasePrefs", null);
        save("settings");
        drawSync(page);
      };
      return;
    }
    if (!s.syncKey) {
      s.syncKey = newKey();
      save("settings");
    }
    box.innerHTML = `<p class="muted small">PC와 폰에서 같은 마감·일정·업무·메모·문구·연락처를 보려면 한 번만 준비하면 됩니다(약 5분, 구글 계정 필요). 자료는 <b>내 구글 드라이브</b>에만 저장됩니다.</p>
    <ol class="steps small">
      <li><button class="btn sm primary" data-code>① 코드 복사</button> (내 비밀 열쇠가 들어 있는 코드)</li>
      <li><a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">② 구글 앱스크립트 새 프로젝트 열기 ↗</a> → 원래 있던 글을 지우고 <b>붙여넣기</b> → 💾 저장</li>
      <li>위쪽 함수 칸에서 <b>권한확인</b>을 고르고 <b>▶ 실행</b> → 권한 검토 → 내 계정 → (확인되지 않은 앱이면 <b>고급 → 이동</b>) → <b>허용</b><br><small class="muted">'OAuth client is not fully created yet'이 뜨면 구글이 준비 중인 것이라 5~10분 뒤 다시 ▶ 실행</small></li>
      <li>오른쪽 위 <b>배포 → 새 배포</b> → 톱니(⚙)에서 <b>웹 앱</b> → <b>실행: 나</b> · <b>액세스 권한: 모든 사용자</b> → <b>배포</b></li>
      <li>나온 <b>웹 앱 URL</b>을 복사해 아래에 붙여 넣고 [연결]</li></ol>
    <div class="row gap"><input class="inp grow" data-url placeholder="https://script.google.com/macros/s/…/exec"><button class="btn primary" data-connect>연결</button></div>
    <p class="muted small">※ '모든 사용자'로 열어도 비밀 열쇠가 맞아야만 자료를 읽고 쓸 수 있습니다.</p>`;
    $("[data-code]", box).onclick = async () => {
      await copyText(scriptCode(s.syncKey));
      toast("코드를 복사했습니다. 앱스크립트 편집기에 붙여 넣으세요.", 4e3);
    };
    $("[data-connect]", box).onclick = async () => {
      const url = $("[data-url]", box).value.trim();
      if (!/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(url)) return toast("웹 앱 URL(https://script.google.com/macros/s/…/exec)을 넣어 주세요.", 4e3);
      toast("연결 확인 중…");
      try {
        await testConnection(url, s.syncKey);
        s.syncUrl = url;
        await kvSet("syncBase", null);
        await kvSet("syncBasePrefs", null);
        save("settings");
        await syncNow();
        drawSync(page);
        showConnectQR();
      } catch (e) {
        toast("연결하지 못했습니다: " + e.message, 7e3);
      }
    };
  }
  function legacyItems() {
    const out = [];
    for (const k of ["deadlines", "schedules", "tasks", "memos"]) for (const it of state[k]) if ((it.images_legacy || []).length) out.push(it);
    return out;
  }
  function drawPhotos(page) {
    const items = legacyItems();
    const n = items.reduce((a, it) => a + it.images_legacy.length, 0);
    const note = $("[data-photonote]", page), btn = $("[data-photos]", page);
    note.textContent = n ? "옮겨 온 메모 가운데 사진 " + n + "장이 아직 없습니다. 데스크앱 폴더의 compact_desk_images 폴더를 고르세요." : "데스크앱 자료를 옮긴 뒤, 메모에 붙어 있던 사진도 가져올 수 있습니다(compact_desk_images 폴더).";
    btn.onclick = async () => {
      if (!legacyItems().length) return toast("먼저 데스크앱 자료(compact_desk_data.json)를 가져와 주세요.", 4e3);
      const files2 = await new Promise((res) => {
        const i = document.createElement("input");
        i.type = "file";
        i.multiple = true;
        i.webkitdirectory = true;
        i.onchange = () => res(Array.from(i.files || []));
        i.click();
      });
      if (!files2.length) return;
      const map = new Map(files2.map((f) => [f.name, f]));
      let done = 0, miss2 = 0;
      toast("사진을 넣는 중…", 3e3);
      for (const it of legacyItems()) {
        const left = [];
        for (const name of it.images_legacy) {
          const f = map.get(String(name).split(/[\\/]/).pop());
          if (!f) {
            left.push(name);
            miss2++;
            continue;
          }
          try {
            const r = await shrinkImage(f, 1600, 0.85, false);
            const key = "img_web_" + newId("m");
            await imgPut(key, r.blob);
            it.images = (it.images || []).concat(key);
            done++;
          } catch (e) {
            left.push(name);
            miss2++;
          }
        }
        if (left.length) it.images_legacy = left;
        else delete it.images_legacy;
      }
      save("import");
      toast("사진 " + done + "장을 붙였습니다" + (miss2 ? " · 못 찾은 사진 " + miss2 + "장" : ""), 5e3);
      drawPhotos(page);
    };
  }

  // js/views/qrtool.js
  init_util();
  var HIST = "ad_qr_history";
  var loadHist = () => {
    try {
      return JSON.parse(localStorage.getItem(HIST) || "[]");
    } catch (e) {
      return [];
    }
  };
  var saveHist = (l) => {
    try {
      localStorage.setItem(HIST, JSON.stringify(l.slice(0, 12)));
    } catch (e) {
    }
  };
  function drawCanvas(text2, { px = 600, caption = "", color = "#000000" } = {}) {
    const M = qrMatrix(text2);
    const n = M.length, quiet = 4;
    const cell2 = Math.max(2, Math.floor(px / (n + quiet * 2)));
    const size = cell2 * (n + quiet * 2);
    const capH = caption ? Math.round(size * 0.13) : 0;
    const cv = document.createElement("canvas");
    cv.width = size;
    cv.height = size + capH;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.fillStyle = color;
    M.forEach((row2, y) => row2.forEach((b, x) => {
      if (b) ctx.fillRect((x + quiet) * cell2, (y + quiet) * cell2, cell2, cell2);
    }));
    if (caption) {
      let fs = Math.round(capH * 0.55);
      ctx.font = "700 " + fs + 'px "맑은 고딕","Malgun Gothic",sans-serif';
      while (ctx.measureText(caption).width > size * 0.92 && fs > 10) {
        fs -= 1;
        ctx.font = "700 " + fs + 'px "맑은 고딕","Malgun Gothic",sans-serif';
      }
      ctx.fillStyle = "#111";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(caption, size / 2, size + capH * 0.42);
    }
    return cv;
  }
  function svgText(text2, caption, color) {
    const M = qrMatrix(text2), q2 = 4, s = M.length + q2 * 2, capH = caption ? Math.round(s * 0.13) : 0;
    let d = "";
    M.forEach((row2, y) => row2.forEach((b, x) => {
      if (b) d += "M" + (x + q2) + " " + (y + q2) + "h1v1h-1z";
    }));
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + s + " " + (s + capH) + '" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="' + color + '"/>' + (caption ? '<text x="' + s / 2 + '" y="' + (s + capH * 0.5) + '" font-family="Malgun Gothic, sans-serif" font-weight="700" font-size="' + capH * 0.5 + '" text-anchor="middle" dominant-baseline="middle">' + esc(caption) + "</text>" : "") + "</svg>";
  }
  // ---- 짧은 주소: is.gd / v.gd 무료 단축 (가입·키 없음, JSONP) ----
  var SHORT_CACHE = "ad_short_cache";
  var shortCache = () => {
    try {
      return JSON.parse(localStorage.getItem(SHORT_CACHE) || "{}");
    } catch (e) {
      return {};
    }
  };
  function jsonpShort(url, ms = 12e3) {
    return new Promise((res, rej) => {
      const cb = "__adShort" + Date.now() + Math.floor(Math.random() * 1e4);
      const s = document.createElement("script");
      const done = () => {
        clearTimeout(t2);
        try {
          delete window[cb];
        } catch (e) {
        }
        s.remove();
      };
      const t2 = setTimeout(() => {
        done();
        rej(new Error("단축 사이트가 응답하지 않아요"));
      }, ms);
      window[cb] = (d) => {
        done();
        res(d);
      };
      s.onerror = () => {
        done();
        rej(new Error("단축 사이트에 연결하지 못했어요(학교·기관 망에서 막혔을 수 있어요)"));
      };
      s.src = url + "&callback=" + cb;
      document.head.appendChild(s);
    });
  }
  async function makeShort(long, { svc = "is.gd", alias = "" } = {}) {
    const key = svc + "|" + alias + "|" + long;
    const c = shortCache();
    if (c[key]) return c[key];
    const r = await jsonpShort("https://" + svc + "/create.php?format=json&url=" + encodeURIComponent(long) + (alias ? "&shorturl=" + encodeURIComponent(alias) : ""));
    if (!r || !r.shorturl) {
      const m = { 1: "주소가 올바르지 않거나 단축이 막힌 사이트예요.", 2: "그 이름은 이미 쓰였거나 쓸 수 없어요(영문·숫자·_ 5~30자).", 3: "잠시 너무 많이 만들었어요. 1분 뒤 다시 해 주세요.", 4: "단축 사이트가 점검 중이에요." };
      throw new Error(m[r && r.errorcode] || (r && r.errormessage) || "짧은 주소를 만들지 못했어요.");
    }
    c[key] = r.shorturl;
    const keys = Object.keys(c);
    if (keys.length > 200) delete c[keys[0]];
    try {
      localStorage.setItem(SHORT_CACHE, JSON.stringify(c));
    } catch (e) {
    }
    return r.shorturl;
  }
  function renderQR(el) {
    el.innerHTML = "";
    const hist = loadHist();
    const page = h(`<div class="page qrtool"><div class="page-head"><h2>🔳 QR · ✂ 짧은 주소</h2><p class="muted">긴 설문·신청서 링크를 <b>짧은 주소</b>로 줄이고, 그대로 <b>QR</b>로 만들어 안내문·포스터에 붙입니다. QR은 이 PC 안에서 만들어지고, 짧은 주소를 만들 때만 주소가 단축 사이트(is.gd)로 전송됩니다.</p></div>
    <div class="qr-grid">
      <div class="card">
        <label class="lbl">주소 또는 글</label>
        <textarea class="inp" rows="3" data-t placeholder="예: https://forms.gle/…  (구글 설문, 네이버 폼, 홈페이지 주소 등)"></textarea>
        <div class="short-box">
          <div class="short-head"><b>✂ 짧은 주소 만들기</b> <span class="muted small">주소가 길면 눌러 보세요 — 예: https://is.gd/busan_survey</span></div>
          <div class="row gap wrap"><button class="btn sm primary" data-short>✂ 짧은 주소로 바꾸기</button>
            <select class="inp sm" data-svc title="v.gd는 열기 전에 원래 주소를 한 번 보여 줘서 학생용으로 더 안전해요"><option value="is.gd">is.gd · 바로 열림</option><option value="v.gd">v.gd · 미리보기 뒤 열림</option></select>
            <input class="inp sm" data-alias placeholder="이름 (선택, 예: busan_survey)" maxlength="30" style="max-width:210px"></div>
          <div class="small" data-short-out hidden></div>
        </div>
        <label class="lbl">QR 아래 글 <small class="muted">(비우면 넣지 않음)</small></label>
        <input class="inp" data-c placeholder="예: 만족도 조사 참여하기">
        <div class="two"><div><label class="lbl">크기</label><select class="inp" data-s><option value="300">작게 (300px)</option><option value="600" selected>보통 (600px · 한글 문서용)</option><option value="1200">크게 (1200px · 포스터·인쇄용)</option></select></div>
          <div><label class="lbl">색</label><select class="inp" data-col><option value="#000000">검정</option><option value="#1e3a8a">남색</option><option value="#065f46">초록</option><option value="#7c2d12">갈색</option></select></div></div>
        <p class="small muted" data-info></p>
        <div class="row gap wrap"><button class="btn primary" data-copy>📋 이미지 복사 (한글에 Ctrl+V)</button><button class="btn" data-png>⬇ PNG</button><button class="btn" data-svg>⬇ SVG</button><button class="btn" data-print>🖨 인쇄</button></div>
      </div>
      <div class="card qr-prev"><div data-prev class="qr-canvas"><p class="muted">왼쪽에 주소를 넣으면 여기에 QR이 나옵니다.</p></div><p class="small muted">휴대폰 카메라로 화면을 비춰 제대로 열리는지 꼭 확인하세요.</p></div>
    </div>
    <div class="card"><h3>최근 만든 QR</h3><div class="qr-hist" data-hist>${hist.length ? "" : '<p class="muted small">아직 없습니다.</p>'}</div></div>
  </div>`);
    el.appendChild(page);
    const T2 = $("[data-t]", page), C = $("[data-c]", page), S = $("[data-s]", page), COL = $("[data-col]", page);
    const prev = $("[data-prev]", page), info = $("[data-info]", page);
    let cv = null;
    let origLong = "";
    const SO = $("[data-short-out]", page);
    const showShort = (short, long) => {
      SO.hidden = false;
      SO.innerHTML = '<span class="short-ok">✅ <b></b></span> <button class="btn sm" data-sc>복사</button> <button class="btn sm ghost" data-so>열어 보기</button> <button class="btn sm ghost" data-sb>원래 주소로 되돌리기</button><div class="muted short-long"></div>';
      $("b", SO).textContent = short;
      $(".short-long", SO).textContent = "원래 주소: " + long;
      $("[data-sc]", SO).onclick = async () => {
        await copyText(short);
        toast("짧은 주소를 복사했어요.");
      };
      $("[data-so]", SO).onclick = () => window.open(short, "_blank", "noopener");
      $("[data-sb]", SO).onclick = () => {
        T2.value = long;
        origLong = "";
        SO.hidden = true;
        draw();
      };
    };
    $("[data-short]", page).onclick = async (e) => {
      let long = T2.value.trim();
      if (/^(is|v)\.gd\//i.test(long.replace(/^https?:\/\//, "")) && origLong) long = origLong;
      if (!/^https?:\/\/\S+$/i.test(long)) return toast("http로 시작하는 주소를 먼저 넣어 주세요.");
      const alias = $("[data-alias]", page).value.trim();
      if (alias && !/^[A-Za-z0-9_]{5,30}$/.test(alias)) return toast("이름은 영문·숫자·_ 로 5~30자예요.");
      const btn = e.target;
      btn.disabled = true;
      btn.textContent = "✂ 만드는 중…";
      try {
        const short = await makeShort(long, { svc: $("[data-svc]", page).value, alias });
        origLong = long;
        T2.value = short;
        draw();
        showShort(short, long);
      } catch (er) {
        SO.hidden = false;
        SO.innerHTML = '<span class="short-err">⚠ </span><div class="muted"></div>';
        $(".short-err", SO).append(er.message);
        $(".muted", SO).innerHTML = '원래 주소를 복사해 두었어요. 다른 망(휴대폰 핫스팟 등)에서 다시 해 보거나, <a href="https://is.gd" target="_blank" rel="noopener">is.gd 사이트</a>에서 직접 만든 뒤 위 칸에 붙여 넣으세요.';
        await copyText(long).catch(() => {});
      }
      btn.disabled = false;
      btn.textContent = "✂ 짧은 주소로 바꾸기";
    };
    const draw = () => {
      const t2 = T2.value.trim();
      if (!t2) {
        prev.innerHTML = '<p class="muted">왼쪽에 주소를 넣으면 여기에 QR이 나옵니다.</p>';
        cv = null;
        info.textContent = "";
        return;
      }
      try {
        cv = drawCanvas(t2, { px: +S.value, caption: C.value.trim(), color: COL.value });
        prev.innerHTML = "";
        const show = cv.cloneNode();
        show.getContext("2d").drawImage(cv, 0, 0);
        prev.appendChild(show);
        const n = qrMatrix(t2).length;
        info.textContent = (/^https?:\/\//i.test(t2) ? "🔗 링크" : "📝 글") + " · " + t2.length + "자 · QR " + n + "×" + n + (n > 57 ? " — 내용이 길어 촘촘합니다. 단축 주소를 쓰면 더 잘 읽혀요." : "");
      } catch (e) {
        prev.innerHTML = '<p class="muted">' + esc(e.message) + "</p>";
        cv = null;
      }
    };
    [T2, C].forEach((i) => i.addEventListener("input", draw));
    [S, COL].forEach((i) => i.addEventListener("change", draw));
    const remember = () => {
      const t2 = T2.value.trim();
      if (!t2) return;
      const l = loadHist().filter((x) => x.t !== t2);
      l.unshift({ t: t2, c: C.value.trim(), o: origLong && origLong !== t2 ? origLong : "" });
      saveHist(l);
      drawHist();
    };
    const name = () => safeName(C.value.trim() || T2.value.trim().replace(/^https?:\/\//, "").slice(0, 30)) || "QR";
    const need = () => {
      if (!cv) {
        toast("주소나 글을 먼저 넣어 주세요.");
        return false;
      }
      return true;
    };
    $("[data-copy]", page).onclick = async () => {
      if (!need()) return;
      try {
        const blob = await new Promise((r) => cv.toBlob(r, "image/png"));
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        toast("QR 이미지를 복사했습니다. 한글에서 Ctrl+V 하세요.");
        remember();
      } catch (e) {
        toast("이 브라우저에서는 이미지 복사가 안 됩니다. [PNG]로 받아 넣어 주세요.", 5e3);
      }
    };
    $("[data-png]", page).onclick = () => {
      if (!need()) return;
      cv.toBlob((b) => download(b, "QR_" + name() + ".png"), "image/png");
      remember();
    };
    $("[data-svg]", page).onclick = () => {
      if (!need()) return;
      download(new Blob([svgText(T2.value.trim(), C.value.trim(), COL.value)], { type: "image/svg+xml" }), "QR_" + name() + ".svg");
      remember();
    };
    $("[data-print]", page).onclick = () => {
      if (!need()) return;
      const w = window.open("", "_blank");
      if (!w) return toast("팝업이 막혔습니다. 팝업을 허용해 주세요.");
      w.document.write('<html><head><title>QR 인쇄</title></head><body style="margin:0;display:flex;align-items:center;justify-content:center;height:100vh"><img src="' + cv.toDataURL("image/png") + '" style="width:12cm"></body></html>');
      w.document.close();
      setTimeout(() => w.print(), 400);
      remember();
    };
    const drawHist = () => {
      const box = $("[data-hist]", page);
      const l = loadHist();
      box.innerHTML = l.length ? "" : '<p class="muted small">아직 없습니다.</p>';
      l.forEach((x) => {
        const it = h('<button class="qr-h"><span></span><small></small></button>');
        $("span", it).textContent = x.c || "(아래 글 없음)";
        $("small", it).textContent = x.t + (x.o ? "  ←  " + x.o : "");
        it.title = x.o ? "원래 주소: " + x.o : x.t;
        it.onclick = () => {
          T2.value = x.t;
          C.value = x.c || "";
          origLong = x.o || "";
          if (x.o) showShort(x.t, x.o);
          else SO.hidden = true;
          draw();
          window.scrollTo(0, 0);
        };
        box.appendChild(it);
      });
    };
    drawHist();
    void $$;
  }

  // js/views/collect.js
  init_util();
  init_store();
  init_names();
  init_renamer();
  var cur = null;
  var filter = "all";
  var q = "";
  var dropped = /* @__PURE__ */ new Map();
  function list() {
    if (!state.collects) state.collects = [];
    return state.collects;
  }
  var stat = (c) => {
    const n = c.targets.length, s = c.targets.filter((t2) => c.subs[t2.name]).length;
    return { n, s, left: n - s, pct: n ? Math.round(s / n * 100) : 0 };
  };
  async function editProject(c) {
    const body = h(`<div class="form">
    <label class="lbl">취합 이름</label><input class="inp" data-t placeholder="예: 2026 꿈나무 운영비 정산보고서">
    <div class="two"><div><label class="lbl">제출 기한</label><input type="date" class="inp" data-d></div><div><label class="lbl">메모</label><input class="inp" data-m placeholder="예: 업무관리 접수, 교데통 등"></div></div>
    <label class="lbl">대상 명단 <small class="muted">엑셀에서 학교명(·전화) 칸을 복사해 붙여 넣으세요. 한 줄에 한 곳.</small></label>
    <textarea class="inp" rows="10" data-l placeholder="개성고등학교	051-000-0000&#10;경남고등학교	051-000-0000&#10;…"></textarea>
    ${c ? "" : '<label class="small"><input type="checkbox" data-dl checked> 마감에도 등록</label>'}
  </div>`);
    if (c) {
      $("[data-t]", body).value = c.title;
      $("[data-d]", body).value = c.due || "";
      $("[data-m]", body).value = c.memo || "";
      $("[data-l]", body).value = c.targets.map((t2) => [t2.name, t2.phone, t2.note].filter(Boolean).join("	")).join("\n");
    }
    const r = await openModal({
      title: c ? "취합 고치기" : "새 취합 만들기",
      body,
      wide: true,
      buttons: [{ label: "취소", value: null }, {
        label: c ? "저장" : "만들기",
        kind: "primary",
        onClick: (b) => {
          const title = $("[data-t]", b).value.trim();
          const targets = parseTargets($("[data-l]", b).value);
          if (!title) {
            toast("취합 이름을 넣어 주세요.");
            return false;
          }
          if (!targets.length) {
            toast("대상 명단을 붙여 넣어 주세요.");
            return false;
          }
          return { title, targets, due: $("[data-d]", b).value, memo: $("[data-m]", b).value.trim(), dl: $("[data-dl]", b) ? $("[data-dl]", b).checked : false };
        }
      }]
    });
    if (!r) return;
    if (c) {
      const keep = new Set(r.targets.map((t2) => t2.name));
      for (const k of Object.keys(c.subs)) if (!keep.has(k)) delete c.subs[k];
      Object.assign(c, { title: r.title, targets: r.targets, due: r.due, memo: r.memo });
    } else {
      const nc = { id: newId("cl"), title: r.title, due: r.due, memo: r.memo, targets: r.targets, subs: {}, done: false, ts: nowStamp() };
      list().unshift(nc);
      cur = nc.id;
      if (r.dl && r.due) addItem("마감", { title: r.title + " 취합", date: r.due, time: "18:00", link_id: nc.id });
    }
    save("collect");
    toast("대상 " + r.targets.length + "곳");
  }
  function markFromFiles(c, files2) {
    const names = c.targets.map((t2) => t2.name);
    const un = [], amb = [];
    let hit = 0;
    for (const f of files2) {
      const m = matchTarget(f.name, names);
      if (!m) {
        un.push(f);
        continue;
      }
      if (m.ambiguous) amb.push(f.name + " → " + m.ambiguous.join("/"));
      const s = c.subs[m.target] || (c.subs[m.target] = { at: todayStr(), how: "file", files: [] });
      if (!s.files.includes(f.name)) s.files.push(f.name);
      hit++;
    }
    const prev = dropped.get(c.id) || [];
    dropped.set(c.id, prev.concat(files2.filter((f) => !prev.some((p) => p.name === f.name && p.size === f.size))));
    save("collect");
    return { hit, un, amb };
  }
  function markFromText(c, text2) {
    const names = c.targets.map((t2) => t2.name);
    let n = 0;
    for (const line2 of String(text2).split("\n")) {
      if (!line2.trim()) continue;
      const m = matchTarget(line2, names);
      if (m && !c.subs[m.target]) {
        c.subs[m.target] = { at: todayStr(), how: "text", files: [] };
        n++;
      }
    }
    for (const t2 of c.targets) {
      if (c.subs[t2.name]) continue;
      const nt = normName(text2);
      if (normName(t2.name).length >= 4 && nt.includes(normName(t2.name))) {
        c.subs[t2.name] = { at: todayStr(), how: "text", files: [] };
        n++;
      }
    }
    save("collect");
    return n;
  }
  function renderCollect(el) {
    el.innerHTML = "";
    const L2 = list();
    if (cur && !L2.find((c2) => c2.id === cur)) cur = null;
    if (!cur && L2.length) cur = L2[0].id;
    const c = L2.find((x) => x.id === cur);
    const page = h(`<div class="page collect"><div class="page-head row between wrap gap"><div><h2>📋 제출·취합 현황</h2><p class="muted">대상 명단을 넣고, 받은 파일을 끌어 놓거나 접수 목록을 붙여 넣으면 제출·미제출을 자동으로 표시합니다.</p></div>
    <button class="btn primary" data-new>＋ 새 취합</button></div>
    <div class="cl-grid"><div class="cl-side" data-side></div><div class="cl-main" data-main></div></div></div>`);
    el.appendChild(page);
    $("[data-new]", page).onclick = () => editProject(null);
    const side = $("[data-side]", page);
    if (!L2.length) side.innerHTML = '<p class="muted small">아직 취합이 없습니다.</p>';
    for (const x of L2) {
      const s2 = stat(x);
      const b = h('<button class="cl-item' + (x.id === cur ? " on" : "") + (x.done ? " done" : "") + '"><b></b><small></small><div class="progress"><i style="width:' + s2.pct + '%"></i></div></button>');
      $("b", b).textContent = x.title;
      $("small", b).textContent = s2.s + "/" + s2.n + " 제출" + (x.due ? " · " + dateLabel(x.due) + " " + ddayText(x.due) : "") + (x.done ? " · 마침" : "");
      b.onclick = () => {
        cur = x.id;
        renderCollect(el);
      };
      side.appendChild(b);
    }
    const main2 = $("[data-main]", page);
    if (!c) {
      main2.innerHTML = '<div class="card empty"><p>📋 <b>새 취합</b>을 눌러 대상 명단(학교명·전화)을 붙여 넣으면 시작됩니다.</p><p class="muted small">예: 꿈나무 정산보고서 140교, PAPS 마감 확인, 계획서 제출 등</p></div>';
      return;
    }
    const s = stat(c);
    main2.appendChild(h(`<div class="card cl-head"><div class="row between wrap gap"><div><h3>${esc(c.title)}</h3><p class="muted small">${c.due ? "기한 " + dateLabel(c.due) + " · " + ddayText(c.due) : "기한 없음"}${c.memo ? " · " + esc(c.memo) : ""}</p></div>
    <div class="cl-big"><b>${s.s}</b>/${s.n} 제출 · 미제출 <b class="${s.left ? "red" : ""}">${s.left}</b></div></div>
    <div class="progress big"><i style="width:${s.pct}%"></i></div>
    <div class="drop small-drop" data-drop>받은 파일을 여기에 끌어 놓거나 눌러서 고르세요 — 파일 이름에서 학교명을 찾아 제출로 표시합니다</div>
    <div class="row gap wrap">
      <button class="btn" data-text>📝 접수 목록 붙여넣기</button>
      <button class="btn" data-nag ${s.left ? "" : "disabled"}>📣 미제출 독촉 문구</button>
      <button class="btn" data-copyleft ${s.left ? "" : "disabled"}>미제출 명단 복사</button>
      <button class="btn" data-rename>🗂 받은 파일 이름 정리·합치기</button>
      <button class="btn" data-xls>📊 엑셀 취합</button>
      <span class="grow"></span>
      <button class="btn sm" data-csv>CSV</button><button class="btn sm" data-edit>명단 고치기</button>
      <button class="btn sm" data-done>${c.done ? "다시 진행" : "마침"}</button><button class="btn sm ghost" data-del>삭제</button>
    </div></div>`));
    const tableCard = h(`<div class="card"><div class="row gap wrap filt"><div class="seg">${[["all", "전체 " + s.n], ["left", "미제출 " + s.left], ["in", "제출 " + s.s]].map(([k, l]) => '<button data-f="' + k + '" class="' + (filter === k ? "on" : "") + '">' + l + "</button>").join("")}</div>
    <input class="inp" data-q placeholder="학교명 검색" value="${esc(q)}"></div>
    <div class="tablewrap"><table class="tbl cl-tbl"><thead><tr><th>#</th><th>학교·기관</th><th>상태</th><th>제출일</th><th>받은 파일</th><th>전화</th><th>비고</th></tr></thead><tbody></tbody></table></div></div>`);
    main2.appendChild(tableCard);
    const draw = () => {
      const tb = $("tbody", tableCard);
      tb.innerHTML = "";
      c.targets.forEach((t2, i) => {
        const sub = c.subs[t2.name];
        if (filter === "left" && sub) return;
        if (filter === "in" && !sub) return;
        if (q && !t2.name.includes(q)) return;
        const tr = h('<tr class="' + (sub ? "in" : "left") + '"><td>' + (i + 1) + '</td><td></td><td><button class="chip st">' + (sub ? "✅ 제출" : "⏳ 미제출") + "</button></td><td>" + (sub ? esc(dateLabel(sub.at)) : "") + '</td><td class="small"></td><td class="cp"></td><td class="small"></td></tr>');
        tr.children[1].textContent = t2.name;
        tr.children[4].textContent = sub ? (sub.files || []).join(", ") || (sub.how === "text" ? "접수 목록" : "직접 표시") : "";
        tr.children[5].textContent = t2.phone || "";
        tr.children[6].textContent = t2.note || "";
        $(".st", tr).onclick = () => {
          if (c.subs[t2.name]) delete c.subs[t2.name];
          else c.subs[t2.name] = { at: todayStr(), how: "manual", files: [] };
          save("collect");
        };
        tr.children[5].onclick = async () => {
          if (t2.phone) {
            await copyText(t2.phone);
            toast("복사: " + t2.phone);
          }
        };
        tb.appendChild(tr);
      });
      if (!tb.children.length) tb.innerHTML = '<tr><td colspan="7" class="muted empty">해당하는 곳이 없습니다.</td></tr>';
    };
    draw();
    $$("[data-f]", tableCard).forEach((b) => b.onclick = () => {
      filter = b.dataset.f;
      renderCollect(el);
    });
    $("[data-q]", tableCard).oninput = (e) => {
      q = e.target.value.trim();
      draw();
    };
    const handleFiles = async (fs) => {
      if (!fs.length) return;
      const r = markFromFiles(c, fs);
      if (r.un.length || r.amb.length) {
        const bd = h("<div><p>파일 " + fs.length + "개 중 <b>" + r.hit + "개</b>를 학교와 맞췄습니다.</p>" + (r.un.length ? '<p class="small"><b>학교를 못 찾은 파일 ' + r.un.length + "개</b> — 아래에서 직접 골라 주세요.</p><div data-un></div>" : "") + (r.amb.length ? '<p class="small muted">여러 곳과 비슷한 파일: ' + esc(r.amb.join(" / ")) + "</p>" : "") + "</div>");
        const box = $("[data-un]", bd);
        if (box) r.un.forEach((f) => {
          const row2 = h('<div class="frow"><span class="fname"></span><select class="inp sm"><option value="">— 학교 선택 —</option>' + c.targets.map((t2) => "<option>" + esc(t2.name) + "</option>").join("") + "</select></div>");
          $(".fname", row2).textContent = f.name;
          $("select", row2).onchange = (e) => {
            const n = e.target.value;
            if (!n) return;
            const sb = c.subs[n] || (c.subs[n] = { at: todayStr(), how: "file", files: [] });
            sb.files.push(f.name);
            save("collect");
          };
          box.appendChild(row2);
        });
        await openModal({ title: "받은 파일 확인", body: bd, wide: true });
      } else toast(r.hit + "곳 제출로 표시했습니다.");
      renderCollect(el);
    };
    const drop = $("[data-drop]", main2);
    drop.onclick = async () => handleFiles(await pickFiles());
    drop.addEventListener("dragover", (e) => {
      e.preventDefault();
      drop.classList.add("over");
    });
    drop.addEventListener("dragleave", () => drop.classList.remove("over"));
    drop.addEventListener("drop", (e) => {
      e.preventDefault();
      e.stopPropagation();
      drop.classList.remove("over");
      handleFiles(Array.from(e.dataTransfer.files || []));
    });
    $("[data-text]", main2).onclick = async () => {
      const bd = h('<div><p class="small muted">업무관리시스템 접수 목록, 메신저 답장, 엑셀 제출 목록 등을 그대로 붙여 넣으세요. 안에 들어 있는 학교명을 찾아 제출로 표시합니다.</p><textarea class="inp" rows="10" style="width:100%"></textarea></div>');
      const t2 = await openModal({ title: "접수 목록으로 확인", body: bd, wide: true, buttons: [{ label: "취소", value: null }, { label: "확인", kind: "primary", onClick: (b) => $("textarea", b).value }] });
      if (!t2) return;
      const n = markFromText(c, t2);
      toast(n ? n + "곳을 새로 제출로 표시했습니다." : "새로 찾은 학교가 없습니다.", 3500);
      renderCollect(el);
    };
    const leftList = () => c.targets.filter((t2) => !c.subs[t2.name]);
    $("[data-copyleft]", main2).onclick = async () => {
      const t2 = leftList().map((x, i) => i + 1 + ". " + x.name + (x.phone ? "	" + x.phone : "")).join("\n");
      await copyText(t2);
      toast("미제출 " + leftList().length + "곳을 복사했습니다.");
    };
    $("[data-nag]", main2).onclick = async () => {
      const due = c.due ? dateLabel(c.due) : "[기한]";
      const dd = c.due ? ddayText(c.due) : "";
      const when = !c.due ? "다가왔습니다" : dd === "D-DAY" ? "오늘까지입니다" : dd.startsWith("D-") ? dd.slice(2) + "일 남았습니다" : "지났습니다";
      const msg = `[${c.title}] 제출 안내

안녕하십니까. ${c.title} 제출 기한(${due})이 ${when}.
아직 제출이 확인되지 않아 연락드립니다. ${dd.startsWith("D+") ? "빠른 시일 내" : "기한 내"} 제출 부탁드립니다.
이미 제출하셨다면 양해 부탁드립니다. 감사합니다.`;
      const bd = h('<div><label class="lbl">보낼 문구 (고칠 수 있어요)</label><textarea class="inp" rows="7" style="width:100%" data-m></textarea><label class="lbl">미제출 ' + leftList().length + '곳</label><textarea class="inp" rows="6" style="width:100%" data-l></textarea></div>');
      $("[data-m]", bd).value = msg;
      $("[data-l]", bd).value = leftList().map((x) => x.name + (x.phone ? "  " + x.phone : "")).join("\n");
      openModal({
        title: "📣 미제출 독촉",
        body: bd,
        wide: true,
        buttons: [{ label: "명단 복사", onClick: async (b) => {
          await copyText($("[data-l]", b).value);
          toast("명단 복사");
          return false;
        } }, { label: "문구 복사", kind: "primary", onClick: async (b) => {
          await copyText($("[data-m]", b).value);
          toast("문구 복사");
          return false;
        } }, { label: "닫기", value: null }]
      });
    };
    $("[data-rename]", main2).onclick = async () => {
      let fs = dropped.get(c.id) || [];
      if (!fs.length) {
        fs = await pickFiles();
        if (fs.length) markFromFiles(c, fs);
      }
      if (!fs.length) return;
      openRename(fs, { targetsFrom: c.id, docName: c.title, onMerge: (files2) => openFileActions(files2) });
    };
    $("[data-xls]", main2).onclick = async () => {
      let fs = (dropped.get(c.id) || []).filter(isXlsFile);
      if (fs.length < 2) {
        const got = await pickFiles(".xlsx,.xlsm,.csv");
        if (got.length) {
          markFromFiles(c, got);
          renderCollect(el);
        }
        fs = (dropped.get(c.id) || []).filter(isXlsFile);
      }
      if (fs.length < 2) {
        toast("학교에서 받은 엑셀(.xlsx)·CSV 파일이 2개 이상 있어야 해요.", 4e3);
        return;
      }
      openXlsMerge(fs, { targets: c.targets.map((t2) => t2.name), title: c.title });
    };
    $("[data-csv]", main2).onclick = () => {
      const rows = [["번호", "학교·기관", "상태", "제출일", "받은 파일", "전화", "비고"]].concat(c.targets.map((t2, i) => {
        const sb = c.subs[t2.name];
        return [i + 1, t2.name, sb ? "제출" : "미제출", sb ? sb.at : "", sb ? (sb.files || []).join(" / ") : "", t2.phone || "", t2.note || ""];
      }));
      download(new Blob(["\uFEFF" + rows.map((r) => r.map((x) => '"' + String(x).replace(/"/g, '""') + '"').join(",")).join("\r\n")], { type: "text/csv" }), clip(c.title, 40) + "_제출현황_" + todayStr() + ".csv");
    };
    $("[data-edit]", main2).onclick = () => editProject(c);
    $("[data-done]", main2).onclick = () => {
      c.done = !c.done;
      save("collect");
    };
    $("[data-del]", main2).onclick = async () => {
      if (await confirmBox("“" + c.title + "” 취합을 지울까요? (휴지통에 " + TRASH_DAYS + "일 보관)", "지우기", true)) {
        trashFrom("collects", c);
        cur = null;
      }
    };
  }

  // js/views/report.js
  init_util();
  init_store();
  var KO = "가나다라마바사아자차카타파하";
  var mon = (d) => {
    const x = new Date(d);
    const k = (x.getDay() + 6) % 7;
    x.setDate(x.getDate() - k);
    return x;
  };
  function periodOf(kind, from, to) {
    const t2 = parseDate(todayStr());
    if (kind === "thisWeek") {
      const a = mon(t2);
      return [a, addDays(a, 4), "주간"];
    }
    if (kind === "lastWeek") {
      const a = addDays(mon(t2), -7);
      return [a, addDays(a, 4), "주간"];
    }
    if (kind === "thisMonth") return [new Date(t2.getFullYear(), t2.getMonth(), 1), new Date(t2.getFullYear(), t2.getMonth() + 1, 0), "월간"];
    if (kind === "lastMonth") return [new Date(t2.getFullYear(), t2.getMonth() - 1, 1), new Date(t2.getFullYear(), t2.getMonth(), 0), "월간"];
    return [parseDate(from) || t2, parseDate(to) || t2, "업무"];
  }
  function nextOf(kind, a, b) {
    if (kind === "thisWeek" || kind === "lastWeek") return [addDays(a, 7), addDays(b, 7), "다음 주"];
    if (kind === "thisMonth" || kind === "lastMonth") return [new Date(a.getFullYear(), a.getMonth() + 1, 1), new Date(a.getFullYear(), a.getMonth() + 2, 0), "다음 달"];
    const n = Math.round((b - a) / 864e5) + 1;
    return [addDays(b, 1), addDays(b, n), "다음 기간"];
  }
  var shortDate = (ds) => {
    const d = parseDate(ds);
    if (!d) return "";
    return d.getMonth() + 1 + ". " + d.getDate() + ".(" + "일월화수목금토"[d.getDay()] + ")";
  };
  var inR = (ds, a, b) => ds && ds >= a && ds <= b;
  var doneDay = (x) => {
    if (!x.doneAt) return "";
    const d = new Date(x.doneAt);
    return isNaN(d) ? String(x.doneAt).slice(0, 10) : ymd(d);
  };
  function collect(kind, from, to) {
    const [A, B, label] = periodOf(kind, from, to);
    const a = ymd(A), b = ymd(B);
    const [NA, NB, nlabel0] = nextOf(kind, A, B);
    const today = todayStr();
    const na = today >= a && today <= b ? today : ymd(NA), nb = ymd(NB);
    const nlabel = today >= a && today <= b ? "남은 일·" + nlabel0 : nlabel0;
    const live2 = (x) => !x.hidden;
    const did = [], plan = [], late = [];
    for (const x of state.schedules.filter(live2)) {
      const end = x.end_date || x.date;
      const nowHM = (/* @__PURE__ */ new Date()).toTimeString().slice(0, 5);
      const past = x.date < today || x.date === today && (!x.time || x.time <= nowHM);
      if (x.date && x.date <= b && end >= a && past) did.push({ k: "일정", x, d: x.date });
    }
    for (const [k, arr] of [["마감", state.deadlines], ["업무", state.tasks]]) {
      for (const x of arr.filter(live2)) {
        if (!x.done) continue;
        const dd = doneDay(x) || x.date;
        if (inR(dd, a, b)) did.push({ k, x, d: dd });
      }
    }
    for (const [k, arr] of [["일정", state.schedules], ["마감", state.deadlines], ["업무", state.tasks]]) {
      for (const x of arr.filter(live2)) if (!x.done && inR(x.date, na, nb) && !did.some((q2) => q2.x === x)) plan.push({ k, x, d: x.date });
    }
    for (const [k, arr] of [["마감", state.deadlines], ["업무", state.tasks]]) {
      for (const x of arr.filter(live2)) if (!x.done && x.date && x.date <= b && x.date < today) late.push({ k, x, d: x.date });
    }
    const byDate = (p, q2) => (p.d || "").localeCompare(q2.d || "") || (p.x.time || "").localeCompare(q2.x.time || "");
    return { a, b, label, na, nb, nlabel, did: did.sort(byDate), plan: plan.sort(byDate), late: late.sort(byDate) };
  }
  function line(it, mode) {
    const x = it.x;
    const t2 = (x.title || "").replace(/\s+/g, " ").trim();
    const when = shortDate(it.d) + (x.time ? " " + x.time : "");
    const place = x.place ? ", " + x.place : "";
    if (mode === "did") {
      if (it.k === "일정") return t2 + "(" + when + place + ")";
      return t2 + " — 완료(" + shortDate(it.d) + ")";
    }
    if (mode === "plan") return t2 + "(" + (it.k === "마감" ? when + " 마감" : when + place) + ")";
    return t2 + "(" + shortDate(it.d) + (it.k === "마감" ? " 마감" : "") + ", 미완료)";
  }
  function buildText(r, opt) {
    const s = state.settings;
    const who = [s.userDept, s.userName].filter((v) => v && String(v).trim()).join(" ");
    const title = r.label + " 업무 보고 (" + shortDate(r.a) + "~" + shortDate(r.b) + ")";
    const out = [title];
    if (who.trim()) out.push("                                        " + who.trim());
    let n = 0;
    const sec = (name, arr, mode) => {
      n++;
      out.push(n + ". " + name);
      if (!arr.length) {
        out.push("  가. 해당 없음");
        return;
      }
      arr.forEach((it, i) => out.push("  " + (KO[i] || "·") + ". " + line(it, mode)));
    };
    sec("추진 실적", r.did, "did");
    if (opt.plan) sec(r.nlabel + " 계획", r.plan, "plan");
    if (opt.late && r.late.length) sec("미완료·지연", r.late, "late");
    if (opt.etc && opt.etc.trim()) {
      n++;
      out.push(n + ". 기타");
      opt.etc.trim().split("\n").filter(Boolean).forEach((l, i) => out.push("  " + (KO[i] || "·") + ". " + l.trim()));
    }
    return { title, text: out.join("\n") };
  }
  var AI_SYS2 = '너는 한국 교육청·학교 행정 업무 보고서를 다듬는 도우미다. 받은 보고 초안의 사실(날짜·시간·장소·이름·숫자)은 바꾸거나 지어내지 말고, 개조식(1. 가. 1) 가)) 문체로 짧고 명확하게 다듬는다. 비슷한 항목은 묶고, 각 줄은 "~ 개최", "~ 제출", "~ 추진" 같은 명사형으로 끝낸다. 제목 줄과 작성자 줄은 그대로 둔다. 결과 본문만 출력한다.';
  function renderReport(el) {
    el.innerHTML = "";
    const page = h(`<div class="page report"><div class="page-head"><h2>🧾 업무 보고</h2>
    <p class="muted">끝낸 일·열린 일정·다음 할 일을 모아 주간·월간 보고 문구를 만들어요. 고친 뒤 복사하거나 한글로 저장하세요.</p></div>
    <div class="card"><div class="row gap wrap">
      <div class="seg" data-kind>${[["thisWeek", "이번 주"], ["lastWeek", "지난주"], ["thisMonth", "이번 달"], ["lastMonth", "지난달"], ["custom", "직접"]].map(([k, l]) => `<button class="btn sm" data-k="${k}">${l}</button>`).join("")}</div>
      <span data-range hidden><input type="date" class="inp sm" data-from> ~ <input type="date" class="inp sm" data-to></span>
      <label class="row gap small"><input type="checkbox" data-plan checked> 다음 기간 계획</label>
      <label class="row gap small"><input type="checkbox" data-late checked> 미완료·지연</label>
    </div>
    <div class="rp-stat muted small" data-rstat></div>
    <details><summary class="small">기타 사항 더 적기</summary><textarea class="inp" rows="3" data-etc placeholder="한 줄에 하나씩 (예: 2027 본예산 학교체육팀 사업계획서 검토 중)"></textarea></details></div>
    <div class="card"><textarea class="inp rp-out" rows="18" data-out spellcheck="false"></textarea>
      <div class="row gap wrap" style="margin-top:10px">
        <button class="btn primary" data-copy>📋 복사</button><button class="btn" data-hwpx>⬇ 한글(HWPX)로 저장</button>
        <button class="btn" data-ai>✨ AI로 다듬기</button><button class="btn ghost" data-req>요청문 복사</button>
        ${AI_SITES.map((s) => `<a class="btn ghost sm" target="_blank" rel="noopener" href="${s.url}">${esc(s.name)}</a>`).join("")}
        <span class="grow"></span><button class="btn ghost sm" data-reset>다시 만들기</button>
      </div><p class="muted small" data-note></p></div></div>`);
    el.appendChild(page);
    let kind = "thisWeek", cur2 = null;
    const out = $("[data-out]", page), note = $("[data-note]", page);
    try {
      const p = JSON.parse(localStorage.getItem("ad_report_opt") || "{}");
      if (p.kind) kind = p.kind;
    } catch (e) {
    }
    const t2 = todayStr();
    $("[data-from]", page).value = ymd(addDays(parseDate(t2), -6));
    $("[data-to]", page).value = t2;
    const opt = () => ({ plan: $("[data-plan]", page).checked, late: $("[data-late]", page).checked, etc: $("[data-etc]", page).value });
    function make() {
      $$("[data-k]", page).forEach((b) => b.classList.toggle("primary", b.dataset.k === kind));
      $("[data-range]", page).hidden = kind !== "custom";
      const r = collect(kind, $("[data-from]", page).value, $("[data-to]", page).value);
      cur2 = buildText(r, opt());
      out.value = cur2.text;
      $("[data-rstat]", page).textContent = `기간 ${shortDate(r.a)} ~ ${shortDate(r.b)} · 실적 ${r.did.length}건 · ${r.nlabel} 계획 ${r.plan.length}건 · 미완료 ${r.late.length}건` + (r.did.length ? "" : " — 끝낸 일에 ✓를 해 두면 실적에 들어가요");
      try {
        localStorage.setItem("ad_report_opt", JSON.stringify({ kind }));
      } catch (e) {
      }
    }
    $$("[data-k]", page).forEach((b) => b.onclick = () => {
      kind = b.dataset.k;
      make();
    });
    ["[data-from]", "[data-to]", "[data-plan]", "[data-late]"].forEach((s) => $(s, page).onchange = make);
    $("[data-etc]", page).onchange = make;
    $("[data-reset]", page).onclick = make;
    $("[data-copy]", page).onclick = async () => {
      await copyText(out.value);
      toast("복사했어요.");
    };
    $("[data-hwpx]", page).onclick = async () => {
      const lines2 = out.value.split("\n");
      const title = (lines2[0] || "업무 보고").trim();
      const blob = await buildDocHwpx(title, lines2.slice(1).join("\n").replace(/^\s+$/m, ""));
      download(blob, title.replace(/[\\/:*?"<>|]/g, "").slice(0, 60) + ".hwpx");
    };
    const req = () => AI_SYS2 + "\n\n[보고 초안]\n" + out.value;
    $("[data-req]", page).onclick = async () => {
      await copyText(req());
      toast("요청문을 복사했어요. AI 사이트에 붙여 넣으세요.", 4e3);
    };
    $("[data-ai]", page).onclick = async () => {
      if (!state.settings.geminiKey) {
        await copyText(req());
        toast("Gemini 키가 없어 요청문을 복사했어요. 아래 AI 사이트에 붙여 넣으세요.", 5e3);
        return;
      }
      const btn = $("[data-ai]", page);
      btn.disabled = true;
      note.textContent = "✨ 다듬는 중…";
      try {
        const table2 = {};
        const r = await generate({ system: AI_SYS2, contents: [{ role: "user", parts: [{ text: maskKeep(out.value, table2) }] }], temperature: 0.3, timeoutMs: 6e4, onNote: (m) => note.textContent = m });
        const txt = unmask(r.text || "", table2).trim();
        if (txt) {
          out.value = txt;
          note.textContent = "✅ 다듬었어요. 날짜·이름이 맞는지 한 번 확인하세요.";
        } else note.textContent = "⚠ 빈 답이 왔어요.";
      } catch (e) {
        note.textContent = "⚠ " + e.message + " — [요청문 복사]로 AI 사이트에서 해도 돼요.";
      }
      btn.disabled = false;
    };
    make();
  }

  // js/views/dates.js
  init_util();
  init_store();
  var DEF_STEPS = [["교육지원청 → 본청 제출", 3], ["학교 → 교육지원청 제출", 5], ["학교에 안내 공문 발송", 7]];
  var fmt = (d) => {
    const x = typeof d === "string" ? parseDate(d) : d;
    if (!x) return "";
    const hn = holidayName(ymd(x));
    return x.getFullYear() + ". " + (x.getMonth() + 1) + ". " + x.getDate() + ".(" + weekdayKo(x) + ")" + (hn ? " " + hn : "");
  };
  function renderDates(el) {
    el.innerHTML = "";
    const steps = state.settings.dueSteps || DEF_STEPS;
    const page = h(`<div class="page dates"><div class="page-head"><h2>📅 기한 계산</h2><p class="muted">주말·공휴일(${HOLIDAY_YEARS}, 대체공휴일·선거일 포함)을 빼고 근무일로 계산합니다.</p></div>
  <div class="grid2">
    <div class="card"><h3>⏪ 기한 거꾸로 세기</h3>
      <p class="small muted">최종 기한에서 단계마다 근무일 며칠 전인지 넣으면, 각 단계 기한을 계산합니다.</p>
      <label class="lbl">최종 기한 (예: 본청이 교육부에 내는 날)</label><input type="date" class="inp" data-final>
      <div data-steps class="dsteps"></div>
      <div class="row gap"><button class="btn sm" data-addstep>＋ 단계 추가</button><button class="btn sm ghost" data-reset>기본값</button><span class="grow"></span><button class="btn sm primary" data-regall>모두 마감 등록</button></div>
      <div data-out class="dout"></div></div>
    <div class="card"><h3>➕ 날짜 더하기·빼기</h3>
      <div class="two"><div><label class="lbl">기준일</label><input type="date" class="inp" data-base></div><div><label class="lbl">며칠</label><input type="number" class="inp" data-n value="7"></div></div>
      <div class="row gap wrap"><label class="small"><input type="radio" name="dir" value="1" checked> 뒤(이후)</label><label class="small"><input type="radio" name="dir" value="-1"> 앞(이전)</label>
        <span class="grow"></span><label class="small"><input type="radio" name="unit" value="w" checked> 근무일</label><label class="small"><input type="radio" name="unit" value="c"> 달력일</label></div>
      <div class="dres" data-res2></div>
      <h3 style="margin-top:16px">↔ 두 날짜 사이</h3>
      <div class="two"><div><label class="lbl">시작</label><input type="date" class="inp" data-a></div><div><label class="lbl">끝</label><input type="date" class="inp" data-b></div></div>
      <div class="dres" data-res3></div></div>
    <div class="card"><h3>🎌 공휴일</h3><div class="row gap"><select class="inp sm" data-y></select><span class="grow"></span></div><div data-hol class="hol"></div>
      <h4>임시공휴일 더하기</h4><div class="row gap"><input type="date" class="inp sm" data-hd><input class="inp sm grow" data-hn placeholder="이름(예: 임시공휴일)"><button class="btn sm" data-hadd>추가</button></div></div>
  </div></div>`);
    el.appendChild(page);
    const today = todayStr();
    $("[data-final]", page).value = state.settings.dueFinal || ymd(addWorkdays(today, 20));
    $("[data-base]", page).value = today;
    $("[data-a]", page).value = today;
    $("[data-b]", page).value = ymd(addDays(/* @__PURE__ */ new Date(), 14));
    let st = steps.map((x) => x.slice());
    const drawSteps = () => {
      const box = $("[data-steps]", page);
      box.innerHTML = "";
      st.forEach((s, i) => {
        const row2 = h('<div class="dstep"><span class="dn">' + (i + 1) + '</span><input class="inp sm" data-l><span class="small">앞 단계보다</span><input type="number" class="inp sm" data-v min="0" style="width:64px"><span class="small">근무일 전</span><button class="icon-btn" data-x>✕</button></div>');
        $("[data-l]", row2).value = s[0];
        $("[data-v]", row2).value = s[1];
        $("[data-l]", row2).oninput = (e) => {
          s[0] = e.target.value;
          calc();
        };
        $("[data-v]", row2).oninput = (e) => {
          s[1] = +e.target.value || 0;
          calc();
        };
        $("[data-x]", row2).onclick = () => {
          st.splice(i, 1);
          drawSteps();
        };
        box.appendChild(row2);
      });
      calc();
    };
    let results = [];
    const calc = () => {
      const fin = $("[data-final]", page).value;
      const out = $("[data-out]", page);
      if (!fin) {
        out.innerHTML = "";
        return;
      }
      state.settings.dueFinal = fin;
      state.settings.dueSteps = st;
      results = [["최종 기한", parseDate(fin)]];
      let d = parseDate(fin);
      const warn = isOff(d) ? ' <b class="red">(쉬는 날!)</b>' : "";
      for (const s of st) {
        d = addWorkdays(d, -(+s[1] || 0));
        results.push([s[0], d]);
      }
      out.innerHTML = '<table class="tbl"><tbody>' + results.map(([l, x], i) => "<tr><td>" + esc(l) + "</td><td><b>" + esc(fmt(x)) + "</b>" + (i === 0 ? warn : "") + '</td><td class="small muted">' + esc(ddayText(ymd(x))) + '</td><td><button class="btn xs" data-r="' + i + '">마감 등록</button></td></tr>').join("") + "</tbody></table>";
      $$("[data-r]", out).forEach((b) => b.onclick = () => {
        const [l, x] = results[+b.dataset.r];
        addItem("마감", { title: l, date: ymd(x), time: "18:00" });
        toast("마감 등록: " + l + " " + dateLabel(ymd(x)));
      });
      save("settings");
    };
    $("[data-final]", page).oninput = calc;
    $("[data-addstep]", page).onclick = () => {
      st.push(["새 단계", 3]);
      drawSteps();
    };
    $("[data-reset]", page).onclick = () => {
      st = DEF_STEPS.map((x) => x.slice());
      drawSteps();
    };
    $("[data-regall]", page).onclick = () => {
      results.forEach(([l, x]) => addItem("마감", { title: l, date: ymd(x), time: "18:00" }));
      toast(results.length + "개 마감을 등록했습니다.");
    };
    drawSteps();
    const calc2 = () => {
      const base2 = $("[data-base]", page).value, n = +$("[data-n]", page).value || 0;
      const dir = +$("[name=dir]:checked", page).value, unit = $("[name=unit]:checked", page).value;
      if (!base2) return;
      let d = unit === "w" ? addWorkdays(base2, n * dir) : addDays(parseDate(base2), n * dir);
      let extra = "";
      if (unit === "c" && isOff(d)) {
        const w = toWorkday(d, dir < 0 ? -1 : 1);
        extra = '<br><span class="small">쉬는 날이라 근무일로 옮기면 <b>' + esc(fmt(w)) + "</b></span>";
      }
      $("[data-res2]", page).innerHTML = "<b>" + esc(fmt(d)) + '</b> <span class="muted small">' + esc(ddayText(ymd(d))) + '</span> <button class="btn xs" data-reg>마감 등록</button>' + extra;
      $("[data-reg]", page).onclick = () => {
        addItem("마감", { title: "기한", date: ymd(d), time: "18:00" });
        toast("마감 등록: " + dateLabel(ymd(d)) + " (제목은 마감 화면에서 고치세요)");
      };
    };
    ["[data-base]", "[data-n]"].forEach((s) => $(s, page).oninput = calc2);
    $$("[name=dir],[name=unit]", page).forEach((r) => r.onchange = calc2);
    calc2();
    const calc3 = () => {
      const a = $("[data-a]", page).value, b = $("[data-b]", page).value;
      if (!a || !b) return;
      const cal = Math.round((parseDate(b) - parseDate(a)) / 864e5);
      $("[data-res3]", page).innerHTML = "근무일 <b>" + workdaysBetween(a, b) + "일</b> · 달력 <b>" + cal + '일</b> <span class="small muted">(시작일 다음 날부터 끝나는 날까지)</span>';
    };
    ["[data-a]", "[data-b]"].forEach((s) => $(s, page).oninput = calc3);
    calc3();
    const ysel = $("[data-y]", page);
    const y0 = (/* @__PURE__ */ new Date()).getFullYear();
    for (let y = 2025; y <= 2028; y++) ysel.appendChild(h("<option" + (y === y0 ? " selected" : "") + ">" + y + "</option>"));
    const drawHol = () => {
      const y = +ysel.value;
      const box = $("[data-hol]", page);
      const rows = [];
      for (let d = new Date(y, 0, 1); d.getFullYear() === y; d = addDays(d, 1)) {
        const n = holidayName(ymd(d));
        if (n) rows.push([ymd(d), n]);
      }
      const extra = state.settings.extraHolidays || {};
      box.innerHTML = rows.map(([d, n]) => '<div class="hrow2"><span>' + esc(fmt(d).replace(" " + n, "")) + "</span><b>" + esc(n) + "</b>" + (extra[d] ? '<button class="icon-btn" data-hx="' + d + '">✕</button>' : "") + "</div>").join("") || '<p class="muted small">목록이 없습니다.</p>';
      $$("[data-hx]", box).forEach((b) => b.onclick = () => {
        delete extra[b.dataset.hx];
        state.settings.extraHolidays = extra;
        save("settings");
        drawHol();
        calc();
        calc2();
      });
    };
    ysel.onchange = drawHol;
    $("[data-hadd]", page).onclick = () => {
      const d = $("[data-hd]", page).value;
      if (!d) return toast("날짜를 고르세요.");
      const ex = state.settings.extraHolidays || {};
      ex[d] = $("[data-hn]", page).value.trim() || "임시공휴일";
      state.settings.extraHolidays = ex;
      save("settings");
      drawHol();
      calc();
      calc2();
      toast("공휴일을 더했습니다.");
    };
    drawHol();
  }

  // js/app.js
  init_config();

  // js/landing.js
  init_util();
  init_config();
  init_store();
  var STARTED = "admin_desk_started";
  var hasStarted = () => !!localStorage.getItem(STARTED);
  var appUrl = () => location.origin + location.pathname;
  var FEATURES = [
    ["📄", "공문 작업실", "기안문·에듀파인 품의·계획서·결과보고·가정통신문·회의록을 AI로 쓰고, 용지에서 바로 고치고, 수정 요청과 점검까지. API가 막히면 요청문을 복사해 Gemini·Claude·ChatGPT로 이어 갑니다."],
    ["🧰", "파일 도구 · 폴더 정리", "학교별 엑셀을 한 시트로 취합, 보내기 전 개인정보 점검, 사진대지·붙임 목록, 한글·PDF 용량 줄이기와 합치기. 다운로드·바탕화면에 흩어진 파일은 버튼 하나로 업무별·학교별·종류별 폴더에 정리하고, 되돌릴 수도 있습니다."],
    ["📅", "마감·일정·업무", "공문을 붙여 넣으면 마감·일정·업무로 자동 정리. 달력, 반복 일정, 기한 알림."],
    ["🙋", "화면 비서 바이브·비비", "오늘 일정과 마감을 알려 주고, 파일 변환을 도와주는 비서. 켜고 끌 수 있습니다."],
    ["📋", "제출·취합 현황 · 기한 계산", "대상 명단과 받은 파일로 제출·미제출을 자동 표시하고 독촉 문구까지. 공휴일을 뺀 근무일로 기한을 거꾸로 셉니다."],
    ["🚗", "여비정산 · QR · 짧은 주소", "여비정산 · 출장문서 생성기를 한 화면에서 열고, 긴 설문·안내 링크를 짧은 주소와 QR로 만듭니다."],
    ["🔒", "내 PC에만 저장", "모든 자료는 지금 쓰는 브라우저에만 저장됩니다. 회원가입도 서버도 없습니다."]
  ];
  function showLanding(onStart) {
    document.body.classList.add("landing-on");
    const el = h(`<div id="landing">
    <header class="ld-top"><div class="ld-brand"><img src="assets/icon.svg" alt=""><b>${esc(APP.name)}</b><span>${esc(APP.sub)}</span></div>
      <span class="grow"></span><a class="ld-credit" href="${APP.instaUrl}" target="_blank" rel="noopener">${esc(APP.credit)}</a></header>
    <section class="ld-hero">
      <div class="ld-copy">
        <p class="ld-kicker">${esc(APP.tagline)}</p>
        <h1>공문 쓰기부터 한글 파일 정리까지,<br><em>${esc(APP.name)}</em> 하나로.</h1>
        <p class="ld-lead">교육청·학교의 행정직·관리직을 위한 업무 책상입니다. 설치 없이 브라우저에서 바로 씁니다.<br>먼저 예시 자료로 둘러보고, 마음에 들면 시작하세요.</p>
        <div class="ld-cta"><button class="btn primary big" data-start>바로 시작하기</button><button class="btn big" data-demo>🧪 데모로 체험하기</button></div>
        <p class="ld-note">데모는 예시 자료로 열리고, 실제 자료와 섞이지 않습니다.</p>
      </div>
      <div class="ld-art"><div class="ld-bubble">안녕하세요! 파일을 저한테<br>끌어 놓아 보세요 😊</div><img src="assets/avatar/m_wave.png" alt="비서 바이브"><img class="m" src="assets/avatar/f_ok.png" alt="비서 비비"></div>
    </section>
    <section class="ld-feats">${FEATURES.map(([i, t2, d]) => '<div class="ld-feat"><span>' + i + "</span><b>" + t2 + "</b><p>" + d + "</p></div>").join("")}</section>
    <section class="ld-steps"><h2>이렇게 시작합니다</h2><ol>
      <li><b>데모로 둘러보기</b> 예시 자료로 모든 기능을 눌러 봅니다.</li>
      <li><b>내 이름 등록</b> 이름·부르는 말·소속을 넣으면 비서가 그렇게 불러 줍니다(이 브라우저에만 저장).</li>
      <li><b>자료 옮기기</b> 데스크앱을 쓰셨다면 <code>compact_desk_data.json</code>을 불러옵니다.</li>
      <li><b>컴퓨터 켤 때 자동으로</b> [설정]에서 바로가기를 받아 시작프로그램에 넣으면 켤 때마다 열립니다.</li></ol></section>
    <footer class="ld-foot"><span>${esc(fullName())} v${APP.version}</span><a href="${APP.instaUrl}" target="_blank" rel="noopener">✦ ${esc(APP.credit)} · ${esc(APP.insta)}</a></footer>
  </div>`);
    document.body.appendChild(el);
    $("[data-start]", el).onclick = () => {
      localStorage.setItem(STARTED, "1");
      el.remove();
      document.body.classList.remove("landing-on");
      onStart();
    };
    $("[data-demo]", el).onclick = () => {
      location.href = appUrl() + "?demo=1#home";
    };
  }
  async function onboarding(nav4) {
    const s = state.settings;
    const body = h(`<div class="form onb">
    <p class="muted small">비서가 부를 이름과 기본 정보를 넣어 주세요. <b>이 브라우저에만 저장</b>되고 AI에는 보내지 않습니다. 나중에 [설정]에서 바꿀 수 있습니다.</p>
    <div class="two"><div><label class="lbl">이름</label><input class="inp" data-n placeholder="예: 길동"></div>
      <div><label class="lbl">부르는 말</label><select class="inp" data-c>${["주무관님", "장학사님", "장학관님", "연구사님", "팀장님", "과장님", "실장님", "선생님", "교감선생님", "교장선생님", "님"].map((x) => "<option>" + x + "</option>").join("")}</select></div></div>
    <div class="two"><div><label class="lbl">소속·부서 <small>(공문 담당 부서 칸에 미리 채움)</small></label><input class="inp" data-d placeholder="예: 인성체육급식과"></div>
      <div><label class="lbl">발송 범위 문구 발신 약칭</label><input class="inp" data-s placeholder="예: 시교육청"></div></div>
    <label class="lbl">화면 비서</label>
    <div class="onb-av">${[["m", "남 · 바이브"], ["f", "여 · 비비"], ["off", "끄기"]].map(([k, l]) => '<label class="onb-pick"><input type="radio" name="av" value="' + k + '"' + ((k === "off" ? !s.avatarOn : s.avatarOn && s.avatarChar === k) ? " checked" : "") + ">" + (k === "off" ? '<span class="off">✕</span>' : '<img src="assets/avatar/' + k + '_wave.png" alt="">') + "<b>" + l + "</b></label>").join("")}</div>
    <label class="row gap small"><input type="checkbox" data-imp> 데스크앱(Compact Desk) 자료를 옮겨 올게요</label>
    <label class="row gap small"><input type="checkbox" data-auto> 컴퓨터 켤 때 자동으로 열리게 하는 방법 보기</label>
  </div>`);
    $("[data-n]", body).value = s.userName || "";
    $("[data-c]", body).value = s.userCall || "선생님";
    $("[data-d]", body).value = s.userDept || "";
    $("[data-s]", body).value = s.gmSender || "시교육청";
    const r = await openModal({
      title: APP.name + "에 오신 것을 환영합니다",
      body,
      wide: true,
      buttons: [{ label: "나중에", value: "skip" }, {
        label: "등록하고 시작",
        kind: "primary",
        onClick: (b) => ({
          n: $("[data-n]", b).value.trim(),
          c: $("[data-c]", b).value,
          d: $("[data-d]", b).value.trim(),
          s: $("[data-s]", b).value.trim(),
          av: ($("[name=av]:checked", b) || {}).value || "m",
          imp: $("[data-imp]", b).checked,
          auto: $("[data-auto]", b).checked
        })
      }]
    });
    s.onboarded = true;
    if (r && r !== "skip") {
      s.userName = r.n;
      s.userCall = r.c;
      s.userDept = r.d;
      if (r.s) s.gmSender = r.s;
      s.profileAt = (/* @__PURE__ */ new Date()).toISOString();
      if (r.av === "off") s.avatarOn = false;
      else {
        s.avatarOn = true;
        s.avatarChar = r.av;
      }
      save("profile");
      applyAvatar();
      if (s.avatarOn) {
        setExpr("wave", 3e3);
        say((r.n ? r.n + " " : "") + r.c + ", 반가워요! 저는 " + (r.av === "f" ? "비비" : "바이브") + "예요. 오늘부터 잘 부탁드려요.", 7);
      }
      if (r.imp || r.auto) nav4("settings");
      if (r.auto) setTimeout(() => {
        const a = document.querySelector("[data-autostart]");
        if (a) a.scrollIntoView({ behavior: "smooth" });
      }, 400);
    } else save("settings");
  }
  function demoBanner(reseed) {
    const bar = h(`<div id="demoBar">🧪 <b>데모 체험 중</b> — 예시 자료입니다. 마음껏 눌러 보세요(실제 자료와 섞이지 않습니다).
    <span class="grow"></span><button class="btn sm" data-re>예시 자료 다시 채우기</button><a class="btn sm primary" href="${appUrl()}#home" data-real>실제로 시작하기</a></div>`);
    document.body.prepend(bar);
    document.body.classList.add("demo");
    $("[data-re]", bar).onclick = async () => {
      await reseed();
      toast("예시 자료를 다시 채웠습니다.");
      setTimeout(() => location.reload(), 400);
    };
    $("[data-real]", bar).onclick = () => localStorage.setItem(STARTED, "1");
    void $$;
  }

  // js/demo.js
  init_store();
  init_util();
  async function seedDemo() {
    await resetAll();
    const t2 = /* @__PURE__ */ new Date();
    const d = (n) => ymd(addDays(t2, n));
    const it = (o) => ({ id: newId("d"), body: "", time: "", end_date: "", place: "", prio: "보통", done: false, hidden: false, link_id: "", repeat: "", images: [], ts: nowStamp(), ...o });
    state.settings.userName = "체험";
    state.settings.userCall = "선생님";
    state.settings.avatarOn = !/Android|iPhone|Mobile/i.test(navigator.userAgent || "");
    state.deadlines = [
      it({ title: "2027학년도 학교운동부 운영계획 제출", date: d(2), time: "18:00", prio: "높음", body: "업무관리시스템으로 제출" }),
      it({ title: "체육꿈나무 운영비 정산보고서 취합", date: d(5), time: "17:00" }),
      it({ title: "PAPS 측정 결과 입력 마감", date: d(0), time: "16:00", prio: "긴급" }),
      it({ title: "생존수영 운영 결과 회신", date: d(-1), time: "18:00" })
    ];
    state.schedules = [
      it({ title: "학교체육 담당자 협의회", date: d(0), time: "15:00", place: "별관 2층 회의실" }),
      it({ title: "학생선수 인권교육 연수", date: d(3), time: "14:00", place: "교육연수원 강당" }),
      it({ title: "교육감배 육상대회", date: d(8), end_date: d(9), time: "09:00", place: "종합운동장" }),
      it({ title: "주간 업무 회의", date: d(1), time: "09:30", place: "과장실", repeat: "매주" })
    ];
    state.tasks = [
      it({ title: "강사수당 지출품의", prio: "높음" }),
      it({ title: "청렴 최우수학교 선정 회의자료 정리", date: d(1) }),
      it({ title: "협의회 결과 보고서 작성", date: d(2) }),
      it({ title: "연수 만족도 설문 링크 만들기", done: true })
    ];
    state.memos = [
      it({ title: "협의회 준비물", body: "명패 12개, 회의자료 15부, 생수, 출석부", pinned: true }),
      it({ title: "전화 메모", body: "○○고 체육부장 — 정산 서류 기한 문의, 금요일까지 회신 약속" })
    ];
    state.snippets = [
      { id: newId("sn"), title: "협조 끝맺음", body: "…을 다음과 같이 안내하니, 각 학교에서는 업무에 참고하여 주시기 바랍니다.", pinned: true, used: 3, ts: nowStamp() },
      { id: newId("sn"), title: "붙임 2개", body: "붙임  1. ○○ 계획 1부.\n      2. ○○ 신청서 1부.  끝.", pinned: false, used: 1, ts: nowStamp() },
      { id: newId("sn"), title: "발송 범위", body: "“본 공문은 시교육청에서 전 초·중·고등학교까지 발송”", pinned: false, used: 0, ts: nowStamp() }
    ];
    state.contacts = [
      { id: newId("ct"), fav: true, name: "김예시", org: "○○교육청", dept: "체육건강과", rank: "장학사", mobile: "", office: "000-000-0001", email: "example1@example.com", addr: "", memo: "데모 자료" },
      { id: newId("ct"), fav: false, name: "이샘플", org: "○○고등학교", dept: "체육부", rank: "부장교사", mobile: "", office: "000-000-0002", email: "", addr: "", memo: "데모 자료" }
    ];
    const sch = ["개성고등학교", "경남고등학교", "부산고등학교", "동래고등학교", "해운대고등학교", "부산체육고등학교", "부산중학교", "동래중학교", "해운대중학교", "부산중앙초등학교"];
    state.collects = [{
      id: newId("cl"),
      title: "2026 체육꿈나무 운영비 정산보고서",
      due: d(5),
      memo: "업무관리 접수",
      done: false,
      ts: nowStamp(),
      targets: sch.map((n, i) => ({ name: n, phone: "000-000-00" + String(i + 10), note: "" })),
      subs: Object.fromEntries(sch.slice(0, 6).map((n) => [n, { at: d(-1), how: "file", files: ["정산보고서(" + n.replace("등학교", "") + ").hwpx"] }]))
    }];
    state.gmDraft = {
      kind: "cover",
      docType: "학교·교육지원청 발송",
      bodyForm: "회의·행사 개최",
      recipient: "수신자 참조",
      scopeOn: true,
      levels: ["초", "중", "고"],
      title: "2027학년도 학교체육 담당자 협의회 개최 안내",
      facts: "일시: " + d(10) + " 15:00~17:00\n장소: 교육청 별관 2층 회의실\n대상: 학교체육 담당교사 각 1명\n내용: 2027 학교체육 주요업무 안내, 질의응답\n행정사항: 출장 처리, 주차 공간 협소"
    };
    await save("demo");
  }

  // js/extras.js — v1.1: 반복 일정 · 휴지통 · 통합 검색 · 캘린더 파일 · 알림 안내 · PC 폴더 정리
  init_util();
  init_store();
  init_config();

  // ---------- 빈 화면(비서 그림과 함께 다음에 할 일을 알려 줌)
  function emptyState(expr2, title, sub) {
    const el = h('<div class="empty-state"><img alt="" draggable="false"><div><b></b><p class="muted small"></p></div></div>');
    $("img", el).src = src(expr2 || "ok");
    $("b", el).textContent = title;
    $("p", el).textContent = sub || "";
    return el;
  }

  // ---------- 반복: 다음 회차 만들기 · 지난 반복 일정 자동 넘김
  function repeatId(id, nd) {
    return String(id || "it").replace(/_r\d{8}$/, "") + "_r" + nd.replace(/-/g, "");
  }
  function shiftEnd(it, nd) {
    if (!it.end_date) return "";
    const a = parseDate(it.date), e = parseDate(it.end_date), n = parseDate(nd);
    if (!a || !e || !n || e <= a) return "";
    return ymd(addDays(n, diffDays(e, a)));
  }
  function makeNext(it, kind, nd, keepTs) {
    const arr = state[KIND_KEY[kind]];
    const nid = repeatId(it.id, nd);
    if (arr.some((x) => x.id === nid)) return null;
    if (arr.some((x) => x !== it && !x.done && x.repeat === it.repeat && x.title === it.title && x.date === nd)) return null;
    const copy = { ...it };
    delete copy.doneAt;
    delete copy.autoDone;
    delete copy.images_legacy;
    return addItem(kind, { ...copy, id: nid, done: false, date: nd, end_date: shiftEnd(it, nd), link_id: "", images: [], ts: keepTs ? it.ts : nowStamp() });
  }
  // 날짜가 지난 반복 '일정'은 지난 회차를 기록으로 남기고 다음 회차로 넘깁니다(✓를 누르지 않아도 달력에 계속 이어지게).
  function rollRepeats() {
    const t2 = todayStr();
    let made = 0;
    for (const it of state.schedules.slice()) {
      if (it.done || it.hidden || !it.repeat || !it.date || (it.end_date || it.date) >= t2) continue;
      const dates = [];
      let d = it.date, guard = 0;
      while (guard++ < 800) {
        d = nextDate(d, it.repeat);
        if (!d) break;
        dates.push(d);
        if (d >= t2) break;
      }
      if (!dates.length || dates[dates.length - 1] < t2) continue;
      const chain = dates.length > 6 ? dates.slice(-1) : dates;
      let cur2 = it;
      for (const nd of chain) {
        const nx = makeNext(cur2, "일정", nd, true);
        const dd = parseDate(cur2.date);
        const [hh, mm] = String(cur2.time || "00:00").split(":").map(Number);
        dd.setHours(hh || 0, mm || 0, 0, 0);
        cur2.done = true;
        cur2.autoDone = true;
        cur2.doneAt = dd.toISOString();
        if (!nx) break;
        cur2 = nx;
        made++;
      }
    }
    if (made) save("roll");
    return made;
  }
  // 달력에서 아직 만들어지지 않은 앞날의 회차를 흐리게 보여 주는 줄
  function ghostRow(x, k) {
    const el = h('<div class="item ghost"><div class="item-in"><span class="ghost-ic" title="반복">🔁</span><div class="item-main"><div class="item-title clickable"></div><div class="item-meta"></div></div><div class="item-side"><span class="pr"></span></div></div></div>');
    $(".item-title", el).textContent = x.title || "(제목 없음)";
    $(".item-meta", el).textContent = [k, x.time, x.place, "예정 · 지금 회차 " + dateLabel(x.date)].filter(Boolean).join(" · ");
    $(".pr", el).textContent = x.repeat;
    $(".item-title", el).onclick = () => showDetail(x, k);
    return el;
  }

  // ---------- 휴지통: 지운 항목을 30일 동안 보관(이 기기에만)
  var TRASH_DAYS = 30;
  var TRASH_LABEL = { deadlines: "마감", schedules: "일정", tasks: "업무", memos: "메모", snippets: "문구", contacts: "연락처", collects: "취합" };
  function trashPut(key, item) {
    if (!Array.isArray(state.trash)) state.trash = [];
    state.trash.unshift({ key, item, at: nowStamp(), day: todayStr() });
  }
  function trashItem(item) {
    for (const key of Object.values(KIND_KEY)) {
      const i = state[key].indexOf(item);
      if (i >= 0) {
        state[key].splice(i, 1);
        trashPut(key, item);
        save("del");
        return true;
      }
    }
    return false;
  }
  function trashFrom(key, item) {
    const i = (state[key] || []).indexOf(item);
    if (i < 0) return false;
    state[key].splice(i, 1);
    trashPut(key, item);
    save("del");
    return true;
  }
  function trashDrop(entry) {
    for (const n of entry.item && entry.item.images || []) imgDel(n);
  }
  function purgeTrash() {
    if (!Array.isArray(state.trash) || !state.trash.length) return 0;
    const lim = ymd(addDays(/* @__PURE__ */ new Date(), -TRASH_DAYS));
    const keep = [], gone = [];
    for (const e of state.trash) ((e.day || "") < lim ? gone : keep).push(e);
    while (keep.length > 500) gone.push(keep.pop());
    if (!gone.length) return 0;
    gone.forEach(trashDrop);
    state.trash = keep;
    save("settings");
    return gone.length;
  }
  function renderTrash(el) {
    el.innerHTML = "";
    const list2 = Array.isArray(state.trash) ? state.trash : [];
    const page = h(`<div class="page trash"><div class="page-head row between wrap gap"><div><h2>🗑 휴지통</h2><p class="muted">지운 항목을 ${TRASH_DAYS}일 동안 보관하고, 그 뒤에는 저절로 비웁니다. 이 기기에만 보관돼요.</p></div>
    <button class="btn ghost" data-empty ${list2.length ? "" : "disabled"}>휴지통 비우기</button></div><div data-list></div></div>`);
    el.appendChild(page);
    const box = $("[data-list]", page);
    if (!list2.length) box.appendChild(emptyState("ok", "휴지통이 비어 있어요", "지운 마감·일정·업무·메모·문구·연락처·취합이 여기에 모입니다."));
    const today = parseDate(todayStr());
    for (const e of list2) {
      const it = e.item || {};
      const d0 = parseDate(e.day);
      const left = TRASH_DAYS - (d0 ? diffDays(today, d0) : 0);
      const row2 = h('<div class="item trash-row"><div class="item-in"><span class="pill"></span><div class="item-main"><div class="item-title"></div><div class="item-meta"></div></div><div class="item-side"><button class="btn sm" data-back>되살리기</button><button class="icon-btn" data-kill title="완전히 지우기">✕</button></div></div></div>');
      $(".pill", row2).textContent = TRASH_LABEL[e.key] || "항목";
      $(".item-title", row2).textContent = it.title || it.name || "(제목 없음)";
      $(".item-meta", row2).textContent = [it.date ? dateLabel(it.date) : "", "지운 때 " + e.at, left > 1 ? left + "일 뒤 비워짐" : "곧 비워짐"].filter(Boolean).join(" · ");
      $("[data-back]", row2).onclick = () => {
        const arr = Array.isArray(state[e.key]) ? state[e.key] : state[e.key] = [];
        if (!it.id || arr.some((x) => x.id === it.id)) it.id = newId(String(e.key || "it").slice(0, 2));
        arr.push(it);
        state.trash.splice(state.trash.indexOf(e), 1);
        save("untrash");
        toast("되살렸습니다: " + clip(it.title || it.name || "", 24));
      };
      $("[data-kill]", row2).onclick = async () => {
        if (!await confirmBox("“" + clip(it.title || it.name || "", 30) + "”을(를) 완전히 지울까요? 되살릴 수 없습니다.", "완전히 지우기", true)) return;
        trashDrop(e);
        state.trash.splice(state.trash.indexOf(e), 1);
        save("settings");
      };
      box.appendChild(row2);
    }
    $("[data-empty]", page).onclick = async () => {
      if (!await confirmBox("휴지통의 " + list2.length + "건을 모두 완전히 지울까요? 되살릴 수 없습니다.", "비우기", true)) return;
      state.trash.forEach(trashDrop);
      state.trash = [];
      save("settings");
      toast("휴지통을 비웠습니다.");
    };
  }

  // ---------- 통합 검색 (Ctrl+K)
  var KIND_ICON = { 마감: "⏰", 일정: "📅", 업무: "☑", 메모: "📝" };
  function searchAll(q2) {
    const n = String(q2 || "").trim().toLowerCase();
    if (!n) return [];
    const hit = (...xs) => xs.some((s) => String(s || "").toLowerCase().includes(n));
    const out = [];
    for (const [k, key] of Object.entries(KIND_KEY)) {
      const rows = [];
      for (const x of state[key]) {
        if (x.hidden || !hit(x.title, x.body, x.place)) continue;
        rows.push({ g: k, icon: KIND_ICON[k], title: x.title || "(제목 없음)", done: !!x.done, sort: (x.done ? "1" : "0") + (x.date || "9999"), sub: [x.date ? dateLabel(x.date) : "", x.time, x.place, x.done ? "완료" : "", hit(x.title) ? "" : clip(x.body, 46)].filter(Boolean).join(" · "), run: () => showDetail(x, k) });
      }
      rows.sort((a, b) => a.sort.localeCompare(b.sort));
      out.push(...rows.slice(0, 12));
    }
    for (const x of state.snippets) if (hit(x.title, x.body)) out.push({ g: "문구", icon: "📌", title: x.title, sub: "누르면 복사 · " + clip(x.body, 50), run: async () => {
      await copyText(x.body);
      toast("복사: " + clip(x.title, 20));
    } });
    for (const c of state.contacts) if (hit(c.name, c.org, c.dept, c.rank, c.mobile, c.office, c.email, c.memo)) out.push({ g: "연락처", icon: "👥", title: [c.name, c.rank].filter(Boolean).join(" "), sub: [c.org, c.dept, c.mobile || c.office].filter(Boolean).join(" · "), run: () => {
      go("contact");
      setTimeout(() => {
        const i = $("#main [data-q]");
        if (i) {
          i.value = c.name || q2;
          i.dispatchEvent(new Event("input"));
        }
      }, 150);
    } });
    for (const c of state.collects || []) if (hit(c.title, c.memo) || (c.targets || []).some((t2) => hit(t2.name))) out.push({ g: "제출·취합", icon: "📋", title: c.title, sub: stat(c).s + "/" + stat(c).n + " 제출", run: () => {
      cur = c.id;
      go("collect");
    } });
    for (const g of state.gmHistory || []) if (hit(g.title)) out.push({ g: "공문 보관함", icon: "📄", title: g.title || "(제목 없음)", sub: g.at || "", run: () => go("gongmun") });
    for (const [k, v] of Object.entries(VIEWS)) if (hit(v.label)) out.push({ g: "메뉴", icon: v.icon, title: v.label, sub: "화면 열기", run: () => go(k) });
    return out.slice(0, 60);
  }
  function openSearch() {
    if (hostDoc().querySelector(".search-box")) return;
    const body = h('<div class="search-box"><div class="sr-in"><span aria-hidden="true">🔍</span><input class="inp" placeholder="마감·일정·업무·메모·문구·연락처·취합에서 찾기" autocomplete="off" spellcheck="false"></div><div class="sr-list" data-list></div><p class="muted small sr-hint">↑ ↓ 고르기 · Enter 열기 · Esc 닫기</p></div>');
    const input = $("input", body), listEl = $("[data-list]", body);
    let results = [], sel = 0, closeFn = () => {
    };
    const pick = (r) => {
      closeFn(null);
      setTimeout(() => r.run(), 0);
    };
    const draw = () => {
      listEl.innerHTML = "";
      if (!input.value.trim()) {
        listEl.innerHTML = '<p class="muted small sr-tip">제목·내용·장소·이름·전화번호 어디든 들어 있는 글자로 찾습니다. 메뉴 이름(예: QR, 휴지통)을 쳐도 바로 열 수 있어요.</p>';
        return;
      }
      if (!results.length) {
        listEl.innerHTML = '<p class="muted sr-tip">찾은 것이 없어요. 다른 낱말로 찾아보세요.</p>';
        return;
      }
      let g = "";
      results.forEach((r, i) => {
        if (r.g !== g) {
          g = r.g;
          listEl.appendChild(h('<div class="sr-g">' + esc(g) + "</div>"));
        }
        const row2 = h('<button class="sr-row' + (i === sel ? " on" : "") + (r.done ? " done" : "") + '"><span class="sr-ic">' + r.icon + '</span><span class="sr-t"><b></b><small></small></span></button>');
        $("b", row2).textContent = r.title;
        $("small", row2).textContent = r.sub || "";
        row2.onclick = () => pick(r);
        row2.onmousemove = () => {
          if (sel !== i) {
            sel = i;
            $$(".sr-row", listEl).forEach((x, j) => x.classList.toggle("on", j === sel));
          }
        };
        listEl.appendChild(row2);
      });
      const on2 = $(".sr-row.on", listEl);
      if (on2) on2.scrollIntoView({ block: "nearest" });
    };
    input.addEventListener("input", () => {
      results = searchAll(input.value);
      sel = 0;
      draw();
    });
    input.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!results.length) return;
        sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
        draw();
      } else if (e.key === "Enter" && results[sel]) {
        e.preventDefault();
        pick(results[sel]);
      }
    });
    draw();
    openModal({ title: "🔍 통합 검색", body, wide: true, buttons: [{ label: "닫기", value: null }], onOpen: (b, close) => {
      closeFn = close;
    } });
  }

  // ---------- 일정을 캘린더 파일(.ics)로 내보내기
  function icsText(s) {
    return String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  }
  function icsFold(line2) {
    const enc = new TextEncoder();
    let out = "", cur2 = "", bytes = 0;
    for (const ch of line2) {
      const b = enc.encode(ch).length;
      if (bytes + b > 73) {
        out += cur2 + "\r\n ";
        cur2 = "";
        bytes = 1;
      }
      cur2 += ch;
      bytes += b;
    }
    return out + cur2;
  }
  function buildIcs(pairs) {
    const L2 = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//SmartVibe//AD Admin Desk//KO", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:AD 일정", "X-WR-TIMEZONE:Asia/Seoul", "BEGIN:VTIMEZONE", "TZID:Asia/Seoul", "BEGIN:STANDARD", "DTSTART:19700101T000000", "TZOFFSETFROM:+0900", "TZOFFSETTO:+0900", "TZNAME:KST", "END:STANDARD", "END:VTIMEZONE"];
    const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z";
    const num = (ds) => ds.replace(/-/g, "");
    const FREQ = { 매일: "DAILY", 매주: "WEEKLY", 매월: "MONTHLY", 매년: "YEARLY" };
    let n = 0;
    for (const [k, x] of pairs) {
      if (!parseDate(x.date)) continue;
      const end = x.end_date && x.end_date > x.date && parseDate(x.end_date) ? x.end_date : x.date;
      L2.push("BEGIN:VEVENT", "UID:" + (x.id || "ev" + n) + "@admin-desk", "DTSTAMP:" + stamp);
      if (/^\d{2}:\d{2}$/.test(x.time || "")) {
        const t2 = x.time.replace(":", "") + "00";
        L2.push("DTSTART;TZID=Asia/Seoul:" + num(x.date) + "T" + t2);
        if (end !== x.date) L2.push("DTEND;TZID=Asia/Seoul:" + num(end) + "T" + t2);
        else L2.push(k === "일정" ? "DURATION:PT1H" : "DURATION:PT30M");
      } else {
        L2.push("DTSTART;VALUE=DATE:" + num(x.date), "DTEND;VALUE=DATE:" + num(ymd(addDays(parseDate(end), 1))));
      }
      L2.push("SUMMARY:" + icsText((k === "마감" ? "[마감] " : k === "업무" ? "[업무] " : "") + (x.title || "(제목 없음)")));
      if (x.place) L2.push("LOCATION:" + icsText(x.place));
      if (x.body) L2.push("DESCRIPTION:" + icsText(String(x.body).slice(0, 1500)));
      if (!x.done && FREQ[x.repeat]) L2.push("RRULE:FREQ=" + FREQ[x.repeat]);
      L2.push("END:VEVENT");
      n++;
    }
    L2.push("END:VCALENDAR");
    return { text: L2.map(icsFold).join("\r\n") + "\r\n", count: n };
  }
  async function exportIcs(y, m) {
    const body = h(`<div class="form">
    <label class="lbl">내보낼 범위</label><select class="inp" data-r><option value="future">오늘부터 앞으로</option><option value="month">지금 보는 달 (${y}년 ${m + 1}월)</option><option value="all">전체</option></select>
    <label class="row gap" style="margin-top:10px"><input type="checkbox" data-dl checked> 마감도 함께 넣기</label>
    <label class="row gap"><input type="checkbox" data-done> 완료한 것도 넣기</label>
    <p class="muted small">받은 .ics 파일은 구글 캘린더(설정 → 가져오기·내보내기), 네이버 캘린더, 아웃룩에서 불러올 수 있어요. 반복 일정은 반복 규칙째로 들어갑니다. 내보낸 뒤 AD에서 고친 내용은 저절로 반영되지 않아요.</p></div>`);
    const r = await openModal({ title: "⬇ 캘린더 파일로 내보내기", body, buttons: [{ label: "취소", value: null }, { label: "파일 받기", kind: "primary", onClick: (b) => ({ r: $("[data-r]", b).value, dl: $("[data-dl]", b).checked, done: $("[data-done]", b).checked }) }] });
    if (!r) return;
    const t2 = todayStr();
    const mo = y + "-" + pad(m + 1);
    const ok = (x) => !x.hidden && x.date && (r.done || !x.done) && (r.r === "all" || (r.r === "future" ? (x.end_date || x.date) >= t2 || !x.done && x.repeat : x.date.startsWith(mo) || x.date < mo && (x.end_date || "") >= mo));
    const pairs = state.schedules.filter(ok).map((x) => ["일정", x]).concat(r.dl ? state.deadlines.filter(ok).map((x) => ["마감", x]) : []);
    const ics = buildIcs(pairs);
    if (!ics.count) return toast("내보낼 일정이 없어요.");
    download(new Blob([ics.text], { type: "text/calendar;charset=utf-8" }), "AD_일정_" + t2 + ".ics");
    toast(ics.count + "건을 캘린더 파일로 받았어요.", 3500);
  }

  // ---------- 알림 권한 안내(홈 화면에 한 번)
  function notifyBar(page) {
    try {
      if (IS_DEMO || document.body.classList.contains("phone") || !("Notification" in window) || Notification.permission !== "default" || !state.settings.notify || localStorage.getItem("ad_notify_ask")) return;
    } catch (e) {
      return;
    }
    const bar = h('<div class="card notify-ask"><span>🔔 일정·마감을 <b>윈도우 알림</b>으로도 받을 수 있어요. <small class="muted">AD 창이 열려 있는 동안 울립니다.</small></span><span class="grow"></span><button class="btn sm primary" data-on>알림 켜기</button><button class="btn sm ghost" data-no>괜찮아요</button></div>');
    const done = () => {
      try {
        localStorage.setItem("ad_notify_ask", "1");
      } catch (e) {
      }
      bar.remove();
    };
    $("[data-on]", bar).onclick = async () => {
      let p = "default";
      try {
        p = await Notification.requestPermission();
      } catch (e) {
      }
      done();
      toast(p === "granted" ? "알림을 켰어요. 일정 시각과 마감 전에 알려 드릴게요." : "브라우저가 알림을 막고 있어요. 주소창 왼쪽 자물쇠(🔒)에서 알림을 허용할 수 있어요.", 5e3);
    };
    $("[data-no]", bar).onclick = done;
    const hero = $(".hero", page);
    if (hero) hero.after(bar);
    else page.prepend(bar);
  }

  // ---------- PC 폴더 정리 (내 PC의 AD 도우미가 옮깁니다. 지우지 않고, 되돌릴 수 있습니다)
  async function tidyCall(path, body, ms = 6e5) {
    const ctl = new AbortController();
    const t2 = setTimeout(() => ctl.abort(), ms);
    try {
      const r = await fetch(base() + path, body === void 0 ? { signal: ctl.signal } : { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal });
      let j = null;
      try {
        j = await r.json();
      } catch (e) {
      }
      if (!r.ok) {
        const er = new Error(j && j.error || "도우미 오류 " + r.status);
        er.status = r.status;
        throw er;
      }
      return j || {};
    } finally {
      clearTimeout(t2);
    }
  }
  async function tidyState() {
    const info = await pingSure();
    if (!info) return { on: false };
    if (!info.tidy) return { on: true, old: true, version: info.version };
    try {
      return { on: true, ...await tidyCall("/tidy/list", void 0, 8e3) };
    } catch (e) {
      return { on: true, error: e.message };
    }
  }
  var tidyRedraw = null;
  window.addEventListener("desk:tidied", () => {
    if (tidyRedraw) tidyRedraw();
  });
  var tidyOpen = null;
  // 띠에 보여 줄 한 줄 요약: 폴더 · 마지막 정리 · 켜 둔 방식
  function tidyWaysShort(st) {
    const o = st.opts || {};
    if (st.v !== 2) return "종류별";
    const w = [];
    if (o.dup) w.push("중복");
    if (o.rules_on && (st.rules || []).length) w.push("내 규칙");
    if (o.school) w.push("학교별");
    w.push("종류별");
    return w.join(" → ") + (o.archive ? " + 보관" : "") + (o.auto ? " + 자동" : "");
  }
  function tidySummary(st, folders) {
    if (!folders.length) return "정리할 폴더를 한 번만 골라 두면, 다음부터는 버튼 하나로 정리합니다.";
    const gone = folders.filter((f) => !f.exists).length;
    const last = folders.filter((f) => f.last).sort((x, y) => String(y.last.at).localeCompare(String(x.last.at)))[0];
    const parts = [folders.length === 1 ? folders[0].name || "폴더" : "폴더 " + folders.length + "곳"];
    parts.push(last ? "마지막 정리 " + String(last.last.at).replace(/^\d{4}-/, "") + " · " + last.last.moved + "개" : "아직 정리한 적 없음");
    if (gone) parts.push("못 찾는 폴더 " + gone + "곳");
    parts.push(tidyWaysShort(st));
    return parts.join(" · ");
  }
  async function drawTidy(box) {
    tidyRedraw = () => {
      if (box.isConnected) drawTidy(box);
    };
    if (!box.children.length) box.innerHTML = '<div class="tidy-bar"><b class="tidy-title">🧹 폴더 정리</b><span class="muted small">도우미를 확인하는 중…</span></div>';
    const st = await tidyState();
    if (!box.isConnected) return;
    box.innerHTML = "";
    if (!st.on || st.old || st.error) {
      const msg = !st.on ? helperSeen() ? "AD 도우미가 잠들어 있어요. 깨우면 바로 쓸 수 있어요." : "폴더 정리는 내 PC의 <b>AD 도우미</b>가 합니다. 도우미를 받아 한 번 실행해 주세요." : st.old ? "지금 도우미(v" + esc(st.version || "") + ")에는 폴더 정리가 아직 없어요. 도우미가 스스로 새 버전으로 바뀌면 여기에 나타납니다. 바로 쓰려면 새 도우미를 받아 실행해 주세요." : esc(st.error);
      const el2 = h('<div class="tidy-off"><div class="tidy-bar"><b class="tidy-title">🧹 폴더 정리</b><span class="tidy-msg small">' + msg + '</span><span class="grow"></span>' + (!st.on && helperSeen() ? '<button class="btn sm primary" data-wake>도우미 깨우기</button>' : "") + (st.error ? "" : '<a class="btn sm' + (!st.on && helperSeen() ? "" : " primary") + '" href="' + HELPER_EXE_URL + '">⬇ AD 도우미 받기</a>') + '<button class="btn sm" data-re>다시 확인</button></div><p class="muted small" data-note></p></div>');
      box.appendChild(el2);
      $("[data-re]", el2).onclick = () => drawTidy(box);
      const wk = $("[data-wake]", el2);
      if (wk) wk.onclick = async () => {
        wk.disabled = true;
        const ok = await wakeAndWait(15, (m) => {
          $("[data-note]", el2).textContent = m;
        });
        if (!ok) toast("도우미가 깨어나지 않았어요. AD-Hangul-Helper를 한 번 실행해 주세요.", 6e3);
        drawTidy(box);
      };
      return;
    }
    const folders = st.folders || [];
    const live2 = folders.filter((f) => f.exists);
    const el = h(`<div class="tidy">
    <div class="tidy-bar">
      <b class="tidy-title">🧹 폴더 정리</b>
      <button class="btn primary" data-all${live2.length ? "" : " hidden"}>한 번에 정리</button>
      <button class="btn" data-pvall${live2.length ? "" : " hidden"}>미리보기</button>
      <span class="tidy-sum muted small" data-sum></span>
      <span class="grow"></span>
      <button class="btn sm" data-undo hidden></button>
      <button class="btn sm" data-more aria-expanded="false"></button>
    </div>
    <div class="tidy-more" data-morebox hidden>
      <p class="muted small">폴더 바로 아래에 흩어진 파일을 업무별·학교별·종류별 폴더로 옮깁니다. 지우지 않고, 내가 만든 하위 폴더 속은 건드리지 않으며, [되돌리기]로 원래 자리에 돌려놓을 수 있어요. 옮기는 일은 내 PC의 AD 도우미가 합니다(파일이 인터넷으로 나가지 않아요).</p>
      <div class="tidy-folders" data-fl></div>
      <div class="tidy-add"><span class="small muted">${folders.length ? "폴더 더하기" : "정리할 폴더 고르기"}</span><div class="row gap wrap" data-add></div></div>
      ${tidyWaysHtml(st)}
    </div>
  </div>`);
    box.appendChild(el);
    // 평소에는 한 줄만. ⚙ 을 누르면 폴더·정리 방식이 펼쳐지고, 그 상태를 기억합니다(폴더가 없으면 펼쳐서 시작)
    const moreBtn = $("[data-more]", el), moreBox = $("[data-morebox]", el);
    if (!folders.length) tidyOpen = true;
    else if (tidyOpen === null) {
      try {
        tidyOpen = localStorage.getItem("ad_tidy_open") === "1";
      } catch (e) {
        tidyOpen = false;
      }
    }
    const setMore = (on2) => {
      moreBox.hidden = !on2;
      moreBtn.setAttribute("aria-expanded", on2 ? "true" : "false");
      moreBtn.textContent = "⚙ 폴더·정리 방식 " + (on2 ? "▴" : "▾");
    };
    setMore(tidyOpen);
    moreBtn.onclick = () => {
      tidyOpen = !tidyOpen;
      try {
        localStorage.setItem("ad_tidy_open", tidyOpen ? "1" : "0");
      } catch (e) {
      }
      setMore(tidyOpen);
    };
    const sum = () => {
      const t2 = tidySummary(st, folders);
      const se = $("[data-sum]", el);
      se.textContent = t2;
      se.title = t2;
    };
    sum();
    const redraw = () => drawTidy(box);
    const guard = async (fn) => {
      try {
        await fn();
      } catch (e) {
        toast(e.name === "AbortError" ? "도우미가 답하지 않아요. 잠시 뒤 다시 해 주세요." : e.message, 6e3);
      }
    };
    const fl = $("[data-fl]", el);
    for (const f of folders) {
      const row2 = h('<div class="tidy-f' + (f.exists ? "" : " gone") + '"><span class="tf-ic">📁</span><div class="tf-main"><b></b><small class="tf-path"></small><small class="muted"></small></div><button class="btn sm primary" data-run>정리</button><button class="btn sm" data-pv>미리보기</button><button class="icon-btn" data-open title="폴더 열기">📂</button><button class="icon-btn" data-rm title="목록에서 빼기(폴더와 파일은 그대로)">✕</button></div>');
      $("b", row2).textContent = f.name || "폴더";
      $(".tf-path", row2).textContent = f.path;
      $(".muted", row2).textContent = !f.exists ? "폴더를 찾지 못했어요(이름이 바뀌었거나 연결이 끊김)" : f.last ? "마지막 정리 " + f.last.at + " · " + f.last.moved + "개" : "아직 정리한 적 없음";
      $("[data-run]", row2).disabled = $("[data-pv]", row2).disabled = $("[data-open]", row2).disabled = !f.exists;
      $("[data-run]", row2).onclick = () => guard(() => tidyGo([f], redraw, false, st));
      $("[data-pv]", row2).onclick = () => guard(() => tidyPreview([f], false));
      $("[data-open]", row2).onclick = () => guard(() => tidyCall("/tidy/open", { id: f.id }));
      $("[data-rm]", row2).onclick = () => guard(async () => {
        await tidyCall("/tidy/remove", { id: f.id });
        redraw();
      });
      fl.appendChild(row2);
    }
    const add = $("[data-add]", el);
    for (const p of (st.presets || []).filter((x) => !x.registered)) {
      const b = h('<button class="btn sm">＋ ' + esc(p.name) + "</button>");
      b.title = p.path;
      b.onclick = () => guard(async () => {
        await tidyCall("/tidy/add", { preset: p.key });
        redraw();
      });
      add.appendChild(b);
    }
    const pk = h('<button class="btn sm">＋ 다른 폴더 고르기…</button>');
    pk.onclick = () => guard(async () => {
      toast("폴더 고르기 창이 떴어요. 작업 표시줄에서 깜빡이면 눌러 주세요.", 4e3);
      const r = await tidyCall("/tidy/add", { pick: true });
      if (!r.cancelled) redraw();
    });
    add.appendChild(pk);
    $$("[data-o]", el).forEach((c) => {
      c.checked = !!(st.opts || {})[c.dataset.o];
      c.onchange = () => guard(async () => {
        const r = await tidyCall("/tidy/opts", { opts: { [c.dataset.o]: c.checked } });
        st.opts = r.opts || st.opts;
        sum();
        if (c.dataset.o === "auto" && c.checked) toast("도우미가 켜질 때와 하루 한 번, 받은 지 하루 지난 파일만 옮겨요. 끝나면 비서가 알려 줍니다.", 6e3);
        if (c.dataset.o === "school" && c.checked) await tidyPushSchools(st, true);
      });
    });
    $$("[data-on]", el).forEach((c) => {
      c.value = String((st.opts || {})[c.dataset.on] ?? c.value);
      c.onchange = () => guard(async () => {
        const r = await tidyCall("/tidy/opts", { opts: { [c.dataset.on]: +c.value } });
        st.opts = r.opts || st.opts;
        sum();
      });
    });
    const rb = $("[data-rules]", el);
    if (rb) rb.onclick = () => guard(() => openTidyRules(st, redraw));
    tidyPushSchools(st, false);
    $("[data-all]", el).onclick = () => guard(() => tidyGo(live2, redraw, true, st));
    $("[data-pvall]", el).onclick = () => guard(() => tidyPreview(live2, false));
    const ub = $("[data-undo]", el);
    if (st.undo) {
      ub.hidden = false;
      ub.textContent = "↩ 되돌리기 (" + st.undo.count + "개)";
      ub.title = (st.undo.auto ? "자동 정리 되돌리기: " : "방금 정리 되돌리기: ") + st.undo.name + " · " + st.undo.count + "개";
      ub.onclick = () => guard(async () => {
        const r = await tidyCall("/tidy/undo", { run: st.undo.run });
        toast("원래대로 돌려놨어요: " + r.restored + "개" + (r.missing ? " · 찾지 못한 파일 " + r.missing + "개" : ""), 5e3);
        redraw();
      });
    }
  }
  // 미리보기(처음 정리하는 폴더는 꼭 거칩니다). confirm 이면 [정리 시작]을 눌러야 true
  async function tidyPreview(folders, confirm, archiveOn) {
    const body = h('<div class="tidy-pv"><p class="muted small">확인하는 중…</p></div>');
    const p = openModal({ title: confirm ? "🧹 이렇게 정리할게요" : "미리보기", body, wide: true, buttons: confirm ? [{ label: "취소", value: false }, { label: "🧹 정리 시작", kind: "primary", value: true }] : [{ label: "닫기", value: false }] });
    let html = "", total = 0;
    for (const f of folders) {
      let pv;
      try {
        pv = await tidyCall("/tidy/preview", { id: f.id }, 6e4);
      } catch (e) {
        html += '<div class="pv-f"><h4>📁 ' + esc(f.name) + '</h4><p class="red">' + esc(e.message) + "</p></div>";
        continue;
      }
      total += pv.total;
      html += '<div class="pv-f"><h4>📁 ' + esc(f.name) + ' <small class="muted">' + esc(f.path) + "</small></h4>" + (pv.total ? '<div class="pv-cats">' + pv.cats.map((c) => '<div class="pv-cat"><span>' + c.icon + "</span><b>" + esc(c.name) + "</b><em>" + c.count + "개</em><small>" + esc(c.samples.join(", ")) + (c.count > c.samples.length ? " …" : "") + "</small></div>").join("") + "</div>" : '<p class="muted">옮길 파일이 없어요. 이미 깔끔합니다.</p>') + (pv.skippedCount ? '<p class="muted small">그대로 두는 파일 ' + pv.skippedCount + "개 (숨김·바로 가기·받는 중·방금 바뀐 파일)</p>" : "") + "</div>";
    }
    body.innerHTML = html + '<p class="muted small">폴더 바로 아래에 흩어진 파일만 옮깁니다. 지우지 않고, 내가 만든 하위 폴더 속은 건드리지 않아요. 같은 이름이 있으면 (2)를 붙이고, 끝난 뒤 [되돌리기]로 원래 자리에 돌려놓을 수 있어요.' + (archiveOn ? " 오래된 파일 보관을 켜 두어, 정리해 둔 폴더 안의 오래된 파일도 같은 구조로 \'보관\' 아래에 옮깁니다." : "") + "</p>";
    const ok = await p;
    if (!ok) return false;
    if (confirm && !total) {
      toast("옮길 파일이 없어요. 이미 깔끔합니다.");
      return false;
    }
    return true;
  }
  // 정리 방식이 바뀌었는지 알아보는 표시(바뀐 뒤 첫 정리는 미리보기부터 보여 줍니다)
  var tidySig = (st) => JSON.stringify([st.opts || {}, st.rules || [], st.schoolCount || 0].map((x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().filter((k) => k !== "auto" && k !== "auto_min_age_h").map((k) => [k, x[k]]) : x));
  async function tidyGo(folders, redraw, all, st) {
    if (!folders.length) return;
    const sig = st ? tidySig(st) : "";
    let seen = "";
    try {
      seen = localStorage.getItem("ad_tidy_sig") || "";
    } catch (e) {
    }
    const need = sig && sig !== seen ? folders : folders.filter((f) => !f.last);
    if (need.length && !await tidyPreview(need, true, !!(st && st.opts && st.opts.archive))) return;
    if (st && st.opts && st.opts.school) await tidyPushSchools(st, false);
    try {
      if (sig) localStorage.setItem("ad_tidy_sig", sig);
    } catch (e) {
    }
    await tidyShow(() => tidyCall("/tidy/run", all ? { all: true } : { id: folders[0].id }), folders.map((f) => f.name).join(" · "));
    if (redraw) redraw();
  }
  // ----- 정리 방식(한 파일은 위에서부터 처음 맞는 곳으로)
  function tidySchoolNames() {
    const out = [], seen = /* @__PURE__ */ new Set();
    for (const c of state.collects || []) for (const t2 of c.targets || []) {
      const n = String(t2.name || "").trim();
      if (n && !seen.has(n)) {
        seen.add(n);
        out.push(n);
      }
    }
    return out;
  }
  var tidySchoolsSent = "";
  async function tidyPushSchools(st, force) {
    if (!st || st.v !== 2 || !(st.opts || {}).school) return;
    const names = tidySchoolNames();
    const key = names.join("|");
    if (!force && key === tidySchoolsSent && st.schoolCount === names.length) return;
    try {
      const r = await tidyCall("/tidy/schools", { names }, 8e3);
      tidySchoolsSent = key;
      st.schoolCount = r.count;
      const el = document.querySelector("[data-ssum]");
      if (el) el.textContent = tidySchoolNote(st);
    } catch (e) {
    }
  }
  var tidySchoolNote = (st) => tidySchoolNames().length ? "제출·취합 명단 " + tidySchoolNames().length + "곳의 이름으로 찾아요 (명단에 없으면 ‘○○초등학교’ 꼴)" : "‘○○초등학교·중학교·고등학교·유치원’ 꼴을 찾아요. 제출·취합에 명단을 넣으면 ‘개성고’ 같은 줄임말도 찾습니다";
  var tidyRuleNote = (st) => {
    const rs = st.rules || [];
    return rs.length ? "규칙 " + rs.length + "개: " + esc(rs.slice(0, 4).map((r) => r.folder).join(", ")) + (rs.length > 4 ? " …" : "") : "아직 규칙이 없어요. 낱말 하나만 넣어도 됩니다(예: 정산 → 정산보고서)";
  };
  function tidyWaysHtml(st) {
    if (st.v !== 2) return `<div class="tidy-opts small"><label class="row gap"><input type="checkbox" data-o="by_month"> 종류 폴더 안에서 연-월(예: 2026-12)로 한 번 더 나누기</label>
      <label class="row gap"><input type="checkbox" data-o="folders"> 흩어진 폴더도 '폴더 모음'에 모으기</label></div>
      <p class="muted small">업무별(내 규칙)·학교별·중복 찾기·오래된 파일 보관·자동 정리는 도우미 2.9부터 됩니다. 도우미가 스스로 새 버전으로 바뀌면 여기에 나타나요.</p>`;
    return `<div class="tidy-ways"><div class="tw-h"><b>정리 방식</b> <span class="muted small">한 파일은 위에서부터 처음 맞는 곳으로 갑니다</span></div>
      <label class="tw"><input type="checkbox" data-o="dup"><span><b>중복 파일</b> <span class="muted">내용이 같은 파일이 이미 있으면 ‘중복 의심’ 폴더로 (지우지 않아요)</span></span></label>
      <div class="tw"><input type="checkbox" data-o="rules_on" aria-label="내 규칙"><span><b>내 규칙 · 업무별</b> <span class="muted" data-rsum>${tidyRuleNote(st)}</span></span><button class="btn sm" data-rules>규칙 고치기 · AI 제안</button></div>
      <label class="tw"><input type="checkbox" data-o="school"><span><b>학교별</b> <span class="muted">이름에 학교명이 있으면 ‘학교별/학교명’ 폴더로 · <span data-ssum>${esc(tidySchoolNote(st))}</span></span></span></label>
      <div class="tw"><input type="checkbox" checked disabled aria-label="종류별(항상)"><span><b>종류별</b> <span class="muted">나머지는 한글 문서·PDF·엑셀… 폴더로 (항상)</span></span><label class="row gap small"><input type="checkbox" data-o="by_month"> 연-월로 한 번 더</label></div>
      <div class="tw-h sub"><b>함께 하기</b></div>
      <div class="tw"><input type="checkbox" data-o="archive" aria-label="오래된 파일 보관"><span><b>오래된 파일 보관</b> <select class="inp sm" data-on="archive_months"><option value="3">3</option><option value="6">6</option><option value="12">12</option><option value="24">24</option></select><span class="muted">개월 넘게 안 바뀐 파일은 같은 구조로 ‘보관’ 아래에</span></span></div>
      <label class="tw"><input type="checkbox" data-o="folders"><span><b>폴더 모으기</b> <span class="muted">흩어진 폴더도 ‘폴더 모음’에</span></span></label>
      <label class="tw"><input type="checkbox" data-o="auto"><span><b>자동 정리</b> <span class="muted">도우미가 켜질 때와 하루 한 번, 받은 지 하루 지난 파일만${st.autoLast ? " · 마지막 " + esc(st.autoLast) : ""}</span></span></label>
    </div>`;
  }
  // ----- 내 규칙 고치기(낱말 → 업무 폴더) + AI 제안
  var TIDY_AI_SYS = "너는 교육청·학교 행정 업무의 파일 정리를 돕는다. 받은 파일 이름 목록을 보고 업무(주제)별로 묶는 규칙을 만든다. 규칙 하나는 파일 이름에 들어 있는 낱말(words, 1~3개)과 그 파일들을 모을 폴더 이름(folder)이다. words는 반드시 목록의 파일 이름에 실제로 들어 있는 글자여야 한다. 파일 종류(한글·PDF·엑셀·사진)나 날짜, 학교 이름으로는 나누지 않는다. 두 개 이상의 파일이 해당하는 규칙만 만들고 많아야 12개. 폴더 이름은 12자 안팎의 명사(예: 정산보고서, 학교운동부, PAPS). 결과는 JSON {\"rules\":[{\"words\":[\"정산\"],\"folder\":\"정산보고서\"}]} 만 출력한다.";
  var TIDY_AI_SCHEMA = { type: "OBJECT", properties: { rules: { type: "ARRAY", items: { type: "OBJECT", properties: { words: { type: "ARRAY", items: { type: "STRING" } }, folder: { type: "STRING" } }, required: ["words", "folder"] } } }, required: ["rules"] };
  function tidyParseRules(text2) {
    const t2 = String(text2 || "");
    const tryParse = (x) => {
      try {
        return JSON.parse(x);
      } catch (e) {
        return null;
      }
    };
    let j = tryParse(t2);
    if (!j) {
      const a = t2.indexOf("{"), b = t2.lastIndexOf("}");
      if (a >= 0 && b > a) j = tryParse(t2.slice(a, b + 1));
    }
    if (!j) {
      const a = t2.indexOf("["), b = t2.lastIndexOf("]");
      if (a >= 0 && b > a) j = tryParse(t2.slice(a, b + 1));
    }
    const arr = Array.isArray(j) ? j : j && Array.isArray(j.rules) ? j.rules : [];
    return arr.map((r) => ({ words: (Array.isArray(r.words) ? r.words : String(r.words || "").split(/[,，/]+/)).map((w) => String(w).trim()).filter(Boolean).slice(0, 4), folder: String(r.folder || "").trim() })).filter((r) => r.words.length);
  }
  async function openTidyRules(st, redraw) {
    let names = [], words = [];
    const body = h(`<div class="tidy-rules">
    <p class="muted small">파일 이름에 낱말이 들어 있으면 그 폴더로 보냅니다. <b>위에 있는 규칙이 먼저</b>예요. 낱말은 쉼표로 여러 개 넣을 수 있고, 폴더 이름을 비우면 첫 낱말을 씁니다.</p>
    <div class="tr-rows" data-rows></div>
    <div class="row gap wrap"><button class="btn sm" data-add>＋ 규칙 추가</button><span class="grow"></span><span class="muted small" data-cnt></span></div>
    <div class="tr-sug"><span class="small muted">흩어진 파일 이름에 자주 나오는 낱말 — 누르면 규칙이 됩니다</span><div class="chips" data-sug><span class="muted small">읽는 중…</span></div></div>
    <div class="tr-ai"><div class="row gap wrap"><button class="btn sm" data-ai>✨ AI로 규칙 제안</button><button class="btn sm ghost" data-req>요청문 복사</button><button class="btn sm ghost" data-paste>다른 AI의 답 붙여넣기</button></div>
      <p class="muted small" data-ainote>AI에는 <b>파일 이름만</b> 보냅니다(내용은 보내지 않아요). 제안은 바로 적용되지 않고 아래 목록에 들어오니, 확인하고 고친 뒤 [저장]을 누르세요.</p>
      <div data-pastebox hidden><textarea class="inp" rows="4" placeholder="Gemini·Claude·ChatGPT가 준 답을 그대로 붙여 넣으세요"></textarea><button class="btn sm primary" data-pasteok>이 답으로 규칙 만들기</button></div></div>
  </div>`);
    const rowsEl = $("[data-rows]", body), sugEl = $("[data-sug]", body), noteEl = $("[data-ainote]", body);
    let rows = (st.rules || []).map((r) => ({ words: r.words.join(", "), folder: r.folder, ai: false }));
    const split = (w) => String(w || "").split(/[,，/]+/).map((x) => x.trim().toLowerCase()).filter(Boolean);
    const counts = () => {
      const left = names.map((n) => n.replace(/\.[^.]+$/, "").toLowerCase());
      const taken = new Array(left.length).fill(false);
      return rows.map((r) => {
        const ws = split(r.words);
        let n = 0;
        if (ws.length) left.forEach((nm, i) => {
          if (!taken[i] && ws.some((w) => nm.includes(w))) {
            taken[i] = true;
            n++;
          }
        });
        return n;
      });
    };
    const draw = () => {
      rowsEl.innerHTML = "";
      const cs = counts();
      if (!rows.length) rowsEl.appendChild(h('<p class="muted small tr-empty">아직 규칙이 없어요. [＋ 규칙 추가]를 누르거나 아래 낱말을 눌러 보세요.</p>'));
      rows.forEach((r, i) => {
        const el = h('<div class="tr-row' + (r.ai ? " ai" : "") + '"><input class="inp sm" data-w placeholder="낱말 (예: 정산, 결산)"><span class="tr-arrow">→</span><input class="inp sm" data-f placeholder="폴더 이름 (비우면 첫 낱말)"><span class="tr-n small"></span><button class="icon-btn" data-up title="위로(먼저 적용)">▲</button><button class="icon-btn" data-dn title="아래로">▼</button><button class="icon-btn" data-rm title="지우기">✕</button></div>');
        $("[data-w]", el).value = r.words;
        $("[data-f]", el).value = r.folder;
        $(".tr-n", el).textContent = names.length ? cs[i] + "개 해당" : "";
        $(".tr-n", el).classList.toggle("zero", names.length > 0 && !cs[i]);
        $("[data-w]", el).onchange = (e) => {
          r.words = e.target.value;
          draw();
        };
        $("[data-f]", el).onchange = (e) => {
          r.folder = e.target.value;
        };
        $("[data-up]", el).onclick = () => {
          if (i > 0) {
            [rows[i - 1], rows[i]] = [rows[i], rows[i - 1]];
            draw();
          }
        };
        $("[data-dn]", el).onclick = () => {
          if (i < rows.length - 1) {
            [rows[i + 1], rows[i]] = [rows[i], rows[i + 1]];
            draw();
          }
        };
        $("[data-rm]", el).onclick = () => {
          rows.splice(i, 1);
          draw();
        };
        rowsEl.appendChild(el);
      });
      const used = new Set(rows.flatMap((r) => split(r.words)));
      const free = words.filter((w) => !used.has(w.word.toLowerCase()));
      sugEl.innerHTML = "";
      if (!names.length) sugEl.innerHTML = '<span class="muted small">흩어진 파일이 없어요.</span>';
      else if (!free.length) sugEl.innerHTML = '<span class="muted small">두 번 넘게 나오는 낱말이 더 없어요.</span>';
      for (const w of free) {
        const c = h('<button class="chip"></button>');
        c.textContent = w.word + " " + w.count;
        c.onclick = () => {
          rows.push({ words: w.word, folder: w.word, ai: false });
          draw();
        };
        sugEl.appendChild(c);
      }
      $("[data-cnt]", body).textContent = names.length ? "흩어진 파일 " + names.length + "개 가운데 " + cs.reduce((a, b) => a + b, 0) + "개가 규칙에 걸려요" : "";
    };
    const addAi = (list2, from) => {
      const have = new Set(rows.flatMap((r) => split(r.words)));
      const low = names.map((n) => n.toLowerCase());
      let n = 0;
      for (const r of list2) {
        const ws = r.words.filter((w) => !have.has(w.toLowerCase()) && (!low.length || low.filter((x) => x.includes(w.toLowerCase())).length >= 1));
        if (!ws.length) continue;
        ws.forEach((w) => have.add(w.toLowerCase()));
        rows.push({ words: ws.join(", "), folder: r.folder || ws[0], ai: true });
        n++;
      }
      draw();
      noteEl.textContent = n ? "✅ " + from + " 규칙 " + n + "개를 아래 목록에 넣었어요(색칠된 줄). 확인하고 고친 뒤 [저장]을 누르세요." : "새로 넣을 규칙이 없었어요(이미 있는 낱말이거나, 파일 이름에 없는 낱말).";
    };
    $("[data-add]", body).onclick = () => {
      rows.push({ words: "", folder: "", ai: false });
      draw();
      const ins = $$("[data-w]", rowsEl);
      if (ins.length) ins[ins.length - 1].focus();
    };
    const table2 = {};
    const reqText = () => TIDY_AI_SYS + "\n\n[파일 이름 목록]\n" + names.slice(0, 300).map((n) => maskKeep(clip(n, 80), table2)).join("\n");
    $("[data-req]", body).onclick = async () => {
      if (!names.length) return toast("흩어진 파일이 없어요.");
      await copyText(reqText());
      $("[data-pastebox]", body).hidden = false;
      toast("요청문을 복사했어요. AI 사이트에 붙여 넣고, 받은 답을 아래 칸에 붙여 넣으세요.", 5e3);
    };
    $("[data-paste]", body).onclick = () => {
      const b = $("[data-pastebox]", body);
      b.hidden = !b.hidden;
      if (!b.hidden) $("textarea", b).focus();
    };
    $("[data-pasteok]", body).onclick = () => {
      const list2 = tidyParseRules(unmask($("[data-pastebox] textarea", body).value, table2));
      if (!list2.length) return toast("답에서 규칙을 찾지 못했어요. AI가 준 답 전체를 붙여 넣어 주세요.", 5e3);
      addAi(list2, "붙여 넣은 답에서");
      $("[data-pastebox]", body).hidden = true;
    };
    $("[data-ai]", body).onclick = async () => {
      if (!names.length) return toast("흩어진 파일이 없어요.");
      if (!hasKey()) {
        await copyText(reqText());
        $("[data-pastebox]", body).hidden = false;
        noteEl.textContent = "Gemini 키가 없어 요청문을 복사했어요. AI 사이트에 붙여 넣고, 받은 답을 아래 칸에 붙여 넣으세요.";
        return;
      }
      const btn = $("[data-ai]", body);
      btn.disabled = true;
      noteEl.textContent = "✨ AI가 파일 이름을 보고 규칙을 만드는 중…";
      try {
        const r = await generate({ system: TIDY_AI_SYS, contents: [{ role: "user", parts: [textPart(names.slice(0, 300).map((n) => maskKeep(clip(n, 80), table2)).join("\n"))] }], json: true, schema: TIDY_AI_SCHEMA, temperature: 0.2, maxTokens: 4096, timeoutMs: 6e4, onNote: (m) => noteEl.textContent = "✨ " + m });
        addAi(tidyParseRules(unmask(r.text, table2)), "AI가 제안한");
      } catch (e) {
        noteEl.textContent = "⚠ " + e.message + " — [요청문 복사]로 AI 사이트에서 해도 됩니다.";
      }
      btn.disabled = false;
    };
    draw();
    tidyCall("/tidy/scan", {}, 3e4).then((r) => {
      names = r.names || [];
      words = r.words || [];
      if (body.isConnected) draw();
    }).catch(() => {
      if (body.isConnected) sugEl.innerHTML = '<span class="muted small">파일 이름을 읽지 못했어요.</span>';
    });
    const ok = await openModal({ title: "📂 내 규칙 · 업무별 정리", body, wide: true, focus: false, buttons: [{ label: "취소", value: null }, { label: "저장", kind: "primary", value: true }] });
    if (!ok) return;
    const out = rows.map((r) => ({ words: String(r.words || "").split(/[,，/]+/).map((x) => x.trim()).filter(Boolean), folder: String(r.folder || "").trim() })).filter((r) => r.words.length);
    const r2 = await tidyCall("/tidy/rules", { rules: out });
    if (out.length && !(st.opts || {}).rules_on) await tidyCall("/tidy/opts", { opts: { rules_on: true } });
    toast("규칙 " + (r2.rules || []).length + "개를 저장했어요.");
    if (redraw) redraw();
  }
  // 정리되는 모습을 보여 주는 창: 파일이 종류별 폴더로 차례차례 들어갑니다
  function tidyShow(runner, label) {
    const body = h('<div class="tidy-show"><div class="ts-status" data-st><span class="ts-spin"></span><span>' + esc(label) + ' 정리하는 중…</span></div><div class="ts-bins" data-bins></div><div class="ts-ticker" data-tick></div><div class="ts-sum" data-sum hidden></div></div>');
    let runs = null;
    return openModal({
      title: "🧹 폴더 정리",
      body,
      wide: true,
      focus: false,
      buttons: [{ label: "↩ 되돌리기", onClick: async () => {
        if (!runs) return false;
        let back = 0;
        try {
          for (const r of runs) if (r.run) back += (await tidyCall("/tidy/undo", { run: r.run })).restored;
        } catch (e) {
          toast(e.message, 6e3);
          return false;
        }
        toast("원래대로 돌려놨어요: " + back + "개", 4e3);
        return null;
      } }, { label: "닫기", kind: "primary", value: null }],
      onOpen: async (b) => {
        const foot = b.parentElement.querySelector(".modal-foot");
        const undoBtn = foot && foot.children[0];
        if (undoBtn) undoBtn.hidden = true;
        const stEl = $("[data-st]", b), bins = $("[data-bins]", b), tick2 = $("[data-tick]", b), sum = $("[data-sum]", b);
        let res;
        try {
          res = await runner();
        } catch (e) {
          stEl.innerHTML = "<span>⚠ " + esc(e.name === "AbortError" ? "도우미가 답하지 않아요. 잠시 뒤 다시 해 주세요." : e.message) + "</span>";
          return;
        }
        runs = res.runs || [];
        const all = [], icon = {};
        for (const r of runs) {
          for (const c of r.cats || []) icon[c.name] = c.icon;
          for (const m of r.moved || []) all.push(m);
        }
        const binEl = {};
        const bin = (cat) => {
          if (!binEl[cat]) {
            const el = h('<div class="ts-bin"><span class="ts-ic">' + (icon[cat] || "📁") + '</span><b></b><em>0</em></div>');
            $("b", el).textContent = cat;
            bins.appendChild(el);
            binEl[cat] = { el, n: 0 };
          }
          return binEl[cat];
        };
        const calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const step = Math.max(1, Math.ceil(all.length / 80));
        const gap = calm ? 0 : Math.max(18, Math.min(80, 2800 / Math.max(1, all.length)));
        let shown = 0;
        for (let i = 0; i < all.length; i += step) {
          if (!b.isConnected) break;
          const chunk = all.slice(i, i + step);
          let last = null;
          for (const m of chunk) {
            last = bin(m.cat);
            last.n++;
            $("em", last.el).textContent = last.n;
          }
          shown += chunk.length;
          if (last && gap) {
            last.el.classList.remove("pop");
            void last.el.offsetWidth;
            last.el.classList.add("pop");
          }
          tick2.textContent = chunk[chunk.length - 1].name + "  →  " + chunk[chunk.length - 1].cat;
          $("span:last-child", stEl).textContent = "정리하는 중… " + shown + " / " + all.length;
          if (gap) await new Promise((r) => setTimeout(r, gap));
        }
        tick2.textContent = "";
        const total = all.length;
        const skipped = runs.reduce((a, r) => a + (r.skippedCount || 0), 0);
        const errs = runs.reduce((a, r) => a.concat(r.errors || []), []);
        const fails = runs.filter((r) => r.fail);
        stEl.innerHTML = "<span>" + (total ? "✅ <b>" + total + "개</b>를 " + Object.keys(binEl).length + "개 폴더로 정리했어요." : "👍 옮길 파일이 없었어요. 이미 깔끔합니다.") + "</span>";
        stEl.classList.add("done");
        sum.hidden = false;
        sum.innerHTML = (runs.length > 1 ? "<ul>" + runs.map((r) => "<li>📁 " + esc((r.folder || {}).name || "폴더") + " — " + (r.fail ? esc(r.fail) : (r.total || 0) + "개") + "</li>").join("") + "</ul>" : fails.length ? '<p class="red">' + esc(fails[0].fail) + "</p>" : "") + (skipped ? '<p class="muted small">그대로 둔 파일 ' + skipped + "개 (숨김·바로 가기·받는 중·방금 바뀐 파일)</p>" : "") + (errs.length ? '<p class="small"><b class="red">옮기지 못한 파일 ' + errs.length + "개</b> — " + esc(errs.slice(0, 5).map((x) => x.name).join(", ")) + (errs.length > 5 ? " 외" : "") + " (열려 있는 파일이면 닫고 다시 정리하세요)</p>" : "");
        if (undoBtn && total) undoBtn.hidden = false;
      }
    });
  }
  // 홈의 [폴더 정리] 단추: 등록한 폴더가 있으면 바로 정리, 없으면 파일 도구 화면으로
  async function quickTidy() {
    const st = await tidyState();
    const live2 = st.on && !st.old && !st.error ? (st.folders || []).filter((f) => f.exists) : [];
    if (live2.length) {
      try {
        await tidyGo(live2, null, true, st);
      } catch (e) {
        toast(e.message, 6e3);
      }
      return;
    }
    go("files");
    setTimeout(() => {
      const c = document.querySelector("[data-tidycard]");
      if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 250);
  }

  // js/extras.js — v1.3: 엑셀 취합 · 제출 현황으로 보내기 · 개인정보 점검 · 사진대지 · PDF→이미지 · 붙임 목록 · PDF 암호
  // ───────────────────────────────────────────── 엑셀 읽기(값·표시 형식)
  var XLS_EXT = ["xlsx", "xlsm", "csv"];
  var isXlsFile = (f) => XLS_EXT.includes(extOf(f.name));
  var xdec = (s) => decodeEnt(String(s).replace(/&#x([0-9a-fA-F]+);/g, (m, n) => String.fromCodePoint(parseInt(n, 16)))).replace(/_x000D_/g, "").replace(/_x000A_/g, "\n");
  var xmlAttr = (tag, name) => {
    const m = new RegExp("(?:^|\\s)" + name + '="([^"]*)"').exec(tag);
    return m ? xdec(m[1]) : "";
  };
  var XL_DATE_IDS = /* @__PURE__ */ new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 50, 51, 52, 53, 54, 55, 56, 57, 58]);
  // 표시 형식이 날짜·시간·백분율인지: fmt 는 기본 형식 번호(숫자)이거나 사용자 형식 글(문자열)
  function fmtKind(fmt) {
    if (typeof fmt === "number") {
      if (XL_DATE_IDS.has(fmt)) return [18, 19, 20, 21, 45, 46, 47].includes(fmt) ? "time" : fmt === 22 ? "datetime" : "date";
      return fmt === 9 || fmt === 10 ? "pct" : "";
    }
    const s = String(fmt || "").replace(/"[^"]*"/g, "").replace(/\[[^\]]*\]/g, "").replace(/\\./g, "").replace(/[_*]./g, "");
    if (/general/i.test(s)) return "";
    if (/[ymdhs]/i.test(s)) {
      const t2 = /[hs]/i.test(s), d = /[yd]/i.test(s) || /m/i.test(s) && !t2;
      return d && t2 ? "datetime" : t2 ? "time" : "date";
    }
    return /%/.test(s) ? "pct" : "";
  }
  function serialText(n, kind) {
    if (!isFinite(n)) return "";
    const d = new Date(Date.UTC(1899, 11, 30) + Math.round(n * 86400) * 1e3);
    const p = (x) => String(x).padStart(2, "0");
    const date = d.getUTCFullYear() + "-" + p(d.getUTCMonth() + 1) + "-" + p(d.getUTCDate());
    const time = p(d.getUTCHours()) + ":" + p(d.getUTCMinutes());
    return kind === "time" ? time : kind === "datetime" ? date + " " + time : date;
  }
  // 칸 하나를 화면에 보일 글로
  function cellText(c) {
    if (!c) return "";
    if (c.t === "s") return String(c.v);
    if (c.t === "b") return c.v ? "TRUE" : "FALSE";
    const n = +c.v, k = fmtKind(c.f);
    if (!isFinite(n)) return String(c.v);
    if (k === "date" || k === "datetime" || k === "time") return serialText(n, k);
    if (k === "pct") return Math.round(n * 1e4) / 100 + "%";
    return Number.isInteger(n) ? String(n) : String(Math.round(n * 1e10) / 1e10);
  }
  function siText(inner) {
    const s = inner.replace(/<rPh\b[\s\S]*?<\/rPh>/g, "");
    let out = "";
    for (const m of s.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)) out += m[1];
    return xdec(out);
  }
  function colIndex(ref) {
    let n = 0;
    for (let i = 0; i < ref.length; i++) {
      const c = ref.charCodeAt(i);
      if (c < 65 || c > 90) break;
      n = n * 26 + (c - 64);
    }
    return n - 1;
  }
  function colName(i) {
    let s = "";
    for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s;
    return s;
  }
  async function readXlsx(buf) {
    let zip;
    try {
      zip = await JSZip().loadAsync(buf);
    } catch (e) {
      throw new Error("엑셀 파일을 열지 못했어요(암호가 걸렸거나 옛 형식일 수 있어요)");
    }
    const get = async (n) => zip.file(n) ? zip.file(n).async("string") : "";
    const wb = await get("xl/workbook.xml");
    if (!wb) throw new Error("엑셀(.xlsx) 파일이 아니에요");
    const rels = await get("xl/_rels/workbook.xml.rels");
    const relMap = {};
    for (const m of rels.matchAll(/<Relationship\b[^>]*>/g)) relMap[xmlAttr(m[0], "Id")] = xmlAttr(m[0], "Target");
    const ss = [];
    const ssx = await get("xl/sharedStrings.xml");
    for (const m of ssx.matchAll(/<si(?:\s[^>]*)?(?:\/>|>([\s\S]*?)<\/si>)/g)) ss.push(siText(m[1] || ""));
    const st = await get("xl/styles.xml");
    const custom = {};
    const nf = /<numFmts\b[^>]*>([\s\S]*?)<\/numFmts>/.exec(st);
    if (nf) for (const m of nf[1].matchAll(/<numFmt\b[^>]*>/g)) custom[xmlAttr(m[0], "numFmtId")] = xmlAttr(m[0], "formatCode");
    const xfs = [];
    const cx = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(st);
    if (cx) for (const m of cx[1].matchAll(/<xf\b[^>]*>/g)) {
      const id = +xmlAttr(m[0], "numFmtId") || 0;
      xfs.push(custom[id] != null ? custom[id] : id);
    }
    const sheets = [];
    for (const m of wb.matchAll(/<sheet\b[^>]*>/g)) {
      let target = relMap[xmlAttr(m[0], "r:id")] || "";
      if (!target) continue;
      target = target.startsWith("/") ? target.slice(1) : "xl/" + target.replace(/^\.\//, "");
      if (!/worksheets\//.test(target)) continue;
      sheets.push({ name: xmlAttr(m[0], "name"), path: target, hidden: /\sstate="(?:hidden|veryHidden)"/.test(m[0]) });
    }
    if (!sheets.length) throw new Error("시트를 찾지 못했어요");
    return { zip, ss, xfs, sheets, d1904: /<workbookPr\b[^>]*\sdate1904="(?:1|true)"/.test(wb) };
  }
  // 한 시트의 줄들: [{ n: 줄 번호, cells: [칸 | undefined] }] — 칸 = { t: "s"|"n"|"b", v, f(표시 형식) }
  async function sheetRows(book, sheet) {
    const f = book.zip.file(sheet.path);
    if (!f) return [];
    const x = await f.async("string");
    const rows = [];
    let rn = 0;
    for (const r of x.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      rn = +xmlAttr(r[1], "r") || rn + 1;
      const cells = [];
      let ci = -1;
      for (const c of (r[2] || "").matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const attrs = c[1], inner = c[2] || "";
        const ref = xmlAttr(attrs, "r");
        ci = ref ? colIndex(ref) : ci + 1;
        const t2 = xmlAttr(attrs, "t"), s = +xmlAttr(attrs, "s") || 0;
        const vm = /<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/.exec(inner);
        let cell = null;
        if (t2 === "s") {
          if (vm) cell = { t: "s", v: book.ss[+vm[1]] || "" };
        } else if (t2 === "inlineStr") cell = { t: "s", v: siText(inner) };
        else if (t2 === "b") {
          if (vm) cell = { t: "b", v: vm[1] === "1" };
        } else if (t2 === "str" || t2 === "e" || t2 === "d") {
          if (vm) cell = { t: "s", v: xdec(vm[1]) };
        } else if (vm && vm[1] !== "") {
          const fm = book.xfs[s] || 0;
          let v = vm[1];
          if (book.d1904 && /^date/.test(fmtKind(fm))) v = String(+v + 1462);
          cell = { t: "n", v, f: fm };
        }
        if (cell && !(cell.t === "s" && cell.v === "") && ci >= 0 && ci < 16384) cells[ci] = cell;
      }
      rows.push({ n: rn, cells });
    }
    return rows;
  }
  function decodeBytes(buf) {
    const u8 = new Uint8Array(buf);
    if (u8[0] === 239 && u8[1] === 187 && u8[2] === 191) return new TextDecoder("utf-8").decode(u8.subarray(3));
    if (u8[0] === 255 && u8[1] === 254) return new TextDecoder("utf-16le").decode(u8.subarray(2));
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(u8);
    } catch (e) {
      return new TextDecoder("euc-kr").decode(u8);
    }
  }
  function parseCsv(text2) {
    const first = text2.split("\n")[0] || "";
    const sep = (first.match(/\t/g) || []).length > (first.match(/,/g) || []).length ? "	" : ",";
    const rows = [];
    let row2 = [], fld = "", inQ = false;
    for (let i = 0; i < text2.length; i++) {
      const ch = text2[i];
      if (inQ) {
        if (ch === '"') {
          if (text2[i + 1] === '"') {
            fld += '"';
            i++;
          } else inQ = false;
        } else fld += ch;
      } else if (ch === '"' && fld === "") inQ = true;
      else if (ch === sep) {
        row2.push(fld);
        fld = "";
      } else if (ch === "\n") {
        row2.push(fld);
        rows.push(row2);
        row2 = [];
        fld = "";
      } else if (ch !== "\r") fld += ch;
    }
    if (fld !== "" || row2.length) {
      row2.push(fld);
      rows.push(row2);
    }
    return rows;
  }
  function csvCell(s) {
    const v = String(s).trim();
    if (v === "") return void 0;
    if (/^-?(?:0|[1-9]\d{0,14})(?:\.\d+)?$/.test(v)) return { t: "n", v, f: 0 };
    return { t: "s", v: String(s) };
  }
  // 파일 하나 → { sheets: [{name, hidden}], rows(i) }
  async function loadTable(file) {
    if (extOf(file.name) === "csv") {
      const rows = parseCsv(decodeBytes(await file.arrayBuffer())).map((r, i) => ({ n: i + 1, cells: r.map(csvCell) }));
      return { sheets: [{ name: "CSV", hidden: false }], rows: async () => rows };
    }
    const book = await readXlsx(await file.arrayBuffer());
    const cache = {};
    return { sheets: book.sheets, rows: async (i) => cache[i] || (cache[i] = await sheetRows(book, book.sheets[i])) };
  }
  // ───────────────────────────────────────────── 엑셀 쓰기(값 + 표시 형식)
  var xesc = (s) => String(s).slice(0, 32760).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F￾￿]/g, "").replace(/\r\n?/g, "\n").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  var textWidth = (s) => {
    let w = 0;
    for (const ch of String(s)) w += ch.charCodeAt(0) > 12287 ? 2 : 1;
    return w;
  };
  // sheets: [{ name, rows: [[칸]], head: 머리글 줄 수, filter: 자동 필터, freezeCol: 첫 열 고정 }]
  async function buildXlsx(sheets) {
    const fmts = [], fmtKeys = [];
    const styleOf = (c, isHead) => {
      if (isHead) return 1;
      if (!c || c.t !== "n" || !c.f) return 2;
      const k = typeof c.f + ":" + c.f;
      let i = fmtKeys.indexOf(k);
      if (i < 0) {
        fmtKeys.push(k);
        fmts.push(c.f);
        i = fmts.length - 1;
      }
      return 3 + i;
    };
    const sheetXml = sheets.map((sh) => {
      const width = sh.rows.reduce((m, r) => Math.max(m, r.length), 0);
      const widths = new Array(width).fill(4);
      let body = "";
      sh.rows.forEach((r, ri) => {
        const isHead = ri < (sh.head || 0);
        let cs = "";
        for (let ci = 0; ci < width; ci++) {
          const c = r[ci], ref = colName(ci) + (ri + 1), s = styleOf(c, isHead);
          if (!c) {
            cs += '<c r="' + ref + '" s="' + s + '"/>';
            continue;
          }
          if (ri < 300) widths[ci] = Math.max(widths[ci], Math.min(60, textWidth(cellText(c).split("\n")[0]) + 2));
          if (c.t === "n" && /^-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(String(c.v))) cs += '<c r="' + ref + '" s="' + s + '"><v>' + c.v + "</v></c>";
          else if (c.t === "b") cs += '<c r="' + ref + '" s="' + s + '" t="b"><v>' + (c.v ? 1 : 0) + "</v></c>";
          else cs += '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + xesc(c.v) + "</t></is></c>";
        }
        body += '<row r="' + (ri + 1) + '">' + cs + "</row>";
      });
      const head = sh.head || 0, fc = sh.freezeCol ? 1 : 0;
      let pane = "";
      if (head && fc) pane = '<pane xSplit="1" ySplit="' + head + '" topLeftCell="B' + (head + 1) + '" activePane="bottomRight" state="frozen"/>';
      else if (head) pane = '<pane ySplit="' + head + '" topLeftCell="A' + (head + 1) + '" activePane="bottomLeft" state="frozen"/>';
      else if (fc) pane = '<pane xSplit="1" topLeftCell="B1" activePane="topRight" state="frozen"/>';
      const cols = width ? "<cols>" + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join("") + "</cols>" : "";
      const filt = sh.filter && head && sh.rows.length > head && width ? '<autoFilter ref="A' + head + ":" + colName(width - 1) + sh.rows.length + '"/>' : "";
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">' + pane + '</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16.5"/>' + cols + "<sheetData>" + body + "</sheetData>" + filt + "</worksheet>";
    });
    let nextId = 164;
    const customs = [];
    const xfExtra = fmts.map((f) => {
      let id = f;
      if (typeof f !== "number") {
        id = nextId++;
        customs.push('<numFmt numFmtId="' + id + '" formatCode="' + xesc(f).replace(/"/g, "&quot;") + '"/>');
      }
      return '<xf numFmtId="' + id + '" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/>';
    });
    const side = (n) => "<" + n + ' style="thin"><color rgb="FFB8BFCC"/></' + n + ">";
    const styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + (customs.length ? '<numFmts count="' + customs.length + '">' + customs.join("") + "</numFmts>" : "") + '<fonts count="2"><font><sz val="11"/><name val="맑은 고딕"/></font><font><b/><sz val="11"/><name val="맑은 고딕"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE6ECF7"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border>' + side("left") + side("right") + side("top") + side("bottom") + '<diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="' + (3 + xfExtra.length) + '"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/>' + xfExtra.join("") + '</cellXfs><cellStyles count="1"><cellStyle name="표준" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
    const zip = new (JSZip())();
    const sheetName = (s) => String(s).replace(/[\[\]:*?\/\\]/g, " ").slice(0, 31) || "Sheet";
    zip.file("[Content_Types].xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' + sheets.map((_, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("") + '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>');
    zip.file("_rels/.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>');
    zip.file("xl/workbook.xml", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map((s, i) => '<sheet name="' + xesc(sheetName(s.name)).replace(/"/g, "&quot;") + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join("") + "</sheets></workbook>");
    zip.file("xl/_rels/workbook.xml.rels", '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((_, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join("") + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>');
    zip.file("xl/styles.xml", styles);
    sheetXml.forEach((x, i) => zip.file("xl/worksheets/sheet" + (i + 1) + ".xml", x));
    return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", compression: "DEFLATE" });
  }
  // ───────────────────────────────────────────── ① 엑셀 취합
  var rowTexts = (r) => Array.from(r.cells, (c) => cellText(c).replace(/\s+/g, " ").trim());
  var rowKey = (r) => rowTexts(r).join("	").replace(/\t+$/, "");
  var numLike = (c) => !!c && (c.t === "n" || /^-?[\d,]+(?:\.\d+)?$/.test(String(c.v).trim()));
  // 머리글이 될 수 있는 줄: 숫자가 아닌 글이 한 칸이라도 있는 줄(번호만 적힌 빈 줄은 머리글이 아님)
  var headLike = (r) => r.cells.some((c) => c && !numLike(c) && cellText(c).trim() !== "");
  var TOTAL_RE = /^(?:합계|총계|소계|계|총합계|누계|합)$/;
  function isTotalRow(r) {
    const tx = rowTexts(r).filter(Boolean).slice(0, 3);
    return tx.some((t2) => TOTAL_RE.test(t2.replace(/\s/g, "")));
  }
  function isBlankRow(r, width) {
    const used = r.cells.filter((c) => c && cellText(c).trim() !== "");
    if (!used.length) return true;
    return width >= 3 && used.length === 1 && numLike(used[0]) && Math.abs(+String(used[0].v).replace(/,/g, "")) < 1e5;
  }
  var HEAD_SCAN = 12;
  // tabs: [{ file, rows }] → 공통 머리글과 파일별 자료 줄
  function analyzeTables(tabs, opt) {
    const N = tabs.length;
    const need = N <= 3 ? N : Math.ceil(N * 0.8);
    const byN = tabs.map((t2) => new Map(t2.rows.map((r) => [r.n, r])));
    const common = {};
    let headEnd = 0;
    for (let k = 1; k <= HEAD_SCAN; k++) {
      const cnt = /* @__PURE__ */ new Map();
      byN.forEach((m) => {
        const r = m.get(k);
        if (!r || !headLike(r)) return;
        const s = rowKey(r);
        if (s) cnt.set(s, (cnt.get(s) || 0) + 1);
      });
      let best = "", bn = 0;
      for (const [s, n] of cnt) if (n > bn) {
        best = s;
        bn = n;
      }
      if (N >= 2 && bn >= need) {
        common[k] = best;
        headEnd = k;
      }
    }
    const heads = Object.keys(common).map(Number);
    const width = tabs.reduce((m, t2) => Math.max(m, t2.rows.reduce((a, r) => Math.max(a, r.cells.length), 0)), 0);
    const files2 = tabs.map((t2, i) => {
      const m = byN[i];
      const same = heads.every((k) => m.get(k) && rowKey(m.get(k)) === common[k]);
      // 머리글 사이에 낀, 파일마다 다른 줄(제목·학교명 줄): 학교 이름 찾는 데만 씁니다
      const pre = [];
      for (let k = 1; k <= headEnd; k++) if (!common[k] && m.get(k)) pre.push(rowTexts(m.get(k)).filter(Boolean).join(" "));
      let blank = 0, totals = 0;
      const data = [];
      for (const r of t2.rows) {
        if (r.n <= headEnd) continue;
        if (isBlankRow(r, width)) {
          blank++;
          continue;
        }
        if (opt.dropTotals && isTotalRow(r)) {
          totals++;
          continue;
        }
        data.push(r);
      }
      return { file: t2.file, same, pre: pre.join(" "), data, blank, totals };
    });
    const ref = files2.findIndex((f) => f.same);
    const header = ref < 0 ? [] : heads.map((k) => byN[ref].get(k).cells.slice());
    return { header, headEnd, width, files: files2 };
  }
  function allTargetNames() {
    const out = [], seen = /* @__PURE__ */ new Set();
    for (const c of state.collects || []) for (const t2 of c.targets || []) if (t2.name && !seen.has(t2.name)) {
      seen.add(t2.name);
      out.push(t2.name);
    }
    return out;
  }
  function schoolGuess(fileName, pre, targets) {
    const m = targets.length ? matchTarget(fileName, targets) : null;
    if (m) return m.target;
    const o = extractOrg(fileName);
    if (o) return o;
    if (pre) {
      const m2 = targets.length ? matchTarget(pre, targets) : null;
      if (m2) return m2.target;
      const o2 = extractOrg(pre);
      if (o2) return o2;
    }
    return baseName(fileName);
  }
  async function openXlsMerge(files2, opt = {}) {
    const targets = opt.targets || allTargetNames();
    const loaded = [], failed = [];
    for (const f of files2) {
      try {
        loaded.push({ file: f, table: await loadTable(f) });
      } catch (e) {
        failed.push({ file: f, why: e.message || String(e) });
      }
    }
    if (loaded.length < 2) {
      toast(failed.length ? "읽을 수 있는 엑셀이 2개 이상 있어야 해요. (" + failed[0].file.name + ": " + failed[0].why + ")" : "엑셀(.xlsx)·CSV 파일이 2개 이상 있어야 해요.", 6e3);
      return;
    }
    const sheetNames = loaded[0].table.sheets.filter((s) => !s.hidden).map((s) => s.name);
    const st = { sheet: sheetNames[0] || loaded[0].table.sheets[0].name, dropTotals: true, include: /* @__PURE__ */ new Map(), school: /* @__PURE__ */ new Map() };
    const body = h(`<div class="xm">
      <p class="muted small">모든 파일에 똑같이 있는 윗줄(머리글)은 한 번만 두고, 그 아래 자료 줄을 차례로 이어 붙입니다. 값만 가져옵니다(글꼴·색·병합·수식은 빠져요 — 수식은 계산된 값으로).</p>
      <div class="row gap wrap xm-opt"></div>
      <div class="xm-files"></div>
      <div class="xm-sum"></div>
      <div class="xm-prev"></div>
    </div>`);
    let res = null;
    const pickIdx = (t2) => {
      const i = t2.sheets.findIndex((s) => s.name === st.sheet);
      if (i >= 0) return i;
      const vis = t2.sheets.map((s, k) => s.hidden ? -1 : k).filter((k) => k >= 0);
      return vis.length ? vis[Math.min(Math.max(0, sheetNames.indexOf(st.sheet)), vis.length - 1)] : 0;
    };
    const compute = async () => {
      const tabs = [];
      for (const l of loaded) tabs.push({ file: l.file, rows: await l.table.rows(pickIdx(l.table)) });
      res = analyzeTables(tabs, { dropTotals: st.dropTotals });
      for (const f of res.files) if (!st.school.has(f.file)) st.school.set(f.file, schoolGuess(f.file.name, f.pre, targets));
    };
    const used = () => res.files.filter((f) => f.same || !res.header.length || st.include.get(f.file));
    const outRows = () => {
      const rows = res.header.map((r, i) => [i === res.header.length - 1 ? { t: "s", v: "학교명" } : void 0].concat(r));
      for (const f of used()) for (const r of f.data) rows.push([{ t: "s", v: st.school.get(f.file) || "" }].concat(r.cells));
      return rows;
    };
    const draw = () => {
      const opts = $(".xm-opt", body);
      opts.innerHTML = (sheetNames.length > 1 ? '<label class="row gap">시트 <select class="inp sm" data-sheet>' + sheetNames.map((n) => "<option" + (n === st.sheet ? " selected" : "") + ">" + esc(n) + "</option>").join("") + "</select></label>" : "") + '<label class="row gap"><input type="checkbox" data-tot' + (st.dropTotals ? " checked" : "") + "> 합계·소계 줄 빼기</label>";
      const sel = $("[data-sheet]", opts);
      if (sel) sel.onchange = async () => {
        st.sheet = sel.value;
        st.school.clear();
        await compute();
        draw();
      };
      $("[data-tot]", opts).onchange = async (e) => {
        st.dropTotals = e.target.checked;
        await compute();
        draw();
      };
      const box = $(".xm-files", body);
      box.innerHTML = "";
      const noHead = !res.header.length;
      for (const f of res.files) {
        const odd = !f.same && !noHead;
        const row2 = h('<div class="xm-file' + (odd ? " odd" : "") + '"><span class="fname"></span><input class="inp sm" data-school title="학교명 열에 들어갈 이름"><span class="xm-n"></span></div>');
        $(".fname", row2).textContent = f.file.name;
        const inp = $("[data-school]", row2);
        inp.value = st.school.get(f.file) || "";
        inp.onchange = () => {
          st.school.set(f.file, inp.value.trim());
          drawPrev();
        };
        const extra = [f.blank ? "빈 줄 " + f.blank : "", f.totals ? "합계 줄 " + f.totals : ""].filter(Boolean).join(" · ");
        $(".xm-n", row2).innerHTML = "<b>" + f.data.length + "줄</b>" + (extra ? ' <small class="muted">(' + extra + " 뺌)</small>" : "") + (odd ? ' <label class="xm-inc"><input type="checkbox"' + (st.include.get(f.file) ? " checked" : "") + "> 양식이 달라요 — 그래도 넣기</label>" : "");
        const inc = $(".xm-inc input", row2);
        if (inc) inc.onchange = () => {
          st.include.set(f.file, inc.checked);
          drawPrev();
        };
        box.appendChild(row2);
      }
      for (const f of failed) {
        const row2 = h('<div class="xm-file odd"><span class="fname"></span><span class="xm-n red"></span></div>');
        $(".fname", row2).textContent = f.file.name;
        $(".xm-n", row2).textContent = "읽지 못함 — " + f.why;
        box.appendChild(row2);
      }
      drawPrev();
    };
    const drawPrev = () => {
      const rows = outRows(), u = used();
      const n = rows.length - res.header.length;
      const odd = res.files.filter((f) => !f.same && res.header.length && !st.include.get(f.file)).length;
      $(".xm-sum", body).innerHTML = "<b>파일 " + u.length + "개 · 자료 " + n + "줄 · 열 " + (res.width + 1) + "개</b>" + (res.header.length ? "" : ' <span class="red">공통 머리글을 찾지 못해 모든 줄을 그대로 이어 붙입니다.</span>') + (odd ? ' <span class="red">양식이 다른 파일 ' + odd + "개는 뺐습니다.</span>" : "");
      const hd = res.header.length, show = rows.slice(0, hd + 12);
      const w = Math.min(res.width + 1, 12);
      $(".xm-prev", body).innerHTML = '<div class="xm-scroll"><table class="xm-table">' + show.map((r, i) => "<tr>" + Array.from({ length: w }, (_, c) => (i < hd ? "<th>" : "<td>") + esc(clip(cellText(r[c]), 24)) + (i < hd ? "</th>" : "</td>")).join("") + "</tr>").join("") + "</table></div>" + (n > 12 || res.width + 1 > w ? '<p class="muted small">미리보기는 앞 12줄' + (res.width + 1 > w ? " · 앞 12열" : "") + "만 보여 줍니다.</p>" : "");
    };
    await compute();
    draw();
    const head0 = res.header[0] ? res.header[0].filter(Boolean) : [];
    const guessTitle = opt.title || (res.header.length > 1 && head0.length === 1 ? cellText(head0[0]) : "");
    return openModal({
      title: "📊 엑셀 하나로 취합",
      body,
      wide: true,
      focus: false,
      buttons: [{ label: "취소", value: null }, { label: "엑셀로 저장", kind: "primary", onClick: async () => {
        const u = used();
        if (!u.length || !u.some((f) => f.data.length)) {
          toast("합칠 자료 줄이 없어요.");
          return false;
        }
        const log = [[{ t: "s", v: "파일" }, { t: "s", v: "학교명" }, { t: "s", v: "자료 줄" }, { t: "s", v: "뺀 빈 줄" }, { t: "s", v: "뺀 합계 줄" }, { t: "s", v: "비고" }]];
        for (const f of res.files) {
          const on2 = u.includes(f);
          log.push([{ t: "s", v: f.file.name }, { t: "s", v: st.school.get(f.file) || "" }, { t: "n", v: String(on2 ? f.data.length : 0), f: 0 }, { t: "n", v: String(f.blank), f: 0 }, { t: "n", v: String(f.totals), f: 0 }, { t: "s", v: on2 ? f.same || !res.header.length ? "" : "양식이 다르지만 넣음" : "양식이 달라 뺌" }]);
        }
        for (const f of failed) log.push([{ t: "s", v: f.file.name }, void 0, { t: "n", v: "0", f: 0 }, void 0, void 0, { t: "s", v: "읽지 못함: " + f.why }]);
        const blob = await buildXlsx([{ name: "취합", rows: outRows(), head: res.header.length, filter: true, freezeCol: true }, { name: "취합 내역", rows: log, head: 1 }]);
        const name = safeName("취합_" + clip(guessTitle || "엑셀", 40) + "_" + todayStr().replace(/-/g, "")) + ".xlsx";
        download(blob, name);
        toast("저장했어요: " + name);
      } }]
    });
  }
  // ───────────────────────────────────────────── ② 제출·취합 현황으로 보내기
  function liveCollects() {
    return (state.collects || []).filter((c) => !c.done && c.targets && c.targets.length);
  }
  function closeModals() {
    $$(".modal-back [data-x]", hostDoc()).forEach((b) => b.click());
  }
  async function sendToCollect(files2) {
    const L2 = liveCollects();
    if (!L2.length) {
      toast("진행 중인 취합이 없어요. [제출·취합 현황]에서 새 취합을 먼저 만들어 주세요.", 5e3);
      return;
    }
    const hits = L2.map((c2) => files2.filter((f) => matchTarget(f.name, c2.targets.map((t2) => t2.name))).length);
    const withHit = L2.filter((_, i) => hits[i] > 0);
    let c = L2.length === 1 ? L2[0] : withHit.length === 1 ? withHit[0] : null;
    if (!c) {
      const body = h('<div class="pick-list"><p class="muted small">파일 ' + files2.length + "개를 어느 취합에 제출로 표시할까요?</p></div>");
      c = await openModal({
        title: "📋 어느 취합에 체크할까요?",
        body,
        buttons: [{ label: "취소", value: null }],
        onOpen: (b, close) => L2.forEach((x, i) => {
          const bt = h('<button class="pick"><b></b><small></small></button>');
          $("b", bt).textContent = x.title;
          $("small", bt).textContent = "이름이 맞는 파일 " + hits[i] + "개" + (x.due ? " · 기한 " + dateLabel(x.due) : "");
          bt.onclick = () => close(x);
          b.appendChild(bt);
        })
      });
      if (!c) return;
    }
    const r = markFromFiles(c, files2);
    cur = c.id;
    closeModals();
    go("collect");
    if (r.un.length || r.amb.length) {
      const bd = h("<div><p>파일 " + files2.length + "개 중 <b>" + r.hit + "개</b>를 학교와 맞췄습니다.</p>" + (r.un.length ? '<p class="small"><b>학교를 못 찾은 파일 ' + r.un.length + '개</b> — 아래에서 직접 고르면 제출로 표시합니다.</p><div class="flist" data-un></div>' : "") + (r.amb.length ? '<p class="small muted">이름이 비슷해 확인이 필요한 파일: ' + esc(r.amb.join(" · ")) + "</p>" : "") + "</div>");
      const box = $("[data-un]", bd);
      if (box) r.un.forEach((f) => {
        const row2 = h('<div class="frow"><span class="fname"></span><select class="inp sm"><option value="">— 학교 선택 —</option>' + c.targets.map((t2) => "<option>" + esc(t2.name) + "</option>").join("") + "</select></div>");
        $(".fname", row2).textContent = f.name;
        $("select", row2).onchange = (e) => {
          const n = e.target.value;
          if (!n) return;
          const sb = c.subs[n] || (c.subs[n] = { at: todayStr(), how: "file", files: [] });
          if (!sb.files.includes(f.name)) sb.files.push(f.name);
          save("collect");
        };
        box.appendChild(row2);
      });
      await openModal({ title: "받은 파일 확인 — " + clip(c.title, 30), body: bd, wide: true });
      go("collect");
    } else toast("「" + clip(c.title, 24) + "」 " + r.hit + "곳을 제출로 표시했습니다.", 4e3);
  }
  // ───────────────────────────────────────────── ③ 보내기 전 개인정보 점검
  var PRIV_EXT = ["hwp", "hwpx", "pdf", "xlsx", "xlsm", "csv", "docx", "txt"];
  var canPrivScan = (f) => PRIV_EXT.includes(extOf(f.name));
  function luhnOk(s) {
    const d = s.replace(/\D/g, "");
    let sum = 0;
    for (let i = 0; i < d.length; i++) {
      let n = +d[d.length - 1 - i];
      if (i % 2) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
    }
    return d.length === 16 && sum % 10 === 0;
  }
  var YMD6 = "\\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])";
  var BANKS = "(?:(?:국민|신한|우리|하나|기업|부산|경남|대구|광주|전북|제주|산업|씨티|제일|아이엠|iM|KB|SC)\\s?은행|농협|NH|IBK|수협|신협|우체국|새마을금고|카카오뱅크|케이뱅크|토스뱅크|저축은행)";
  var ACCT = "(\\d{2,6}(?:-\\d{2,8}){1,4}|\\d{10,14})(?!\\d)";
  // lv 2 = 꼭 지워야 하는 것(빨강), 1 = 확인할 것
  var PRIV_RULES = [
    { k: "주민등록번호", lv: 2, re: new RegExp("(?<!\\d)" + YMD6 + "\\s?[-–]\\s?[1-4]\\d{6}(?!\\d)", "g") },
    { k: "외국인등록번호", lv: 2, re: new RegExp("(?<!\\d)" + YMD6 + "\\s?[-–]\\s?[5-8]\\d{6}(?!\\d)", "g") },
    { k: "계좌번호", lv: 1, grp: true, re: new RegExp(BANKS + "[^\\n\\d]{0,12}?" + ACCT + "|계좌(?:번호)?[^\\n\\d]{0,10}?" + ACCT, "g") },
    { k: "주민등록번호(붙여 쓴 꼴)", lv: 1, re: new RegExp("(?<![\\d.,-])" + YMD6 + "[1-8]\\d{6}(?![\\d.,-])", "g") },
    { k: "휴대전화", lv: 1, re: /(?<!\d)01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}(?!\d)/g },
    { k: "전자우편", lv: 1, re: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g },
    { k: "카드번호", lv: 1, ok: luhnOk, re: /(?<!\d)(?:\d{4}[-\s]){3}\d{4}(?!\d)/g },
    { k: "운전면허번호", lv: 1, re: /(?<!\d)\d{2}-\d{2}-\d{6}-\d{2}(?!\d)/g },
    { k: "생년월일", lv: 1, re: /(?:19|20)\d{2}\.\s?\d{1,2}\.\s?\d{1,2}\.?\s?생|(?:19|20)\d{2}년\s?\d{1,2}월\s?\d{1,2}일\s?생|생년월일\s*[:：|]?\s*(?:19|20)\d{2}\s?[.\-\/년]\s?\d{1,2}\s?[.\-\/월]\s?\d{1,2}/g },
    { k: "상세 주소", lv: 1, re: /[가-힣]{1,8}(?:로|길)\s?\d{1,4}(?:-\d{1,4})?(?:번길\s?\d{1,4})?\s?,?\s?\d{1,4}\s?(?:동|호)(?![가-힣])/g },
    { k: "학년·반과 이름", lv: 1, re: /\d\s?학년\s?\d{1,2}\s?반\s?(?:\d{1,2}\s?번\s?)?(?!학생|담임|교사|전체|대상|모두)[가-힣]{2,4}(?=[\s,)(|]|$)/gm }
  ];
  function maskHit(k, s) {
    if (k === "전자우편") {
      const i = s.indexOf("@"), keep = Math.min(2, i);
      return s.slice(0, keep) + "●".repeat(i - keep) + s.slice(i);
    }
    if (/주민|외국인/.test(k)) return s.replace(/\d{6}$/, "●●●●●●");
    if (k === "학년·반과 이름") return s.replace(/([가-힣])([가-힣]{1,3})$/, (m, a, b) => a + "○".repeat(b.length));
    const total = s.replace(/\D/g, "").length, keep = Math.ceil(total * 0.4);
    let seen = 0;
    return s.replace(/\d/g, (d) => seen++ < keep ? d : "●");
  }
  // 글 한 덩이에서 찾기 → [{ k, lv, show(가린 앞뒤 글) }]
  function privFind(text2) {
    const out = [];
    for (const rule of PRIV_RULES) {
      rule.re.lastIndex = 0;
      for (const m of text2.matchAll(rule.re)) {
        let s = m[0], at = m.index;
        if (rule.grp) {
          const g = m[1] || m[2];
          if (!g || /^0\d{1,2}-\d{3,4}-\d{4}$/.test(g)) continue;
          at += s.lastIndexOf(g);
          s = g;
        }
        if (rule.ok && !rule.ok(s)) continue;
        if (out.some((o) => at < o.at + o.len && o.at < at + s.length)) continue;
        out.push({ k: rule.k, lv: rule.lv, at, len: s.length, s });
      }
    }
    out.sort((a, b) => a.at - b.at);
    // 찾은 곳을 모두 가린 글을 만든 뒤, 거기서 앞뒤 글을 잘라 보여 줍니다
    let mt = text2;
    for (const o of out) mt = mt.slice(0, o.at) + maskHit(o.k, o.s).padEnd(o.len, "●").slice(0, o.len) + mt.slice(o.at + o.len);
    for (const o of out) {
      const ls = mt.lastIndexOf("\n", o.at - 1) + 1;
      let le = mt.indexOf("\n", o.at + o.len);
      if (le < 0) le = mt.length;
      const pre = mt.slice(Math.max(ls, o.at - 14), o.at), post = mt.slice(o.at + o.len, Math.min(le, o.at + o.len + 14));
      o.show = (pre.replace(/\s+/g, " ") + "【" + mt.slice(o.at, o.at + o.len) + "】" + post.replace(/\s+/g, " ")).trim();
      delete o.s;
    }
    return out;
  }
  // 파일 하나를 글 덩이들로: [{ loc(어디), text }]
  async function privUnits(f, helperOn) {
    const e = extOf(f.name);
    if (e === "pdf") {
      const lib = await pdfjs();
      let pdf;
      try {
        pdf = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
      } catch (er) {
        throw new Error(er && er.name === "PasswordException" ? "암호가 걸려 있어 열지 못했어요" : "PDF를 열지 못했어요");
      }
      const units = [];
      let chars = 0;
      for (let p = 1; p <= pdf.numPages; p++) {
        const tc = await (await pdf.getPage(p)).getTextContent();
        const tx = tc.items.map((it) => (it.str || "") + (it.hasEOL ? "\n" : "")).join("");
        chars += tx.replace(/\s/g, "").length;
        units.push({ loc: p + "쪽", text: tx });
      }
      if (pdf.numPages && chars < pdf.numPages * 8) throw new Error("글자가 없는 PDF예요(스캔한 문서로 보여요) — 사진 속 글자는 점검하지 못합니다");
      return units;
    }
    if (e === "xlsx" || e === "xlsm" || e === "csv") {
      const t2 = await loadTable(f);
      const units = [];
      for (let i = 0; i < t2.sheets.length; i++) for (const r of await t2.rows(i)) {
        const tx = Array.from(r.cells, (c) => c && c.t === "n" && /^1[016789]\d{7,8}$/.test(String(c.v)) ? "0" + c.v : cellText(c).replace(/\s+/g, " ").trim()).filter(Boolean).join(" | ");
        if (tx) units.push({ loc: (t2.sheets.length > 1 ? t2.sheets[i].name + " " : "") + r.n + "행", text: tx });
      }
      return units;
    }
    if (e === "hwpx") return [{ loc: "", text: await hwpxText(await f.arrayBuffer()) }];
    if (e === "docx") return [{ loc: "", text: await docxText(await f.arrayBuffer()) }];
    if (e === "txt") return [{ loc: "", text: decodeBytes(await f.arrayBuffer()) }];
    if (e === "hwp") {
      if (!helperOn) throw new Error("HWP는 AD 도우미가 켜져 있어야 점검할 수 있어요");
      return [{ loc: "", text: await text(f) }];
    }
    throw new Error("이 형식은 점검하지 못해요");
  }
  async function runPrivacy(files2, note = () => {
  }) {
    const helperOn = !!await ping(true);
    const results = [];
    for (let i = 0; i < files2.length; i++) {
      const f = files2[i];
      if (!canPrivScan(f)) {
        results.push({ name: f.name, skip: ftype(f) === "img" ? "사진 속 글자는 점검하지 못해요" : "이 형식은 점검하지 못해요", hits: [] });
        continue;
      }
      note("점검 중 " + (i + 1) + "/" + files2.length + " · " + f.name);
      try {
        const hits = [];
        for (const u of await privUnits(f, helperOn)) for (const x of privFind(u.text)) hits.push({ k: x.k, lv: x.lv, loc: u.loc, show: x.show });
        results.push({ name: f.name, hits });
      } catch (e) {
        results.push({ name: f.name, skip: e.message || String(e), hits: [] });
      }
    }
    note("");
    const total = results.reduce((n, r) => n + r.hits.length, 0);
    const kinds = /* @__PURE__ */ new Map();
    for (const r of results) for (const x of r.hits) kinds.set(x.k, (kinds.get(x.k) || 0) + 1);
    const red = results.some((r) => r.hits.some((x) => x.lv === 2));
    const scanned = results.filter((r) => !r.skip).length;
    const body = h('<div class="pv2"></div>');
    body.appendChild(h(total ? '<div class="pv2-top ' + (red ? "bad" : "warn") + '"><b>' + (red ? "⛔" : "⚠") + " 파일 " + results.filter((r) => r.hits.length).length + "개에서 개인정보로 보이는 곳 " + total + '곳</b><div class="pv2-kinds">' + [...kinds].sort((a, b) => /^(주민|외국인)등록번호$/.test(b[0]) - /^(주민|외국인)등록번호$/.test(a[0]) || b[1] - a[1]).map(([k, n]) => '<span class="pv2-kind' + (/^(주민|외국인)등록번호$/.test(k) ? " red" : "") + '">' + esc(k) + " " + n + "</span>").join("") + "</div></div>" : '<div class="pv2-top ok"><b>' + (scanned ? "✅ 점검한 파일 " + scanned + "개에서 개인정보로 보이는 내용을 찾지 못했습니다" : "점검할 수 있는 파일이 없었습니다") + "</b></div>"));
    for (const r of results) {
      const d = h('<details class="pv2-file"' + (r.hits.length ? " open" : "") + '><summary><span class="fname"></span><span class="pv2-cnt"></span></summary><div class="pv2-list"></div></details>');
      $(".fname", d).textContent = r.name;
      const cnt = $(".pv2-cnt", d);
      cnt.textContent = r.skip ? r.skip : r.hits.length ? r.hits.length + "곳" : "없음";
      cnt.className = "pv2-cnt " + (r.skip ? "skip" : r.hits.length ? "hit" : "none");
      const list2 = $(".pv2-list", d);
      const by = /* @__PURE__ */ new Map();
      for (const x of r.hits) (by.get(x.k) || by.set(x.k, []).get(x.k)).push(x);
      for (const [k, arr] of by) {
        list2.appendChild(h('<p class="pv2-k' + (arr[0].lv === 2 ? " red" : "") + '">' + esc(k) + " " + arr.length + "곳</p>"));
        for (const x of arr.slice(0, 30)) {
          const row2 = h('<div class="pv2-hit"><span class="pv2-loc"></span><span class="pv2-show"></span></div>');
          $(".pv2-loc", row2).textContent = x.loc;
          $(".pv2-show", row2).textContent = x.show;
          list2.appendChild(row2);
        }
        if (arr.length > 30) list2.appendChild(h('<p class="muted small">외 ' + (arr.length - 30) + "곳</p>"));
      }
      body.appendChild(d);
    }
    body.appendChild(h('<p class="muted small">찾기만 합니다 — 지우거나 가리지는 않아요. 이름만 적힌 명단, 스캔한 문서·사진 속 글자는 찾지 못합니다. 파일은 이 PC 밖으로 나가지 않고, 화면에는 가운데를 가려서 보여 줍니다.</p>'));
    const asText = () => ["개인정보 점검 결과 (" + todayStr() + ")"].concat(results.map((r) => "· " + r.name + ": " + (r.skip ? r.skip : r.hits.length ? [...new Set(r.hits.map((x) => x.k))].map((k) => k + " " + r.hits.filter((x) => x.k === k).length + "곳").join(", ") : "없음")).concat(results.flatMap((r) => r.hits.map((x) => "  - " + r.name + (x.loc ? " " + x.loc : "") + " [" + x.k + "] " + x.show)))).join("\n");
    return openModal({
      title: "🔎 보내기 전 개인정보 점검",
      body,
      wide: true,
      focus: false,
      buttons: [{ label: "결과 복사", onClick: async () => {
        await copyText(asText());
        toast("점검 결과를 복사했어요(가린 채로).");
        return false;
      } }, { label: "닫기", kind: "primary", value: null }]
    });
  }
  // ───────────────────────────────────────────── ④ 사진대지
  var PS_FONT = '"Malgun Gothic","맑은 고딕","Noto Sans KR","Noto Sans CJK KR",sans-serif';
  var CAMERA_NAME = /^(?:IMG|DSC|DSCN|DSCF|PXL|MVIMG|KakaoTalk|Screenshot|스크린샷|캡처|photo|image|사진|P\d|[\d\s._()-]+$)/i;
  var photoCaption = (name) => CAMERA_NAME.test(baseName(name)) ? "" : baseName(name).replace(/_/g, " ").trim();
  async function photoCanvas(file, max = 1200) {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(bmp.width * k));
    cv.height = Math.max(1, Math.round(bmp.height * k));
    const cx = cv.getContext("2d");
    cx.fillStyle = "#fff";
    cx.fillRect(0, 0, cv.width, cv.height);
    cx.drawImage(bmp, 0, 0, cv.width, cv.height);
    bmp.close && bmp.close();
    return cv;
  }
  function fitText(cx, s, maxW, size, min, weight) {
    let fs = size;
    for (; fs > min; fs -= 2) {
      cx.font = weight + " " + fs + "px " + PS_FONT;
      if (cx.measureText(s).width <= maxW) return s;
    }
    cx.font = weight + " " + min + "px " + PS_FONT;
    let t2 = s;
    while (t2.length > 1 && cx.measureText(t2 + "…").width > maxW) t2 = t2.slice(0, -1);
    return t2 === s ? s : t2 + "…";
  }
  // A4 세로 한 쪽(150dpi)을 그립니다. items: [{ cv, cap }]
  function drawPhotoPage(cv, items, o, pageNo, pages) {
    const W = 1240, H = 1754, M = 76;
    cv.width = W;
    cv.height = H;
    const cx = cv.getContext("2d");
    cx.fillStyle = "#fff";
    cx.fillRect(0, 0, W, H);
    let top = M;
    if (o.title) {
      cx.fillStyle = "#111827";
      cx.textAlign = "center";
      cx.textBaseline = "middle";
      const t2 = fitText(cx, o.title, W - M * 2, 42, 24, "700");
      cx.fillText(t2, W / 2, M + 24);
      cx.fillStyle = "#111827";
      cx.fillRect(M, M + 62, W - M * 2, 3);
      top = M + 92;
    }
    const cols = o.per === 2 ? 1 : 2, rows = o.per === 6 ? 3 : 2;
    const gap = 26, foot = pages > 1 ? 44 : 0;
    const cw = (W - M * 2 - gap * (cols - 1)) / cols, ch = (H - top - M - foot - gap * (rows - 1)) / rows;
    const capH = o.capOn ? 52 : 0;
    items.forEach((it, i) => {
      const x = M + i % cols * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap), bh = ch - capH;
      const iw = it.cv.width, ih = it.cv.height;
      cx.save();
      cx.beginPath();
      cx.rect(x, y, cw, bh);
      cx.clip();
      if (o.fit === "cover") {
        const k = Math.max(cw / iw, bh / ih);
        cx.drawImage(it.cv, x + (cw - iw * k) / 2, y + (bh - ih * k) / 2, iw * k, ih * k);
      } else {
        cx.fillStyle = "#f3f4f6";
        cx.fillRect(x, y, cw, bh);
        const k = Math.min((cw - 12) / iw, (bh - 12) / ih);
        cx.drawImage(it.cv, x + (cw - iw * k) / 2, y + (bh - ih * k) / 2, iw * k, ih * k);
      }
      cx.restore();
      cx.strokeStyle = "#9ca3af";
      cx.lineWidth = 2;
      cx.strokeRect(x, y, cw, ch);
      if (o.capOn) {
        cx.beginPath();
        cx.moveTo(x, y + bh);
        cx.lineTo(x + cw, y + bh);
        cx.stroke();
        if (it.cap) {
          cx.fillStyle = "#111827";
          cx.textAlign = "center";
          cx.textBaseline = "middle";
          cx.fillText(fitText(cx, it.cap, cw - 28, 26, 18, "500"), x + cw / 2, y + bh + capH / 2 + 1);
        }
      }
    });
    if (pages > 1) {
      cx.fillStyle = "#6b7280";
      cx.textAlign = "center";
      cx.textBaseline = "middle";
      cx.font = "500 20px " + PS_FONT;
      cx.fillText(pageNo + " / " + pages, W / 2, H - M + 6);
    }
  }
  async function openPhotoSheet(files2) {
    if (!files2.length) return;
    const coll2 = new Intl.Collator("ko", { numeric: true });
    const items = files2.slice().sort((a, b) => coll2.compare(a.name, b.name)).map((f) => ({ file: f, cap: photoCaption(f.name), cv: null }));
    const o = { per: 4, title: "", capOn: true, fit: "contain" };
    let page = 0;
    const body = h(`<div class="ps">
      <div class="ps-left">
        <label class="lbl">제목 <small class="muted">비우면 제목 없이</small></label><input class="inp" data-title placeholder="예) 2026 학교체육 담당자 협의회">
        <div class="row gap wrap ps-opt">
          <label class="row gap">한 쪽에 <select class="inp sm" data-per><option value="2">2장</option><option value="4" selected>4장</option><option value="6">6장</option></select></label>
          <label class="row gap"><select class="inp sm" data-fit><option value="contain">사진 안 자름</option><option value="cover">칸 채우기(가장자리 잘림)</option></select></label>
          <label class="row gap"><input type="checkbox" data-cap checked> 사진 설명</label>
        </div>
        <div class="ps-list" data-list></div>
      </div>
      <div class="ps-right"><canvas class="ps-canvas"></canvas>
        <div class="row gap ps-nav"><button class="btn sm" data-prev>◀</button><span data-pg class="muted small"></span><button class="btn sm" data-next>▶</button></div>
        <p class="muted small" data-note></p></div>
    </div>`);
    const cvEl = $(".ps-canvas", body), noteEl = $("[data-note]", body);
    const pages = () => Math.max(1, Math.ceil(items.length / o.per));
    const ready = async (list2) => {
      for (const it of list2) {
        if (!it.p) it.p = photoCanvas(it.file).then((cv) => {
          it.cv = cv;
        }, () => {
          it.bad = true;
        });
        await it.p;
      }
      const bad = items.filter((it) => it.bad);
      if (bad.length) {
        bad.forEach((it) => items.splice(items.indexOf(it), 1));
        toast("열지 못한 사진 " + bad.length + "장은 뺐어요.", 4e3);
        drawList();
        later();
      }
    };
    let seq2 = 0;
    const drawPage = async () => {
      const my = ++seq2;
      let slice;
      for (; ; ) {
        page = Math.max(0, Math.min(page, pages() - 1));
        slice = items.slice(page * o.per, page * o.per + o.per);
        if (slice.every((it) => it.cv)) break;
        await ready(slice);
      }
      if (my !== seq2) return;
      drawPhotoPage(cvEl, slice, o, page + 1, pages());
      $("[data-pg]", body).textContent = page + 1 + " / " + pages() + "쪽 · 사진 " + items.length + "장";
      $("[data-prev]", body).disabled = page <= 0;
      $("[data-next]", body).disabled = page >= pages() - 1;
    };
    const drawList = () => {
      const box = $("[data-list]", body);
      box.innerHTML = "";
      items.forEach((it, i) => {
        const row2 = h('<div class="ps-row"><span class="ps-no">' + (i + 1) + '</span><input class="inp sm" placeholder="설명 없음"><button class="icon-btn" data-up title="위로">▲</button><button class="icon-btn" data-dn title="아래로">▼</button><button class="icon-btn" data-rm title="빼기">✕</button></div>');
        const inp = $("input", row2);
        inp.value = it.cap;
        inp.title = it.file.name;
        inp.oninput = () => {
          it.cap = inp.value;
          later();
        };
        inp.onfocus = () => {
          const p = Math.floor(i / o.per);
          if (p !== page) {
            page = p;
            drawPage();
          }
        };
        $("[data-up]", row2).onclick = () => {
          if (i > 0) {
            [items[i - 1], items[i]] = [items[i], items[i - 1]];
            drawList();
            drawPage();
          }
        };
        $("[data-dn]", row2).onclick = () => {
          if (i < items.length - 1) {
            [items[i + 1], items[i]] = [items[i], items[i + 1]];
            drawList();
            drawPage();
          }
        };
        $("[data-rm]", row2).onclick = () => {
          if (items.length <= 1) return;
          items.splice(i, 1);
          drawList();
          drawPage();
        };
        box.appendChild(row2);
      });
    };
    const later = debounce(drawPage, 200);
    $("[data-title]", body).oninput = (e) => {
      o.title = e.target.value.trim();
      later();
    };
    $("[data-per]", body).onchange = (e) => {
      o.per = +e.target.value;
      page = 0;
      drawPage();
    };
    $("[data-fit]", body).onchange = (e) => {
      o.fit = e.target.value;
      drawPage();
    };
    $("[data-cap]", body).onchange = (e) => {
      o.capOn = e.target.checked;
      drawPage();
    };
    $("[data-prev]", body).onclick = () => {
      page = Math.max(0, page - 1);
      drawPage();
    };
    $("[data-next]", body).onclick = () => {
      page = Math.min(pages() - 1, page + 1);
      drawPage();
    };
    drawList();
    drawPage().then(() => ready(items.slice()));
    const render = async (fn) => {
      await ready(items.slice());
      const n = pages(), cv = document.createElement("canvas");
      for (let p = 0; p < n; p++) {
        noteEl.textContent = "만드는 중 " + (p + 1) + "/" + n + "쪽";
        drawPhotoPage(cv, items.slice(p * o.per, p * o.per + o.per), o, p + 1, n);
        await fn(await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.9)), p);
      }
      noteEl.textContent = "";
    };
    const stem = () => safeName("사진대지_" + (o.title || todayStr().replace(/-/g, "")));
    return openModal({
      title: "📸 사진대지 만들기",
      body,
      wide: true,
      focus: false,
      buttons: [{ label: "닫기", value: null }, { label: "쪽마다 이미지로", onClick: async () => {
        const outs = [];
        await render(async (blob, p) => outs.push({ blob, name: stem() + "_" + String(p + 1).padStart(2, "0") + ".jpg" }));
        await outputs(outs);
        toast("이미지 " + outs.length + "장을 저장했어요.");
        return false;
      } }, { label: "PDF로 저장", kind: "primary", onClick: async () => {
        const { PDFDocument } = window.PDFLib;
        const doc = await PDFDocument.create();
        await render(async (blob) => {
          const img2 = await doc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
          doc.addPage([595.28, 841.89]).drawImage(img2, { x: 0, y: 0, width: 595.28, height: 841.89 });
        });
        download(new Blob([await doc.save()], { type: "application/pdf" }), stem() + ".pdf");
        toast("사진대지 PDF를 저장했어요.");
        return false;
      } }]
    });
  }
  // ───────────────────────────────────────────── ⑤ PDF → 이미지
  async function pdfToImages(file, o, note = () => {
  }) {
    const lib = await pdfjs();
    let pdf;
    try {
      pdf = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    } catch (e) {
      throw new Error(file.name + ": " + (e && e.name === "PasswordException" ? "암호가 걸려 있어 열지 못했어요" : "PDF를 열지 못했어요"));
    }
    const n = pdf.numPages, list2 = [];
    if (o.ranges && o.ranges.trim()) {
      const rs = parseRanges(o.ranges, n);
      if (!rs.length) throw new Error("쪽 범위를 알아보지 못했어요. 예) 1-3, 5");
      for (const [a, b] of rs) for (let i = a; i <= b; i++) if (!list2.includes(i)) list2.push(i);
    } else for (let i = 1; i <= n; i++) list2.push(i);
    const w = Math.max(2, String(n).length), outs = [];
    for (const p of list2) {
      note(file.name + " · " + (outs.length + 1) + "/" + list2.length + "쪽");
      const pg = await pdf.getPage(p);
      const v1 = pg.getViewport({ scale: 1 });
      let sc = o.dpi / 72;
      const longest = Math.max(v1.width, v1.height) * sc;
      if (longest > 5e3) sc *= 5e3 / longest;
      const vp = pg.getViewport({ scale: sc });
      const cv = document.createElement("canvas");
      cv.width = Math.round(vp.width);
      cv.height = Math.round(vp.height);
      const cx = cv.getContext("2d");
      cx.fillStyle = "#fff";
      cx.fillRect(0, 0, cv.width, cv.height);
      await pg.render({ canvasContext: cx, viewport: vp }).promise;
      const blob = await new Promise((r) => cv.toBlob(r, o.type === "png" ? "image/png" : "image/jpeg", 0.92));
      outs.push({ blob, name: baseName(file.name) + "_" + String(p).padStart(w, "0") + (o.type === "png" ? ".png" : ".jpg") });
      cv.width = cv.height = 0;
    }
    return outs;
  }
  async function openPdfToImg(files2) {
    if (!files2.length) return;
    const one = files2.length === 1;
    const body = h(`<div class="p2i">
      <p class="muted small">PDF ${files2.length}개 — 쪽마다 이미지 한 장으로 뽑습니다. 4장 이상이면 zip 하나로 받습니다.</p>
      <div class="row gap wrap">
        <label class="row gap">형식 <select class="inp sm" data-type><option value="jpg">JPG (작게)</option><option value="png">PNG (글자 또렷)</option></select></label>
        <label class="row gap">선명도 <select class="inp sm" data-dpi><option value="100">보통</option><option value="150" selected>좋음</option><option value="200">아주 좋음</option></select></label>
      </div>
      ${one ? '<label class="lbl">쪽 범위 <small class="muted">비우면 전체 · 예) 1-3, 5</small></label><input class="inp" data-range style="width:100%">' : ""}
      <p class="prog muted" data-note></p>
    </div>`);
    return openModal({
      title: "🌄 PDF → 이미지",
      body,
      focus: false,
      buttons: [{ label: "닫기", value: null }, { label: "이미지로 뽑기", kind: "primary", onClick: async (b) => {
        const noteEl = $("[data-note]", b);
        const o = { type: $("[data-type]", b).value, dpi: +$("[data-dpi]", b).value, ranges: one ? $("[data-range]", b).value : "" };
        const outs = [], fails = [];
        for (const f of files2) {
          try {
            outs.push(...await pdfToImages(f, o, (m) => {
              noteEl.textContent = m;
            }));
          } catch (e) {
            fails.push(e.message || String(e));
          }
        }
        noteEl.textContent = (outs.length ? "✅ 이미지 " + outs.length + "장" + (outs.length > 3 ? " (zip 하나로 받습니다)" : "") : "") + (fails.length ? "\n⚠ " + fails.join("\n⚠ ") : "");
        if (outs.length) await outputs(outs);
        return false;
      } }]
    });
  }
  // ───────────────────────────────────────────── ⑥ 붙임 목록
  // 파일 이름 → 문서 이름: 확장자·앞 번호·'붙임1_'·끝의 (1)·최종 따위를 뗍니다
  function attachName(name) {
    let s = baseName(name).trim().replace(/^(?:붙임|첨부|별첨)(?:\s*\d+\s*[._)\-:]?\s*|\s*[._)\-:]\s*|\s+)/, "").replace(/^\(?\d{1,2}\)?[._)\-]\s*|^0\d\s+/, "");
    s = s.replace(/_/g, " ").replace(/\s+/g, " ").trim();
    s = s.replace(/\s*\(\d+\)$/, "").replace(/[\s\-]*\(?(?:최종본?|수정본|진짜최종|final)\)?\d*$/i, "").trim();
    return s || baseName(name);
  }
  function attachText(list2) {
    const L2 = list2.filter((x) => x.name.trim());
    if (!L2.length) return "";
    if (L2.length === 1) return "붙임  " + L2[0].name.trim() + " " + (L2[0].n || 1) + "부.  끝.";
    return L2.map((x, i) => (i ? "      " : "붙임  ") + (i + 1) + ". " + x.name.trim() + " " + (x.n || 1) + "부." + (i === L2.length - 1 ? "  끝." : "")).join("\n");
  }
  async function openAttachList(files2) {
    const list2 = files2.map((f) => ({ name: attachName(f.name), n: 1 }));
    const body = h(`<div class="al">
      <p class="muted small">파일 이름을 문서 이름으로 다듬었습니다. 고칠 곳만 고치고 복사해서 공문 끝에 붙이세요.</p>
      <div class="al-list" data-list></div>
      <pre class="al-out" data-out></pre>
    </div>`);
    const out = $("[data-out]", body);
    const show = () => {
      out.textContent = attachText(list2);
    };
    const draw = () => {
      const box = $("[data-list]", body);
      box.innerHTML = "";
      list2.forEach((x, i) => {
        const row2 = h('<div class="al-row"><span class="al-no">' + (i + 1) + '</span><input class="inp sm" data-n><input class="inp sm al-cnt" type="number" min="1" max="99" title="부수"><span class="muted small">부</span><button class="icon-btn" data-up title="위로">▲</button><button class="icon-btn" data-dn title="아래로">▼</button><button class="icon-btn" data-rm title="빼기">✕</button></div>');
        const nm = $("[data-n]", row2), cnt = $(".al-cnt", row2);
        nm.value = x.name;
        cnt.value = x.n;
        nm.oninput = () => {
          x.name = nm.value;
          show();
        };
        cnt.oninput = () => {
          x.n = Math.max(1, Math.min(99, +cnt.value || 1));
          show();
        };
        $("[data-up]", row2).onclick = () => {
          if (i > 0) {
            [list2[i - 1], list2[i]] = [list2[i], list2[i - 1]];
            draw();
          }
        };
        $("[data-dn]", row2).onclick = () => {
          if (i < list2.length - 1) {
            [list2[i + 1], list2[i]] = [list2[i], list2[i + 1]];
            draw();
          }
        };
        $("[data-rm]", row2).onclick = () => {
          list2.splice(i, 1);
          draw();
        };
        box.appendChild(row2);
      });
      show();
    };
    draw();
    return openModal({
      title: "🧾 붙임 목록 만들기",
      body,
      focus: false,
      buttons: [{ label: "닫기", value: null }, { label: "공문 작성으로 보내기", onClick: async () => {
        const L2 = list2.filter((x) => x.name.trim());
        if (!L2.length || !hooks.attachToGongmun) return false;
        closeModals();
        await hooks.attachToGongmun("붙임: " + L2.map((x, i) => (L2.length > 1 ? i + 1 + ". " : "") + x.name.trim() + " " + (x.n || 1) + "부").join(", "));
        toast("공문 작성 ③ 담을 내용에 붙임을 넣었어요.", 4e3);
      } }, { label: "복사", kind: "primary", onClick: async () => {
        const t2 = attachText(list2);
        if (!t2) return false;
        await copyRich(t2);
        toast("붙임 목록을 복사했어요.");
        return false;
      } }]
    });
  }
  // ───────────────────────────────────────────── ⑦ PDF 암호 걸기·풀기 (AD 도우미)
  async function pdfLockCall(file, pw, mode) {
    const id = await upload(file);
    const r = await fetch(base() + "/pdflock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, pw, mode }) });
    if (!r.ok) throw await err(r);
    return { blob: await r.blob(), name: outName(r, baseName(file.name) + (mode === "lock" ? "_암호" : "_암호해제") + ".pdf"), weak: r.headers.get("X-Weak") === "1" };
  }
  function makePassword(n = 10) {
    const A = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
    const u = new Uint32Array(n);
    crypto.getRandomValues(u);
    return Array.from(u, (x) => A[x % A.length]).join("");
  }
  async function isLockedPdf(file) {
    try {
      await window.PDFLib.PDFDocument.load(await file.arrayBuffer());
      return false;
    } catch (e) {
      return /encrypt/i.test(String(e && e.message));
    }
  }
  async function openPdfLock(files2) {
    if (!files2.length) return;
    const info = await ping(true);
    if (!info) {
      toast("PDF 암호는 AD 도우미가 켜져 있어야 해요.", 5e3);
      return;
    }
    if (!info.pdflock) {
      toast("AD 도우미가 예전 버전이에요(지금 v" + info.version + "). 잠시 뒤 저절로 새 버전이 되고, 급하면 파일 도구 아래 [AD 도우미 받기]로 다시 받아 주세요.", 8e3);
      return;
    }
    let locked = 0;
    for (const f of files2) if (await isLockedPdf(f)) locked++;
    let mode = locked === files2.length ? "unlock" : "lock";
    const body = h(`<div class="pl">
      <div class="seg" data-mode><button data-m="lock">🔒 암호 걸기</button><button data-m="unlock">🔓 암호 풀기</button></div>
      <p class="muted small" data-info></p>
      <label class="lbl">암호</label>
      <div class="row gap"><input class="inp grow" data-pw autocomplete="off" spellcheck="false"><button class="btn" data-gen>자동 만들기</button></div>
      <p class="prog muted" data-note></p>
      <div class="pl-done" data-done hidden></div>
    </div>`);
    const pw = $("[data-pw]", body), noteEl = $("[data-note]", body), doneEl = $("[data-done]", body);
    const drawMode = () => {
      $$("[data-m]", body).forEach((b) => b.classList.toggle("on", b.dataset.m === mode));
      $("[data-gen]", body).hidden = mode !== "lock";
      $("[data-info]", body).textContent = mode === "lock" ? "PDF " + files2.length + "개에 여는 암호를 겁니다(AES-256). 내 PC의 AD 도우미가 처리하고, 암호는 어디에도 저장하지 않습니다." + (locked ? " 이미 암호가 걸린 파일 " + locked + "개는 건너뜁니다." : "") : "암호를 아는 PDF의 암호를 없앤 사본을 만듭니다.";
      pw.placeholder = mode === "lock" ? "8자 이상을 권합니다" : "걸려 있는 암호";
    };
    $$("[data-m]", body).forEach((b) => b.onclick = () => {
      mode = b.dataset.m;
      drawMode();
    });
    $("[data-gen]", body).onclick = () => {
      pw.value = makePassword();
      pw.select();
    };
    drawMode();
    return openModal({
      title: "🔒 PDF 암호 걸기·풀기",
      body,
      buttons: [{ label: "닫기", value: null }, { label: "실행", kind: "primary", onClick: async () => {
        const p = pw.value;
        if (mode === "lock" && p.length < 4) {
          toast("암호를 4자 이상 넣어 주세요.");
          return false;
        }
        if (mode === "unlock" && !p) {
          toast("걸려 있는 암호를 넣어 주세요.");
          return false;
        }
        const outs = [], lines2 = [];
        let weak = false;
        for (let i = 0; i < files2.length; i++) {
          const f = files2[i];
          noteEl.textContent = (mode === "lock" ? "암호 거는 중 " : "암호 푸는 중 ") + (i + 1) + "/" + files2.length + " · " + f.name;
          try {
            const r = await pdfLockCall(f, p, mode);
            weak = weak || r.weak;
            outs.push(r);
            lines2.push("✅ " + f.name + " → " + r.name);
          } catch (e) {
            lines2.push("⚠ " + f.name + ": " + String(e.message || e).replace(/^한글 도우미 오류: /, ""));
          }
        }
        noteEl.textContent = lines2.join("\n");
        if (outs.length) {
          await outputs(outs);
          if (mode === "lock") {
            doneEl.hidden = false;
            doneEl.innerHTML = '<b>암호</b><code></code><button class="btn sm">복사</button><p class="muted small">암호는 파일과 다른 길(메신저·전화)로 알려 주세요. 이 창을 닫으면 다시 볼 수 없습니다.' + (weak ? " 이 PC의 도우미에 최신 암호 도구가 없어 옛 방식(RC4)으로 걸었습니다." : "") + "</p>";
            $("code", doneEl).textContent = p;
            $("button", doneEl).onclick = async () => {
              await copyText(p);
              toast("암호를 복사했어요.");
            };
          }
        }
        return false;
      } }]
    });
  }
  // ───────────────────────────────────────────── 파일 도구 화면의 도구 단추: 누르면 파일부터 고릅니다
  var TOOL_HINT = {
    xlsMerge: "엑셀(.xlsx)·CSV 파일을 2개 이상 골라 주세요.",
    toCollect: "진행 중인 취합이 없어요. [제출·취합 현황]에서 새 취합을 먼저 만들어 주세요.",
    privacy: "한글·PDF·엑셀·워드 파일을 골라 주세요.",
    photoSheet: "사진 파일을 골라 주세요.",
    pdfToImg: "PDF 파일을 골라 주세요.",
    pdfLock: "PDF 파일을 골라 주세요.",
    pdfEdit: "PDF 파일을 하나만 골라 주세요."
  };
  function wireTools(el) {
    $$("[data-tool]", el).forEach((b) => b.onclick = async () => {
      const key = b.dataset.tool;
      if (key === "toCollect" && !liveCollects().length) {
        toast(TOOL_HINT.toCollect, 5e3);
        return;
      }
      const f = await pickFiles(b.dataset.accept || "");
      if (!f.length) return;
      const ok = !key || actionsFor(f).some((a) => a.key === key);
      if (!ok) toast(TOOL_HINT[key] || "고른 파일로는 이 작업을 할 수 없어요.", 5e3);
      openFileActions(f, ok ? key : "");
    });
  }

  // js/app.js
  init_util();
  // ===== 작년 업무 참고: 한 해 업무를 엑셀로 받아 두었다가, 다음 해에 불러와 '올해도 있는 일 / 아직 없는 일'을 비교 =====
  var LY_KIND = { 마감: "deadlines", 일정: "schedules", 업무: "tasks" };
  var LY_HEAD = ["구분", "날짜", "끝 날짜", "시간", "제목", "장소", "제출·담당", "반복", "상태", "완료일", "메모"];
  // 제목 비교용: 연도·회차·괄호 말머리·띄어쓰기·문장부호를 떼고 비교
  function lyNorm(t2) {
    return String(t2 || "").replace(/\d{1,2}\s*:\s*\d{2}/g, "").replace(/까지|하여|주시기|바랍니다|업무\s*관리\s*시스템|으로|에서|관련|요청|안내|알림|협조|부탁/g, "").replace(/\[[^\]]{0,8}\]|\([^)]{0,6}\)/g, "").replace(/(?:19|20)\d\d\s*(?:년도?|학년도)?/g, "").replace(/제?\s*\d+\s*(?:회|차|기)/g, "").replace(/\d+\s*월|\d+\s*\.\s*\d+\s*\.?/g, "").replace(/[\s\-_·,.:;!?'"“”‘’()[\]{}<>~]/g, "").toLowerCase();
  }
  var lyBgCache = /* @__PURE__ */ new Map();
  function lyBg(t2) {
    let c = lyBgCache.get(t2);
    if (c) return c;
    const s = lyNorm(t2), m = /* @__PURE__ */ new Map();
    for (let i = 0; i < s.length - 1; i++) m.set(s.slice(i, i + 2), (m.get(s.slice(i, i + 2)) || 0) + 1);
    if (lyBgCache.size > 2e4) lyBgCache.clear();
    lyBgCache.set(t2, c = { s, m, n: Math.max(0, s.length - 1) });
    return c;
  }
  function lySim(a, b) {
    const A = lyBg(String(a || "")), B = lyBg(String(b || ""));
    if (!A.s || !B.s) return 0;
    if (A.s === B.s) return 1;
    if (A.s.length >= 4 && B.s.length >= 4 && (A.s.includes(B.s) || B.s.includes(A.s))) return 0.9;
    let inter = 0;
    for (const [k, v] of A.m) inter += Math.min(v, B.m.get(k) || 0);
    const mn = Math.min(A.n, B.n), dice = A.n + B.n ? 2 * inter / (A.n + B.n) : 0;
    return Math.max(dice, mn >= 3 ? 0.85 * inter / mn : 0);   // 한쪽 제목이 길어도 핵심 낱말이 다 들어 있으면 같은 일로 봄
  }
  // 작년 날짜 → 올해 같은 날(주말·공휴일이면 그 앞 근무일, 일정은 다음 근무일)
  function lyShift(d, kind, years) {
    const x = parseDate(d);
    if (!x) return "";
    const y = new Date(x.getFullYear() + years, x.getMonth(), Math.min(x.getDate(), 28 + (x.getDate() > 28 && x.getMonth() !== 1 ? 3 : 0)));
    if (y.getMonth() !== x.getMonth()) y.setDate(0);
    return ymd(toWorkday(y, kind === "일정" ? 1 : -1));
  }
  // 제목의 연도·회차를 한 해 올림(예: 2026학년도 → 2027학년도, 제107회 → 제108회)
  function lyTitle(t2, years) {
    return String(t2 || "").replace(/((?:19|20)\d\d)(?=\s*(?:년|학년도|\.|\s|$|[^\d]))/g, (m) => String(+m + years)).replace(/제\s*(\d+)\s*회/g, (m, n) => "제" + (+n + years) + "회");
  }
  function lyThisYear() {
    return [...state.deadlines.map((x) => ["마감", x]), ...state.schedules.map((x) => ["일정", x]), ...state.tasks.map((x) => ["업무", x])].filter(([, x]) => !x.hidden || x.done);
  }
  function lyMatch(r, pool) {
    const want = parseDate(r.next);
    let best = null, bs = 0;
    for (const [k, x] of pool) {
      const d = parseDate(x.date);
      if (want && d && Math.abs(diffDays(d, want)) > 75) continue;
      const s = lySim(r.title, x.title) + (k === r.kind ? 0.05 : 0);
      if (s > bs) {
        bs = s;
        best = [k, x];
      }
    }
    return bs >= 0.58 ? best : null;
  }
  async function lyExport(year) {
    const rows = [LY_HEAD.map((v) => ({ t: "s", v }))];
    const all = [...state.deadlines.map((x) => ["마감", x]), ...state.schedules.map((x) => ["일정", x]), ...state.tasks.map((x) => ["업무", x])].filter(([, x]) => (x.date || "").slice(0, 4) === String(year) || !x.date && (x.ts || "").slice(0, 4) === String(year)).sort((a, b) => (a[1].date || "9").localeCompare(b[1].date || "9") || (a[1].time || "").localeCompare(b[1].time || ""));
    for (const [k, x] of all) rows.push([k, x.date || "", x.end_date || "", x.time || "", x.title || "", x.place || "", x.submit || "", x.repeat || "", x.done ? "완료" : "", x.doneAt ? ymd(new Date(x.doneAt)) : "", String(x.body || "").slice(0, 300)].map((v) => ({ t: "s", v: String(v) })));
    if (rows.length < 2) return toast(year + "년 업무가 없어요.");
    const blob = await buildXlsx([{ name: year + "년 업무", rows, head: 1, filter: true }]);
    download(blob, "AD 업무 기록 " + year + ".xlsx");
    toast("📥 " + year + "년 업무 " + (rows.length - 1) + "건을 엑셀로 받았어요.");
  }
  // 엑셀 머리글에서 쓸 칸 찾기. AD 엑셀, 업무관리시스템 문서 목록, 인수인계용 월별 업무표를 모두 읽음
  function lyCols(H) {
    H = H.map((v) => String(v || "").replace(/\s/g, ""));
    const col = (...res) => {
      for (const re of res) {
        const i = H.findIndex((v) => re.test(v));
        if (i >= 0) return i;
      }
      return -1;
    };
    return {
      kind: col(/^구분$/), date: col(/^(날짜|일자|일시)$/, /^(문서)?(등록|생산|기안|결재|시행|접수|발송|처리)(일자|일시|일)$/, /^(기한|마감일|제출일|시작일|행사일|추진일)/, /일자|날짜|일시/),
      month: col(/^(월|월별|시기|추진시기|추진월|추진일정)$/), end: col(/^끝날짜$|종료일/), time: col(/^시간$|시각/),
      title: col(/^(문서)?제목$|제목/, /업무명|건명|사업명|행사명/, /업무내용|주요업무|추진내용|세부내용/, /^(업무|내용|일정)$/),
      place: col(/장소/), sub: col(/^제출·담당$|제출처|제출방법/), who: col(/기안자|담당자|작성자|처리자|업무담당|^담당$/), appr: col(/결재권자|결재자|전결권자/), to: col(/수신|발신|수신처|발송처/), rep: col(/^반복$/), memo: col(/메모|비고/, /과제(카드)?명?$/)
    };
  }
  function lyDate(v) {
    v = String(v || "").trim();
    let m = v.match(/(\d{4})\s*[-./년]\s*(\d{1,2})\s*[-./월]\s*(\d{1,2})/) || v.match(/^(20\d\d)(\d\d)(\d\d)(?!\d)/);
    if (!m && (m = v.match(/^'?(\d\d)\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})/))) m[1] = "20" + m[1];
    if (m) return +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 ? m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0") : "";
    if (/^[34]\d{4}(\.\d+)?$/.test(v)) return new Date(Date.UTC(1899, 11, 30) + Math.floor(+v) * 864e5).toISOString().slice(0, 10);
    return "";
  }
  // 가져올 해에 맞춰 날짜·연도·회차를 옮김(여러 해가 섞인 목록도 각자 그 해에서 계산)
  function lyTarget(items, ty) {
    for (const x of items) {
      const n = ty - +x.date.slice(0, 4);
      x.next = lyShift(x.date, x.kind, n);
      x.nextEnd = x.end_date ? lyShift(x.end_date, x.kind, n) : "";
      x.nextTitle = lyTitle(x.title, n);
    }
  }
  async function lyImport(file) {
    const book = await readXlsx(await file.arrayBuffer());
    const now = /* @__PURE__ */ new Date(), cy = now.getFullYear(), items = [];
    const fy = +(file.name.match(/20\d\d/) || [])[0] || (now.getMonth() === 11 ? cy : cy - 1);   // 연도가 없는 월별 표일 때
    let found = false;
    for (const sheet of book.sheets.filter((x) => !x.hidden)) {
      const grid = (await sheetRows(book, sheet)).map((r) => Array.from(r.cells, (c) => cellText(c).trim()));
      let C = null, hi = -1;
      for (let i = 0; i < Math.min(grid.length, 30); i++) {
        const c = lyCols(grid[i]);
        if (c.title >= 0 && (c.date >= 0 || c.month >= 0)) {
          C = c;
          hi = i;
          break;
        }
      }
      if (!C) continue;
      found = true;
      const at = (r, i) => i >= 0 ? r[i] || "" : "";
      let lastM = "";
      for (const r of grid.slice(hi + 1)) {
        let date = lyDate(at(r, C.date)), noDay = false;
        if (!date && C.month >= 0) {
          const m = at(r, C.month).match(/(\d{1,2})\s*월|^(\d{1,2})$/);
          if (m && +(m[1] || m[2]) >= 1 && +(m[1] || m[2]) <= 12) lastM = (m[1] || m[2]).padStart(2, "0");
          if (lastM) {
            date = fy + "-" + lastM + "-01";
            noDay = true;
          }
        }
        const rawD = at(r, C.date), fr = /^[34]\d{4}\.\d+$/.test(rawD) ? Math.round(+rawD % 1 * 1440) % 1440 : -1;
        const reg = fr >= 0 ? pad(Math.floor(fr / 60)) + ":" + pad(fr % 60) : (rawD.match(/\s(\d{1,2}):(\d{2})/) || []).slice(1).map((v) => v.padStart(2, "0")).join(":");
        const cell = at(r, C.title);
        if (!cell || !date) continue;
        // 월별 표는 한 칸에 여러 줄로 적은 업무를 하나씩 나눔
        const titles = noDay ? cell.split(/\n/).map((x) => x.replace(/^[\s\-·•○◦▪*]+/, "").trim()).filter(Boolean) : [cell.replace(/\s+/g, " ")];
        for (const title of titles) {
          let kind = at(r, C.kind);
          if (!LY_KIND[kind]) kind = /회의|대회|연수|행사|설명회|협의회|평가회|시상|간담회|출장/.test(title) && !/제출|보고|신청/.test(title) ? "일정" : /제출|보고|회신|마감|신청/.test(title) ? "마감" : "업무";
          const tm = at(r, C.time).match(/^(\d{1,2}):(\d{2})/);
          items.push({ kind, date, noDay, end_date: lyDate(at(r, C.end)), time: tm ? tm[1].padStart(2, "0") + ":" + tm[2] : "", title, place: at(r, C.place), submit: at(r, C.sub), who: at(r, C.who).split(/\n/)[0], appr: at(r, C.appr).split(/\n/)[0], to: at(r, C.to).replace(/\s*\n\s*/g, ", "), reg: noDay ? "" : reg, repeat: at(r, C.rep), memo: at(r, C.memo) });
        }
      }
    }
    if (!found) throw new Error("'날짜(등록일자·시행일 등)'나 '월' 칸과 '제목(업무명)' 칸이 있는 엑셀이어야 해요.");
    if (!items.length) throw new Error("읽을 업무가 없어요(날짜·제목이 비어 있어요).");
    const years = items.map((x) => +x.date.slice(0, 4)).sort(), year = years[Math.floor(years.length / 2)];
    const shift = Math.max(1, cy + (now.getMonth() === 11 ? 1 : 0) - year);   // 12월에는 내년 준비로 봄(화면에서 바꿀 수 있음)
    items.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    items.forEach((x, i) => x.id = "ly" + i);
    // 같은 자료를 다시 넣으면 '가져옴·해당 없음' 표시를 이어받음
    const prev = new Map((state.lastYear && state.lastYear.items || []).filter((x) => x.added || x.skip).map((x) => [x.date + "|" + x.title, x]));
    for (const x of items) {
      const o = prev.get(x.date + "|" + x.title);
      if (o) {
        if (o.added) x.added = o.added;
        if (o.skip) x.skip = o.skip;
      }
    }
    lyTarget(items, year + shift);
    state.lastYear = { year, shift, file: file.name, at: Date.now(), items };
    save("lastyear");
    return state.lastYear;
  }
  function lyAdd(r) {
    const it = addItem(r.kind, { title: r.nextTitle || r.title, date: r.next, end_date: r.nextEnd || "", time: r.time || "", place: r.place || "", submit: r.submit || "", repeat: r.repeat || "", body: "(" + (r.noDay ? r.date.slice(0, 7) : r.date) + " 전임자·작년 업무 참고)" + (r.appr ? "\n결재권자: " + r.appr : "") + (r.to ? "\n수신(발신): " + r.to : "") + (r.memo ? "\n" + r.memo : "") });
    r.added = it.id;
    save("lastyear");
    return it;
  }
  // 다가오는 기간의 '작년 이맘때' 중 올해 아직 없는 것
  function lySoon(days = 21) {
    const L = state.lastYear;
    if (!L || !L.items) return [];
    const t2 = todayStr(), until = ymd(addDays(/* @__PURE__ */ new Date(), days)), pool = lyThisYear();
    return L.items.filter((r) => !r.added && !r.skip && r.next >= t2 && r.next <= until && !lyMatch(r, pool));
  }
  // 같은 달에 제목이 같은 것(기안·시행·재발송 등)은 한 줄로 묶음
  function lyGroup(list, pool) {
    const g = /* @__PURE__ */ new Map();
    for (const r of list) {
      const k = r.date.slice(0, 7) + "|" + (lyNorm(r.title) || r.title);
      if (g.has(k)) g.get(k).list.push(r);
      else g.set(k, { r, list: [r] });
    }
    return [...g.values()].map((x) => {
      const added = x.list.some((r) => r.added), skip = x.list.some((r) => r.skip), m = added ? null : lyMatch(x.r, pool);
      return { ...x, m, mon: x.r.date.slice(0, 7), st: added ? "added" : m ? "have" : skip ? "skip" : "none" };
    });
  }
  // 파일 하나 불러오기 — [불러오기] 단추와 끌어 놓기가 함께 씀
  async function lyOpen(f, el) {
    if (/\.xls$/i.test(f.name)) return toast("옛 엑셀(.xls)은 읽지 못해요. 엑셀에서 열어 '다른 이름으로 저장 → .xlsx'로 바꾼 뒤 넣어 주세요.", 6e3);
    const L = state.lastYear;
    if (L && L.items && L.items.length && L.file !== f.name && !confirm("지금 보고 있는 '" + (L.file || "작년 업무") + "' 대신 '" + f.name + "'을(를) 불러올까요?\n(이미 가져온 업무는 그대로 남아요)")) return;
    try {
      const r = await lyImport(f);
      el._ly = null;
      toast("📂 " + lySpan(r.items) + " 업무 " + r.items.length + "건을 불러왔어요.");
      renderLastYear(el);
    } catch (e) {
      toast(e.message, 5e3);
    }
  }
  function lySpan(items) {
    const d = items.map((r) => r.date).sort(), f = (v) => v.slice(0, 4) + ". " + +v.slice(5, 7) + ".";
    return f(d[0]) === f(d[d.length - 1]) ? f(d[0]) : f(d[0]) + " ~ " + f(d[d.length - 1]);
  }
  // 보여 줄 달: 한 해 자료면 1~12월, 해를 넘기면(학년도 등) 첫 달부터 실제 순서대로
  function lyMonths(items) {
    const has = [...new Set(items.map((r) => r.date.slice(0, 7)))].sort(), a = has[0], b = has[has.length - 1];
    const idx = (v) => +v.slice(0, 4) * 12 + +v.slice(5, 7) - 1, name = (n) => Math.floor(n / 12) + "-" + String(n % 12 + 1).padStart(2, "0");
    let from = idx(a), to = idx(b);
    if (a.slice(0, 4) === b.slice(0, 4)) {
      from = +a.slice(0, 4) * 12;
      to = from + 11;
    } else if (to - from < 12) {
      const mar = (a.slice(5, 7) >= "03" ? +a.slice(0, 4) : +a.slice(0, 4) - 1) * 12 + 2;   // 3월~이듬해 2월 안에 들면 학년도로 맞춤
      if (to <= mar + 11) from = mar;
      to = from + 11;
    } else if (to - from > 35) return has;
    return Array.from({ length: to - from + 1 }, (_, i) => name(from + i));
  }
  function renderLastYear(el) {
    el.innerHTML = "";
    const L = state.lastYear, now = /* @__PURE__ */ new Date(), y = now.getFullYear(), cm = now.getMonth() + 1, has = !!(L && L.items && L.items.length);
    const ty = has ? L.year + L.shift : y;
    const imp = `<button class="btn ${has ? "" : "primary"}" data-imp>📂 ${has ? "다른 엑셀 불러오기" : "전임자 업무 엑셀 불러오기"}</button>`;
    const exp = `<select class="inp sm" data-y style="width:auto">${[y, y - 1].map((v) => `<option value="${v}">${v}년</option>`).join("")}</select><button class="btn" data-exp>📥 내 업무 엑셀로 받기</button>`;
    const page = h(`<div class="page ly-page"><div class="page-head"><h2>🗂 작년 업무 참고</h2><p class="muted small">전임자(또는 내가) 작년에 <b>몇 월에 어떤 일을 했는지</b> 월별로 훑어보고, 필요한 일만 가져옵니다.</p></div>
      ${has ? `<div class="card"><div class="row between wrap gap"><div class="small"><b>${esc(L.file || "")}</b> <span class="muted">· ${lySpan(L.items)} · ${L.items.length}건 · 다른 엑셀은 이 화면에 끌어다 놓아도 돼요</span></div><div class="row gap wrap"><label class="row gap small">가져올 해 <select class="inp sm" data-ty style="width:auto">${[.../* @__PURE__ */ new Set([y, y + 1, ty])].sort().map((v) => `<option value="${v}" ${v === ty ? "selected" : ""}>${v}년</option>`).join("")}</select></label>${imp}<button class="btn ghost" data-clear>지우기</button>${exp}</div></div></div><div data-list></div>` : `<div class="drop big" data-ly-drop style="margin-bottom:14px"><span class="drop-icon">📂</span><b>전임자 업무 엑셀을 여기에 끌어다 놓으세요</b><small>누르면 파일을 고를 수 있어요</small></div><div class="card"><h3>불러올 수 있는 엑셀</h3><ul class="small ly-help"><li><b>업무관리시스템 문서 목록</b> — 제목 · 결재권자 · 등록일자 · 수신(발신)자 칸이 있는 엑셀</li><li><b>인수인계용 업무표</b> — '월'과 '업무내용' 칸이 있는 표</li><li><b>AD에서 받은 엑셀</b> — 아래 [내 업무 엑셀로 받기]로 만든 파일</li></ul><div class="row gap wrap">${imp}${exp}</div><p class="muted small">파일 내용은 이 브라우저에만 저장됩니다. 옛 형식(.xls)은 엑셀에서 .xlsx로 다시 저장해 주세요.</p></div>`}</div>`);
    el.appendChild(page);
    $("[data-exp]", page).onclick = () => lyExport($("[data-y]", page).value).catch((e) => toast("엑셀을 만들지 못했어요: " + e.message, 4e3));
    $("[data-imp]", page).onclick = async () => {
      const [f] = await pickFiles(".xlsx", false);
      if (f) lyOpen(f, el);
    };
    const dz = $("[data-ly-drop]", page);
    if (dz) dz.onclick = () => $("[data-imp]", page).click();
    if (!has) return;
    $("[data-clear]", page).onclick = () => {
      if (!confirm("불러온 작년 업무를 지울까요? (이미 가져온 업무는 그대로 남아요)")) return;
      state.lastYear = null;
      save("lastyear");
      renderLastYear(el);
    };
    $("[data-ty]", page).onchange = (e) => {
      L.shift = +e.target.value - L.year;
      lyTarget(L.items, +e.target.value);
      save("lastyear");
      renderLastYear(el);
    };
    const ms = new Set(L.items.map((r) => r.date.slice(0, 7)));
    const V = el._ly = el._ly || { mon: [...ms].sort((a, b) => (+a.slice(5) - cm + 12) % 12 - (+b.slice(5) - cm + 12) % 12 || b.localeCompare(a))[0], flt: "all", who: "", q: "" };
    const pool = lyThisYear(), box = $("[data-list]", page), md = (d) => +d.slice(5, 7) + ". " + +d.slice(8, 10) + ".";
    const people = /* @__PURE__ */ new Map();
    const pk = L.items.some((r) => r.who) ? "who" : "appr";   // 기안자 칸이 없으면 결재권자로 고름
    L.items.forEach((r) => r[pk] && people.set(r[pk], (people.get(r[pk]) || 0) + 1));
    const pick = () => lyGroup(L.items.filter((r) => !V.who || r[pk] === V.who), pool);
    let rows = pick();
    box.innerHTML = `<div class="row gap wrap ly-bar"><input class="inp sm" data-q placeholder="🔍 열두 달 전체에서 찾기" value="${esc(V.q)}">${people.size > 1 ? `<select class="inp sm" data-who><option value="">${pk === "who" ? "담당자" : "결재권자"} 전체</option>${[...people].sort((a, b) => b[1] - a[1]).map(([n, c]) => `<option value="${esc(n)}" ${n === V.who ? "selected" : ""}>${esc(n)} (${c})</option>`).join("")}</select>` : ""}</div><div class="ly-months" data-months></div><div class="card" data-detail></div>`;
    const cards = lyMonths(L.items), multi = cards[0].slice(0, 4) !== cards[cards.length - 1].slice(0, 4);
    const drawMonths = () => {
      $("[data-months]", box).innerHTML = cards.map((ym) => {
        const n = +ym.slice(5), a = rows.filter((x) => x.mon === ym), none = a.filter((x) => x.st === "none").length;
        const tag = n === cm ? '<span class="ly-tag now">이번 달</span>' : n === cm % 12 + 1 ? '<span class="ly-tag">다음 달</span>' : "";
        return `<button class="ly-month ${!V.q && V.mon === ym ? "on" : ""} ${a.length ? "" : "empty"}" data-m="${ym}"><div class="ly-mh"><b>${multi ? `<small>${ym.slice(0, 4)}년</small> ` : ""}${n}월</b>${tag}<span class="muted small">${a.length ? a.length + "건" : ""}</span></div>${a.length ? "<ul>" + a.slice(0, 4).map((x) => "<li>" + esc(x.r.title) + "</li>").join("") + "</ul>" + (a.length > 4 ? `<div class="muted small">외 ${a.length - 4}건</div>` : "") : '<div class="muted small">기록 없음</div>'}</button>`;
      }).join("");
      $$("[data-m]", box).forEach((b) => b.onclick = () => {
        V.mon = b.dataset.m;
        V.q = $("[data-q]", box).value = "";
        V.flt = "all";
        drawMonths();
        drawDetail();
        $("[data-detail]", box).scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    };
    const drawDetail = () => {
      const d = $("[data-detail]", box), q = V.q.replace(/\s/g, "").toLowerCase();
      const base2 = rows.filter((x) => q ? x.list.map((r) => [r.title, r.memo, r.place, r.who, r.appr, r.to].join(" ")).join(" ").replace(/\s/g, "").toLowerCase().includes(q) : x.mon === V.mon);
      const n = (k) => base2.filter((x) => x.st === k).length;
      const show = base2.filter((x) => V.flt === "all" || x.st === V.flt);
      const chip = (k, label) => `<button class="btn sm ${V.flt === k ? "primary" : ""}" data-f="${k}">${label}</button>`;
      const none = show.filter((x) => x.st === "none");
      const old = L.items.some((r) => r.reg === void 0);
      d.innerHTML = (old ? '<div class="ly-old"><div><b>결재권자·수신(발신)자가 빠져 있어요.</b> 예전에 읽은 자료라 그래요. 같은 엑셀을 한 번만 다시 넣어 주세요.</div><button class="btn primary" data-again>📂 엑셀 다시 넣기</button></div>' : "") + `<div class="row between wrap gap"><h3 style="margin:0">${q ? "‘" + esc(V.q) + "’ 찾은 결과" : `${V.mon.slice(0, 4)}년 ${+V.mon.slice(5)}월에 한 일`} <small class="muted">${base2.length}건</small></h3><div class="row gap wrap">${chip("all", "전체 " + base2.length)}${chip("none", "아직 없음 " + n("none"))}${chip("have", "이미 있음 " + n("have"))}${n("added") ? chip("added", "가져옴 " + n("added")) : ""}</div></div>` + (show.slice(0, 300).map((x) => {
        const r = x.r, dt = (v) => v.noDay ? v.date.slice(0, 4) + "년 " + +v.date.slice(5, 7) + "월 중" : v.date.slice(0, 4) + ". " + md(v.date) + (v.reg || v.time ? " " + (v.reg || v.time) : "");
        const fld = (n, v, c = "") => v ? `<span class="ly-f ${c}"><i>${n}</i>${esc(v)}</span>` : "";
        const info = (v) => fld(v.reg ? "등록일자" : "날짜", dt(v)) + fld("결재권자", v.appr) + fld("담당", v.who) + fld("장소", v.place) + fld("제출", v.submit) + fld("비고", (v.memo || "").slice(0, 80)) + fld("수신(발신)", v.to, "ly-to");
        return `<div class="ly-row" data-id="${r.id}"><div class="ly-day">${r.noDay ? "–" : +r.date.slice(8, 10) + "일"}</div><div class="ly-main"><b>${esc(r.title)}</b><div class="ly-info">${info(r)}</div>${x.list.length > 1 ? `<details class="small ly-same"><summary>같은 제목 ${x.list.length - 1}건 더</summary>${x.list.slice(1).map((v) => `<div class="ly-info">${info(v)}</div>`).join("")}</details>` : ""}${x.m ? `<div class="small ly-have">✓ 내 업무에 있음: ${esc(x.m[1].title)} (${esc(x.m[0])}${x.m[1].date ? " " + x.m[1].date.slice(0, 4) + ". " + md(x.m[1].date) : ""}${x.m[1].done ? " · 완료" : ""})</div>` : ""}</div><div class="row gap ly-act">${x.st === "added" ? '<span class="muted small">가져옴 ✓</span>' : x.st === "none" ? `<button class="btn sm" data-add title="${esc(r.nextTitle)} → ${ty}. ${md(r.next)}">＋ ${ty}년으로</button><button class="btn sm ghost" data-skip title="${ty}년에는 안 하는 일">해당 없음</button>` : x.st === "skip" ? '<button class="btn sm ghost" data-skip>해당 없음 취소</button>' : ""}</div></div>`;
      }).join("") || '<p class="muted">해당하는 업무가 없어요.</p>') + (show.length > 300 ? `<p class="muted small">앞의 300건만 보여요. 찾기로 좁혀 보세요.</p>` : "") + (V.flt === "none" && none.length > 1 ? `<div class="row" style="margin-top:12px"><button class="btn" data-bulk>＋ ${none.length}건 모두 ${ty}년으로 가져오기</button></div>` : "");
      if (old) $("[data-again]", d).onclick = () => $("[data-imp]", page).click();
      const find = (b) => rows.find((x) => x.r.id === b.closest(".ly-row").dataset.id);
      const again = () => {
        rows = pick();
        drawMonths();
        drawDetail();
      };
      const take = (x) => {
        const it = lyAdd(x.r);
        x.list.forEach((r) => r.added = it.id);
      };
      $$("[data-f]", d).forEach((b) => b.onclick = () => {
        V.flt = b.dataset.f;
        drawDetail();
      });
      $$(".ly-to", d).forEach((t2) => {
        t2.title = "누르면 모두 보여요";
        t2.onclick = () => t2.classList.toggle("open");
      });
      $$("[data-add]", d).forEach((b) => b.onclick = () => {
        const x = find(b);
        take(x);
        save("lastyear");
        toast("＋ " + x.r.nextTitle + " → " + ty + ". " + md(x.r.next));
        again();
      });
      $$("[data-skip]", d).forEach((b) => b.onclick = () => {
        const x = find(b), on = x.st === "skip" ? 0 : 1;
        x.list.forEach((r) => r.skip = on);
        save("lastyear");
        again();
      });
      const bulk = $("[data-bulk]", d);
      if (bulk) bulk.onclick = () => {
        if (!confirm(none.length + "건을 " + ty + "년 업무로 가져올까요?")) return;
        none.forEach(take);
        save("lastyear");
        toast("＋ " + none.length + "건을 가져왔어요.");
        again();
      };
    };
    let qt = 0;
    $("[data-q]", box).oninput = (e) => {
      clearTimeout(qt);
      qt = setTimeout(() => {
        V.q = e.target.value.trim();
        V.flt = "all";
        drawMonths();
        drawDetail();
      }, 200);
    };
    const wh = $("[data-who]", box);
    if (wh) wh.onchange = () => {
      V.who = wh.value;
      rows = pick();
      drawMonths();
      drawDetail();
    };
    drawMonths();
    drawDetail();
  }
  var VIEWS = {
    home: { label: "홈", icon: "🏠", group: "", render: renderHome },
    deadline: { label: "마감", icon: "⏰", group: "업무", render: (el) => renderList(el, "마감"), badge: () => state.deadlines.filter((x) => !x.done && x.date && x.date <= todayStr()).length },
    schedule: { label: "일정", icon: "📅", group: "업무", render: renderSchedule },
    task: { label: "업무", icon: "☑", group: "업무", render: (el) => renderList(el, "업무") },
    memo: { label: "메모", icon: "📝", group: "업무", render: renderMemo },
    collect: { label: "제출·취합 현황", icon: "📋", group: "업무", render: renderCollect, badge: () => (state.collects || []).filter((c) => !c.done && c.due && c.due <= todayStr() && c.targets.some((t2) => !c.subs[t2.name])).length },
    dates: { label: "기한 계산", icon: "🗓", group: "업무", render: renderDates, sticky: true },
    report: { label: "업무 보고", icon: "🧾", group: "업무", render: renderReport, sticky: true },
    lastyear: { label: "작년 업무 참고", icon: "🗂", group: "업무", render: renderLastYear, sticky: true },
    gongmun: { label: "공문 작업실", icon: "📄", group: "문서", render: renderGongmun, sticky: true },
    files: { label: "파일 도구", icon: "🧰", group: "문서", render: renderFileTools, sticky: true },
    qr: { label: "QR · 짧은 주소", icon: "🔳", group: "문서", render: renderQR, sticky: true },
    yeobi: { label: "여비정산", icon: "🚗", group: "문서", render: renderYeobi, sticky: true },
    snippet: { label: "자주 쓰는 문구", icon: "📌", group: "자료", render: renderSnippets },
    contact: { label: "연락처", icon: "👥", group: "자료", render: renderContacts },
    settings: { label: "설정·백업", icon: "⚙", group: "관리", render: renderSettings, sticky: true },
    trash: { label: "휴지통", icon: "🗑", group: "관리", render: renderTrash, badge: () => 0 }
  };
  var current = "home";
  var IS_PHONE = window.matchMedia("(max-width: 820px)").matches && /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  var PHONE_HIDE = ["gongmun", "files", "collect", "qr"];
  var TABS = [["home", "🏠", "홈"], ["schedule", "📅", "일정"], ["deadline", "⏰", "마감"], ["task", "☑", "업무"], ["memo", "📝", "메모"]];
  var main = () => $("#main");
  function buildNav() {
    const nav4 = $("#nav");
    nav4.innerHTML = "";
    let g = null;
    for (const [k, v] of Object.entries(VIEWS)) {
      if (IS_PHONE && PHONE_HIDE.includes(k)) continue;
      if (v.group !== g) {
        g = v.group;
        if (g) nav4.appendChild(h('<div class="nav-group">' + g + "</div>"));
      }
      const b = h('<a class="nav-btn" href="#' + k + '" data-v="' + k + '"><span class="ni">' + v.icon + '</span><span class="nl">' + v.label + '</span><span class="badge" hidden></span></a>');
      nav4.appendChild(b);
    }
    nav4.appendChild(h('<div class="nav-group">AI 바로가기</div>'));
    for (const s of AI_SITES) nav4.appendChild(h('<a class="nav-btn ext" style="--c:' + s.color + '" href="' + s.url + '" target="_blank" rel="noopener"><span class="ni dot"></span><span class="nl">' + s.name + " ↗</span></a>"));
    nav4.appendChild(h('<a class="nav-credit" href="' + APP.instaUrl + '" target="_blank" rel="noopener">✦ ' + APP.credit + "<small>" + fullName() + " v" + APP.version + " · " + APP.build + "</small></a>"));
    updateBadges();
    if (IS_PHONE && !document.getElementById("tabbar")) {
      document.body.classList.add("phone");
      const bar = h('<nav id="tabbar">' + TABS.map(([k, i, l]) => '<a href="#' + k + '" data-v="' + k + '"><span>' + i + "</span>" + l + "</a>").join("") + "</nav>");
      document.body.appendChild(bar);
    }
  }
  function updateBadges() {
    for (const [k, v] of Object.entries(VIEWS)) {
      const b = $(".nav-btn[data-v=" + k + "] .badge");
      if (!b || !v.badge) continue;
      const n = v.badge();
      b.hidden = !n;
      b.textContent = n;
    }
  }
  function go(view) {
    if (!VIEWS[view] || IS_PHONE && PHONE_HIDE.includes(view)) view = "home";
    if (location.hash !== "#" + view) {
      location.hash = view;
      return;
    }
    current = view;
    $$(".nav-btn, #tabbar a").forEach((b) => b.classList.toggle("on", b.dataset.v === view));
    document.title = VIEWS[view].label + " · " + fullName();
    main().scrollTop = 0;
    VIEWS[view].render(main());
    document.body.classList.remove("nav-open");
  }
  var rerender = debounce((reason) => {
    updateBadges();
    const v = VIEWS[current];
    if (v.sticky && !["import", "restore"].includes(reason)) return;
    const focus = document.activeElement && main().contains(document.activeElement) ? $$("#main input, #main textarea, #main select").indexOf(document.activeElement) : -1;
    const sc = main().scrollTop;
    v.render(main());
    main().scrollTop = sc;
    if (focus >= 0) {
      const f = $$("#main input, #main textarea, #main select")[focus];
      if (f) f.focus();
    }
  }, 60);
  function header2() {
    const hd = $("#top");
    hd.innerHTML = `<button class="icon-btn menu" data-menu title="메뉴">☰</button>
    <a class="brand" href="#home"><img src="assets/icon.svg" alt=""><b>${APP.name}</b><span>${APP.sub}</span></a>
    <a class="made" href="${APP.instaUrl}" target="_blank" rel="noopener">${APP.credit}</a>
    <span class="grow"></span><span class="clock" data-clock></span>
    <button class="btn sm sync-btn" data-sync title="폰·PC 동기화" hidden>☁</button>
    <a class="btn sm portal-btn" data-portal href="https://pen.eduptl.kr/bpm_lgn_lg00_001.do" target="_blank" rel="noopener" title="부산 교육행정 업무포털 로그인 화면을 새 탭으로 엽니다">🏛 <span>업무포털</span></a>
    <button class="btn sm search-btn" data-search title="통합 검색 (Ctrl+K)">🔍 <span>검색</span><kbd>Ctrl K</kbd></button>
    <button class="btn sm" data-quick title="붙여넣어 등록 (Alt+N)">＋ 빠른 등록</button>
    <button class="btn sm" data-popav title="브라우저를 내려도 바탕화면 맨 위에 비서가 떠 있어요"></button>
    <button class="btn sm" data-av title="화면 비서 켜기/끄기"></button>`;
    $("[data-menu]", hd).onclick = () => document.body.classList.toggle("nav-open");
    if (state.settings.portalUrl) $("[data-portal]", hd).href = state.settings.portalUrl;
    const av = $("[data-av]", hd);
    const drawAv = () => {
      av.textContent = state.settings.avatarOn ? "🙋 비서 끄기" : "🙋 비서 켜기";
      av.classList.toggle("on", !!state.settings.avatarOn);
    };
    av.onclick = () => {
      setAvatarOn(!state.settings.avatarOn);
      drawAv();
      drawPop();
    };
    drawAv();
    const pb = $("[data-popav]", hd);
    const drawPop = () => {
      pb.hidden = nativeOn();
      pb.textContent = isPopped() ? "📥 비서 앱 안으로" : "📌 바탕화면에 띄우기";
      pb.classList.toggle("on", isPopped());
    };
    pb.onclick = () => {
      if (isPopped()) popIn();
      else offerDesktopAvatar();
    };
    onPipChange(() => {
      drawPop();
      drawAv();
    });
    onNative((v) => {
      drawPop();
      if (v && isPopped()) popIn();
    });
    drawPop();
    $("[data-quick]", hd).onclick = quickAdd;
    $("[data-search]", hd).onclick = openSearch;
    const sb = $("[data-sync]", hd);
    const drawSync2 = (s) => {
      sb.hidden = !isConnected();
      sb.className = "btn sm sync-btn " + (s ? s.state : "");
      sb.textContent = s && s.state === "busy" ? "⟳ 동기화 중" : s && s.state === "err" ? "☁ 동기화 오류" : "☁ 동기화됨";
      sb.title = s && s.msg ? s.msg : "마지막 동기화: " + (state.settings.lastSync || "-") + " (누르면 지금 동기화)";
    };
    sb.onclick = () => syncNow();
    onSyncStatus(drawSync2);
    drawSync2(null);
    const clock = $("[data-clock]", hd);
    const tick2 = () => {
      const d = /* @__PURE__ */ new Date();
      clock.textContent = d.getMonth() + 1 + ". " + d.getDate() + ".(" + "일월화수목금토"[d.getDay()] + ") " + pad(d.getHours()) + ":" + pad(d.getMinutes());
    };
    tick2();
    setInterval(tick2, 15e3);
  }
  async function quickAdd() {
    const { openModal: openModal2 } = await Promise.resolve().then(() => (init_util(), util_exports));
    const body = h('<div><textarea class="inp" rows="6" style="width:100%" placeholder="공문·메시지를 붙여 넣거나 짧게 적으세요. 예) 금요일 15시 교육청 회의"></textarea></div>');
    const t2 = await openModal2({ title: "빠른 등록", body, buttons: [{ label: "취소", value: null }, { label: "정리하기", kind: "primary", onClick: (b) => $("textarea", b).value }] });
    if (t2 && t2.trim()) pasteClassify(t2);
  }
  function globalDrop() {
    let dc = 0;
    const ov = h('<div id="dropOverlay"><div>📂 놓으면 무엇을 할지 고를 수 있어요<br><small>한글 용량 줄이기 · PDF 변환 · 합치기 · 공문 참고 자료</small></div></div>');
    document.body.appendChild(ov);
    const ovBox = ov.firstElementChild, ovText = ovBox.innerHTML;
    let lastOver = 0, watch = null;
    const hide = () => {
      dc = 0;
      ov.classList.remove("on");
      clearInterval(watch);
      watch = null;
    };
    window.addEventListener("dragenter", (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files")) {
        dc++;
        if (!ov.classList.contains("on")) ovBox.innerHTML = current === "lastyear" ? "🗂 놓으면 전임자 업무를 월별로 펼쳐요<br><small>엑셀(.xlsx) — 문서 목록 · 인수인계 업무표 · AD에서 받은 파일</small>" : ovText;
        ov.classList.add("on");
        lastOver = Date.now();
        if (!watch) watch = setInterval(() => {
          if (Date.now() - lastOver > 400) hide();
        }, 200);
      }
    });
    window.addEventListener("dragleave", (e) => {
      dc = Math.max(0, dc - 1);
      if (!dc || !e.relatedTarget) hide();
    });
    window.addEventListener("dragover", (e) => {
      e.preventDefault();
      lastOver = Date.now();
    });
    window.addEventListener("dragend", hide);
    window.addEventListener("drop", hide, true);
    window.addEventListener("drop", (e) => {
      dc = 0;
      ov.classList.remove("on");
      const fs = Array.from(e.dataTransfer.files || []);
      if (fs.length) {
        e.preventDefault();
        const xl = current === "lastyear" && !document.querySelector(".modal-back") && fs.find((f) => /\.xlsx?$/i.test(f.name));
        if (xl) {
          const pg = document.querySelector("[data-ly-drop], [data-months]"), host = pg && pg.closest(".page");
          if (host) return void lyOpen(xl, host.parentElement);
        }
        openFileActions(fs);
        return;
      }
      const t2 = e.target;
      if (t2 && (t2.tagName === "INPUT" || t2.tagName === "TEXTAREA" || t2.isContentEditable) && !(t2.matches && t2.matches("[data-paste]"))) return;
      e.preventDefault();
      const txt = e.dataTransfer.getData("text/plain");
      if (txt && txt.trim().length > 2 && !document.querySelector(".modal-back")) pasteClassify(txt);
    });
    document.addEventListener("paste", (e) => {
      const t2 = e.target;
      if (t2 && (t2.tagName === "INPUT" || t2.tagName === "TEXTAREA" || t2.isContentEditable || t2.closest("[data-drop]"))) return;
      if (document.querySelector(".modal-back")) return;
      const fs = Array.from(e.clipboardData.files || []);
      if (fs.length) {
        e.preventDefault();
        openFileActions(fs.map((f, i) => f.name === "image.png" ? new File([f], "캡처_" + (i + 1) + ".png", { type: f.type }) : f));
        return;
      }
      const txt = e.clipboardData.getData("text");
      if (txt && txt.trim().length > 4) {
        e.preventDefault();
        pasteClassify(txt);
      }
    });
    window.addEventListener("desk:paste", (e) => pasteClassify(e.detail));
  }
  var fired = new Set(JSON.parse(sessionStorage.getItem("fired") || "[]"));
  function notify(key, title, body) {
    if (fired.has(key)) return;
    fired.add(key);
    sessionStorage.setItem("fired", JSON.stringify([...fired]));
    say(title + "\n" + body, 15);
    setExpr("alarm", 4e3);
    if (state.settings.notify && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(title, { body, icon: "assets/icon.svg", tag: key });
      } catch (e) {
      }
    }
  }
  function checkAlarms() {
    if (!state.settings.notify) return;
    const now = /* @__PURE__ */ new Date(), t2 = todayStr();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const pre = +state.settings.preAlertMin || 0;
    for (const x of state.schedules) {
      if (x.done || x.hidden || x.date !== t2 || !x.time) continue;
      const [hh, mm] = x.time.split(":").map(Number);
      const m = hh * 60 + mm;
      if (pre && nowMin >= m - pre && nowMin < m) notify("pre_" + x.id + t2, "⏰ " + (m - nowMin) + "분 뒤 일정", x.time + " " + clip(x.title, 40) + (x.place ? " · " + x.place : ""));
      if (nowMin >= m && nowMin < m + 2) notify("on_" + x.id + t2, "📅 지금 일정", x.time + " " + clip(x.title, 40));
    }
    if (now.getHours() >= 9) {
      const dl = state.deadlines.filter((x) => !x.done && !x.hidden && x.date === t2);
      if (dl.length) notify("dl_" + t2, "📌 오늘 마감 " + dl.length + "건", dl.slice(0, 3).map((x) => "· " + clip(x.title, 30) + (x.time ? " " + x.time : "")).join("\n"));
    }
    const byTime = {};
    for (const x of state.deadlines) {
      if (x.done || x.hidden || x.date !== t2 || !/^\d{2}:\d{2}$/.test(x.time || "")) continue;
      (byTime[x.time] = byTime[x.time] || []).push(x);
    }
    for (const [tm, arr] of Object.entries(byTime)) {
      const [hh, mm] = tm.split(":").map(Number);
      const m = hh * 60 + mm;
      if (nowMin >= m - 60 && nowMin < m) notify("dl1h_" + tm + t2, "⏰ " + tm + " 마감 " + arr.length + "건 · " + (m - nowMin) + "분 남았어요", arr.slice(0, 3).map((x) => "· " + clip(x.title, 30)).join("\n"));
    }
    if (now.getHours() >= 16) {
      const tmr = ymd(addDays(now, 1));
      const nx = ymd(toWorkday(addDays(now, 1), 1));
      const nd = state.deadlines.filter((x) => !x.done && !x.hidden && x.date && x.date > t2 && x.date <= nx);
      if (nd.length) notify("dleve_" + t2, "📌 " + (nx === tmr ? "내일" : "다음 근무일(" + dateLabel(nx) + ")까지") + " 마감 " + nd.length + "건", nd.slice(0, 3).map((x) => "· " + clip(x.title, 30) + (x.time ? " " + x.time : "")).join("\n"));
    }
  }
  function boot() {
    header2();
    buildNav();
    setNavigator(go);
    setDeskNavigator(go);
    setGmNavigator(go);
    initAvatar();
    armAutoPop();
    initNative({ go, findIt, toggleDone, openFileActions, setAvatarOn, snooze, openYeobi });
    globalDrop();
    onChange((reason) => rerender(reason));
    window.addEventListener("hashchange", () => {
      if (location.hash === "#intro") return showLanding(() => go("home"));
      if (location.hash.startsWith("#sync=")) return handleConnectHash(location.hash);
      go(location.hash.slice(1));
    });
    window.addEventListener("beforeunload", () => {
      flush();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flush();
    });
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        quickAdd();
      }
      const t2 = e.target;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !(t2 && (t2.tagName === "INPUT" || t2.tagName === "TEXTAREA"))) {
        if (undoSnooze()) e.preventDefault();
      }
    });
    purgeTrash();
    rollRepeats();
    onChange((reason) => {
      if (reason === "import" || reason === "restore") setTimeout(rollRepeats, 0);
    });
    const first = location.hash.slice(1);
    go(first && first !== "intro" ? first : "home");
    checkAlarms();
    setInterval(checkAlarms, 3e4);
    let day = todayStr();
    setInterval(() => {
      if (todayStr() !== day) {
        day = todayStr();
        if (!IS_DEMO) dailyBackup().catch(() => {
        });
        purgeTrash();
        rollRepeats();
        rerender("day");
      }
    }, 6e4);
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    window.__installPrompt = e;
  });
  // 켜 둔 화면이 예전 버전이면 알려 줌
  async function checkNewBuild() {
    if (!location.protocol.startsWith("http") || document.querySelector(".new-build")) return;
    try {
      const t = await (await fetch("index.html?t=" + Date.now(), { cache: "no-store" })).text();
      const m = /app\.bundle\.js\?v=([\d.]+)/.exec(t);
      if (!m || m[1] === APP.build) return;
      const bar = h('<div class="new-build"><b>✨ AD 새 버전이 나왔어요.</b> 지금 화면은 예전 버전이에요. <button class="btn sm primary">새로고침</button></div>');
      $("button", bar).onclick = () => location.reload();
      document.body.appendChild(bar);
    } catch (e) {
    }
  }
  setInterval(checkNewBuild, 5 * 6e4);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkNewBuild();
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {
  });
  async function start() {
    await load();
    applyTheme();
    if (IS_DEMO) {
      if (!state.settings.demoSeeded) {
        await seedDemo();
        state.settings.demoSeeded = true;
        await flush();
      }
      demoBanner(async () => {
        await seedDemo();
        state.settings.demoSeeded = true;
        await flush();
      });
      boot();
      return;
    }
    const syncHash = location.hash.startsWith("#sync=") ? location.hash : "";
    if (syncHash) localStorage.setItem("admin_desk_started", "1");
    const begin = async () => {
      if (!$("#top").children.length) {
        boot();
        initAutoSync(onChange);
      }
      if (syncHash) await handleConnectHash(syncHash);
      if (!state.settings.onboarded && isConnected()) await syncNow({ silent: true });
      if (!state.settings.onboarded) setTimeout(() => onboarding(go), 300);
    };
    if (!hasStarted() || location.hash === "#intro") showLanding(begin);
    else begin();
  }
  start().catch((e) => {
    console.error(e);
    document.body.appendChild(h('<pre class="fatal"></pre>')).textContent = "시작하지 못했습니다: " + e.message;
  });
  var helperSeen2 = false;
  try {
    helperSeen2 = localStorage.getItem("ad_helper_seen") === "1";
  } catch (e) {
  }
  onNative((v) => {
    if (v) {
      helperSeen2 = true;
      try {
        localStorage.setItem("ad_helper_seen", "1");
      } catch (e) {
      }
    }
  });
  function wakeHelper() {
    const f = document.createElement("iframe");
    f.style.display = "none";
    f.src = "adhelper://wake";
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 3e3);
  }
  window.addEventListener("desk:popav", () => offerDesktopAvatar());
  async function offerDesktopAvatar() {
    if (await recheckNative()) return toast("비서가 이미 바탕화면에 있어요 😊");
    const body = h(`<div class="pop-guide">
    <div data-wake ${helperSeen2 ? "" : "hidden"}>
      <p class="pg-wait">⏳ 비서를 깨우는 중…</p>
      <p class="muted small">브라우저가 <b>"AD-Hangul-Helper을(를) 여시겠습니까?"</b>라고 물으면 <b>[항상 허용]</b>에 체크하고 <b>[열기]</b>를 눌러 주세요. 다음부터는 묻지 않아요.</p>
      <p class="small">안 나오면 → <button class="btn xs" data-again>다시 깨우기</button> 또는 아래 [⬇ 받기]로 새로 받아 주세요.</p>
    </div>
    <div data-first ${helperSeen2 ? "hidden" : ""}>
      <div class="pg-step"><b>1</b><div>아래 <b>[⬇ 받기]</b>를 눌러요.</div></div>
      <div class="pg-step"><b>2</b><div>받은 파일을 <b>열어요</b>.<small>파란 창이 뜨면 <b>[추가 정보] → [실행]</b></small></div></div>
      <div class="pg-step"><b>3</b><div>끝! 비서가 바탕화면으로 나와요.<small>컴퓨터를 켤 때마다 같이 켜지고, 업데이트도 알아서 해요. 다시 받을 일은 없어요.</small></div></div>
      <p class="pg-wait" data-wait hidden>⏳ 비서가 나오기를 기다리는 중…</p>
      <p class="small muted">이미 받은 적이 있으면 → <button class="btn xs" data-try>받지 않고 켜 보기</button></p>
    </div>
  </div>`);
    let timer2 = null;
    const v = await openModal({
      title: helperSeen2 ? "📌 비서 깨우기" : "📌 비서를 바탕화면에 꺼내기",
      body,
      buttons: [{ label: "닫기", value: null }, { label: "⬇ 받기", kind: helperSeen2 ? "" : "primary", onClick: () => {
        location.href = HELPER_EXE_URL;
        const w = $("[data-wait]", body);
        if (w) w.hidden = false;
        return false;
      } }],
      onOpen: (b, close) => {
        if (helperSeen2) wakeHelper();
        const again = $("[data-again]", b);
        if (again) again.onclick = wakeHelper;
        const tr = $("[data-try]", b);
        if (tr) tr.onclick = () => {
          wakeHelper();
          $("[data-wake]", b).hidden = false;
          $("[data-first]", b).hidden = true;
        };
        timer2 = setInterval(async () => {
          if (await recheckNative()) close("ok");
        }, 2e3);
      }
    });
    clearInterval(timer2);
    if (v === "ok") {
      toast("🎉 비서가 바탕화면으로 나왔어요!", 4e3);
    }
  }
})();
