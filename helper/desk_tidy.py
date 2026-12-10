# -*- coding: utf-8 -*-
"""
폴더 정리 (AD 도우미)  ·  Made by SmartVibe
---------------------------------------------------------------------------
· 고른 폴더 '바로 아래'에 흩어진 파일을 종류별 폴더(한글 문서·PDF·엑셀…)로 옮깁니다.
· 지우지 않습니다. 하위 폴더 안은 건드리지 않습니다.
· 숨김·시스템 파일, 바로 가기(.lnk), 받는 중인 파일, 방금(30초 안) 바뀐 파일은 그대로 둡니다.
· 같은 이름이 이미 있으면 '이름 (2)' 처럼 번호를 붙입니다.
· 정리할 때마다 기록을 남겨 [되돌리기]로 원래 자리에 돌려놓을 수 있습니다(최근 10번).
"""
import datetime
import json
import os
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
BIN_NAMES = {c[0] for c in CATS} | {OTHER[0], FOLDER_BIN[0]}
ICONS = dict([(c[0], c[1]) for c in CATS] + [OTHER, FOLDER_BIN])

SKIP_NAMES = {"desktop.ini", "thumbs.db", ".ds_store", "ntuser.dat"}
SKIP_EXT = {".lnk", ".url", ".crdownload", ".part", ".partial", ".download", ".opdownload", ".tmp"}
PRESETS = [("downloads", "다운로드"), ("desktop", "바탕화면"), ("documents", "문서")]
DEFAULT_OPTS = {"by_month": False, "folders": False}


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


# ---------------------------------------------------------------- 등록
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
        for k in DEFAULT_OPTS:
            if k in (opts or {}):
                c["opts"][k] = bool(opts[k])
        _write(CONF_FILE, c)
        return c["opts"]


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
    undo = {"run": last["id"], "at": last.get("at", ""), "name": last.get("name", ""), "count": len(last.get("moves", []))} if last else None
    return {"folders": folders, "presets": presets, "opts": c["opts"], "undo": undo,
            "bins": [{"name": n, "icon": ICONS[n]} for n in [x[0] for x in CATS] + [OTHER[0]]]}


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


def _unique(dst_dir, name, taken):
    base, e = os.path.splitext(name)
    cand, i = name, 2
    while os.path.exists(os.path.join(dst_dir, cand)) or os.path.normcase(os.path.join(dst_dir, cand)) in taken:
        cand = "%s (%d)%s" % (base, i, e)
        i += 1
    taken.add(os.path.normcase(os.path.join(dst_dir, cand)))
    return cand


def plan(path, opts=None, now=None):
    """옮길 목록과 건너뛸 목록을 만듭니다(실제로 옮기지는 않음)."""
    opts = dict(DEFAULT_OPTS, **(opts or {}))
    why = blocked_reason(path)
    if why:
        raise TidyError(why)
    now = now or time.time()
    moves, skipped, taken = [], [], set()
    try:
        names = sorted(os.listdir(path), key=lambda s: s.lower())
    except OSError as e:
        raise TidyError("폴더를 읽지 못했어요: %s" % e)
    root = _is_root(path)
    for name in names:
        src = os.path.join(path, name)
        low = name.lower()
        if os.path.islink(src):
            skipped.append((name, "바로 가기"))
            continue
        if os.path.isdir(src):
            if not opts["folders"] or name in BIN_NAMES:
                continue
            if root:
                continue                          # 드라이브 맨 위의 폴더는 옮기지 않음
            if _hidden(src, name):
                continue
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
        if now - st.st_mtime < FRESH_SEC:
            skipped.append((name, "방금 바뀐 파일"))
            continue
        cat = category(name)
        dst_dir = os.path.join(path, cat)
        if opts["by_month"]:
            dst_dir = os.path.join(dst_dir, datetime.datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m"))
        moves.append({"src": src, "name": name, "cat": cat, "dir": dst_dir, "as": _unique(dst_dir, name, taken), "isdir": False, "size": st.st_size})
    return moves, skipped


def _cats(moves):
    order = [c[0] for c in CATS] + [OTHER[0], FOLDER_BIN[0]]
    out = []
    for cat in order:
        its = [m for m in moves if m["cat"] == cat]
        if its:
            out.append({"name": cat, "icon": ICONS[cat], "count": len(its), "size": sum(m.get("size", 0) for m in its),
                        "samples": [m["name"] for m in its[:3]]})
    return out


def preview(folder_id):
    f = _find(folder_id)
    moves, skipped = plan(f["path"], conf()["opts"])
    return {"folder": f, "total": len(moves), "cats": _cats(moves),
            "skipped": [{"name": n, "why": w} for n, w in skipped[:30]], "skippedCount": len(skipped)}


# ---------------------------------------------------------------- 정리 · 되돌리기
def run(folder_id, progress=None):
    with LOCK:
        f = _find(folder_id)
        path = f["path"]
        moves, skipped = plan(path, conf()["opts"])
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
            runs.insert(0, {"id": run_id, "at": at, "folder": path, "name": f.get("name", ""),
                            "moves": [[x["src"], x["dst"]] for x in done], "dirs": made})
            _write(LOG_FILE, {"runs": runs[:KEEP_RUNS]})
        c = conf()
        for x in c["folders"]:
            if x.get("id") == folder_id:
                x["last"] = {"at": at, "moved": len(done)}
        _write(CONF_FILE, c)
        cats = _cats([{"cat": x["cat"], "name": x["name"]} for x in done])
        return {"run": run_id if done else None, "folder": dict(f, last={"at": at, "moved": len(done)}), "total": len(done),
                "moved": [{"name": x["name"], "cat": x["cat"], "to": os.path.relpath(x["dst"], path)} for x in done],
                "cats": cats, "skippedCount": len(skipped), "skipped": [{"name": n, "why": w} for n, w in skipped[:30]],
                "errors": errors[:30], "errorCount": len(errors)}


def run_all(progress=None):
    out = []
    for f in conf()["folders"]:
        if not os.path.isdir(f.get("path", "")):
            continue
        try:
            out.append(run(f["id"], progress))
        except TidyError as e:
            out.append({"folder": f, "total": 0, "moved": [], "cats": [], "skippedCount": 0, "skipped": [], "errors": [], "errorCount": 0, "fail": str(e)})
    return out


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
