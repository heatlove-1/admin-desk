# -*- coding: utf-8 -*-
"""
폴더 정리 (AD 도우미)  ·  Made by SmartVibe
---------------------------------------------------------------------------
고른 폴더 '바로 아래'에 흩어진 파일을 폴더로 옮깁니다. 지우지 않습니다.

한 파일이 갈 곳은 이 순서로 정합니다(켜 둔 방식만):
  1) 중복      내용이 같은 파일이 이미 있으면            → 중복 의심/
  2) 내 규칙   이름에 등록한 낱말이 있으면               → (내가 정한 업무 폴더)/
  3) 학교별    이름에 학교명이 있으면                    → 학교별/○○초등학교/
  4) 종류별    나머지                                   → 한글 문서/ · PDF/ · 엑셀·표/ …
  5) 오래된 파일(예: 6개월 넘게 안 바뀜)은 위와 같은 구조로 → 보관/…

· 숨김·시스템 파일, 바로 가기(.lnk), 받는 중인 파일, 방금(30초 안) 바뀐 파일은 그대로 둡니다.
· 같은 이름이 이미 있으면 '이름 (2)' 처럼 번호를 붙입니다.
· 정리할 때마다 기록을 남겨 [되돌리기]로 원래 자리에 돌려놓을 수 있습니다(최근 10번).
· 자동 정리를 켜면 도우미가 켜질 때와 하루 한 번, 받은 지 하루 지난 파일만 옮깁니다.
"""
import datetime
import hashlib
import json
import os
import re
import shutil
import tempfile
import threading
import time
import uuid

DATA_DIR = os.path.join(os.environ.get("APPDATA", tempfile.gettempdir()), "AD_helper")
CONF_FILE = os.path.join(DATA_DIR, "tidy.json")
LOG_FILE = os.path.join(DATA_DIR, "tidy_log.json")
KEEP_RUNS = 10
FRESH_SEC = 30                  # 이 시간 안에 바뀐 파일은 아직 쓰는 중일 수 있어 건너뜀
LOCK = threading.RLock()

# (폴더 이름, 그림, 확장자)
CATS = [
    ("한글 문서", "📘", {".hwp", ".hwpx", ".hwt", ".hml", ".hwpml"}),
    ("PDF", "📕", {".pdf"}),
    ("엑셀·표", "📗", {".xls", ".xlsx", ".xlsm", ".xlsb", ".csv", ".tsv", ".cell", ".ods"}),
    ("발표 자료", "📙", {".ppt", ".pptx", ".pps", ".ppsx", ".show", ".odp", ".key"}),
    ("워드·글", "📄", {".doc", ".docx", ".txt", ".rtf", ".md", ".odt"}),
    ("사진·그림", "🖼", {".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".heic", ".heif", ".tif", ".tiff", ".svg", ".ico", ".psd", ".ai", ".raw"}),
    ("영상·소리", "🎬", {".mp4", ".mov", ".avi", ".mkv", ".wmv", ".webm", ".m4v", ".mp3", ".wav", ".m4a", ".flac", ".wma", ".aac", ".ogg"}),
    ("압축 파일", "🗜", {".zip", ".7z", ".rar", ".egg", ".alz", ".tar", ".gz", ".tgz", ".bz2"}),
    ("설치 파일", "💿", {".exe", ".msi", ".msix", ".apk", ".dmg", ".iso"}),
    ("웹·코드", "🧩", {".html", ".htm", ".json", ".xml", ".js", ".css", ".py", ".ipynb", ".java", ".c", ".cpp", ".sql"}),
]
OTHER = ("기타", "📦")
FOLDER_BIN = ("폴더 모음", "🗂")
SCHOOL_BIN = ("학교별", "🏫")
DUP_BIN = ("중복 의심", "📑")
ARCHIVE_BIN = ("보관", "🗄")
RULE_ICON = "📂"
TYPE_NAMES = [c[0] for c in CATS] + [OTHER[0]]
BIN_NAMES = set(TYPE_NAMES) | {FOLDER_BIN[0]}
SPECIAL = {SCHOOL_BIN[0], DUP_BIN[0], ARCHIVE_BIN[0]}
ICONS = dict([(c[0], c[1]) for c in CATS] + [OTHER, FOLDER_BIN, SCHOOL_BIN, DUP_BIN, ARCHIVE_BIN])

SKIP_NAMES = {"desktop.ini", "thumbs.db", ".ds_store", "ntuser.dat"}
SKIP_EXT = {".lnk", ".url", ".crdownload", ".part", ".partial", ".download", ".opdownload", ".tmp"}
PRESETS = [("downloads", "다운로드"), ("desktop", "바탕화면"), ("documents", "문서")]
DEFAULT_OPTS = {"by_month": False, "folders": False,
                "rules_on": True,                         # 내 규칙(업무별)
                "school": False,                          # 학교별
                "dup": False,                             # 중복 파일 찾기
                "archive": False, "archive_months": 6,    # 오래된 파일 보관
                "auto": False, "auto_min_age_h": 24}      # 자동 정리(받은 지 이 시간이 지난 파일만)
MONTH_RE = re.compile(r"^\d{4}-\d{2}$")
STOP_WORDS = {"최종", "수정", "사본", "복사본", "붙임", "첨부", "파일", "문서", "자료", "제목", "없음", "서식", "양식", "작성", "제출",
              "new", "final", "copy", "the", "img", "image", "스크린샷", "캡처", "kakaotalk", "photo", "scan", "untitled"}


class TidyError(Exception):
    pass


# ---------------------------------------------------------------- 저장
def _read(path, default):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def _write(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False)
    os.replace(tmp, path)


def conf():
    c = _read(CONF_FILE, {})
    if not isinstance(c, dict):
        c = {}
    c.setdefault("folders", [])
    c["opts"] = dict(DEFAULT_OPTS, **(c.get("opts") or {}))
    c["rules"] = [r for r in (c.get("rules") or []) if isinstance(r, dict) and r.get("words") and r.get("folder")]
    c["schools"] = [s for s in (c.get("schools") or []) if isinstance(s, str) and s.strip()]
    return c


def _runs():
    d = _read(LOG_FILE, {})
    return d.get("runs", []) if isinstance(d, dict) else []


# ---------------------------------------------------------------- 폴더 찾기
def _norm(p):
    return os.path.normcase(os.path.abspath(p)).rstrip("\\/")


def _is_root(p):
    p = os.path.abspath(p)
    return os.path.dirname(p) == p


def _known_win(guid):
    """윈도우가 알려 주는 진짜 위치(OneDrive로 옮겨진 바탕화면 등)."""
    import ctypes
    from ctypes import wintypes

    class GUID(ctypes.Structure):
        _fields_ = [("Data1", wintypes.DWORD), ("Data2", wintypes.WORD), ("Data3", wintypes.WORD), ("Data4", ctypes.c_ubyte * 8)]

    u = uuid.UUID(guid)
    g = GUID()
    g.Data1, g.Data2, g.Data3 = u.fields[0], u.fields[1], u.fields[2]
    for i, b in enumerate(u.bytes[8:]):
        g.Data4[i] = b
    out = ctypes.c_wchar_p()
    fn = ctypes.windll.shell32.SHGetKnownFolderPath
    fn.argtypes = [ctypes.POINTER(GUID), wintypes.DWORD, wintypes.HANDLE, ctypes.POINTER(ctypes.c_wchar_p)]
    fn.restype = ctypes.c_long
    if fn(ctypes.byref(g), 0, None, ctypes.byref(out)) != 0:
        return None
    path = out.value
    try:
        free = ctypes.windll.ole32.CoTaskMemFree
        free.argtypes = [ctypes.c_void_p]
        free(ctypes.cast(out, ctypes.c_void_p))
    except Exception:
        pass
    return path


_GUIDS = {"downloads": "374DE290-123F-4565-9164-39C4925E467B",
          "desktop": "B4BFCC3A-DB2C-424C-B029-7FE99A87C641",
          "documents": "FDD39AD0-238F-46AF-ADB4-6C85480369C7"}
_FALLBACK = {"downloads": ["Downloads", "다운로드"],
             "desktop": ["Desktop", "바탕 화면", os.path.join("OneDrive", "Desktop"), os.path.join("OneDrive", "바탕 화면")],
             "documents": ["Documents", "문서", os.path.join("OneDrive", "Documents"), os.path.join("OneDrive", "문서")]}


def known_folder(key):
    if key not in _GUIDS:
        return None
    if os.name == "nt":
        try:
            p = _known_win(_GUIDS[key])
            if p and os.path.isdir(p):
                return p
        except Exception:
            pass
    home = os.path.expanduser("~")
    for name in _FALLBACK[key]:
        p = os.path.join(home, name)
        if os.path.isdir(p):
            return p
    return None


def blocked_reason(path):
    """정리하면 안 되는 폴더면 까닭을 돌려줍니다(괜찮으면 빈 글)."""
    if not path or not os.path.isdir(path):
        return "폴더를 찾지 못했어요."
    n = _norm(path)
    home = _norm(os.path.expanduser("~"))
    if n == home:
        return "사용자 폴더 전체는 정리할 수 없어요. 그 안의 폴더(다운로드·바탕화면 등)를 골라 주세요."
    if os.name == "nt":
        sysdrive = _norm((os.environ.get("SystemDrive") or "C:") + "\\")
        if _is_root(path) and n == sysdrive:
            return "윈도우가 설치된 드라이브(%s)의 맨 위는 정리할 수 없어요. 그 안의 폴더를 골라 주세요." % (os.environ.get("SystemDrive") or "C:")
        for env in ("WINDIR", "ProgramFiles", "ProgramFiles(x86)", "ProgramData", "APPDATA", "LOCALAPPDATA"):
            v = os.environ.get(env)
            if v and (n == _norm(v) or n.startswith(_norm(v) + os.sep)):
                return "윈도우·프로그램이 쓰는 폴더라 정리할 수 없어요."
    else:
        if n in ("", "/") or n in ("/etc", "/usr", "/bin", "/var", "/sys", "/proc"):
            return "시스템 폴더라 정리할 수 없어요."
    if n == _norm(DATA_DIR) or n.startswith(_norm(DATA_DIR) + os.sep):
        return "도우미가 쓰는 폴더라 정리할 수 없어요."
    if not os.access(path, os.W_OK):
        return "이 폴더에는 쓸 수 없어요(권한 없음)."
    return ""


# ---------------------------------------------------------------- 등록 · 설정
def _find(folder_id):
    for f in conf()["folders"]:
        if f.get("id") == folder_id:
            return f
    raise TidyError("등록한 폴더를 찾지 못했어요. 다시 추가해 주세요.")


def add_folder(path, name=None):
    path = os.path.abspath(path)
    why = blocked_reason(path)
    if why:
        raise TidyError(why)
    with LOCK:
        c = conf()
        for f in c["folders"]:
            if _norm(f.get("path", "")) == _norm(path):
                return f
        f = {"id": uuid.uuid4().hex[:10], "path": path, "name": name or (os.path.basename(path.rstrip("\\/")) or path),
             "added": time.strftime("%Y-%m-%d %H:%M"), "last": None}
        c["folders"].append(f)
        _write(CONF_FILE, c)
        return f


def add_preset(key):
    p = known_folder(key)
    if not p:
        raise TidyError("이 PC에서 그 폴더를 찾지 못했어요. [다른 폴더 고르기]로 직접 골라 주세요.")
    return add_folder(p, dict(PRESETS).get(key))


def remove_folder(folder_id):
    with LOCK:
        c = conf()
        c["folders"] = [f for f in c["folders"] if f.get("id") != folder_id]
        _write(CONF_FILE, c)


def set_opts(opts):
    with LOCK:
        c = conf()
        for k, dv in DEFAULT_OPTS.items():
            if k not in (opts or {}):
                continue
            v = opts[k]
            if isinstance(dv, bool):
                c["opts"][k] = bool(v)
            else:
                try:
                    v = int(v)
                except Exception:
                    continue
                lo, hi = (1, 120) if k == "archive_months" else (0, 720)
                c["opts"][k] = max(lo, min(hi, v))
        _write(CONF_FILE, c)
        return c["opts"]


def safe_folder(name):
    """폴더 이름으로 쓸 수 없는 글자를 빼고 다듬습니다."""
    s = re.sub(r'[\\/:*?"<>|\r\n\t]+', " ", str(name or "")).strip().strip(".").strip()
    s = re.sub(r"\s+", " ", s)[:60].strip()
    if s in SPECIAL or s == FOLDER_BIN[0]:
        s += " 자료"
    return s


def set_rules(rules):
    """내 규칙: [{'words': ['정산', '결산'], 'folder': '정산보고서'}] — 위에 있는 규칙이 먼저입니다."""
    out = []
    for r in (rules or [])[:60]:
        if not isinstance(r, dict):
            continue
        words = r.get("words")
        if isinstance(words, str):
            words = re.split(r"[,，/]+", words)
        words = [str(w).strip()[:30] for w in (words or []) if str(w).strip()][:8]
        if not words:
            continue
        folder = safe_folder(r.get("folder") or words[0])
        if folder:
            out.append({"words": words, "folder": folder})
    with LOCK:
        c = conf()
        c["rules"] = out
        _write(CONF_FILE, c)
    return out


def set_schools(names):
    """학교별 정리에 쓸 학교·기관 이름(AD 화면의 제출·취합 명단에서 보내 줍니다)."""
    seen, out = set(), []
    for n in (names or [])[:3000]:
        n = str(n).strip()
        if len(n) >= 2 and n not in seen:
            seen.add(n)
            out.append(n[:40])
    with LOCK:
        c = conf()
        c["schools"] = out
        _write(CONF_FILE, c)
    return len(out)


def listing():
    c = conf()
    reg = {_norm(f.get("path", "")) for f in c["folders"]}
    presets = []
    for key, label in PRESETS:
        p = known_folder(key)
        if p:
            presets.append({"key": key, "name": label, "path": p, "registered": _norm(p) in reg})
    folders = [dict(f, exists=os.path.isdir(f.get("path", ""))) for f in c["folders"]]
    runs = _runs()
    last = runs[0] if runs else None
    undo = {"run": last["id"], "at": last.get("at", ""), "name": last.get("name", ""), "count": len(last.get("moves", [])),
            "auto": bool(last.get("auto"))} if last else None
    return {"folders": folders, "presets": presets, "opts": c["opts"], "undo": undo, "rules": c["rules"],
            "schoolCount": len(c["schools"]), "autoLast": c.get("auto_last", ""), "v": 2,
            "bins": [{"name": n, "icon": ICONS[n]} for n in TYPE_NAMES]}


# ---------------------------------------------------------------- 학교명 찾기(웹앱의 제출·취합과 같은 방식)
_SEP_RE = re.compile(r"[\s_\-–—()\[\]【】{}<>〈〉「」『』.,·ㆍ~!@#$%^&*+=|\\/:;'\"`]")
_CITY_RE = re.compile(r"부산광역시|광역시|특별시|특별자치시|특별자치도")
_EXT_RE = re.compile(r"\.[^.]{1,5}$")
_FULL = {"여고": "여자고등학교", "여중": "여자중학교", "고": "고등학교", "중": "중학교", "초": "초등학교"}
_ORG_RE = re.compile(r"([가-힣]{1,8}?(?:여자고등학교|여자중학교|고등학교|중학교|초등학교|유치원|교육지원청))(?![가-힣])")
_OTHER_RE = re.compile(r"^[가-힣]{1,4}?(초등학교|중학교|고등학교|초|중|고|여고|여중)")
_NOT_OTHER_RE = re.compile(r"^(등|학교|정산|결과|계획|신청|보고|운영|제출|명단|서식|붙임|파일|자료|최종|수정|사본|꿈나무|운동부|체육)")


def norm_name(s):
    s = _EXT_RE.sub("", str(s or ""))
    return _SEP_RE.sub("", _CITY_RE.sub("", s))


def name_variants(name):
    n = norm_name(name)
    v = [n]
    for suffix, rep in (("여자고등학교", "여고"), ("여자중학교", "여중"), ("고등학교", "고"), ("중학교", "중"), ("초등학교", "초"), ("학교", "")):
        if n.endswith(suffix):
            s = n[:-len(suffix)] + rep
            if len(s) >= 2:
                v.append(s)
    m = re.match(r"^(.+?)(여고|여중|고|중|초)$", n)
    if m:
        v.append(m.group(1) + _FULL[m.group(2)])
    return [x for x in dict.fromkeys(v) if len(x) >= 2]


def match_school(text, targets):
    """명단에서 이 파일 이름에 맞는 학교를 찾습니다. 여러 곳과 똑같이 비슷하면(애매하면) None."""
    t = norm_name(text)
    best, best_len, tie = None, 0, []
    for tg in targets:
        for v in name_variants(tg):
            at = t.find(v)
            while at >= 0:
                short = re.search(r"(고|중|초|여고|여중)$", v) and not v.endswith("학교")
                rest = t[at + len(v):]
                looks_other = bool(_OTHER_RE.match(rest)) and not _NOT_OTHER_RE.match(rest)
                if not (short and looks_other):
                    if len(v) > best_len:
                        best, best_len, tie = tg, len(v), [tg]
                    elif len(v) == best_len and best != tg and tg not in tie:
                        tie.append(tg)
                    break
                at = t.find(v, at + 1)
    if not best or len(tie) > 1:
        return None
    return best


def find_school(name, schools):
    """→ 학교 폴더 이름 또는 None. 명단에 있으면 명단의 이름 그대로, 없으면 '○○초등학교' 꼴만 인정합니다."""
    if schools:
        m = match_school(name, schools)
        if m:
            return safe_folder(m)
    s = re.sub(r"[_\-()\[\]]", " ", _EXT_RE.sub("", name))
    m = _ORG_RE.search(s)
    return safe_folder(m.group(1)) if m else None


# ---------------------------------------------------------------- 무엇을 어디로
def _hidden(path, name):
    if name.startswith(".") or name.startswith("~$") or name.startswith("$"):
        return True
    try:
        attr = getattr(os.stat(path), "st_file_attributes", 0)
        return bool(attr & (0x2 | 0x4))          # 숨김 | 시스템
    except Exception:
        return False


def category(name):
    e = os.path.splitext(name)[1].lower()
    for cat, _icon, exts in CATS:
        if e in exts:
            return cat
    return OTHER[0]


def match_rule(name, rules):
    base = os.path.splitext(name)[0].lower()
    for r in rules:
        for w in r["words"]:
            if w.lower() in base:
                return r["folder"]
    return None


def classify(name, opts, rules, schools):
    """→ (표시할 묶음 이름, 폴더 안 경로 조각들). 내 규칙 → 학교별 → 종류별 순서."""
    if opts.get("rules_on") and rules:
        f = match_rule(name, rules)
        if f:
            return f, [f]
    if opts.get("school"):
        s = find_school(name, schools)
        if s:
            return SCHOOL_BIN[0], [SCHOOL_BIN[0], s]
    cat = category(name)
    return cat, [cat]


def _unique(dst_dir, name, taken):
    base, e = os.path.splitext(name)
    cand, i = name, 2
    while os.path.exists(os.path.join(dst_dir, cand)) or os.path.normcase(os.path.join(dst_dir, cand)) in taken:
        cand = "%s (%d)%s" % (base, i, e)
        i += 1
    taken.add(os.path.normcase(os.path.join(dst_dir, cand)))
    return cand


def _digest(path, size, cache):
    """내용 지문. 2GB가 넘으면 앞·뒤 16MB만 읽습니다(시간 절약)."""
    if path in cache:
        return cache[path]
    h = hashlib.sha256()
    try:
        with open(path, "rb") as f:
            if size > 2 * 1024 ** 3:
                h.update(f.read(16 * 1024 * 1024))
                f.seek(-16 * 1024 * 1024, os.SEEK_END)
                h.update(f.read())
                h.update(str(size).encode())
            else:
                for chunk in iter(lambda: f.read(4 * 1024 * 1024), b""):
                    h.update(chunk)
        cache[path] = h.hexdigest()
    except OSError:
        cache[path] = None
    return cache[path]


def managed_dirs(rules):
    """정리가 만들어 쓰는 맨 위 폴더 이름들(종류 폴더 + 내 규칙 폴더 + 학교별)."""
    return list(dict.fromkeys(TYPE_NAMES + [r["folder"] for r in rules] + [SCHOOL_BIN[0]]))


def _bin_files(path, rules):
    """정리해 둔 폴더 안의 파일들 (전체 경로, 폴더 기준 경로 조각). 깊이는 폴더/파일, 폴더/연-월/파일, 학교별/학교/파일 까지만."""
    for top in managed_dirs(rules):
        d = os.path.join(path, top)
        if not os.path.isdir(d):
            continue
        try:
            entries = sorted(os.listdir(d))
        except OSError:
            continue
        for n in entries:
            p = os.path.join(d, n)
            if os.path.isfile(p) and not _hidden(p, n):
                yield p, [top, n]
            elif os.path.isdir(p) and (top == SCHOOL_BIN[0] or MONTH_RE.match(n)):
                try:
                    subs = sorted(os.listdir(p))
                except OSError:
                    continue
                for n2 in subs:
                    p2 = os.path.join(p, n2)
                    if os.path.isfile(p2) and not _hidden(p2, n2):
                        yield p2, [top, n, n2]


def plan(path, opts=None, now=None, rules=None, schools=None, min_age=None):
    """옮길 목록과 건너뛸 목록을 만듭니다(실제로 옮기지는 않음). min_age: 이 초보다 최근에 바뀐 파일은 건너뜀(자동 정리용)."""
    opts = dict(DEFAULT_OPTS, **(opts or {}))
    rules = rules or []
    schools = schools or []
    why = blocked_reason(path)
    if why:
        raise TidyError(why)
    now = now or time.time()
    fresh = max(FRESH_SEC, min_age or 0)
    old_sec = max(1, int(opts.get("archive_months") or 6)) * 30.44 * 86400 if opts.get("archive") else None
    moves, skipped, taken = [], [], set()
    try:
        names = sorted(os.listdir(path), key=lambda s: s.lower())
    except OSError as e:
        raise TidyError("폴더를 읽지 못했어요: %s" % e)
    root = _is_root(path)
    keep_dirs = set(managed_dirs(rules)) | BIN_NAMES | SPECIAL
    loose = []
    for name in names:
        src = os.path.join(path, name)
        low = name.lower()
        if os.path.islink(src):
            skipped.append((name, "바로 가기"))
            continue
        if os.path.isdir(src):
            if not opts["folders"] or name in keep_dirs or root or _hidden(src, name):
                continue                          # 드라이브 맨 위의 폴더, 정리용 폴더는 옮기지 않음
            dst_dir = os.path.join(path, FOLDER_BIN[0])
            moves.append({"src": src, "name": name, "cat": FOLDER_BIN[0], "dir": dst_dir, "as": _unique(dst_dir, name, taken), "isdir": True})
            continue
        if not os.path.isfile(src):
            continue
        if low in SKIP_NAMES or _hidden(src, name):
            skipped.append((name, "숨김·시스템 파일"))
            continue
        e = os.path.splitext(low)[1]
        if e in (".lnk", ".url"):
            skipped.append((name, "바로 가기"))
            continue
        if e in SKIP_EXT:
            skipped.append((name, "받는 중인 파일"))
            continue
        try:
            st = os.stat(src)
        except OSError:
            skipped.append((name, "읽을 수 없음"))
            continue
        # '받은 때'는 윈도우에서는 만든 시각도 봅니다(USB에서 복사한 파일은 고친 시각이 옛날이어도 방금 받은 것).
        got = max(st.st_mtime, st.st_ctime) if os.name == "nt" else st.st_mtime
        if now - got < fresh:
            skipped.append((name, "방금 바뀐 파일" if fresh <= FRESH_SEC else "받은 지 얼마 안 된 파일"))
            continue
        loose.append((name, src, st))

    # 중복 찾기: 크기가 같은 것끼리만 내용을 비교합니다. 먼저 있던(더 오래된) 파일을 원본으로 둡니다.
    by_size, cache = {}, {}
    if opts.get("dup"):
        for p, _rel in _bin_files(path, rules):
            try:
                by_size.setdefault(os.path.getsize(p), []).append(p)
            except OSError:
                pass
        loose.sort(key=lambda x: (x[2].st_mtime, x[0].lower()))

    for name, src, st in loose:
        size = st.st_size
        if opts.get("dup") and size > 0:
            same = by_size.get(size, [])
            d = _digest(src, size, cache) if same else None
            if d and any(_digest(o, size, cache) == d for o in same):
                dst_dir = os.path.join(path, DUP_BIN[0])
                moves.append({"src": src, "name": name, "cat": DUP_BIN[0], "dir": dst_dir, "as": _unique(dst_dir, name, taken), "isdir": False, "size": size})
                continue
            by_size.setdefault(size, []).append(src)
        cat, parts = classify(name, opts, rules, schools)
        if opts["by_month"] and parts[0] in TYPE_NAMES:
            parts = parts + [datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m")]
        if old_sec and now - st.st_mtime > old_sec:
            cat, parts = ARCHIVE_BIN[0], [ARCHIVE_BIN[0]] + parts
        dst_dir = os.path.join(path, *parts)
        moves.append({"src": src, "name": name, "cat": cat, "dir": dst_dir, "as": _unique(dst_dir, name, taken), "isdir": False, "size": size})

    # 오래된 파일 보관: 이미 정리해 둔 폴더 안의 오래된 파일도 같은 구조로 '보관' 아래에 옮깁니다.
    if old_sec:
        for p, rel in _bin_files(path, rules):
            try:
                st = os.stat(p)
            except OSError:
                continue
            if now - st.st_mtime <= old_sec:
                continue
            dst_dir = os.path.join(path, ARCHIVE_BIN[0], *rel[:-1])
            moves.append({"src": p, "name": "/".join(rel), "cat": ARCHIVE_BIN[0], "dir": dst_dir, "as": _unique(dst_dir, rel[-1], taken), "isdir": False, "size": st.st_size})
    moves.sort(key=lambda m: m["name"].lower())
    return moves, skipped


def _icon(cat):
    return ICONS.get(cat, RULE_ICON)


def _cats(moves, rules=None):
    """묶음별 개수(표시 순서: 내 규칙 → 학교별 → 종류 → 폴더 모음 → 중복 의심 → 보관)."""
    rule_names = [r["folder"] for r in (rules or [])]
    seen = list(dict.fromkeys(m["cat"] for m in moves))
    fixed = [SCHOOL_BIN[0]] + TYPE_NAMES + [FOLDER_BIN[0], DUP_BIN[0], ARCHIVE_BIN[0]]
    custom = [c for c in rule_names if c in seen] + [c for c in seen if c not in rule_names and c not in fixed]
    out = []
    for cat in custom + [c for c in fixed if c in seen]:
        its = [m for m in moves if m["cat"] == cat]
        out.append({"name": cat, "icon": _icon(cat), "count": len(its), "size": sum(m.get("size", 0) for m in its),
                    "samples": [m["name"] for m in its[:3]]})
    return out


def preview(folder_id):
    f = _find(folder_id)
    c = conf()
    moves, skipped = plan(f["path"], c["opts"], rules=c["rules"], schools=c["schools"])
    return {"folder": f, "total": len(moves), "cats": _cats(moves, c["rules"]),
            "skipped": [{"name": n, "why": w} for n, w in skipped[:30]], "skippedCount": len(skipped)}


def scan(folder_ids=None):
    """흩어진 파일 이름과 자주 나오는 낱말(규칙 만들기·AI 제안용). 파일 내용은 읽지 않습니다."""
    c = conf()
    names = []
    for f in c["folders"]:
        if folder_ids and f.get("id") not in folder_ids:
            continue
        if not os.path.isdir(f.get("path", "")):
            continue
        try:
            moves, _skip = plan(f["path"], dict(c["opts"], dup=False, archive=False, folders=False), rules=[], schools=[])
        except TidyError:
            continue
        names += [m["name"] for m in moves if not m.get("isdir")]
    names = names[:500]
    files, shown = {}, {}                  # 낱말 → 그 낱말이 든 파일 번호들
    for i, n in enumerate(names):
        base = os.path.splitext(n)[0]
        for w in re.findall(r"[가-힣]{2,}|[A-Za-z]{3,}", base):
            k = w.lower()                      # 영문은 대소문자를 가리지 않고 셉니다(PAPS = paps)
            if k in STOP_WORDS or re.search(r"(초등학교|중학교|고등학교|유치원)$", w):
                continue
            files.setdefault(k, set()).add(i)
            if k not in shown or sum(ch.isupper() for ch in w) > sum(ch.isupper() for ch in shown[k]):
                shown[k] = w               # 보여 줄 때는 대문자로 쓴 쪽(PAPS)을 고릅니다
    # '정산'은 '정산보고서'에도 들어 있으니 함께 셉니다(규칙도 '들어 있으면'으로 찾기 때문에 개수가 맞습니다).
    count = {}
    for k in files:
        hit = set(files[k])
        for other, idx in files.items():
            if other != k and other.startswith(k):
                hit |= idx
        count[k] = len(hit)
    used = {w.lower() for r in c["rules"] for w in r["words"]}
    words = sorted([(shown[k], v) for k, v in count.items() if v >= 2 and k not in used], key=lambda x: (-x[1], x[0]))[:16]
    return {"names": names, "words": [{"word": w, "count": k} for w, k in words]}


# ---------------------------------------------------------------- 정리 · 되돌리기
def run(folder_id, progress=None, auto=False):
    with LOCK:
        f = _find(folder_id)
        path = f["path"]
        c0 = conf()
        min_age = int(c0["opts"].get("auto_min_age_h") or 0) * 3600 if auto else None
        moves, skipped = plan(path, c0["opts"], rules=c0["rules"], schools=c0["schools"], min_age=min_age)
        done, errors, made = [], [], []
        for i, m in enumerate(moves, 1):
            try:
                d = m["dir"]
                if not os.path.isdir(d):
                    # 새로 만드는 폴더(되돌릴 때 비어 있으면 치움): 위에서부터 차례로 기록
                    chain, x = [], d
                    while x and not os.path.isdir(x) and _norm(x) != _norm(path):
                        chain.append(x)
                        x = os.path.dirname(x)
                    os.makedirs(d, exist_ok=True)
                    made.extend(reversed(chain))
                dst = os.path.join(d, m["as"])
                if os.path.exists(dst):                       # 그사이 같은 이름이 생겼으면 다시 번호를 붙임
                    dst = os.path.join(d, _unique(d, m["as"], set()))
                shutil.move(m["src"], dst)
                done.append({"src": m["src"], "dst": dst, "name": m["name"], "cat": m["cat"]})
            except Exception as e:
                errors.append({"name": m["name"], "why": "쓰는 중이거나 옮길 수 없음" if isinstance(e, PermissionError) else str(e)[:120]})
            if progress and (i == 1 or i % 20 == 0):
                progress("%d/%d 옮기는 중" % (i, len(moves)))
        run_id = uuid.uuid4().hex[:12]
        at = time.strftime("%Y-%m-%d %H:%M")
        if done:
            runs = _runs()
            runs.insert(0, {"id": run_id, "at": at, "folder": path, "name": f.get("name", ""), "auto": bool(auto),
                            "moves": [[x["src"], x["dst"]] for x in done], "dirs": made})
            _write(LOG_FILE, {"runs": runs[:KEEP_RUNS]})
        c = conf()
        for x in c["folders"]:
            if x.get("id") == folder_id:
                x["last"] = {"at": at, "moved": len(done)}
        _write(CONF_FILE, c)
        cats = _cats([{"cat": x["cat"], "name": x["name"]} for x in done], c0["rules"])
        return {"run": run_id if done else None, "folder": dict(f, last={"at": at, "moved": len(done)}), "total": len(done),
                "moved": [{"name": x["name"], "cat": x["cat"], "to": os.path.relpath(x["dst"], path)} for x in done],
                "cats": cats, "skippedCount": len(skipped), "skipped": [{"name": n, "why": w} for n, w in skipped[:30]],
                "errors": errors[:30], "errorCount": len(errors), "auto": bool(auto)}


def run_all(progress=None, auto=False):
    out = []
    for f in conf()["folders"]:
        if not os.path.isdir(f.get("path", "")):
            continue
        try:
            out.append(run(f["id"], progress, auto))
        except TidyError as e:
            out.append({"folder": f, "total": 0, "moved": [], "cats": [], "skippedCount": 0, "skipped": [], "errors": [], "errorCount": 0, "fail": str(e)})
    return out


def auto_due(today=None):
    """자동 정리를 켜 두었고 오늘 아직 안 했으면 True."""
    c = conf()
    today = today or time.strftime("%Y-%m-%d")
    return bool(c["opts"].get("auto")) and c.get("auto_last") != today and any(os.path.isdir(f.get("path", "")) for f in c["folders"])


def run_auto(progress=None):
    """자동 정리 한 번(받은 지 정해 둔 시간이 지난 파일만). → 결과 목록"""
    with LOCK:
        c = conf()
        c["auto_last"] = time.strftime("%Y-%m-%d")
        _write(CONF_FILE, c)
        return run_all(progress, auto=True)


def undo(run_id=None):
    """정리한 것을 원래 자리로. run_id 가 없으면 가장 최근 것."""
    with LOCK:
        runs = _runs()
        if not runs:
            raise TidyError("되돌릴 정리 기록이 없어요.")
        r = next((x for x in runs if x.get("id") == run_id), None) if run_id else runs[0]
        if not r:
            raise TidyError("그 정리 기록은 이미 지워졌어요.")
        back, lost, failed = 0, 0, 0
        for src, dst in reversed(r.get("moves", [])):
            if not os.path.exists(dst):
                lost += 1                         # 정리한 뒤 사용자가 옮기거나 이름을 바꾼 파일
                continue
            try:
                target = src
                if os.path.exists(target):
                    d, n = os.path.split(src)
                    base, e = os.path.splitext(n)
                    i = 2
                    while os.path.exists(target):
                        target = os.path.join(d, "%s (되돌림 %d)%s" % (base, i, e))
                        i += 1
                os.makedirs(os.path.dirname(target), exist_ok=True)
                shutil.move(dst, target)
                back += 1
            except Exception:
                failed += 1
        for d in reversed(r.get("dirs", [])):     # 정리하면서 만든 폴더가 비었으면 치움(비어 있지 않으면 그대로)
            try:
                os.rmdir(d)
            except OSError:
                pass
        _write(LOG_FILE, {"runs": [x for x in runs if x.get("id") != r.get("id")]})
        return {"restored": back, "missing": lost, "failed": failed, "name": r.get("name", ""), "folder": r.get("folder", "")}


def open_dir(path):
    if not os.path.isdir(path):
        raise TidyError("폴더를 찾지 못했어요.")
    if os.name == "nt":
        os.startfile(path)          # noqa: 윈도우 전용
    return True


def summary_line(res):
    """비서 말풍선용 한 줄."""
    if res.get("fail"):
        return res["fail"]
    n = res.get("total", 0)
    if not n:
        return "정리할 파일이 없어요 (이미 깔끔해요)"
    return "%d개 → %d개 폴더" % (n, len(res.get("cats", [])))
