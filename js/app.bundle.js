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
    const t = document.createElement("template");
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function debounce(fn, ms) {
    let t = null;
    return function(...a) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, a), ms);
    };
  }
  function toast(msg, ms = 2200) {
    let box = $("#toastBox");
    if (!box) {
      box = h('<div id="toastBox"></div>');
      document.body.appendChild(box);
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
        document.removeEventListener("keydown", onKey);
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
      document.addEventListener("keydown", onKey);
      $("[data-x]", wrap).onclick = () => close(null);
      wrap.addEventListener("mousedown", (e) => {
        if (e.target === wrap) close(null);
      });
      document.body.appendChild(wrap);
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
  var seq, WD;
  var init_util = __esm({
    "js/util.js"() {
      seq = 0;
      WD = "일월화수목금토";
    }
  });

  // js/config.js
  var APP, IS_DEMO, fullName, AVATAR_NAMES;
  var init_config = __esm({
    "js/config.js"() {
      APP = {
        name: "AD",
        sub: "Admin Desk",
        tagline: "교육행정 업무 데스크 · 행정직·관리직용",
        version: "1.0",
        credit: "Made by SmartVibe",
        maker: "SmartVibe",
        insta: "@smartvibe_edu",
        instaUrl: "https://www.instagram.com/smartvibe_edu/"
      };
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
      const t = d.transaction(store, mode);
      const s = t.objectStore(store);
      const out = fn(s);
      t.oncomplete = () => res(out && out.result !== void 0 ? out.result : out);
      t.onerror = () => rej(t.error);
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
    }
    state.settings = { ...DEFAULT_SETTINGS, ...state.settings || {}, ...d.settings || {} };
  }
  async function dailyBackup() {
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    const list = await kvGet("backups") || [];
    if (list.length && list[0].day === today) return;
    const has = DATA_KEYS.some((k) => state[k].length);
    if (!has) return;
    list.unshift({ day: today, at: nowStamp(), data: exportObject(false) });
    await kvSet("backups", list.slice(0, 7));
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
      if (Array.isArray(o.images)) o.images = o.images.filter((n) => String(n).startsWith("img_web_"));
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
      DATA_KEYS = ["deadlines", "schedules", "tasks", "memos", "snippets", "contacts", "alarms"];
      DEFAULT_SETTINGS = {
        theme: "light",
        fontSize: 15,
        avatarOn: true,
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
        aiLinks: true
      };
      state = {
        deadlines: [],
        schedules: [],
        tasks: [],
        memos: [],
        snippets: [],
        contacts: [],
        alarms: [],
        gmHistory: [],
        settings: { ...DEFAULT_SETTINGS },
        gcal: {}
      };
      listeners = /* @__PURE__ */ new Set();
      saveTimer = null;
      KIND_KEY = { 마감: "deadlines", 일정: "schedules", 업무: "tasks", 메모: "memos" };
      KIND_PREFIX = { 마감: "dl", 일정: "sc", 업무: "tk", 메모: "mm" };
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
    const t = THEMES.find((x) => x.key === state.settings.theme) || THEMES[0];
    const r = document.documentElement.style;
    for (const k of ["bg", "panel", "card", "fg", "sub", "accent", "accent2", "border", "warn", "ok", "danger"]) r.setProperty("--" + k, t[k]);
    r.setProperty("--fs", (state.settings.fontSize || 15) + "px");
    document.documentElement.classList.toggle("dark", t.dark);
    const meta = document.querySelector("meta[name=theme-color]");
    if (meta) meta.content = t.panel;
  }

  // js/avatar.js
  init_util();
  init_store();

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
    return '<hp:tc name="" header="' + (head ? 1 : 0) + '" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="' + (head ? 4 : 3) + '"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">' + String(txt).split("<br>").map((t) => para(t.trim(), head ? CH.th : CH.td, AL.center)).join("") + '</hp:subList><hp:cellAddr colAddr="' + col + '" rowAddr="' + row2 + '"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="' + w + '" height="1400"/><hp:cellMargin left="283" right="283" top="141" bottom="141"/></hp:tc>';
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
    const t = solid ? "SOLID" : "NONE", w = solid ? "0.12 mm" : "0.1 mm";
    return '<hh:borderFill id="' + id + '" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>' + ["left", "right", "top", "bottom"].map((s) => "<hh:" + s + 'Border type="' + t + '" width="' + w + '" color="#000000"/>').join("") + '<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>' + (fill ? '<hc:fillBrush><hc:winBrush faceColor="' + fill + '" hatchColor="#999999" alpha="0"/></hc:fillBrush>' : "") + "</hh:borderFill>";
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
    const L = String(body || "").replace(/\r\n?/g, "\n").split("\n");
    for (let i = 0; i < L.length; ) {
      if (L[i].includes("|") && L[i].split("|").length >= 3 || /^\s*\|/.test(L[i])) {
        const rows = [];
        while (i < L.length && L[i].includes("|")) {
          const ln2 = L[i].trim().replace(/^\||\|$/g, "");
          if (!/^[\s\-:|]+$/.test(ln2)) rows.push(ln2.split("|").map((s) => s.trim()));
          i++;
        }
        if (rows.length) x += table(rows);
        continue;
      }
      const ln = L[i];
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
      if (data.length < 40 * 1024) continue;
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
  var base = () => "http://127.0.0.1:" + (state.settings.helperPort || 8765);
  var cache = { at: 0, info: null };
  async function ping(force = false) {
    if (!force && Date.now() - cache.at < 15e3) return cache.info;
    let info = null;
    try {
      const ctl = new AbortController();
      const t = setTimeout(() => ctl.abort(), 1500);
      const r = await fetch(base() + "/ping", { signal: ctl.signal });
      clearTimeout(t);
      if (r.ok) info = await r.json();
    } catch (e) {
      info = null;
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
    const r = await fetch(base() + "/upload", {
      method: "POST",
      headers: { "X-Filename": encodeURIComponent(file.name) },
      body: file
    });
    if (!r.ok) throw await err(r);
    return (await r.json()).id;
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
  var HELPER_HELP = `한글(HWP) 파일을 PDF로 바꾸거나, HWP 파일을 줄이거나 한글로 합치려면 내 PC에서 '한글 도우미'를 켜 두어야 합니다.
1) 저장소의 helper 폴더에서 hangul_helper.py 를 내려받습니다(또는 exe 로 만든 파일).
2) 명령 프롬프트에서  python -m pip install pywin32  를 한 번 실행합니다.
3) hangul_helper_실행.bat 을 더블클릭해 켜 둡니다(검은 창을 닫으면 꺼집니다).
4) 처음 연결할 때 브라우저가 '로컬 네트워크 기기 접근'을 물으면 [허용]을 누릅니다.
※ 파일은 인터넷으로 나가지 않고 내 PC 안(127.0.0.1)에서만 오갑니다.`;

  // js/filetools.js
  init_store();
  var IMG = ["png", "jpg", "jpeg", "gif", "bmp", "webp"];
  function ftype(f) {
    const e = extOf(f.name);
    if (e === "hwp") return "hwp";
    if (e === "hwpx") return "hwpx";
    if (e === "pdf") return "pdf";
    if (IMG.includes(e)) return "img";
    return "etc";
  }
  var TYPE_LABEL = { hwp: "한글(HWP)", hwpx: "한글(HWPX)", pdf: "PDF", img: "이미지", etc: "기타" };
  function actionsFor(files2) {
    const ts = files2.map(ftype);
    const all = (t) => ts.every((x) => t.includes(x));
    const any = (t) => ts.some((x) => t.includes(x));
    const out = [];
    if (any(["hwp", "hwpx"])) out.push({ key: "compress", icon: "🗜", label: "한글 파일 용량 줄이기", desc: "문서 속 그림을 줄여 용량을 낮춥니다" + (any(["hwp"]) ? " (HWP는 한글 도우미 필요)" : ""), need: all(["hwp"]) });
    if (any(["hwp", "hwpx"]) || any(["img"])) out.push({ key: "pdf", icon: "📕", label: "PDF로 변환", desc: any(["hwp", "hwpx"]) ? "한글 파일 → PDF (한글 도우미 필요)" + (any(["img"]) ? ", 이미지 → PDF" : "") : "이미지를 PDF로", need: any(["hwp", "hwpx"]) });
    if (files2.length >= 2 && all(["pdf", "img"])) out.push({ key: "mergePdf", icon: "📎", label: "PDF 하나로 합치기", desc: "PDF·이미지를 고른 순서대로 이어 붙입니다" });
    if (files2.length >= 2 && all(["hwpx"])) out.push({ key: "mergeHwpx", icon: "🧩", label: "한글(HWPX) 하나로 합치기", desc: "같은 양식 파일은 바로, 양식이 다르면 한글 도우미로 합칩니다" });
    if (files2.length >= 2 && all(["hwp", "hwpx"]) && any(["hwp"])) out.push({ key: "mergeHwp", icon: "🧩", label: "한글 파일 하나로 합치기", desc: "한글 도우미가 쪽 나눔으로 이어 붙입니다", need: true });
    if (files2.length >= 2 && all(["hwp", "hwpx", "pdf", "img"]) && any(["hwp", "hwpx"]) && any(["pdf", "img"])) out.push({ key: "mergeMixed", icon: "📚", label: "모두 PDF로 바꿔 하나로 합치기", desc: "한글은 PDF로 바꾼 뒤 PDF·이미지와 합칩니다 (한글 도우미 필요)", need: true });
    if (any(["hwp"])) out.push({ key: "toHwpx", icon: "🔁", label: "HWP → HWPX 변환", desc: "한글 도우미 필요", need: true });
    if (any(["img"])) out.push({ key: "imgShrink", icon: "🖼", label: "이미지 용량 줄이기", desc: "긴 변 " + state.settings.compressMaxSide + "px · JPG 로 저장" });
    if (any(["hwp", "hwpx", "pdf", "img", "etc"])) out.push({ key: "toGongmun", icon: "📄", label: "공문 작성 참고 자료로 보내기", desc: "[공문 작성] 화면의 참고 자료에 넣습니다" });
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
    const info = await ping();
    const body = h('<div class="fa"></div>');
    body.appendChild(h('<p class="muted small">파일 ' + files2.length + "개 · 합칠 때는 아래 순서대로 이어 붙입니다.</p>"));
    const list = fileListEl(files2, files2.length > 1);
    body.appendChild(list);
    if (files2.length > 1) {
      const sortRow = h('<div class="row gap"><button class="btn sm">이름순 정렬</button><button class="btn sm">이름 역순</button></div>');
      const coll = new Intl.Collator("ko", { numeric: true });
      sortRow.children[0].onclick = () => {
        files2.sort((a, b) => coll.compare(a.name, b.name));
        list.redraw();
      };
      sortRow.children[1].onclick = () => {
        files2.sort((a, b) => coll.compare(b.name, a.name));
        list.redraw();
      };
      body.appendChild(sortRow);
    }
    const acts = h('<div class="actgrid"></div>');
    for (const a of actionsFor(files2)) {
      const disabled = a.need && !info;
      const b = h('<button class="act' + (disabled ? " dim" : "") + '"><span class="ai">' + a.icon + "</span><b>" + esc(a.label) + "</b><small>" + esc(a.desc) + (disabled ? " — 도우미가 꺼져 있음" : "") + "</small></button>");
      b.onclick = async () => {
        if (disabled) {
          showHelperHelp();
          return;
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
    body.appendChild(h('<p class="muted small">' + (info ? "🟢 한글 도우미 연결됨" : '⚪ 한글 도우미 꺼짐 — HWP 처리·PDF 변환은 도우미를 켜야 합니다. <a href="#" data-help>켜는 방법</a>') + "</p>"));
    const help = $("[data-help]", body);
    if (help) help.onclick = (e) => {
      e.preventDefault();
      showHelperHelp();
    };
    const p = openModal({ title: "파일로 무엇을 할까요?", body, wide: true, buttons: [{ label: "닫기", value: null }] });
    if (preset) setTimeout(() => {
      const t = actionsFor(files2).findIndex((a) => a.key === preset);
      if (t >= 0) acts.children[t].click();
    }, 50);
    return p;
  }
  function showHelperHelp() {
    openModal({ title: "한글 도우미 켜는 방법", body: '<p class="pre">' + esc(HELPER_HELP) + '</p><p class="small muted">도우미 파일: 저장소의 <code>helper/</code> 폴더</p>' });
  }
  async function outputs(list) {
    if (list.length <= 3) {
      list.forEach((o, i) => setTimeout(() => download(o.blob, o.name), i * 400));
      return;
    }
    const zip = new window.JSZip();
    const used = /* @__PURE__ */ new Set();
    for (const o of list) {
      let n = o.name, k = 2;
      while (used.has(n)) n = baseName(o.name) + "(" + k++ + ")." + extOf(o.name);
      used.add(n);
      zip.file(n, o.blob);
    }
    download(await zip.generateAsync({ type: "blob" }), "변환결과_" + list.length + "개.zip");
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
  async function compressOne(f, note) {
    const opt = { maxSide: state.settings.compressMaxSide || 1600, quality: state.settings.compressQuality || 0.75, onProgress: (m) => note(f.name + " · " + m) };
    if (ftype(f) === "hwpx") {
      const r2 = await compressHwpx(await f.arrayBuffer(), opt);
      return { blob: r2.blob, name: baseName(f.name) + "_압축.hwpx", before: f.size, after: r2.blob.size, changed: r2.changed };
    }
    note(f.name + " · HWPX로 바꾸는 중");
    const x = await convert(f, "hwpx");
    const r = await compressHwpx(await x.blob.arrayBuffer(), opt);
    note(f.name + " · 다시 HWP로 저장 중");
    const back = await convert(new File([r.blob], baseName(f.name) + ".hwpx"), "hwp");
    return { blob: back.blob, name: baseName(f.name) + "_압축.hwp", before: f.size, after: back.blob.size, changed: r.changed };
  }
  async function runAction(key, files2, note = () => {
  }) {
    if (key === "compress") {
      const outs = [], lines2 = [];
      const on = await ping(true);
      for (const f of files2.filter((f2) => ["hwp", "hwpx"].includes(ftype(f2)))) {
        if (ftype(f) === "hwp" && !on) {
          lines2.push(f.name + ": 건너뜀 (HWP는 한글 도우미를 켜야 합니다)");
          continue;
        }
        const r = await compressOne(f, note);
        lines2.push(f.name + ": " + fmtBytes(r.before) + " → " + fmtBytes(r.after) + (r.changed ? " (그림 " + r.changed + "장 줄임)" : " (줄일 그림 없음)"));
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
        const info = await ping(true);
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
        const t = ftype(f);
        if (t === "hwp" || t === "hwpx") {
          note(f.name + " → PDF");
          const r = await convert(f, "pdf");
          items.push({ kind: "pdf", file: new File([r.blob], baseName(f.name) + ".pdf") });
        } else items.push({ kind: t === "pdf" ? "pdf" : "img", file: f });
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
    <div class="page-head"><h2>🧰 파일 도구</h2><p class="muted">한글 용량 줄이기 · PDF 변환 · 파일 합치기. 화면 오른쪽 아래 아바타에 파일을 끌어 놓아도 됩니다.</p></div>
    <div class="drop big" tabindex="0"><div class="drop-icon">📂</div><b>여기에 파일을 끌어 놓거나 눌러서 고르세요</b><span class="muted small">HWP · HWPX · PDF · 이미지 (여러 개 가능)</span></div>
    <div class="grid3">
      <div class="card"><h3>🗜 한글 용량 줄이기</h3><p class="muted small">문서 속 사진을 긴 변 <b data-ms></b>px로 줄이고 JPG로 바꿉니다. 글·표·서식은 그대로입니다. HWPX는 브라우저에서 바로, HWP는 한글 도우미를 거칩니다.</p>
        <label class="lbl">사진 최대 크기</label><select class="inp" data-maxside><option>1200</option><option>1600</option><option>2000</option><option>2400</option></select>
        <label class="lbl">사진 품질</label><select class="inp" data-q><option value="0.6">보통(작게)</option><option value="0.75">좋음</option><option value="0.85">아주 좋음</option></select></div>
      <div class="card"><h3>📕 PDF 변환</h3><p class="muted small">한글(HWP·HWPX) → PDF는 내 PC의 한글이 변환합니다(한글 도우미). 이미지 → PDF는 브라우저에서 바로 만듭니다.</p></div>
      <div class="card"><h3>🧩 파일 합치기</h3><p class="muted small">PDF·이미지 → PDF 하나. 같은 양식으로 만든 HWPX 여러 개(정산보고서 등)는 브라우저에서 바로 합치고, HWP나 양식이 다른 파일은 한글 도우미가 쪽 나눔으로 이어 붙입니다.</p></div>
    </div>
    <div class="card"><h3>🔌 한글 도우미 <span data-st class="pill">확인 중…</span></h3>
      <p class="muted small pre">${esc(HELPER_HELP)}</p>
      <div class="row gap"><button class="btn" data-recheck>다시 확인</button><label class="lbl inline">포트</label><input class="inp" style="width:90px" data-port></div>
    </div>
  </div>`);
    root3.appendChild(el);
    $("[data-ms]", el).textContent = state.settings.compressMaxSide;
    const ms = $("[data-maxside]", el);
    ms.value = String(state.settings.compressMaxSide);
    ms.onchange = () => {
      state.settings.compressMaxSide = +ms.value;
      $("[data-ms]", el).textContent = ms.value;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
    };
    const q = $("[data-q]", el);
    q.value = String(state.settings.compressQuality);
    q.onchange = () => {
      state.settings.compressQuality = +q.value;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
    };
    const port = $("[data-port]", el);
    port.value = state.settings.helperPort;
    port.onchange = () => {
      state.settings.helperPort = +port.value || 8765;
      Promise.resolve().then(() => (init_store(), store_exports)).then((s) => s.save("settings"));
      check();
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
    const check = async () => {
      st.textContent = "확인 중…";
      const i = await ping(true);
      st.textContent = i ? "연결됨 (v" + i.version + (i.pywin32 ? "" : ", pywin32 없음") + ")" : "꺼짐";
      st.className = "pill " + (i ? "ok" : "off");
    };
    $("[data-recheck]", el).onclick = check;
    check();
    void $$;
  }

  // js/ai.js
  init_store();
  var MODEL_CATALOG = [
    ["gemini-3.8-flash", "권장 · 최신 Flash"],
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
  async function callOnce(model, system, contents, opt, signal) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
    const body = {
      contents,
      generationConfig: { temperature: opt.temperature ?? 0.35, maxOutputTokens: opt.maxTokens || 8192 }
    };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
    if (opt.json) {
      body.generationConfig.responseMimeType = "application/json";
      if (opt.schema) body.generationConfig.responseSchema = opt.schema;
    }
    let res;
    try {
      res = await fetch(url, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": state.settings.geminiKey.trim() },
        body: JSON.stringify(body)
      });
    } catch (e) {
      if (e.name === "AbortError") throw new AIError("취소했습니다.", 0, "cancel");
      throw new AIError("인터넷 연결 또는 기관 방화벽 때문에 Google AI에 접속하지 못했습니다.", 0, "net");
    }
    const txt = await res.text();
    if (!res.ok) throw new AIError(explain(res.status, txt), res.status, "http");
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
  async function generate({ system = "", contents, json = false, schema = null, temperature, maxTokens, signal, onNote }) {
    if (!hasKey()) throw new AIError("Gemini API 키가 없습니다. [설정]에서 키를 넣거나, [요청문 복사]로 다른 AI 사이트를 이용하세요.", 0, "nokey");
    const chain = [];
    for (const m of [state.settings.model, state.settings.fallbackModel, ...SAFE]) {
      const r = resolveModel(m);
      if (r && !chain.includes(r)) chain.push(r);
    }
    let last = null;
    for (const model of chain) {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          if (onNote) onNote(model + (attempt ? " · 다시 시도 " + attempt : "") + " 호출 중…");
          const r = await callOnce(model, system, contents, { json, schema, temperature, maxTokens }, signal);
          if (model !== resolveModel(state.settings.model) && onNote) onNote("대체 모델 " + model + " 로 작성했습니다.");
          return r;
        } catch (e) {
          last = e;
          if (e.kind === "cancel") throw e;
          if (e.code === 400 || e.code === 401) throw e;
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
    throw last || new AIError("AI 호출에 실패했습니다.");
  }
  function textPart(t) {
    return { text: t };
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
  var avatarName = () => (state.settings.avatarName || "").trim() || AVATAR_NAMES[state.settings.avatarChar === "f" ? "f" : "m"];
  var root = null;
  var img = null;
  var bubble = null;
  var panel = null;
  var expr = "normal";
  var hold = 0;
  var timer = null;
  var IDLE = ["normal", "normal", "normal", "think", "coffee", "note", "search", "ok", "happy"];
  var src = (e) => "assets/avatar/" + (state.settings.avatarChar === "f" ? "f" : "m") + "_" + e + ".png";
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
      if (!drag) return;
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
      else if (drag) {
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
      if (files2.length) {
        setExpr("ok", 2e3);
        say("파일 " + files2.length + "개를 받았어요. 무엇을 할까요?", 4);
        openFileActions(files2);
      } else {
        const t = e.dataTransfer.getData("text/plain");
        if (t && t.trim()) {
          setExpr("note", 2e3);
          window.dispatchEvent(new CustomEvent("desk:paste", { detail: t }));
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
  function setAvatarOn(on) {
    state.settings.avatarOn = on;
    save("settings");
    applyAvatar();
    if (on) {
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
    const t = todayStr(), today = /* @__PURE__ */ new Date();
    const live2 = (a) => a.filter((x) => !x.done && !x.hidden);
    const dl = live2(state.deadlines), sc = live2(state.schedules), tk = live2(state.tasks);
    return {
      overdue: dl.filter((x) => x.date && x.date < t).length + tk.filter((x) => x.date && x.date < t).length,
      todayDl: dl.filter((x) => x.date === t),
      todaySc: sc.filter((x) => x.date === t || x.end_date && x.date <= t && t <= x.end_date),
      soon: dl.filter((x) => {
        const d = parseDate(x.date);
        return d && diffDays(d, today) > 0 && diffDays(d, today) <= 3;
      }),
      tasks: tk.filter((x) => !x.date || x.date <= t)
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
  }
  function row(x, kind) {
    const meta = [kind, x.date ? dateLabel(x.date) : "", x.time || "", x.place || ""].filter(Boolean).join(" · ");
    return '<div class="av-row" data-id="' + esc(x.id) + '"><button class="chk" data-done title="완료">✓</button><div><b>' + esc(clip(x.title, 34)) + "</b><small>" + esc(meta) + "</small></div></div>";
  }
  function togglePanel() {
    if (panel) closePanel();
    else openPanel();
  }
  function closePanel() {
    if (panel) {
      panel.remove();
      panel = null;
    }
  }
  function openPanel() {
    closePanel();
    const c = counts();
    const t = todayStr();
    const overdue = state.deadlines.concat(state.tasks).filter((x) => !x.done && !x.hidden && x.date && x.date < t);
    panel = h(`<div class="av-panel">
    <div class="av-head"><img src="${src("wave")}" alt=""><div><b>${esc(avatarName())}</b><small>${esc(call())}의 오늘</small></div><button class="icon-btn" data-x>✕</button></div>
    <div class="av-body">
      ${overdue.length ? '<div class="av-sec warn">기한 지남 ' + overdue.length + "</div>" + overdue.slice(0, 5).map((x) => row(x, state.deadlines.includes(x) ? "마감" : "업무")).join("") : ""}
      <div class="av-sec">오늘 일정 ${c.todaySc.length}</div>${c.todaySc.map((x) => row(x, "일정")).join("") || '<p class="muted small">없음</p>'}
      <div class="av-sec">오늘 마감 ${c.todayDl.length}</div>${c.todayDl.map((x) => row(x, "마감")).join("") || '<p class="muted small">없음</p>'}
      ${c.soon.length ? '<div class="av-sec">3일 안 마감 ' + c.soon.length + "</div>" + c.soon.map((x) => row(x, "마감")).join("") : ""}
      <div class="av-sec">할 일 ${c.tasks.length}</div>${c.tasks.slice(0, 6).map((x) => row(x, "업무")).join("") || '<p class="muted small">없음</p>'}
      <textarea class="inp av-in" rows="2" placeholder="여기에 공문·메시지를 붙여 넣으면 마감/일정/업무로 정리해요 (Ctrl+Enter)"></textarea>
      <div class="av-btns">
        <button class="btn sm" data-go="gongmun">📄 공문 작성</button><button class="btn sm" data-go="files">🧰 파일 도구</button>
        <button class="btn sm" data-go="yeobi">🚗 여비정산</button><button class="btn sm" data-go="schedule">📅 달력</button>
      </div>
      <div class="av-btns ai">${AI_SITES.map((s) => '<a class="btn sm" target="_blank" rel="noopener" href="' + s.url + '" style="--c:' + s.color + '">' + s.name + "</a>").join("")}</div>
      <div class="av-foot"><label class="small"><input type="radio" name="avc" value="m"> 바이브</label><label class="small"><input type="radio" name="avc" value="f"> 비비</label><span class="grow"></span><button class="btn sm ghost" data-off>비서 끄기</button></div>
    </div></div>`);
    document.body.appendChild(panel);
    const r = root.getBoundingClientRect();
    panel.style.right = Math.max(8, window.innerWidth - r.right) + "px";
    panel.style.bottom = Math.max(8, window.innerHeight - r.top + 6) + "px";
    $("[data-x]", panel).onclick = closePanel;
    panel.querySelectorAll("[data-done]").forEach((b) => b.onclick = () => {
      const id = b.closest("[data-id]").dataset.id;
      for (const k of ["deadlines", "schedules", "tasks"]) {
        const it = state[k].find((x) => x.id === id);
        if (it) {
          it.done = true;
          save("done");
        }
      }
      setExpr("ok", 2e3);
      say("완료 처리했어요. 수고하셨어요!", 3);
      openPanel();
    });
    panel.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
      nav(b.dataset.go);
      closePanel();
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
    const t = String(text2 || "");
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    const cands = [];
    const blank = (m2) => " ".repeat(m2.length);
    let masked = t.replace(/(관련|근거|호|제)\s*[:：]?[^\n]{0,40}?\(\s*\d{4}\s*[.\-]\s*\d{1,2}\s*[.\-]\s*\d{1,2}\s*\.?\s*\)/g, blank);
    masked = masked.replace(/[가-힣A-Za-z]+\s*-\s*\d+\s*\(\s*\d{4}[.\-]\d{1,2}[.\-]\d{1,2}\.?\s*\)/g, blank);
    const add = (d, score, pos) => {
      if (d) cands.push({ d, score, pos });
    };
    const dueHint = (tail, head = "") => /까지|기한|시한|마감|限/.test(tail + head) || /^\s*\.?\s*(?:\([월화수목금토일]\))?\s*한(?![가-힣])/.test(tail);
    let m;
    const re1 = /(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})\s*일?/g;
    while (m = re1.exec(masked)) {
      const d = mkDate(+m[1], +m[2], +m[3]);
      if (!d) continue;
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
      const mon = addDays(today, -monIdx(today));
      let d2;
      if (/다음|차주|내주|담주/.test(wk)) d2 = addDays(mon, 7 + target);
      else if (/이번|금주/.test(wk)) d2 = addDays(mon, target);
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
    m = /(오전|오후|아침|저녁|밤)?\s*(\d{1,2})\s*(?::|시(?!간))\s*(\d{1,2})?\s*분?/.exec(t);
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
  function extractPlace(text2) {
    const t = String(text2 || "");
    let m;
    const re = /([가-힣A-Za-z0-9\s()\-]{2,30}?)\s*(?:에서|에서요|에서 개최|에서 실시)/g;
    while (m = re.exec(t)) {
      let c = norm(m[1]);
      c = c.replace(/^.*?(?:일시|시간|장소)\s*[:：]\s*/, "");
      c = c.split("\n").pop().trim();
      c = c.replace(/^.*?(?:오전|오후|아침|저녁|밤)?\s*\d{1,2}\s*[:시]\s*\d{0,2}\s*분?\s*/, "");
      c = c.replace(/^\s*(오늘|금일|내일|모레|명일|익일|글피|어제)\s*/, "");
      c = c.replace(/^\s*\d{1,4}\s*[.\-/년월일]+\s*/, "").replace(/^\s*\(?[월화수목금토일]\)?\s*/, "").trim();
      if (c.length >= 2 && c.length <= 28 && PLACE_SUFFIX.some((s) => c.endsWith(s))) return c;
    }
    m = /(?:장소|위치|회의장소|개최장소)\s*[:：]\s*([^\n]{2,40})/.exec(t);
    if (m) {
      const c = cleanTitle(m[1]).split(/\s{2,}|\(/)[0].trim();
      if (c) return c.slice(0, 30);
    }
    const re3 = new RegExp("([가-힣A-Za-z0-9]+(?:\\s[가-힣A-Za-z0-9]+){0,3}?(?:" + PLACE_SUFFIX.join("|") + "))", "g");
    while (m = re3.exec(t)) {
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
    const t = String(text2 || "");
    let m = /(?:^|\n)\s*(?:제\s*목|건\s*명|과제명|사업명|공고명)\s*[:：]\s*([^\n]{2,80})/.exec(t);
    if (m) {
      const v = cleanTitle(m[1]);
      if (v) return v.slice(0, 70);
    }
    for (const re of [/【\s*([^】\n]{3,70})\s*】/, /\[\s*([^\]\n]{3,70})\s*\]/, /〔\s*([^〕\n]{3,70})\s*〕/, /<\s*([^>\n]{3,70})\s*>/]) {
      m = re.exec(t);
      if (m) {
        const v = cleanTitle(m[1]);
        if (v && !/^\d+$/.test(v)) return v.slice(0, 70);
      }
    }
    const ss = sentences(t);
    if (!ss.length) return clip(t, 40);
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
    const t = String(text2 || "");
    let d = KW_DEADLINE.filter((k2) => t.includes(k2)).length * 3;
    let s = KW_SCHEDULE.filter((k2) => t.includes(k2)).length * 3;
    const k = KW_TASK.filter((x) => t.includes(x)).length * 2;
    if (/까지\s*(제출|회신|보고|송부|납부|신청|완료)/.test(t)) d += 12;
    if (/(제출|회신|납부)\s*기한/.test(t)) d += 10;
    if (/(일시|시간)\s*[:：]/.test(t) && /(장소)\s*[:：]/.test(t)) s += 12;
    if (/(개최|실시)(하오니|합니다|예정)/.test(t)) s += 8;
    if (t.trim().length <= 18 && d + s + k === 0) return "메모";
    const best = [["마감", d], ["일정", s], ["업무", k]].sort((a, b) => b[1] - a[1])[0];
    return best[1] <= 0 ? "메모" : best[0];
  }
  function guessPrio(text2) {
    const t = String(text2 || "");
    if (KW_URGENT.some((k) => t.includes(k))) return "긴급";
    if (KW_HIGH.some((k) => t.includes(k))) return "높음";
    return "보통";
  }
  function analyze(text2) {
    const t = String(text2 || "").trim();
    const kind = classify(t);
    let title = extractTitle(t);
    let { date, time } = extractDates(t);
    const place = kind !== "메모" ? extractPlace(t) : "";
    if (kind === "마감" && date && !time) time = "18:00";
    if (kind === "메모" && t.length <= 30) title = cleanTitle(t);
    return { kind, title: title || clip(t, 40), body: t, date, time, place, prio: guessPrio(t) };
  }

  // js/views/desk.js
  var nav2 = () => {
  };
  function setDeskNavigator(fn) {
    nav2 = fn;
  }
  var PRIOS = ["긴급", "높음", "보통", "낮음"];
  var PR = { 긴급: 0, 높음: 1, 보통: 2, 낮음: 3 };
  var TIMES = [""].concat(Array.from({ length: 48 }, (_, i) => String(Math.floor(i / 2)).padStart(2, "0") + ":" + (i % 2 ? "30" : "00")));
  var timeOpts = (v) => TIMES.map((t) => "<option" + (t === v ? " selected" : "") + ' value="' + t + '">' + (t || "시간 없음") + "</option>").join("");
  var prioOpts = (v) => PRIOS.map((p) => "<option" + (p === v ? " selected" : "") + ">" + p + "</option>").join("");
  var live = (a) => a.filter((x) => !x.done && !x.hidden);
  function itemCard(it, kind, opt = {}) {
    const t = todayStr();
    const over = !it.done && it.date && it.date < t && kind !== "일정" && kind !== "메모";
    const dd = it.date && kind !== "메모" ? ddayText(it.date) : "";
    const meta = [it.date ? dateLabel(it.date) + (it.end_date ? "~" + dateLabel(it.end_date) : "") : "", it.time, it.place, it.repeat ? "🔁" + it.repeat : ""].filter(Boolean).join(" · ");
    const el = h('<div class="item p' + (PR[it.prio] ?? 2) + (it.done ? " done" : "") + (over ? " over" : "") + '"><button class="chk" title="완료">' + (it.done ? "✓" : "") + '</button><div class="item-main"><div class="item-title"></div><div class="item-meta"></div>' + (it.body && opt.body !== false ? '<div class="item-body"></div>' : "") + '<div class="thumbs"></div></div><div class="item-side">' + (dd ? '<span class="dd' + (over ? " red" : dd === "D-DAY" ? " today" : "") + '">' + dd + "</span>" : "") + (it.prio && it.prio !== "보통" && kind !== "메모" ? '<span class="pr">' + it.prio + "</span>" : "") + '<button class="icon-btn" data-e title="고치기">✎</button><button class="icon-btn" data-d title="지우기">🗑</button></div></div>');
    $(".item-title", el).textContent = it.title || "(제목 없음)";
    $(".item-meta", el).textContent = [kind && opt.showKind ? kind : "", meta].filter(Boolean).join(" · ");
    if (it.body && opt.body !== false) $(".item-body", el).textContent = clip(it.body, 160);
    $(".chk", el).onclick = () => toggleDone(it, kind);
    $("[data-e]", el).onclick = () => editItem(kind, it);
    $("[data-d]", el).onclick = async () => {
      if (await confirmBox("“" + clip(it.title, 30) + "”을(를) 지울까요?", "지우기", true)) {
        (it.images || []).forEach((n) => imgDel(n));
        removeItem(it);
        toast("지웠습니다.");
      }
    };
    if ((it.images || []).length) loadThumbs($(".thumbs", el), it.images);
    return el;
  }
  async function loadThumbs(box, names) {
    for (const n of names.slice(0, 6)) {
      const b = await imgGet(n);
      if (!b) continue;
      const im = document.createElement("img");
      im.src = URL.createObjectURL(b);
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
    if (it.done && it.repeat && it.date) {
      const nd = nextDate(it.date, it.repeat);
      if (nd) {
        addItem(kind, { ...it, id: void 0, done: false, date: nd, end_date: "", images: [], ts: nowStamp() });
        toast("다음 회차(" + dateLabel(nd) + ")를 만들었습니다.");
      }
    }
    save("done");
  }
  function editItem(kind, it, preset) {
    const isNew = !it;
    const v = it || { title: "", body: "", date: "", time: "", end_date: "", place: "", prio: "보통", repeat: "", ...preset || {} };
    const body = h(`<div class="form">
    <div class="row gap"><label class="lbl inline">종류</label><select class="inp" data-k>${["마감", "일정", "업무", "메모"].map((k) => "<option" + (k === kind ? " selected" : "") + ">" + k + "</option>").join("")}</select>
    <label class="lbl inline">중요도</label><select class="inp" data-prio>${prioOpts(v.prio || "보통")}</select></div>
    <label class="lbl">제목</label><input class="inp" data-title>
    <div class="two"><div><label class="lbl">날짜</label><input type="date" class="inp" data-date></div><div><label class="lbl">시간</label><select class="inp" data-time>${timeOpts(v.time || "")}</select></div></div>
    <div class="two"><div><label class="lbl">종료일(기간 일정)</label><input type="date" class="inp" data-end></div><div><label class="lbl">반복</label><select class="inp" data-rep>${["", "매일", "매주", "매월", "매년"].map((r) => "<option" + (r === (v.repeat || "") ? " selected" : "") + ' value="' + r + '">' + (r || "반복 없음") + "</option>").join("")}</select></div></div>
    <label class="lbl">장소</label><input class="inp" data-place>
    <label class="lbl">내용</label><textarea class="inp" rows="6" data-body></textarea>
    ${isNew ? '<label class="small"><input type="checkbox" data-alsodl> 일정이면 같은 날 마감도 함께 만들기</label>' : ""}
  </div>`);
    $("[data-title]", body).value = v.title || "";
    $("[data-date]", body).value = v.date || "";
    $("[data-end]", body).value = v.end_date || "";
    $("[data-place]", body).value = v.place || "";
    $("[data-body]", body).value = v.body || "";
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
            body: $("[data-body]", b).value,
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
  async function pasteClassify(text2) {
    text2 = String(text2 || "").trim();
    if (!text2) return;
    const r = analyze(text2);
    const body = h(`<div class="form"><p class="muted small">자동으로 읽은 결과입니다. 맞게 고친 뒤 [등록]을 누르세요.${hasKey() ? " [AI로 다시 읽기]는 여러 건을 한 번에 나눠 줍니다." : ""}</p></div>`);
    const res = await openModal({
      title: "붙여넣은 글 등록",
      body,
      buttons: [{ label: "취소", value: null }].concat(hasKey() ? [{ label: "✨ AI로 다시 읽기", value: "ai" }] : []).concat([{ label: "편집해서 등록", kind: "primary", value: "go" }]),
      onOpen: (b) => {
        b.appendChild(h('<div class="kv"><span>종류</span><b>' + esc(r.kind) + "</b><span>제목</span><b>" + esc(r.title) + "</b><span>날짜</span><b>" + esc(r.date ? dateLabel(r.date) : "없음") + " " + esc(r.time) + "</b><span>장소</span><b>" + esc(r.place || "-") + "</b><span>중요도</span><b>" + esc(r.prio) + "</b></div>"));
      }
    });
    if (res === "go") editItem(r.kind, null, r);
    if (res === "ai") aiClassify(text2);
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
            note: { type: "STRING" }
          },
          required: ["kind", "title"]
        }
      }
    },
    required: ["items"]
  };
  async function aiClassify(text2) {
    const table2 = {};
    toast("AI가 읽는 중…", 3e3);
    try {
      const sys = "너는 학교·교육청 업무 비서다. 붙여넣은 공문·메시지에서 사용자가 챙겨야 할 마감(제출·회신 기한), 일정(회의·행사·출장), 업무(할 일)를 뽑는다. 오늘은 " + todayStr() + "이다. 날짜는 YYYY-MM-DD, 시간은 HH:MM(24시간). 문서번호 속 날짜(관련: …(2026. 9. 1.))는 기한이 아니다. 제목은 20자 안팎의 명사형. 날짜 없는 일은 업무로. 없는 값은 빈 문자열.";
      const r = await generate({ system: sys, contents: [{ role: "user", parts: [textPart(maskKeep(text2, table2))] }], json: true, schema: AI_SCHEMA, temperature: 0.1 });
      const items = (JSON.parse(r.text).items || []).map((x) => ({ ...x, title: unmask(x.title, table2), place: unmask(x.place || "", table2) }));
      if (!items.length) return toast("뽑을 항목이 없습니다.");
      const body = h('<div class="ai-list"></div>');
      items.forEach((x, i) => body.appendChild(h('<label class="frow"><input type="checkbox" checked data-i="' + i + '"><span class="ftag">' + esc(x.kind) + '</span><span class="fname">' + esc(x.title) + '</span><span class="fsize">' + esc([x.date && dateLabel(x.date), x.time, x.place].filter(Boolean).join(" ")) + "</span></label>")));
      const ok = await openModal({ title: "AI가 찾은 항목 " + items.length + "건", body, wide: true, buttons: [{ label: "취소", value: null }, { label: "골라서 등록", kind: "primary", onClick: (b) => $$("[data-i]", b).filter((c) => c.checked).map((c) => +c.dataset.i) }] });
      if (!ok) return;
      for (const i of ok) {
        const x = items[i];
        addItem(x.kind, { title: x.title, date: x.date || "", end_date: x.end_date || "", time: x.time || (x.kind === "마감" && x.date ? "18:00" : ""), place: x.place || "", prio: x.prio || "보통", body: text2 });
      }
      toast(ok.length + "건 등록했습니다.");
    } catch (e) {
      toast(e.message, 5e3);
    }
  }
  function renderHome(el) {
    const t = todayStr(), now = /* @__PURE__ */ new Date();
    const overdue = live(state.deadlines.concat(state.tasks)).filter((x) => x.date && x.date < t);
    const todaySc = live(state.schedules).filter((x) => x.date === t || x.end_date && x.date <= t && t <= x.end_date).sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));
    const week = live(state.deadlines).filter((x) => {
      const d = parseDate(x.date);
      return d && diffDays(d, now) >= 0 && diffDays(d, now) <= 7;
    }).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    const tasks = live(state.tasks).filter((x) => !x.date || x.date >= t).sort((a, b) => (PR[a.prio] ?? 2) - (PR[b.prio] ?? 2));
    const nm = (state.settings.userName || "").trim();
    el.innerHTML = "";
    const page = h(`<div class="page home">
    <div class="hero"><div><div class="hero-date">${now.getFullYear()}. ${now.getMonth() + 1}. ${now.getDate()}.(${weekdayKo(now)})</div>
      <h2>${esc(nm ? nm + " " + (state.settings.userCall || "선생님") : "오늘")}, 무엇부터 할까요?</h2>
      <div class="stats"><span><b>${todaySc.length}</b>오늘 일정</span><span><b>${week.length}</b>7일 안 마감</span><span><b>${tasks.length}</b>할 일</span><span class="${overdue.length ? "red" : ""}"><b>${overdue.length}</b>기한 지남</span></div></div>
      <div class="hero-links">
        <button class="tile" data-go="gongmun"><span>📄</span><b>공문 작업실</b><small>AI 작성·수정·점검</small></button>
        <button class="tile" data-go="files"><span>🧰</span><b>파일 도구</b><small>용량 줄이기·PDF·합치기</small></button>
        <button class="tile" data-go="yeobi"><span>🚗</span><b>여비정산</b><small>출장문서 생성기</small></button>
      </div></div>
    <div class="card paste-card"><div class="row between"><h3>📥 붙여넣어 등록</h3><span class="muted small">공문·메신저 글을 붙여 넣으면 마감/일정/업무로 정리합니다 (Ctrl+Enter)</span></div>
      <textarea class="inp" rows="3" data-paste placeholder="예) 2027학년도 학교운동부 운영계획을 12. 18.(금)까지 업무관리시스템으로 제출하여 주시기 바랍니다."></textarea>
      <div class="row gap"><button class="btn primary" data-go-paste>정리해서 등록</button><button class="btn" data-new>＋ 직접 추가</button></div></div>
    <div class="grid2">
      <div class="card"><h3>📅 오늘 일정</h3><div data-l="sc"></div></div>
      <div class="card"><h3>⏰ 7일 안 마감</h3><div data-l="dl"></div></div>
      <div class="card"><h3>☑ 할 일</h3><div data-l="tk"></div></div>
      <div class="card ${overdue.length ? "warn" : ""}"><h3>⚠ 기한 지남</h3><div data-l="ov"></div></div>
    </div>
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
    fill("sc", todaySc, "일정", "오늘 일정이 없습니다.");
    fill("dl", week, "마감", "7일 안 마감이 없습니다.");
    fill("tk", tasks, "업무", "할 일이 없습니다.");
    fill("ov", overdue, (x) => state.deadlines.includes(x) ? "마감" : "업무", "기한 지난 일이 없습니다. 👍");
    $$("[data-go]", page).forEach((b) => b.onclick = () => nav2(b.dataset.go));
    const ta = $("[data-paste]", page);
    const go2 = () => {
      if (ta.value.trim()) {
        pasteClassify(ta.value);
        ta.value = "";
      }
    };
    $("[data-go-paste]", page).onclick = go2;
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) go2();
    });
    $("[data-new]", page).onclick = () => editItem("업무", null);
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
      const t = $("[data-t]", page).value.trim();
      if (!t) return;
      addItem(kind, { title: t, date: $("[data-d]", page).value, time: $("[data-tm]", page).value, prio: $("[data-p]", page).value });
      toast(kind + " 등록: " + clip(t, 30));
    };
    $("[data-add]", page).onclick = add;
    $("[data-t]", page).addEventListener("keydown", (e) => {
      if (e.key === "Enter") add();
    });
    $$("[data-s]", page).forEach((b) => b.onclick = () => {
      f.show = b.dataset.s;
      renderList(el, kind);
    });
    const q = $("[data-q]", page);
    q.oninput = () => {
      f.q = q.value;
      draw();
    };
    $("[data-clean]", page).onclick = async () => {
      const n = arr.filter((x) => x.done).length;
      if (!n) return toast("완료 항목이 없습니다.");
      if (await confirmBox("완료된 " + kind + " " + n + "건을 지울까요? (백업에는 남아 있습니다)", "지우기", true)) {
        state[KIND_KEY[kind]] = arr.filter((x) => !x.done);
        save("clean");
      }
    };
    const draw = () => {
      const box = $("[data-list]", page);
      box.innerHTML = "";
      let list = arr.filter((x) => !x.hidden && (f.show === "all" || (f.show === "done" ? x.done : !x.done)));
      if (f.q.trim()) list = list.filter((x) => (x.title + " " + x.body + " " + x.place).includes(f.q.trim()));
      list.sort((a, b) => a.done - b.done || ((a.date || "9999") + (a.time || "99")).localeCompare((b.date || "9999") + (b.time || "99")) || (PR[a.prio] ?? 2) - (PR[b.prio] ?? 2));
      if (!list.length) box.innerHTML = '<p class="muted empty">항목이 없습니다.</p>';
      list.forEach((x) => box.appendChild(itemCard(x, kind)));
    };
    draw();
  }
  var calMonth = null;
  var calSel = null;
  function renderSchedule(el) {
    const now = /* @__PURE__ */ new Date();
    if (!calMonth) calMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    if (!calSel) calSel = todayStr();
    el.innerHTML = "";
    const y = calMonth.getFullYear(), m = calMonth.getMonth();
    const page = h(`<div class="page"><div class="page-head row between"><h2>📅 일정</h2>
    <div class="row gap"><button class="btn sm" data-prev>◀</button><b class="cal-title">${y}년 ${m + 1}월</b><button class="btn sm" data-next>▶</button><button class="btn sm" data-today>오늘</button><button class="btn sm" data-print>인쇄</button></div></div>
    <div class="cal-wrap"><div class="cal">${"일월화수목금토".split("").map((d, i) => '<div class="cal-h' + (i === 0 ? " sun" : i === 6 ? " sat" : "") + '">' + d + "</div>").join("")}</div>
    <div class="cal-side card"><h3 data-seltitle></h3>
      <div class="addbar col"><input class="inp" data-t placeholder="일정 제목 (예: 학교체육 협의회)"><div class="row gap"><select class="inp" data-tm>${timeOpts("")}</select><input class="inp grow" data-pl placeholder="장소"></div>
      <div class="row gap wrap"><label class="small"><input type="checkbox" data-dl> 마감도 등록</label><span class="grow"></span><button class="btn sm" data-more>자세히</button><button class="btn primary sm" data-add>추가</button></div></div>
      <div data-day></div></div></div></div>`);
    el.appendChild(page);
    const cal = $(".cal", page);
    const first = new Date(y, m, 1);
    const start2 = addDays(first, -first.getDay());
    const t = todayStr();
    const byDay = {};
    const put = (ds, x, k) => {
      (byDay[ds] = byDay[ds] || []).push([k, x]);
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
    for (let i = 0; i < 42; i++) {
      const d = addDays(start2, i), ds = ymd(d);
      if (i >= 35 && d.getMonth() !== m) break;
      const items = (byDay[ds] || []).sort((a, b) => (a[1].time || "99").localeCompare(b[1].time || "99"));
      const cell2 = h('<div class="cal-d' + (d.getMonth() !== m ? " out" : "") + (ds === t ? " today" : "") + (ds === calSel ? " sel" : "") + (d.getDay() === 0 ? " sun" : d.getDay() === 6 ? " sat" : "") + '"><span class="n">' + d.getDate() + "</span></div>");
      items.slice(0, 4).forEach(([k, x]) => cell2.appendChild(h('<div class="ev k-' + k + (x.done ? " done" : "") + '">' + esc((x.time ? x.time + " " : "") + x.title) + "</div>")));
      if (items.length > 4) cell2.appendChild(h('<div class="ev more">+' + (items.length - 4) + "</div>"));
      cell2.onclick = () => {
        calSel = ds;
        renderSchedule(el);
      };
      cell2.ondblclick = () => editItem("일정", null, { date: ds });
      cal.appendChild(cell2);
    }
    $("[data-seltitle]", page).textContent = dateLabel(calSel) + " " + (calSel === t ? "(오늘)" : "");
    const day = $("[data-day]", page);
    const its = byDay[calSel] || [];
    if (!its.length) day.innerHTML = '<p class="muted small">이 날 항목이 없습니다. 위에서 추가하거나 달력 날짜를 두 번 누르세요.</p>';
    its.forEach(([k, x]) => day.appendChild(itemCard(x, k, { showKind: true, body: false })));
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
      calSel = t;
      renderSchedule(el);
    };
    $("[data-print]", page).onclick = () => window.print();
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
      <div class="thumbs" data-th></div><div class="row gap"><button class="btn sm" data-img>🖼 이미지</button><span class="grow"></span><button class="btn primary" data-add>저장</button></div></div>
    <div class="row gap filt"><input class="inp" data-q placeholder="검색"></div><div data-list class="memo-grid"></div></div>`);
    el.appendChild(page);
    const th = $("[data-th]", page);
    const drawTh = async () => {
      th.innerHTML = "";
      for (const n of memoImgs) {
        const b2 = await imgGet(n);
        if (!b2) continue;
        const w = h('<span class="th"><img><button class="icon-btn">✕</button></span>');
        $("img", w).src = URL.createObjectURL(b2);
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
      const q = $("[data-q]", page).value.trim();
      const list = state.memos.filter((x) => !q || (x.title + x.body).includes(q)).sort((a, b2) => b2.pinned - a.pinned || String(b2.ts).localeCompare(String(a.ts)));
      if (!list.length) box.innerHTML = '<p class="muted empty">메모가 없습니다.</p>';
      for (const x of list) {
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
        if (x.body) $(".item-body", c).textContent = clip(x.body, 400);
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
      const q = $("[data-q]", page).value.trim();
      const list = state.snippets.filter((x) => !q || (x.title + x.body).includes(q)).sort((a, b) => b.pinned - a.pinned || (b.used || 0) - (a.used || 0));
      if (!list.length) box.innerHTML = '<p class="muted empty">문구가 없습니다.</p>';
      for (const x of list) {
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
          if (await confirmBox("이 문구를 지울까요?", "지우기", true)) {
            state.snippets.splice(state.snippets.indexOf(x), 1);
            save("snip");
          }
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
      let cur = "", q = false;
      for (const ch of l) {
        if (ch === '"') q = !q;
        else if (ch === "," && !q) {
          out.push(cur);
          cur = "";
        } else cur += ch;
      }
      out.push(cur);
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
      const q = $("[data-q]", page).value.trim();
      const tb = $("tbody", page);
      tb.innerHTML = "";
      const list = state.contacts.filter((c) => !q || CF.some(([k]) => String(c[k] || "").includes(q))).sort((a, b) => b.fav - a.fav || String(a.name).localeCompare(String(b.name), "ko"));
      for (const c of list) {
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
          if (await confirmBox(c.name + " 연락처를 지울까요?", "지우기", true)) {
            state.contacts.splice(state.contacts.indexOf(c), 1);
            save("ct");
          }
        };
        tb.appendChild(tr);
      }
      if (!list.length) tb.innerHTML = '<tr><td colspan="9" class="muted empty">연락처가 없습니다.</td></tr>';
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
          let t = await f[0].text();
          if (t.includes("�")) t = new TextDecoder("euc-kr").decode(await f[0].arrayBuffer());
          $("textarea", bd).value = t;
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
  function renderYeobi(el) {
    el.innerHTML = "";
    const page = h(`<div class="page yeobi"><div class="page-head row between"><div><h2>🚗 여비정산 · 출장문서 생성기</h2><p class="muted small">아래 화면에서 바로 쓰거나, 새 탭으로 크게 여세요. (데이터는 여비정산 앱 쪽에 따로 저장됩니다)</p></div>
    <a class="btn primary" href="${YEOBI_URL}" target="_blank" rel="noopener">새 탭에서 열기 ↗</a></div>
    <iframe class="yeobi-frame" src="${YEOBI_URL}" title="여비정산 출장문서 생성기" loading="lazy" allow="clipboard-write"></iframe></div>`);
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
    let t = ex[0][1];
    if ((basis || "").trim()) t = t.replace(/^1\. 관련: .*$/m, "1. 관련: " + basis.trim());
    return t + "\n";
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
    const prep = (t) => String(t || "").split("\n").map((x) => x.replace(/\s+$/, "")).filter((x) => x.trim());
    const a = prep(before), b = prep(after);
    const ka = a.map((x) => x.trim().replace(/\s+/g, " ")), kb = b.map((x) => x.trim().replace(/\s+/g, " "));
    const n = a.length, mm = b.length;
    const L = Array.from({ length: n + 1 }, () => new Int32Array(mm + 1));
    for (let i2 = n - 1; i2 >= 0; i2--) for (let j2 = mm - 1; j2 >= 0; j2--) L[i2][j2] = ka[i2] === kb[j2] ? L[i2 + 1][j2 + 1] + 1 : Math.max(L[i2 + 1][j2], L[i2][j2 + 1]);
    const out = [];
    let i = 0, j = 0, rem = 0, add = 0;
    while (i < n && j < mm) {
      if (ka[i] === kb[j]) {
        i++;
        j++;
      } else if (L[i + 1][j] >= L[i][j + 1]) {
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
    return String(text2 || "").split("\n").map((line) => line.includes("|") || /x|×|\*/.test(line) && /=/.test(line) ? line : line.replace(/(금)?(?<![\d,.])(\d{1,3}(?:,\d{3})+|\d{4,})\s*원(?!\s*\()/g, (m0, g, digits) => {
      const v = parseInt(digits.replace(/,/g, ""), 10);
      return isNaN(v) ? m0 : "금" + comma(v) + "원(금" + numKorean(v) + "원)";
    })).join("\n");
  }
  var ITEM_PATTERNS = [/^\d{1,2}\.(?:\s|$)/, /^[가-하]\.(?:\s|$)/, /^\d{1,2}\)(?:\s|$)/, /^[가-하]\)(?:\s|$)/, /^\(\d{1,2}\)(?:\s|$)/, /^\([가-하]\)(?:\s|$)/, /^[①-⑳]/, /^[㉮-㉻]/];
  function itemLevel(line) {
    const s = String(line).trim();
    for (let i = 0; i < ITEM_PATTERNS.length; i++) if (ITEM_PATTERNS[i].test(s)) return i;
    return null;
  }
  function stripMarkdown(t) {
    return String(t || "").replace(/^\s*```.*$/gm, "").replace(/^\s{0,3}#{1,6}\s*/gm, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*\*\*|__/g, "").replace(/^(\s*)[*+]\s+/gm, "$1- ");
  }
  function normalizeDates(t) {
    return t.replace(/\b(20\d{2})[-./](\d{1,2})[-./](\d{1,2})\b(?!\.)/g, (m, y, mo, d) => y + ". " + +mo + ". " + +d + ".");
  }
  function normalizeTimes(t) {
    t = t.replace(/(오전|오후)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/g, (m, ap, hh, mi) => {
      let h2 = +hh;
      if (ap === "오후" && h2 < 12) h2 += 12;
      if (ap === "오전" && h2 === 12) h2 = 0;
      return String(h2 % 24).padStart(2, "0") + ":" + String(+(mi || 0) % 60).padStart(2, "0");
    });
    return t.replace(/(?<![\d:])(\d{1,2})\s*시\s*(\d{1,2})\s*분/g, (m, hh, mi) => String(+hh % 24).padStart(2, "0") + ":" + String(+mi % 60).padStart(2, "0"));
  }
  function thousands(t) {
    return t.replace(/(?<![\d,.])(\d{4,})\s*원/g, (m, d) => comma(d) + "원");
  }
  function normalizeItems(t) {
    return t.split("\n").map((ln) => {
      if (ln.includes("|")) return ln;
      const lv = itemLevel(ln);
      if (lv === null) {
        return ln;
      }
      return "  ".repeat(lv) + ln.trim();
    }).join("\n");
  }
  function normalizeAttach(t) {
    const out = [];
    let inA = false;
    for (const ln of t.split("\n")) {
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
  function stripEnd(t) {
    const L = String(t || "").replace(/\s+$/, "").split("\n");
    while (L.length && !L[L.length - 1].trim()) L.pop();
    if (L.length) {
      L[L.length - 1] = L[L.length - 1].replace(END_RE, "");
      if (!L[L.length - 1].trim()) L.pop();
    }
    return L.join("\n").replace(/\s+$/, "");
  }
  function ensureEnd(t) {
    const body = stripEnd(t);
    if (!body) return t;
    const L = body.split("\n");
    if (L[L.length - 1].includes("|")) L.push("끝.");
    else L[L.length - 1] = L[L.length - 1].replace(/\s+$/, "") + "  끝.";
    return L.join("\n") + "\n";
  }
  var WDS = "일월화수목금토";
  function realWd(y, m, d) {
    const x = new Date(y, m - 1, d);
    return x.getMonth() === m - 1 ? WDS[x.getDay()] : null;
  }
  function defYear(t) {
    const m = /20\d{2}/.exec(t || "");
    return m ? +m[0] : (/* @__PURE__ */ new Date()).getFullYear();
  }
  function weekdayMismatches(t) {
    const out = [];
    for (const m of String(t || "").matchAll(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*\(([월화수목금토일])\)/g)) {
      const r = realWd(+m[1], +m[2], +m[3]);
      if (r && r !== m[4]) out.push(m[0].trim() + " → 실제 " + r + "요일");
    }
    const y0 = defYear(t);
    for (const m of String(t || "").matchAll(/(?:(20\d{2})\s*년\s*)?(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*\(([월화수목금토일])\)/g)) {
      const r = realWd(m[1] ? +m[1] : y0, +m[2], +m[3]);
      if (r && r !== m[4]) out.push(m[0].trim() + " → 실제 " + r + "요일");
    }
    return out;
  }
  function fixWeekdays(t) {
    let n = 0;
    t = String(t || "").replace(/(20\d{2})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*\(([월화수목금토일])\)/g, (m0, y, mo, d, w) => {
      const r = realWd(+y, +mo, +d);
      if (r && r !== w) {
        n++;
        return m0.slice(0, -2) + r + ")";
      }
      return m0;
    });
    const y0 = defYear(t);
    t = t.replace(/(?<![\d.]\s?)(?<!20\d{2}\.\s{0,2})\b(\d{1,2})\.\s*(\d{1,2})\.\s*\(([월화수목금토일])\)/g, (m0, mo, d, w) => {
      const r = realWd(y0, +mo, +d);
      if (r && r !== w) {
        n++;
        return m0.slice(0, -2) + r + ")";
      }
      return m0;
    });
    return { text: t, count: n };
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
    let t = applyScope(text2, "");
    t = stripMarkdown(t);
    t = normalizeDates(t);
    const before = t;
    t = normalizeTimes(t);
    if (t !== before) notes.push("시간을 24시간제로 바꿨습니다");
    t = thousands(t);
    t = normalizeItems(t);
    t = normalizeAttach(t);
    t = t.replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{4,}/g, "\n\n\n").trim() + "\n";
    const fw = fixWeekdays(t);
    t = fw.text;
    if (fw.count) notes.push("요일 " + fw.count + "곳을 날짜에 맞게 고쳤습니다");
    if (end) t = ensureEnd(t);
    if (scope) t = applyScope(t, scope);
    return { text: t, notes };
  }
  var HEADER_LINE_RE = /^\s*[[【(]?\s*(제\s*목|수\s*신(?:\s*자)?|경\s*유|발\s*신(?:\s*명\s*의)?|시\s*행(?:\s*일\s*자)?|문\s*서\s*번\s*호)\s*[\]】)]?\s*(?:[:：]\s*|\s{2,}|\t\s*|$)(.*)$/;
  function splitHeader(text2) {
    const L = stripMarkdown(text2).replace(/\r\n?/g, "\n").split("\n");
    let title = "", recv = "", i = 0;
    for (; i < L.length; i++) {
      const s = L[i].trim();
      if (!s) continue;
      if (itemLevel(s) !== null) break;
      const m = HEADER_LINE_RE.exec(s);
      if (!m) break;
      const key = m[1].replace(/\s+/g, "");
      if (key === "제목" && !title) title = m[2].trim();
      else if (key.startsWith("수신") && !recv) recv = m[2].trim();
    }
    let rest = L.slice(i);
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
  function orderErrors(L) {
    const errs = [];
    let eh = null, en = null;
    for (const ln of L) {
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
    const L = text2.split("\n"), nonempty = L.filter((l) => l.trim());
    const cover = kind === "cover" || kind === "edufine";
    const first = nonempty[0].trim();
    const att = L.findIndex((l) => /^\s*붙임(\s|$)/.test(l));
    const main2 = att >= 0 ? L.slice(0, att) : L;
    const attach = att >= 0 ? L.slice(att).filter((l) => l.trim()) : [];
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
    const blanks = L.filter((l) => /○{2,}|20○○|○\.\s*○\.|\(○\)/.test(l)).length;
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
    for (const [re, fmt] of [[/제\s*(\d{1,3})\s*차/g, "제$차"], [/(20\d{2})\s*학년도/g, "$학년도"]]) {
      const t1 = new Set([...String(title).matchAll(re)].map((m) => m[1])), b1 = new Set([...mainText.matchAll(re)].map((m) => m[1]));
      if (t1.size && b1.size && ![...t1].some((x) => b1.has(x))) issues.push(["확인", "제목은 ‘" + [...t1].map((x) => fmt.replace("$", x)).join(", ") + "’인데 본문은 ‘" + [...b1].map((x) => fmt.replace("$", x)).join(", ") + "’입니다."]);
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
      <div class="chips" data-chips>${REFINES.map(([l, t]) => '<button class="chip" data-t="' + esc(t) + '">' + esc(l) + "</button>").join("")}</div>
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
      const t = gm.kind === "cover" ? factsTemplate(gm.bodyForm) : FACTS[gm.kind] || "";
      const ta = $("[data-f=facts]", p);
      ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + t;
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
      const t = e.dataTransfer.getData("text/plain");
      if (t && t.trim()) {
        const ta = $("[data-f=material]", p);
        ta.value = (ta.value ? ta.value + "\n\n" : "") + t;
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
        const t = e.clipboardData.getData("text");
        if (t) {
          e.preventDefault();
          const ta = $("[data-f=material]", p);
          ta.value = (ta.value ? ta.value + "\n\n" : "") + t;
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
      const t = annotateAmounts(getDoc(p));
      if (t === getDoc(p)) toast("병기할 금액이 없습니다.");
      else {
        setDoc(p, t);
        toast("금액에 한글을 병기했습니다.");
      }
    };
    $("[data-check]", p).onclick = () => showCheck(p);
    $("[data-skel]", p).onclick = async () => {
      let t = "";
      if (gm.kind === "cover") t = officialSkeleton(gm.docType, gm.bodyForm, gm.basis);
      else t = SKEL[gm.kind] || "";
      if (!t) return toast("이 종류는 기본 틀이 없습니다.");
      if (getDoc(p).trim() && !await confirmBox("지금 문서를 기본 틀로 바꿀까요? (되돌리기 가능)")) return;
      pushUndo();
      setDoc(p, t);
    };
    $("[data-undo]", p).onclick = () => {
      if (!undo.length) return toast("되돌릴 것이 없습니다.");
      setDoc(p, undo.pop(), false);
      toast("되돌렸습니다.");
    };
    $$("[data-copy]", p).forEach((b) => b.onclick = async () => {
      const k = b.dataset.copy;
      const full = exportText();
      const t = k === "title" ? gm.title : k === "body" ? getDoc(p) : full;
      if (!t.trim()) return toast("복사할 내용이 없습니다.");
      const ok = k === "hwp" ? await copyRich(full) : await copyText(t);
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
  function setDoc(p, t, push = true) {
    const ta = $("[data-doc]", p || root2);
    if (push && ta.value !== t) pushUndo();
    ta.value = t;
    gm.doc = t;
    persist();
  }
  function pushUndo() {
    const cur = gm.doc || "";
    if (undo[undo.length - 1] !== cur) {
      undo.push(cur);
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
      html += '<label class="lbl">결재·발송 구분</label><select class="inp" data-s="docType">' + DOC_TYPES.map((t) => "<option>" + t + "</option>").join("") + '</select><label class="lbl">본문 형태</label><select class="inp" data-s="bodyForm">' + BODY_FORMS.map((t) => "<option>" + t + "</option>").join("") + "</select>";
    } else if (k === "plan" || k === "report") {
      const list = k === "plan" ? PLAN_TYPES : REPORT_TYPES;
      if (!list.includes(gm.planType)) gm.planType = list[0];
      html += '<label class="lbl">사업 유형</label><select class="inp" data-s="planType">' + list.map((t) => "<option>" + t + "</option>").join("") + "</select>";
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
    const t = ta.value.trim();
    if (!t) return toast("받은 답을 붙여 넣어 주세요.");
    const txt = unmask(t.replace(/^```[a-z]*\n?|```$/gm, ""), gm.maskTable);
    if (lastExternal === "edit") takeEdited(p, getDoc(p), txt);
    else takeWritten(p, txt);
    ta.value = "";
    $("[data-pastebox]", p).hidden = true;
    toast("문서에 넣었습니다.");
  }
  function showCheck(p, extra = []) {
    const list = extra.concat(checkDoc(getDoc(p), { kind: gm.kind, docType: gm.docType, title: gm.title, basis: gm.basis }));
    const box = $("[data-out]", p);
    box.hidden = false;
    box.innerHTML = '<h3>자동 점검</h3><ul class="checks">' + list.map(([g, m]) => '<li class="g-' + esc(g) + '"><b>' + esc(g) + "</b> " + esc(m) + "</li>").join("") + "</ul>";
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
     <button class="btn sm" data-avreset>비서 위치 처음대로</button>
     <p class="muted small">이름은 이 브라우저에만 저장되고 AI에는 보내지 않습니다.</p></div>
   <div class="card"><h3>🎨 화면</h3>
     <label class="lbl">테마</label><div class="themes">${THEMES.map((t) => '<button class="theme-sw" data-theme="' + t.key + '" style="--b:' + t.bg + ";--a:" + t.accent + ";--c:" + t.card + '" title="' + t.name + '"><i></i><span>' + t.name + "</span></button>").join("")}</div>
     <label class="lbl">글자 크기 <b data-fsv></b></label><input type="range" min="12" max="20" data-fs>
     <label class="row gap"><input type="checkbox" data-c="notify"> 일정·마감 알림 (이 탭이 열려 있을 때)</label>
     <div class="two"><div><label class="lbl">일정 미리 알림(분 전)</label><input type="number" class="inp" data-n="preAlertMin" min="0" max="120"></div></div></div>
   <div class="card"><h3>✨ AI (Gemini API)</h3>
     <p class="muted small">키는 이 브라우저에만 저장되고 백업 파일에는 들어가지 않습니다. 키가 없거나 호출이 막히면 [요청문 복사 → Gemini/Claude/ChatGPT]로 쓸 수 있습니다.</p>
     <label class="lbl">API 키 <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" class="small">키 받기 ↗</a></label>
     <div class="row gap"><input class="inp grow" type="password" data-s="geminiKey" autocomplete="off" placeholder="AIza…"><button class="btn sm" data-show>보기</button><button class="btn sm" data-test>연결 확인</button></div>
     <div class="two"><div><label class="lbl">기본 모델</label><input class="inp" list="models" data-s="model"></div><div><label class="lbl">대체 모델</label><input class="inp" list="models" data-s="fallbackModel"></div></div>
     <datalist id="models">${MODEL_CATALOG.map(([m, n]) => '<option value="' + m + '">' + n + "</option>").join("")}</datalist>
     <label class="row gap"><input type="checkbox" data-c="maskPersonal"> 휴대전화·이메일·주민번호는 가려서 보내고 결과에서 되살리기</label>
     <label class="lbl">발송 범위 문구 발신 약칭</label><input class="inp" data-s="gmSender" placeholder="시교육청"></div>
   <div class="card"><h3>💾 백업 · 옮기기</h3>
     <p class="muted small">모든 자료는 <b>이 PC의 이 브라우저</b>에만 저장됩니다. 다른 PC·브라우저로 옮기거나 지우기 전에는 백업 파일을 받아 두세요. 하루 한 번 자동 백업(7일치)도 브라우저 안에 남깁니다.</p>
     <div class="row gap wrap"><button class="btn primary" data-exp>백업 파일 받기</button><button class="btn" data-imp>백업 불러오기</button><button class="btn" data-auto>자동 백업에서 되살리기</button></div>
     <h4>데스크앱(Compact Desk)에서 옮겨 오기</h4>
     <p class="muted small">데스크앱 폴더의 <code>compact_desk_data.json</code>을 고르면 마감·일정·업무·메모·문구·연락처를 가져옵니다. (메모 사진 파일은 옮겨지지 않습니다)</p>
     <div class="row gap"><button class="btn" data-desk="merge">합쳐서 가져오기</button><button class="btn" data-desk="replace">바꿔서 가져오기</button></div>
     <p class="muted small" data-cnt></p></div>
   <div class="card" data-autostart><h3>🖥 컴퓨터 켤 때 자동으로 열기</h3>
     <p class="muted small">웹앱은 스스로 켜지지 못해서, 윈도우 '시작프로그램' 폴더에 바로가기를 넣어 두는 방식으로 켭니다.</p>
     <ol class="small steps">
       <li><button class="btn sm primary" data-shortcut>바로가기 파일 받기</button> (${esc(APP.name)}.url)</li>
       <li><b>Win + R</b> → <code>shell:startup</code> 입력 → 열린 폴더에 받은 파일을 옮겨 넣기</li>
       <li>다음부터 컴퓨터를 켜면 기본 브라우저로 자동으로 열립니다.</li></ol>
     <p class="small"><button class="btn sm" data-install>앱으로 설치(별도 창)</button> <span class="muted">크롬·엣지에서 설치하면 작업표시줄에 고정하고 따로 창으로 쓸 수 있습니다. 설치 후에는 시작프로그램 폴더에 설치된 앱 바로가기를 넣으면 됩니다.</span></p>
     <p class="small muted">한글 도우미도 켤 때 같이 실행하려면 <code>hangul_helper_실행.bat</code>의 바로가기를 같은 폴더에 넣으세요.</p>
     <details class="small"><summary>데스크앱과 달라지는 점</summary><p class="muted pre">· 알림은 이 화면(탭이나 설치한 앱 창)이 열려 있을 때 울립니다. 닫혀 있으면 울리지 않습니다.
· 트레이 아이콘·항상 위·창 투명도는 브라우저에서는 할 수 없습니다.
· 자료는 이 브라우저에만 저장됩니다. 다른 PC에서 쓰려면 백업 파일로 옮기세요.</p></details></div>
   <div class="card"><h3>ℹ ${esc(fullName())}</h3>
     <p>버전 ${APP.version}${IS_DEMO ? " · <b>데모 체험 중</b>" : ""}</p>
     <p><a href="${APP.instaUrl}" target="_blank" rel="noopener">✦ ${esc(APP.credit)} · ${esc(APP.insta)}</a></p>
     <div class="row gap wrap"><a class="btn sm" href="#intro">소개 화면 보기</a><a class="btn sm" href="?demo=1#home" target="_blank" rel="noopener">데모 새 탭으로 열기</a></div></div>
  </div></div>`);
    el.appendChild(page);
    $$("[data-s]", page).forEach((i) => {
      i.value = s[i.dataset.s] ?? "";
      i.addEventListener("change", () => {
        s[i.dataset.s] = i.value.trim();
        save("settings");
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
        const r = await generate({ contents: [{ role: "user", parts: [textPart('"연결됨" 한 단어로만 답하세요.')] }], maxTokens: 20 });
        toast("✅ " + r.model + " 연결됨", 3500);
      } catch (e) {
        toast("❌ " + e.message, 6e3);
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
      const list = await listBackups();
      if (!list.length) return toast("자동 백업이 아직 없습니다.");
      const bd = h("<div>" + list.map((b, i) => '<div class="hrow"><div><b>' + esc(b.at) + "</b><small>마감 " + b.data.deadlines.length + " · 일정 " + b.data.schedules.length + " · 업무 " + b.data.tasks.length + " · 메모 " + b.data.memos.length + '</small></div><button class="btn sm" data-i="' + i + '">되살리기</button></div>').join("") + "</div>");
      openModal({
        title: "자동 백업",
        body: bd,
        onOpen: (b, close) => $$("[data-i]", b).forEach((x) => x.onclick = async () => {
          if (!await confirmBox("이 시점으로 되돌릴까요?", "되돌리기", true)) return;
          applyData(list[+x.dataset.i].data);
          save("restore");
          close(null);
          toast("되살렸습니다.");
          cnt();
        })
      });
    };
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
    ["🧰", "한글 파일 도구", "한글 파일 용량 줄이기, PDF 변환, 여러 파일 하나로 합치기. 비서에게 파일을 끌어 놓으면 할 일을 골라 줍니다."],
    ["📅", "마감·일정·업무", "공문을 붙여 넣으면 마감·일정·업무로 자동 정리. 달력, 반복 일정, 기한 알림."],
    ["🙋", "화면 비서 바이브·비비", "오늘 일정과 마감을 알려 주고, 파일 변환을 도와주는 비서. 켜고 끌 수 있습니다."],
    ["🚗", "여비정산", "여비정산 · 출장문서 생성기를 한 화면에서 바로 엽니다."],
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
    <section class="ld-feats">${FEATURES.map(([i, t, d]) => '<div class="ld-feat"><span>' + i + "</span><b>" + t + "</b><p>" + d + "</p></div>").join("")}</section>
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
      if (r.av === "off") s.avatarOn = false;
      else {
        s.avatarOn = true;
        s.avatarChar = r.av;
      }
      save("settings");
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
    const t = /* @__PURE__ */ new Date();
    const d = (n) => ymd(addDays(t, n));
    const it = (o) => ({ id: newId("d"), body: "", time: "", end_date: "", place: "", prio: "보통", done: false, hidden: false, link_id: "", repeat: "", images: [], ts: nowStamp(), ...o });
    state.settings.userName = "체험";
    state.settings.userCall = "선생님";
    state.settings.avatarOn = true;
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

  // js/app.js
  var VIEWS = {
    home: { label: "홈", icon: "🏠", group: "", render: renderHome },
    deadline: { label: "마감", icon: "⏰", group: "업무", render: (el) => renderList(el, "마감"), badge: () => state.deadlines.filter((x) => !x.done && x.date && x.date <= todayStr()).length },
    schedule: { label: "일정", icon: "📅", group: "업무", render: renderSchedule },
    task: { label: "업무", icon: "☑", group: "업무", render: (el) => renderList(el, "업무") },
    memo: { label: "메모", icon: "📝", group: "업무", render: renderMemo },
    gongmun: { label: "공문 작업실", icon: "📄", group: "문서", render: renderGongmun, sticky: true },
    files: { label: "파일 도구", icon: "🧰", group: "문서", render: renderFileTools, sticky: true },
    yeobi: { label: "여비정산", icon: "🚗", group: "문서", render: renderYeobi, sticky: true },
    snippet: { label: "자주 쓰는 문구", icon: "📌", group: "자료", render: renderSnippets },
    contact: { label: "연락처", icon: "👥", group: "자료", render: renderContacts },
    settings: { label: "설정·백업", icon: "⚙", group: "관리", render: renderSettings, sticky: true }
  };
  var current = "home";
  var main = () => $("#main");
  function buildNav() {
    const nav4 = $("#nav");
    nav4.innerHTML = "";
    let g = null;
    for (const [k, v] of Object.entries(VIEWS)) {
      if (v.group !== g) {
        g = v.group;
        if (g) nav4.appendChild(h('<div class="nav-group">' + g + "</div>"));
      }
      const b = h('<a class="nav-btn" href="#' + k + '" data-v="' + k + '"><span class="ni">' + v.icon + '</span><span class="nl">' + v.label + '</span><span class="badge" hidden></span></a>');
      nav4.appendChild(b);
    }
    nav4.appendChild(h('<div class="nav-group">AI 바로가기</div>'));
    for (const s of AI_SITES) nav4.appendChild(h('<a class="nav-btn ext" style="--c:' + s.color + '" href="' + s.url + '" target="_blank" rel="noopener"><span class="ni dot"></span><span class="nl">' + s.name + " ↗</span></a>"));
    nav4.appendChild(h('<a class="nav-credit" href="' + APP.instaUrl + '" target="_blank" rel="noopener">✦ ' + APP.credit + "<small>" + fullName() + " v" + APP.version + "</small></a>"));
    updateBadges();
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
    if (!VIEWS[view]) view = "home";
    if (location.hash !== "#" + view) {
      location.hash = view;
      return;
    }
    current = view;
    $$(".nav-btn").forEach((b) => b.classList.toggle("on", b.dataset.v === view));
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
    <button class="btn sm" data-quick title="붙여넣어 등록 (Alt+N)">＋ 빠른 등록</button>
    <button class="btn sm" data-av title="화면 비서 켜기/끄기"></button>`;
    $("[data-menu]", hd).onclick = () => document.body.classList.toggle("nav-open");
    const av = $("[data-av]", hd);
    const drawAv = () => {
      av.textContent = state.settings.avatarOn ? "🙋 비서 끄기" : "🙋 비서 켜기";
      av.classList.toggle("on", !!state.settings.avatarOn);
    };
    av.onclick = () => {
      setAvatarOn(!state.settings.avatarOn);
      drawAv();
    };
    drawAv();
    $("[data-quick]", hd).onclick = quickAdd;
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
    const t = await openModal2({ title: "빠른 등록", body, buttons: [{ label: "취소", value: null }, { label: "정리하기", kind: "primary", onClick: (b) => $("textarea", b).value }] });
    if (t && t.trim()) pasteClassify(t);
  }
  function globalDrop() {
    let dc = 0;
    const ov = h('<div id="dropOverlay"><div>📂 놓으면 무엇을 할지 고를 수 있어요<br><small>한글 용량 줄이기 · PDF 변환 · 합치기 · 공문 참고 자료</small></div></div>');
    document.body.appendChild(ov);
    window.addEventListener("dragenter", (e) => {
      if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes("Files")) {
        dc++;
        ov.classList.add("on");
      }
    });
    window.addEventListener("dragleave", () => {
      dc = Math.max(0, dc - 1);
      if (!dc) ov.classList.remove("on");
    });
    window.addEventListener("dragover", (e) => e.preventDefault());
    window.addEventListener("drop", (e) => {
      dc = 0;
      ov.classList.remove("on");
      const fs = Array.from(e.dataTransfer.files || []);
      if (fs.length) {
        e.preventDefault();
        openFileActions(fs);
        return;
      }
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      e.preventDefault();
      const txt = e.dataTransfer.getData("text/plain");
      if (txt && txt.trim().length > 2 && !document.querySelector(".modal-back")) pasteClassify(txt);
    });
    document.addEventListener("paste", (e) => {
      const t = e.target;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable || t.closest("[data-drop]"))) return;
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
    const now = /* @__PURE__ */ new Date(), t = todayStr();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const pre = +state.settings.preAlertMin || 0;
    for (const x of state.schedules) {
      if (x.done || x.hidden || x.date !== t || !x.time) continue;
      const [hh, mm] = x.time.split(":").map(Number);
      const m = hh * 60 + mm;
      if (pre && nowMin >= m - pre && nowMin < m) notify("pre_" + x.id + t, "⏰ " + (m - nowMin) + "분 뒤 일정", x.time + " " + clip(x.title, 40) + (x.place ? " · " + x.place : ""));
      if (nowMin >= m && nowMin < m + 2) notify("on_" + x.id + t, "📅 지금 일정", x.time + " " + clip(x.title, 40));
    }
    if (now.getHours() >= 9) {
      const dl = state.deadlines.filter((x) => !x.done && !x.hidden && x.date === t);
      if (dl.length) notify("dl_" + t, "📌 오늘 마감 " + dl.length + "건", dl.slice(0, 3).map((x) => "· " + clip(x.title, 30) + (x.time ? " " + x.time : "")).join("\n"));
    }
  }
  function boot() {
    header2();
    buildNav();
    setNavigator(go);
    setDeskNavigator(go);
    setGmNavigator(go);
    initAvatar();
    globalDrop();
    onChange((reason) => rerender(reason));
    window.addEventListener("hashchange", () => {
      if (location.hash === "#intro") return showLanding(() => go("home"));
      go(location.hash.slice(1));
    });
    window.addEventListener("beforeunload", () => {
      flush();
    });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flush();
    });
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        quickAdd();
      }
    });
    const first = location.hash.slice(1);
    go(first && first !== "intro" ? first : "home");
    checkAlarms();
    setInterval(checkAlarms, 3e4);
    let day = todayStr();
    setInterval(() => {
      if (todayStr() !== day) {
        day = todayStr();
        rerender("day");
      }
    }, 6e4);
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    window.__installPrompt = e;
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
    const begin = () => {
      if (!$("#top").children.length) boot();
      if (!state.settings.onboarded) setTimeout(() => onboarding(go), 300);
    };
    if (!hasStarted() || location.hash === "#intro") showLanding(begin);
    else begin();
  }
  start().catch((e) => {
    console.error(e);
    document.body.appendChild(h('<pre class="fatal"></pre>')).textContent = "시작하지 못했습니다: " + e.message;
  });
})();
