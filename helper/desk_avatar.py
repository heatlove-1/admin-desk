# -*- coding: utf-8 -*-
"""
AD 바탕화면 비서 (데스크앱처럼 창 테두리 없이, 다른 프로그램 위에 늘 떠 있는 비서)
---------------------------------------------------------------------------
· 한글 도우미(hangul_helper.py)가 켜질 때 같이 뜹니다. 브라우저를 닫아도 떠 있습니다.
· 할 일 목록은 AD 웹앱이 보내 준 것을 PC에 저장해 두고 씁니다(재부팅 뒤에도 바로 보임).
· 비서를 누르면 오늘 할 일 · 끌어 놓은 파일 · 붙여 넣은 글은 AD 웹앱으로 넘겨 처리합니다.
"""
import datetime
import json
import os
import queue
import random
import sys
import tempfile
import threading
import time
import uuid
import webbrowser

try:
    import desk_tools
except Exception:          # 파일 작업 모듈이 없으면 예전처럼 AD로 넘김
    desk_tools = None
try:
    import desk_tidy       # 폴더 정리
except Exception:
    desk_tidy = None

KEY = "#ff00fe"                 # 이 색은 투명하게 보입니다
KEY_RGB = (255, 0, 254)
EDGE_RGB = (70, 64, 72)         # 반투명 가장자리를 칠할 색(윤곽선 비슷한 색)
DEFAULT_URL = "https://heatlove-1.github.io/admin-desk/"
APP_TITLE = "Admin Desk"        # AD 창 제목에 들어 있는 글자(창 찾기용)
DATA_DIR = os.path.join(os.environ.get("APPDATA", tempfile.gettempdir()), "AD_helper")
STATE_FILE = os.path.join(DATA_DIR, "avatar_state.json")
PREFS_FILE = os.path.join(DATA_DIR, "avatar_prefs.json")
IDLE = ["normal", "normal", "normal", "think", "coffee", "note", "search", "ok", "happy"]
AI_SITES = [("Gemini", "https://gemini.google.com/app"), ("Claude", "https://claude.ai/new"), ("ChatGPT", "https://chatgpt.com/")]
FONT = "맑은 고딕" if os.name == "nt" else "TkDefaultFont"
EDU, EDU_RED = "#7c3aed", "#dc2626"          # 에듀파인 알림 색
EDU_URL = "https://klef.pen.go.kr/"

def _safe_print(*a):
    """콘솔이 한글을 못 쓰는 곳(GitHub 시험 PC 등)에서도 멈추지 않게."""
    try:
        print(*a, flush=True)
    except Exception:
        try:
            print(*(str(x).encode("ascii", "replace").decode() for x in a), flush=True)
        except Exception:
            pass


_log = _safe_print


def _read_json(path, default):
    try:
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return default


def _write_json(path, obj):
    try:
        os.makedirs(DATA_DIR, exist_ok=True)
        tmp = path + ".tmp"
        with open(tmp, "w", encoding="utf-8") as f:
            json.dump(obj, f, ensure_ascii=False)
        os.replace(tmp, path)
    except Exception as e:
        _log("비서 저장 실패: %s" % e)


def res_dir():
    """비서 그림 폴더(exe 안에 묶인 것 → 저장소의 assets/avatar 순서로 찾음)."""
    cands = []
    base = getattr(sys, "_MEIPASS", None)
    if base:
        cands.append(os.path.join(base, "avatar"))
    here = os.path.dirname(os.path.abspath(__file__))
    cands += [os.path.join(here, "avatar"), os.path.join(here, "..", "assets", "avatar")]
    for c in cands:
        if os.path.isfile(os.path.join(c, "m_normal.png")):
            return c
    return None


# ------------------------------------------------------------------ 웹앱과 주고받기
class Bridge:
    """HTTP 쪽(다른 스레드)과 화면 쪽(tk)이 함께 쓰는 상자."""

    def __init__(self):
        self.lock = threading.Lock()
        self.cmds = []            # 웹앱이 가져갈 명령
        self.files = {}           # 끌어 놓은 파일 id -> (경로, 이름)
        self.ui = queue.Queue()   # 화면 쪽에 할 일
        self.state = _read_json(STATE_FILE, {})
        self.running = False
        self.visible = False
        self.last_web = 0
        self.first_run = False
        self.autostart = None     # (켜짐 확인, 켜기/끄기) 함수 묶음
        self.hangul = None        # {'convert', 'merge'} 한글 기능(도우미가 넣어 줌)
        self.edufine = {}         # 에듀파인 알리미(크롬 확장)가 보낸 현황

    # 웹앱 → 비서
    def set_state(self, st):
        st["savedAt"] = time.time()
        with self.lock:
            self.state = st
            self.last_web = time.time()
        _write_json(STATE_FILE, st)
        self.ui.put(("state", st))

    def show(self, on):
        self.ui.put(("show", bool(on)))

    def say(self, text, sec=6, expr=None):
        self.ui.put(("say", text, sec, expr))

    # 비서 → 웹앱
    def push(self, cmd):
        cmd["at"] = time.time()
        with self.lock:
            self.cmds.append(cmd)
            self.cmds = self.cmds[-50:]

    def take(self):
        with self.lock:
            out, self.cmds = self.cmds, []
            self.last_web = time.time()
            # 10분 지난 명령은 버림
        return [c for c in out if time.time() - c.get("at", 0) < 600]

    def add_file(self, path):
        fid = uuid.uuid4().hex
        with self.lock:
            self.files[fid] = (path, os.path.basename(path))
        return fid

    def file(self, fid):
        with self.lock:
            return self.files.get(fid)

    # 에듀파인 알리미 → 비서
    def set_edufine(self, d):
        if d.get("snap"):
            with self.lock:
                self.edufine = dict(d["snap"], recvAt=time.time(), ext=d.get("ext") or self.edufine.get("ext"))
        ev = d.get("event")
        if ev and ev.get("title"):
            if ev.get("kind") == "session":
                # 로그아웃 알림이 짧은 사이에 되풀이되면 한 번만 보여 줍니다
                # (예전 알리미는 탭을 두 개 열어 두면 연장한 뒤에도 15초마다 다시 보냈습니다).
                now = time.time()
                if now - getattr(self, "_session_alert_at", 0) < 240:
                    return
                self._session_alert_at = now
            self.ui.put(("edufine", ev))

    def edufine_snap(self):
        with self.lock:
            e = dict(self.edufine)
        if not e or time.time() - e.get("recvAt", 0) > 15 * 60:
            return None
        return e

    def status(self):
        return {"running": self.running, "visible": self.visible, "lastWeb": self.last_web}


# ------------------------------------------------------------------ 오늘 할 일 계산
def _d(s):
    try:
        return datetime.date.fromisoformat((s or "")[:10])
    except Exception:
        return None


def briefing(st, today=None):
    today = today or datetime.date.today()
    t = today.isoformat()
    items = [x for x in st.get("items", []) if not x.get("done")]
    dl = [x for x in items if x.get("kind") == "deadline"]
    sc = [x for x in items if x.get("kind") == "schedule"]
    tk_ = [x for x in items if x.get("kind") == "task"]
    overdue = [x for x in dl + tk_ if x.get("date") and x["date"] < t]
    today_sc = sorted([x for x in sc if x.get("date") == t or (x.get("end_date") and x.get("date", "") <= t <= x["end_date"])],
                      key=lambda x: x.get("time") or "99")
    today_dl = [x for x in dl if x.get("date") == t]
    soon = []
    for x in dl:
        d = _d(x.get("date"))
        if d and 0 < (d - today).days <= 3:
            soon.append(x)
    soon.sort(key=lambda x: x.get("date"))
    tasks = [x for x in tk_ if not x.get("date") or x["date"] == t]
    return {"overdue": overdue, "today_sc": today_sc, "today_dl": today_dl, "soon": soon, "tasks": tasks}


def when_label(x, today=None):
    today = today or datetime.date.today()
    if x.get("kind") == "schedule":
        return x.get("time") or "종일"
    d = _d(x.get("date"))
    if d:
        n = (d - today).days
        return "오늘" if n == 0 else ("D+%d" % -n if n < 0 else "D-%d" % n)
    p = x.get("prio") or ""
    return p if p and p != "보통" else "—"


INSIDE = ("교육청", "본청", "사무실", "과 회의실", "온라인", "원격", "줌", "zoom", "ZOOM", "화상", "웹엑스", "팀즈")


def is_trip(x):
    """장소가 사무실 밖이면 출장(여비)으로 봄."""
    pl = (x.get("place") or "").strip()
    return x.get("kind") == "schedule" and len(pl) >= 2 and not any(k in pl for k in INSIDE)


def snooze_to(x, days=None, to=None, today=None):
    """AD와 같은 규칙: 지난 일은 오늘부터, '내일'(1일)은 주말을 건너뜀."""
    today = today or datetime.date.today()
    if to:
        return to
    base = _d(x.get("date")) or today
    nd = max(base, today) + datetime.timedelta(days=days or 1)
    if days == 1:
        while nd.weekday() >= 5:
            nd += datetime.timedelta(days=1)
    return nd.isoformat()


def next_monday(today=None):
    today = today or datetime.date.today()
    return (today + datetime.timedelta(days=7 - today.weekday())).isoformat()


def md_label(iso):
    d = _d(iso)
    return "%d. %d.(%s)" % (d.month, d.day, "월화수목금토일"[d.weekday()]) if d else iso


def greet_text(st, b):
    hr = datetime.datetime.now().hour
    hi = "좋은 아침이에요" if hr < 11 else ("안녕하세요" if hr < 17 else "오늘도 수고 많으셨어요")
    msg = (st.get("call") or "선생님") + ", " + hi + "!"
    bits = []
    if b["today_sc"]:
        bits.append("오늘 일정 %d건" % len(b["today_sc"]))
    if b["today_dl"]:
        bits.append("오늘 마감 %d건" % len(b["today_dl"]))
    if b["overdue"]:
        bits.append("기한 지난 일 %d건" % len(b["overdue"]))
    if bits:
        msg += "\n" + " · ".join(bits) + " 있어요."
    else:
        msg += "\n파일을 저한테 끌어 놓으면 변환·합치기를 도와드려요."
    return msg


# ------------------------------------------------------------------ AD 창 앞으로
BROWSERS = {
    "chrome": [r"%ProgramFiles%\Google\Chrome\Application\chrome.exe", r"%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe",
               r"%LocalAppData%\Google\Chrome\Application\chrome.exe"],
    "edge": [r"%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe", r"%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"],
    "whale": [r"%ProgramFiles%\Naver\Naver Whale\Application\whale.exe", r"%ProgramFiles(x86)%\Naver\Naver Whale\Application\whale.exe",
              r"%LocalAppData%\Naver\Naver Whale\Application\whale.exe"],
}
APP_PATH = {"chrome": "chrome.exe", "edge": "msedge.exe", "whale": "whale.exe"}


def find_browser(name):
    for p in BROWSERS.get(name, []):
        p = os.path.expandvars(p)
        if os.path.isfile(p):
            return p
    if os.name == "nt":
        try:
            import winreg
            for root in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
                try:
                    with winreg.OpenKey(root, "Software\\Microsoft\\Windows\\CurrentVersion\\App Paths\\" + APP_PATH[name]) as k:
                        v = winreg.QueryValue(k, None)
                        if v and os.path.isfile(v.strip('"')):
                            return v.strip('"')
                except OSError:
                    pass
        except Exception:
            pass
    return None


def open_url(url, prefer="chrome"):
    """AD를 쓰던 브라우저(없으면 크롬 → 엣지 → 웨일 → 기본 브라우저)로 엽니다."""
    order = [prefer] + [b for b in ("chrome", "edge", "whale") if b != prefer]
    for b in order:
        exe = find_browser(b) if b in BROWSERS else None
        if exe:
            try:
                import subprocess
                subprocess.Popen([exe, url])
                return
            except Exception as e:
                _log("브라우저 열기 실패 %s: %s" % (b, e))
    try:
        webbrowser.open(url)
    except Exception:
        pass


def make_password(n=10):
    """PDF 암호용: 헷갈리는 글자(0·O·1·l·I)를 뺀 영문·숫자."""
    import secrets
    abc = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
    return "".join(secrets.choice(abc) for _ in range(n))


def open_folder(path):
    """탐색기에서 파일이 있는 폴더를 열고 그 파일을 골라 둡니다."""
    try:
        if os.name == "nt":
            import subprocess
            subprocess.Popen('explorer /select,"%s"' % os.path.normpath(path))
        else:
            webbrowser.open("file://" + os.path.dirname(path))
    except Exception as e:
        _log("폴더 열기 실패: %s" % e)


def bring_ad(url, prefer="chrome"):
    """열려 있는 AD 창을 앞으로 꺼냅니다. 못 찾으면 브라우저로 AD를 엽니다."""
    if os.name == "nt":
        try:
            import ctypes
            import win32con
            import win32gui
            found = []

            def cb(h, _):
                try:
                    t = win32gui.GetWindowText(h)
                    if APP_TITLE in t and win32gui.IsWindowVisible(h):
                        found.append(h)
                except Exception:
                    pass
                return True
            win32gui.EnumWindows(cb, None)
            if found:
                h = found[0]
                win32gui.ShowWindow(h, win32con.SW_RESTORE if win32gui.IsIconic(h) else win32con.SW_SHOW)
                # 윈도우가 다른 창을 앞으로 못 꺼내게 막을 때 쓰는 방법(Alt 키 한 번)
                ctypes.windll.user32.keybd_event(0x12, 0, 0, 0)
                ctypes.windll.user32.keybd_event(0x12, 0, 2, 0)
                try:
                    win32gui.SetForegroundWindow(h)
                except Exception:
                    pass
                return True
        except Exception as e:
            _log("AD 창 찾기 실패: %s" % e)
    open_url(url or DEFAULT_URL, prefer)
    return False



# ------------------------------------------------------------------ 파일 끌어 놓기(윈도우)
def hook_dropfiles(hwnd, callback):
    """창(hwnd)이 탐색기에서 끌어 온 파일을 받게 합니다. 64비트에 맞춘 형식으로 직접 연결합니다.
    돌려주는 값은 꼭 보관해야 합니다(버려지면 처리기가 사라져 프로그램이 꺼짐)."""
    import ctypes
    from ctypes import wintypes
    user32, shell32 = ctypes.windll.user32, ctypes.windll.shell32
    LRESULT = ctypes.c_ssize_t
    WNDPROC = ctypes.WINFUNCTYPE(LRESULT, wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM)
    user32.SetWindowLongPtrW.restype = ctypes.c_void_p
    user32.SetWindowLongPtrW.argtypes = [wintypes.HWND, ctypes.c_int, ctypes.c_void_p]
    user32.CallWindowProcW.restype = LRESULT
    user32.CallWindowProcW.argtypes = [ctypes.c_void_p, wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM]
    shell32.DragQueryFileW.restype = wintypes.UINT
    shell32.DragQueryFileW.argtypes = [ctypes.c_void_p, wintypes.UINT, ctypes.c_wchar_p, wintypes.UINT]
    shell32.DragFinish.argtypes = [ctypes.c_void_p]
    shell32.DragAcceptFiles.argtypes = [wintypes.HWND, wintypes.BOOL]
    WM_DROPFILES = 0x0233
    old = [None]

    def proc(h, msg, wp, lp):
        if msg == WM_DROPFILES:
            files = []
            try:
                n = shell32.DragQueryFileW(wp, 0xFFFFFFFF, None, 0)
                for i in range(n):
                    ln = shell32.DragQueryFileW(wp, i, None, 0)
                    buf = ctypes.create_unicode_buffer(ln + 1)
                    shell32.DragQueryFileW(wp, i, buf, ln + 1)
                    files.append(buf.value)
            except Exception:
                pass
            try:
                shell32.DragFinish(wp)
            except Exception:
                pass
            try:
                callback(files)
            except Exception:
                pass
            return 0
        return user32.CallWindowProcW(old[0], h, msg, wp, lp)
    cb = WNDPROC(proc)
    # 관리자 권한 등으로 끌어 놓기가 막히지 않게(같은 권한이면 영향 없음)
    try:
        f = user32.ChangeWindowMessageFilterEx
        f.argtypes = [wintypes.HWND, wintypes.UINT, wintypes.DWORD, ctypes.c_void_p]
        for m in (WM_DROPFILES, 0x004A, 0x0049):
            f(hwnd, m, 1, None)
    except Exception:
        pass
    shell32.DragAcceptFiles(hwnd, True)
    old[0] = user32.SetWindowLongPtrW(hwnd, -4, ctypes.cast(cb, ctypes.c_void_p))
    if not old[0]:
        raise OSError("SetWindowLongPtrW 실패")
    return cb


# ------------------------------------------------------------------ 화면 도우미
def mix(c1, c2, t):
    """두 색을 섞음(t=0 → c1, t=1 → c2)."""
    try:
        a = [int(c1[i:i + 2], 16) for i in (1, 3, 5)]
        b = [int(c2[i:i + 2], 16) for i in (1, 3, 5)]
        return "#%02x%02x%02x" % tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))
    except Exception:
        return c1


def dpi_aware():
    """글자가 흐리게 보이지 않도록(윈도우 배율 125%·150%)."""
    if os.name != "nt":
        return
    try:
        import ctypes
        try:
            ctypes.windll.shcore.SetProcessDpiAwareness(1)
        except Exception:
            ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass


def work_area(x, y, fallback):
    """(x, y)가 있는 모니터의 작업 영역(작업 표시줄 뺀 곳) → (왼, 위, 오른, 아래)."""
    if os.name == "nt":
        try:
            import ctypes
            from ctypes import wintypes

            class MONITORINFO(ctypes.Structure):
                _fields_ = [("cbSize", wintypes.DWORD), ("rcMonitor", wintypes.RECT),
                            ("rcWork", wintypes.RECT), ("dwFlags", wintypes.DWORD)]
            u = ctypes.windll.user32
            u.MonitorFromPoint.restype = ctypes.c_void_p
            h = u.MonitorFromPoint(wintypes.POINT(int(x), int(y)), 2)   # 가장 가까운 모니터
            mi = MONITORINFO()
            mi.cbSize = ctypes.sizeof(MONITORINFO)
            if u.GetMonitorInfoW(ctypes.c_void_p(h), ctypes.byref(mi)):
                r = mi.rcWork
                return (r.left, r.top, r.right, r.bottom)
        except Exception:
            pass
    return fallback


def virtual_screen(fallback):
    """모니터 여러 대를 합친 전체 화면."""
    if os.name == "nt":
        try:
            import ctypes
            g = ctypes.windll.user32.GetSystemMetrics
            x, y, w, h = g(76), g(77), g(78), g(79)
            if w and h:
                return (x, y, x + w, y + h)
        except Exception:
            pass
    return fallback


def round_rect(cv, x1, y1, x2, y2, r, **kw):
    pts = [x1 + r, y1, x2 - r, y1, x2, y1, x2, y1 + r, x2, y2 - r, x2, y2, x2 - r, y2,
           x1 + r, y2, x1, y2, x1, y2 - r, x1, y1 + r, x1, y1]
    return cv.create_polygon(pts, smooth=True, **kw)


# ------------------------------------------------------------------ 화면(tk)
class Avatar:
    W = 140      # 비서 그림 너비(px) — 화면 배율에 맞춰 키움

    def __init__(self, bridge, tk, Image, ImageTk):
        self.b, self.tk, self.Image, self.ImageTk = bridge, tk, Image, ImageTk
        self.prefs = _read_json(PREFS_FILE, {})
        self.st = bridge.state or {}
        self.dir = res_dir()
        self.imgs = {}
        self.expr, self.hold = "normal", 0
        self.blink_at = time.time() + 3
        self.last_idle = time.time()
        self.panel = None
        self.bubble = None
        self.drag = None
        self.alarmed = set()
        self.force_show = False
        self.busy = None
        self._prog_at = 0
        self.mini = None
        self.started = time.time()
        self.alert = None
        self.remind = []           # (시각, 항목, 종류) — '10분 뒤 다시' 알림

        dpi_aware()
        r = self.root = tk.Tk()
        r.title("AD 비서")
        try:
            self.S = max(1.0, min(2.5, r.winfo_fpixels("1i") / 96.0))
        except Exception:
            self.S = 1.0
        self.W = int(140 * self.S)
        r.overrideredirect(True)
        r.configure(bg=KEY)
        try:
            r.attributes("-transparentcolor", KEY)
        except Exception:
            pass
        r.attributes("-topmost", True)
        self.lbl = tk.Label(r, bg=KEY, bd=0, highlightthickness=0, cursor="hand2")
        self.lbl.pack()
        self.char = self.st.get("char") or self.prefs.get("char") or "m"
        self.load_images()
        self.set_expr("wave", 2.5)
        self.place_home()

        self.lbl.bind("<ButtonPress-1>", self.on_press)
        self.lbl.bind("<B1-Motion>", self.on_move)
        self.lbl.bind("<ButtonRelease-1>", self.on_release)
        self.lbl.bind("<Enter>", self.on_hover)
        self.lbl.bind("<Leave>", lambda e: self._hover_job and self.root.after_cancel(self._hover_job))
        self._hover_job = None
        self.lbl.bind("<Button-3>", self.on_menu)
        self.hook_drop()
        self.apply_visible()
        r.after(150, self.pump)
        r.after(900, self.tick)
        if bridge.first_run:
            r.after(1500, lambda: self.say("안녕하세요! 이제 제가 바탕화면에 있을게요 😊\n· 저를 누르면 오늘 할 일\n· 파일을 저한테 끌어 놓으면 변환·합치기\n· 컴퓨터를 켜면 저도 같이 켜져요\n(오른쪽 클릭: 숨기기·끄기)", 14, "wave"))
        elif self.morning_due():
            r.after(1800, self.morning_brief)          # 그날 처음 켜지면 오늘 할 일 창을 펼쳐서 인사
        else:
            r.after(1500, lambda: self.say(greet_text(self.st, briefing(self.st)), 8))
        r.after(5000, self.keep_top)

    # ---------- 그림
    def load_images(self):
        self.imgs = {}
        if not self.dir:
            return
        for f in os.listdir(self.dir):
            if not f.startswith(self.char + "_") or not f.endswith(".png"):
                continue
            try:
                im = self.Image.open(os.path.join(self.dir, f)).convert("RGBA")
                h = int(im.height * self.W / im.width)
                im = im.resize((self.W, h), self.Image.LANCZOS)
                edge = self.Image.new("RGBA", im.size, EDGE_RGB + (255,))
                comp = self.Image.alpha_composite(edge, im).convert("RGB")
                out = self.Image.new("RGB", im.size, KEY_RGB)
                mask = im.getchannel("A").point(lambda a: 255 if a >= 110 else 0)
                out.paste(comp, (0, 0), mask)
                self.imgs[f[len(self.char) + 1:-4]] = self.ImageTk.PhotoImage(out)
            except Exception as e:
                _log("그림 읽기 실패 %s: %s" % (f, e))

    def show_img(self, e):
        im = self.imgs.get(e) or self.imgs.get("normal")
        if im is not None:
            self.lbl.configure(image=im)

    def set_expr(self, e, sec=0):
        self.expr = e
        self.show_img(e)
        self.hold = time.time() + sec if sec else 0

    # ---------- 위치
    def px(self, v):
        return int(v * self.S)

    def screen_fallback(self):
        return (0, 0, self.root.winfo_screenwidth(), self.root.winfo_screenheight())

    def area(self):
        """비서가 있는 모니터의 작업 영역."""
        cx = self.root.winfo_x() + self.W // 2
        cy = self.root.winfo_y() + (self.lbl.winfo_height() or self.px(180)) // 2
        return work_area(cx, cy, self.screen_fallback())

    def place_home(self):
        self.root.update_idletasks()
        w = self.W
        h = self.lbl.winfo_reqheight() or self.px(180)
        p = self.prefs.get("pos")
        vl, vt, vr, vb = virtual_screen(self.screen_fallback())
        if p and vl <= p[0] < vr - 40 and vt <= p[1] < vb - 40:
            x, y = p
        else:
            l, t, rr, b = work_area(0, 0, self.screen_fallback())   # 주 모니터 오른쪽 아래
            x, y = rr - w - self.px(16), b - h - self.px(4)
        self.root.geometry("+%d+%d" % (x, y))

    def on_hover(self, e):
        if self.hold <= time.time():
            self.set_expr("happy", 1.2)
        if self._hover_job:
            self.root.after_cancel(self._hover_job)
        self._hover_job = self.root.after(700, self.hover_brief)

    def hover_brief(self):
        """마우스를 잠깐 올려 두면 오늘 남은 일정과 마감을 머리 위 카드로 보여 줌."""
        self._hover_job = None
        if self.panel or self.bubble or self.drag or getattr(self, "menu_win", None):
            return
        b = briefing(self.st)
        th = self.theme()
        now = datetime.datetime.now().strftime("%H:%M")
        rows = []          # (배지 글자, 색, 제목)
        ef = self.b.edufine_snap()
        if ef and ef.get("counts") and not ef.get("stale"):
            c = ef["counts"]
            parts = ["문서진행 %d" % c.get("progress", 0), "발송대기 %d" % c.get("outbox", 0)]
            if c.get("mail"):
                parts.append("메일 %d" % c["mail"])
            lab = "결재 %d" % c.get("approval", 0) if c.get("approval") is not None else "에듀파인"
            rows.append((lab, EDU_RED if c.get("urgent") else EDU, ("긴급 %d · " % c["urgent"] if c.get("urgent") else "") + " · ".join(parts)))
        for x in b["today_sc"]:
            if (x.get("time") or "99:99") >= now or not x.get("time"):
                rows.append((x.get("time") or "종일", "#2563eb", x.get("title", "")))
        for x in b["today_dl"]:
            rows.append(("오늘 마감", "#e5484d", x.get("title", "")))
        for x in b["soon"][:2]:
            rows.append((when_label(x), "#e8590c", x.get("title", "")))
        self.brief_card(rows[:6], len(b["overdue"]), th)

    def brief_card(self, rows, overdue, th):
        tk = self.tk
        self.hide_bubble()
        card, fg, sub = th["card"], th["fg"], th["sub"]
        W = self.px(300)
        d = datetime.date.today()
        head = "오늘 남은 일  ·  %d. %d.(%s)" % (d.month, d.day, "월화수목금토일"[d.weekday()])

        def click(e=None):
            self.hide_bubble()
            self.open_panel()

        def build(f):
            f.configure(width=W)
            hd = tk.Frame(f, bg=card)
            hd.pack(fill="x", pady=(0, self.px(6)))
            tk.Frame(hd, bg=th["accent"], width=self.px(4), height=self.px(18)).pack(side="left", padx=(0, self.px(8)))
            tk.Label(hd, text=head, bg=card, fg=fg, font=(FONT, 12, "bold")).pack(side="left")
            if not rows:
                tk.Label(f, text="남은 일정이 없어요 👍  여유로운 하루!", bg=card, fg=sub, font=(FONT, 11), anchor="w").pack(fill="x", pady=self.px(4))
            for label, color, title in rows:
                r = tk.Frame(f, bg=card)
                r.pack(fill="x", pady=self.px(3))
                tk.Label(r, text=label, bg=mix(card, color, 0.13), fg=color, font=(FONT, 10, "bold"),
                         width=7, pady=self.px(2)).pack(side="left", anchor="n")
                tk.Label(r, text=title, bg=card, fg=fg, font=(FONT, 11), anchor="w", justify="left",
                         wraplength=W - self.px(90)).pack(side="left", fill="x", expand=True, padx=(self.px(8), 0))
            if overdue:
                w = tk.Label(f, text="⚠  기한 지난 일 %d건" % overdue, bg=mix(card, th["danger"], 0.08), fg=th["danger"],
                             font=(FONT, 10, "bold"), anchor="w", padx=self.px(8), pady=self.px(3))
                w.pack(fill="x", pady=(self.px(6), 0))
            tk.Frame(f, bg=th["border"], height=1).pack(fill="x", pady=(self.px(8), self.px(4)))
            tk.Label(f, text="누르면 자세히 보기  ›", bg=card, fg=th["accent"], font=(FONT, 10, "bold"), anchor="e").pack(fill="x")
            for wdg in [f] + list(f.winfo_children()):
                wdg.configure(cursor="hand2")
                wdg.bind("<Button-1>", click)
                for c in wdg.winfo_children():
                    c.configure(cursor="hand2")
                    c.bind("<Button-1>", click)
        bw, w, h = self.rounded(build, card, th["border"], radius=16, tail="down")
        bw.bind("<Button-1>", click)
        self.place_near(bw, w, h, above_gap=self.px(12), right_pad=self.px(4))
        self.bubble = bw
        bw.after(7000, lambda bb=bw: (self.bubble is bb) and self.hide_bubble())
        self.set_expr("point", 3)

    def on_press(self, e):
        self.close_menu()
        self.drag = (e.x_root, e.y_root, self.root.winfo_x(), self.root.winfo_y(), False)

    def on_move(self, e):
        if not self.drag:
            return
        x0, y0, wx, wy, moved = self.drag
        dx, dy = e.x_root - x0, e.y_root - y0
        if abs(dx) + abs(dy) > 5:
            moved = True
        self.drag = (x0, y0, wx, wy, moved)
        if moved:
            self.root.geometry("+%d+%d" % (wx + dx, wy + dy))
            self.hide_bubble()
            if self.panel:
                self.close_panel()

    def on_release(self, e):
        d, self.drag = self.drag, None
        if not d:
            return
        if d[4]:
            self.prefs["pos"] = [self.root.winfo_x(), self.root.winfo_y()]
            _write_json(PREFS_FILE, self.prefs)
        else:
            self.toggle_panel()

    def keep_top(self):
        try:
            if self.b.visible and not self.panel:
                self.root.attributes("-topmost", True)
                self.root.lift()
        except Exception:
            pass
        self.root.after(4000, self.keep_top)

    # ---------- 보이기/숨기기
    def wants_visible(self):
        on = self.st.get("on", True)
        return bool(self.force_show or on)

    def apply_visible(self):
        v = self.wants_visible()
        if v:
            self.root.deiconify()
            self.root.attributes("-topmost", True)
        else:
            self.root.withdraw()
            self.hide_bubble()
            self.close_panel()
        self.b.visible = v

    # ---------- 웹앱에서 온 일 처리
    def pump(self):
        try:
            while True:
                job = self.b.ui.get_nowait()
                kind = job[0]
                if kind == "state":
                    old_char = self.char
                    self.st = job[1]
                    self.force_show = False
                    self.char = self.st.get("char") or "m"
                    if self.char != old_char:
                        self.prefs["char"] = self.char
                        _write_json(PREFS_FILE, self.prefs)
                        self.load_images()
                        self.set_expr("wave", 2)
                    self.apply_visible()
                    if self.panel:
                        self.open_panel()
                elif kind == "show":
                    self.force_show = job[1]
                    if job[1]:
                        self.st["on"] = True
                    self.apply_visible()
                    if job[1]:
                        self.set_expr("wave", 2.5)
                        self.say((self.st.get("call") or "선생님") + ", 여기 있어요!", 4)
                elif kind == "say":
                    self.say(job[1], job[2] or 6, job[3])
                elif kind == "drop":
                    self.on_drop(job[1])
                elif kind == "progress":
                    if self.busy and time.time() - self._prog_at > 0.8:
                        self._prog_at = time.time()
                        self.card("busy", self.busy + "…", [(job[1], "")], sec=900, expr="note")
                elif kind == "result":
                    self.show_result(job[1])
                elif kind == "lock_result":
                    self.show_lock(job[1], job[2], job[3])
                elif kind == "edufine":
                    self.edufine_alert(job[1])
                elif kind == "tidy_pick":            # AD 화면의 [다른 폴더 고르기]: 폴더 고르기 창을 띄워 답을 돌려줌
                    try:
                        job[1]["path"] = self.pick_dir()
                    finally:
                        job[1]["ev"].set()
                elif kind == "tidy_done":
                    self.tidy_done(job[1], auto=len(job) > 2)
                elif kind == "fail":
                    self.busy = None
                    msg = job[1].replace("처리하지 못했어요.\n", "")
                    self.card("fail", "처리하지 못했어요", [(msg, "")] if msg != job[1] else [], "" if msg != job[1] else msg, sec=12, expr="sorry")
        except queue.Empty:
            pass
        except Exception as e:
            _log("비서 처리 오류: %s" % e)
        self.root.after(150, self.pump)

    # ---------- 표정 · 알림
    def tick(self):
        try:
            now = time.time()
            if self.b.visible:
                if self.hold and now >= self.hold:
                    self.hold = 0
                    self.set_expr("normal")
                if not self.hold:
                    if now > self.blink_at and self.expr == "normal":
                        self.show_img("normal_b")
                        self.root.after(180, lambda: self.expr == "normal" and self.show_img("normal"))
                        self.blink_at = now + 2.5 + random.random() * 4
                    if now - self.last_idle > 25:
                        self.last_idle = now
                        b = briefing(self.st)
                        e = "worry" if b["overdue"] else random.choice(IDLE)
                        if e != "normal":
                            self.set_expr(e, 3.5)
                self.check_alarms()
                if now - self.started > 6 and not self.drag and not getattr(self, "menu_win", None):
                    if self.morning_due() and not self.panel:
                        self.morning_brief()
                    else:
                        self.check_report()
        except Exception as e:
            _log("비서 tick 오류: %s" % e)
        self.root.after(900, self.tick)

    # ---------- 아침 브리핑 · 금요일 보고 · 흔들기
    def morning_due(self):
        if self.prefs.get("morning") is False or not self.b.visible:
            return False
        n = datetime.datetime.now()
        return n.hour >= 6 and self.prefs.get("briefDay") != n.date().isoformat() and bool(self.st.get("items") or self.st.get("savedAt"))

    def morning_brief(self):
        self.prefs["briefDay"] = datetime.date.today().isoformat()
        _write_json(PREFS_FILE, self.prefs)
        self.open_panel(greet=True)

    def set_morning(self, on):
        self.prefs["morning"] = bool(on)
        _write_json(PREFS_FILE, self.prefs)
        self.say("아침 브리핑을 %s어요." % ("켰" if on else "껐"), 3)

    def check_report(self):
        """금요일 오후 3시 넘으면 이번 주 끝낸 일로 주간 보고를 권함(한 주 한 번)."""
        n = datetime.datetime.now()
        if n.weekday() != 4 or n.hour < 15 or self.panel or self.bubble:
            return
        wk = "%d-%02d" % n.isocalendar()[:2]
        cnt = int(self.st.get("doneWeek") or 0)
        if self.prefs.get("reportWeek") == wk or cnt < 1:
            return
        self.prefs["reportWeek"] = wk
        _write_json(PREFS_FILE, self.prefs)
        self.say("🧾 이번 주 끝낸 일이 %d건 모였어요.\n누르면 주간 업무 보고를 바로 만들어요." % cnt, 25, "note",
                 on_click=lambda: self.go("report"))

    def shake(self, k=0):
        """알림 때 비서를 살짝 흔듦."""
        try:
            if k == 0:
                self._shake_x = self.root.winfo_x()
            x0, y = self._shake_x, self.root.winfo_y()
            if k >= 10:
                self.root.geometry("+%d+%d" % (x0, y))
                return
            self.root.geometry("+%d+%d" % (x0 + (self.px(5) if k % 2 else -self.px(5)), y))
            self.root.after(45, lambda: self.shake(k + 1))
        except Exception:
            pass

    def ding(self):
        try:
            import winsound
            winsound.MessageBeep(getattr(winsound, "MB_ICONASTERISK", 0x40))
        except Exception:
            pass

    def check_alarms(self):
        """일정: 1시간 전·10분 전 화면 가운데 큰 알림 / 마감: 1시간 전 큰 알림, 30분 전 말풍선, 마감 시각 큰 알림.
        '10분 뒤 다시'로 미룬 알림도 여기서 다시 띄움."""
        now = datetime.datetime.now()
        for r in list(self.remind):                       # 다시 알림
            if now >= r[0]:
                self.remind.remove(r)
                self.big_alert(r[1], r[2])
                return
        b = briefing(self.st)
        plans = [(x, "schedule", ((60, 10.5, "big"), (10, -1, "big"))) for x in b["today_sc"]] + \
                [(x, "deadline", ((60, 30.5, "big"), (30, 0.5, "bubble"), (0, -5, "big"))) for x in b["today_dl"]]
        for x, kind, stages in plans:
            tm = x.get("time") or ""
            try:
                hh, mm = [int(v) for v in tm[:5].split(":")]
            except Exception:
                continue
            left = (now.replace(hour=hh, minute=mm, second=0, microsecond=0) - now).total_seconds() / 60
            for top, low, how in stages:
                if not (low < left <= top):
                    continue
                key = "%s@%s" % (x.get("id"), top)
                if key in self.alarmed:
                    break
                for t2, _l, _h in stages:          # 늦게 켜졌으면 앞 단계는 건너뜀
                    if t2 >= top:
                        self.alarmed.add("%s@%s" % (x.get("id"), t2))
                if how == "big":
                    self.big_alert(x, kind)
                else:
                    self.say("⏰ 마감 %d분 전\n%s · %s까지%s" % (round(left), x.get("title", ""), tm, ("\n" + x["submit"]) if x.get("submit") else ""),
                             45, "alarm", on_click=lambda it=x: self.open_item(it))
                    self.shake()
                    self.ding()
                return

    def close_alert(self):
        w = getattr(self, "alert", None)
        if w is not None:
            try:
                w.destroy()
            except Exception:
                pass
        self.alert = None

    def big_alert(self, x, kind):
        """화면 가운데에 크게 띄우는 일정·마감 알림(누를 때까지 떠 있고, 5분 뒤 저절로 닫힘)."""
        tk = self.tk
        self.close_alert()
        self.hide_bubble()
        th = self.theme()
        card, fg, sub = th["card"], th["fg"], th["sub"]
        sched = kind == "schedule"
        color = "#2563eb" if sched else "#e5484d"
        tm = (x.get("time") or "")[:5]
        try:
            hh, mm = [int(v) for v in tm.split(":")]
            at = datetime.datetime.now().replace(hour=hh, minute=mm, second=0, microsecond=0)
        except Exception:
            at = None
        W = self.px(560)
        lab = {}

        def left_text():
            if at is None:
                return "오늘"
            m = (at - datetime.datetime.now()).total_seconds() / 60
            if m <= 0.5:
                return "지금 시작이에요!" if sched else "마감 시간이에요!"
            if m >= 60:
                return "1시간 뒤 시작" if sched else "마감 1시간 전"
            return ("%d분 뒤 시작" if sched else "마감 %d분 전") % max(1, round(m))

        def build(f):
            f.configure(width=W)
            tk.Frame(f, bg=card, width=W, height=1).pack()          # 폭을 넉넉하게 고정
            top = tk.Frame(f, bg=color)
            top.pack(fill="x")
            tk.Label(top, text=("📅 곧 시작하는 일정" if sched else "⏰ 마감 알림"), bg=color, fg="#ffffff", font=(FONT, 13, "bold"),
                     padx=self.px(14), pady=self.px(8)).pack(side="left")
            xb = tk.Label(top, text="✕", bg=color, fg="#ffffff", font=(FONT, 14), padx=self.px(12), cursor="hand2")
            xb.pack(side="right")
            xb.bind("<Button-1>", lambda e: self.close_alert())
            body = tk.Frame(f, bg=card)
            body.pack(fill="x", padx=self.px(18), pady=(self.px(14), self.px(6)))
            row = tk.Frame(body, bg=card)
            row.pack(fill="x")
            tk.Label(row, text=tm or "오늘", bg=card, fg=color, font=(FONT, 34, "bold")).pack(side="left")
            lab["left"] = tk.Label(row, text=left_text(), bg=mix(card, color, 0.12), fg=color, font=(FONT, 14, "bold"),
                                   padx=self.px(10), pady=self.px(4))
            lab["left"].pack(side="left", padx=(self.px(14), 0), pady=(self.px(10), 0))
            tk.Label(body, text=x.get("title") or "", bg=card, fg=fg, font=(FONT, 20, "bold"), justify="left", anchor="w",
                     wraplength=W - self.px(40)).pack(fill="x", pady=(self.px(6), self.px(2)))
            for line in [("📍 " + x["place"]) if x.get("place") else "", x.get("submit") or ""]:
                if line:
                    tk.Label(body, text=line, bg=card, fg=sub, font=(FONT, 13), justify="left", anchor="w",
                             wraplength=W - self.px(40)).pack(fill="x", pady=(self.px(2), 0))
            btns = tk.Frame(f, bg=card)
            btns.pack(fill="x", padx=self.px(18), pady=(self.px(10), self.px(16)))
            self._btn(btns, "확인", self.close_alert, th, primary=True).pack(side="right")
            self._btn(btns, "AD에서 보기", lambda: (self.close_alert(), self.open_item(x)), th).pack(side="right", padx=(0, self.px(6)))
            if at is None or at > datetime.datetime.now() + datetime.timedelta(minutes=11):
                self._btn(btns, "⏰ 10분 뒤 다시", lambda: (self.remind.append((datetime.datetime.now() + datetime.timedelta(minutes=10), x, kind)),
                                                          self.close_alert()), th).pack(side="left")
            if is_trip(x):
                self._btn(btns, "🚗 여비", lambda: (self.close_alert(), self.yeobi_item(x)), th, color="#0d9488").pack(side="left", padx=(self.px(6), 0))

        win, w, h = self.rounded(build, card, color, radius=18)
        l, t, rr, bt = self.area()
        win.geometry("+%d+%d" % (l + (rr - l - w) // 2, t + max(self.px(40), (bt - t - h) // 3)))
        win.bind("<Escape>", lambda e: self.close_alert())
        self.alert = win
        try:
            win.lift()
            win.focus_force()
        except Exception:
            pass

        def tick_left(n=0):
            if self.alert is not win:
                return
            try:
                lab["left"].configure(text=left_text(), bg=mix(card, color, 0.22 if n % 2 else 0.12))   # 살짝 깜빡임
            except Exception:
                return
            if n < 300:
                win.after(1000, lambda: tick_left(n + 1))
            else:
                self.close_alert()
        tick_left()
        self.set_expr("alarm", 6)
        self.shake()
        self.ding()

    # ---------- 말풍선
    def hide_bubble(self):
        if self.bubble:
            try:
                self.bubble.destroy()
            except Exception:
                pass
            self.bubble = None

    def rounded(self, build, fill, outline, radius=14, tail=None, fit=None):
        """둥근 모서리 창. build(frame)으로 내용을 채움. tail='down' 이면 아래 꼬리(말풍선)."""
        tk = self.tk
        top = tk.Toplevel(self.root)
        top.overrideredirect(True)
        top.attributes("-topmost", True)
        top.configure(bg=KEY)
        try:
            top.attributes("-transparentcolor", KEY)
        except Exception:
            pass
        cv = tk.Canvas(top, bg=KEY, highlightthickness=0, bd=0)
        cv.pack()
        inner = tk.Frame(cv, bg=fill)
        build(inner)
        top.update_idletasks()
        if fit:
            fit(inner)
            top.update_idletasks()
        r = self.px(radius)
        pad = self.px(radius * 0.45)
        iw, ih = inner.winfo_reqwidth(), inner.winfo_reqheight()
        tail_h = self.px(10) if tail else 0
        w, h = iw + pad * 2 + 2, ih + pad * 2 + 2
        cv.configure(width=w, height=h + tail_h)
        round_rect(cv, 1, 1, w - 2, h - 2, r, fill=fill, outline=outline, width=1)
        if tail:
            tx = w - self.px(46)
            cv.create_polygon(tx - self.px(9), h - 3, tx + self.px(9), h - 3, tx + self.px(4), h - 2 + tail_h, fill=fill, outline=fill)
            cv.create_line(tx - self.px(9), h - 2, tx + self.px(4), h - 2 + tail_h, tx + self.px(9), h - 2, fill=outline)
        cv.create_window(pad + 1, pad + 1, window=inner, anchor="nw")
        return top, w, h + tail_h

    def place_near(self, win, w, h, above_gap=0, right_pad=0):
        """비서 머리 위(오른쪽 맞춤)에 두고, 모니터 밖으로 나가지 않게."""
        l, t, rr, b = self.area()
        ax, ay = self.root.winfo_x(), self.root.winfo_y()
        x = ax + self.W - w - right_pad
        y = ay - h + above_gap
        if y < t + 4:                      # 위에 자리가 없으면 비서 왼쪽에
            y = max(t + 4, min(ay, b - h - 4))
            x = ax - w - 6
        x = max(l + 4, min(x, rr - w - 4))
        y = max(t + 4, min(y, b - h - 4))
        win.geometry("+%d+%d" % (x, y))

    def say(self, text, sec=6, expr=None, on_click=None):
        if not self.b.visible:
            return
        tk = self.tk
        self.hide_bubble()
        th = self.theme()

        def click(e=None):
            self.hide_bubble()
            if on_click:
                try:
                    on_click()
                except Exception as ex:
                    _log("말풍선 클릭 오류: %s" % ex)

        def build(f):
            lb = tk.Label(f, text=text, bg=th["card"], fg=th["fg"], font=(FONT, 12), justify="left", wraplength=self.px(290),
                          cursor="hand2" if on_click else "")
            lb.pack()
            lb.bind("<Button-1>", click)
        bw, w, h = self.rounded(build, th["card"], th["border"], radius=14, tail="down")
        bw.bind("<Button-1>", click)
        self.place_near(bw, w, h, above_gap=self.px(12), right_pad=self.px(4))
        self.bubble = bw
        bw.after(int(sec * 1000), lambda b=bw: (self.bubble is b) and self.hide_bubble())
        self.set_expr(expr or random.choice(["point", "normal_t"]), min(3, sec))

    # ---------- 오른쪽 클릭 메뉴 (둥근 카드 모양)
    def close_menu(self, e=None):
        w = getattr(self, "menu_win", None)
        self.menu_win = None
        if w:
            try:
                w.destroy()
            except Exception:
                pass

    def on_menu(self, e):
        tk = self.tk
        self.close_menu()
        self.hide_bubble()
        th = self.theme()
        card, fg, sub = th["card"], th["fg"], th["sub"]
        auto = None
        if self.b.autostart:
            try:
                auto = bool(self.b.autostart[0]())
            except Exception:
                auto = False
        tidy_items = []
        if desk_tidy:
            tidy_items.append(("🧹", "폴더 정리", self.tidy_start, "#f08c00"))
            try:
                if desk_tidy.listing().get("undo"):
                    tidy_items.append(("↩", "방금 정리 되돌리기", self.tidy_undo, "#64748b"))
            except Exception:
                pass
        groups = [
            [("📋", "오늘 할 일 보기", self.open_panel, "#2563eb"),
             ("🖥", "AD 열기", lambda: self.go("home"), "#4f6bed"),
             ("📥", "복사한 글 붙여 넣어 등록", self.paste_clip, "#0d9488")] + tidy_items,
            [("👦" if self.char == "f" else "👧", "바이브로 바꾸기" if self.char == "f" else "비비로 바꾸기", self.switch_char, "#a855f7"),
             ("↘", "오른쪽 아래로 옮기기", self.reset_pos, "#64748b"),
             ("🙈", "비서 숨기기", self.hide_me, "#64748b"),
             ("☀" if self.prefs.get("morning") is not False else "○", "아침에 오늘 할 일 펼치기" + ("  (켜짐)" if self.prefs.get("morning") is not False else ""),
              lambda: self.set_morning(self.prefs.get("morning") is False), "#f59f00" if self.prefs.get("morning") is not False else "#94a3b8")]
            + ([("✓" if auto else "○", "컴퓨터 켤 때 같이 켜기" + ("  (켜짐)" if auto else ""), lambda: self.set_autostart(not auto),
                 th["ok"] if auto else "#94a3b8")] if auto is not None else []),
            [("⏻", "도우미 끄기", self.quit_all, th["danger"])],
        ]
        W = self.px(250)

        def build(f):
            f.configure(width=W)
            for gi, g in enumerate(groups):
                if gi:
                    tk.Frame(f, bg=th["border"], height=1).pack(fill="x", padx=self.px(4), pady=self.px(4))
                for icon, label, fn, color in g:
                    danger = color == th["danger"]
                    hov = mix(card, color, 0.10)
                    r = tk.Frame(f, bg=card, cursor="hand2")
                    r.pack(fill="x")
                    ic = tk.Label(r, text=icon, bg=mix(card, color, 0.14), fg=color, font=(FONT, 11), width=3, pady=self.px(2), cursor="hand2")
                    ic.pack(side="left", padx=(self.px(4), self.px(10)), pady=self.px(3))
                    lb = tk.Label(r, text=label, bg=card, fg=color if danger else fg, font=(FONT, 11, "bold" if danger else "normal"),
                                  anchor="w", cursor="hand2")
                    lb.pack(side="left", fill="x", expand=True, padx=(0, self.px(10)))
                    ws = (r, lb)

                    def run(e=None, fn=fn):
                        self.close_menu()
                        try:
                            fn()
                        except Exception as ex:
                            _log("메뉴 오류: %s" % ex)
                    for wdg in (r, ic, lb):
                        wdg.bind("<Button-1>", run)
                        wdg.bind("<Enter>", lambda e, ws=ws, hv=hov: [x.configure(bg=hv) for x in ws])
                        wdg.bind("<Leave>", lambda e, ws=ws: [x.configure(bg=card) for x in ws])
        win, w, h = self.rounded(build, card, th["border"], radius=14)
        l, t, rr, bt = self.area()
        x = min(max(l + 4, e.x_root - w + self.px(20)), rr - w - 4)
        y = e.y_root - h - self.px(6)
        if y < t + 4:
            y = min(e.y_root + self.px(6), bt - h - 4)
        win.geometry("+%d+%d" % (x, y))
        self.menu_win = win
        win.bind("<Escape>", self.close_menu)
        win.bind("<FocusOut>", lambda ev: win.after(120, lambda: (self.menu_win is win) and self._menu_lost(win)))
        try:
            win.focus_force()
        except Exception:
            pass
        win.after(15000, lambda: (self.menu_win is win) and self.close_menu())

    def _menu_lost(self, win):
        try:
            f = win.focus_get()
        except Exception:
            f = None
        if f is None:
            self.close_menu()

    def set_autostart(self, on):
        try:
            self.b.autostart[1](on)
            self.say("컴퓨터를 켤 때 저도 같이 켜져요." if on else "이제 컴퓨터를 켤 때는 안 켜져요.\n필요할 때 AD에서 불러 주세요.", 4, "ok")
        except Exception as e:
            self.say("설정을 바꾸지 못했어요: %s" % e, 5, "sorry")

    def reset_pos(self):
        self.prefs.pop("pos", None)
        _write_json(PREFS_FILE, self.prefs)
        self.place_home()

    def switch_char(self):
        self.char = "m" if self.char == "f" else "f"
        self.st["char"] = self.char
        self.prefs["char"] = self.char
        _write_json(PREFS_FILE, self.prefs)
        self.load_images()
        self.set_expr("wave", 2)
        self.b.push({"type": "char", "char": self.char})
        if self.panel:
            self.open_panel()

    def hide_me(self):
        self.st["on"] = False
        self.force_show = False
        self.apply_visible()
        self.b.push({"type": "avatarOff"})

    def quit_all(self):
        try:
            self.root.destroy()
        finally:
            os._exit(0)

    # ---------- 웹앱으로 넘기기
    def url(self):
        return self.st.get("appUrl") or DEFAULT_URL

    def go(self, view):
        self.b.push({"type": "go", "view": view})
        bring_ad(self.url(), self.st.get("browser") or "chrome")

    def open_item(self, x):
        self.b.push({"type": "open", "id": x.get("id")})
        self.close_panel()
        bring_ad(self.url(), self.st.get("browser") or "chrome")

    def done_item(self, x):
        self.b.push({"type": "done", "id": x.get("id")})
        x["done"] = True
        _write_json(STATE_FILE, self.st)
        self.set_expr("ok", 2)
        self.open_panel()

    def snooze_item(self, x, days=None, to=None):
        nd = snooze_to(x, days, to)
        self.b.push({"type": "snooze", "id": x.get("id"), "days": days or 0, "to": to or ""})
        x["date"] = nd
        _write_json(STATE_FILE, self.st)
        self.set_expr("ok", 2)
        self.open_panel()
        self.say("⏭ %s\n→ %s로 미뤘어요." % (x.get("title", ""), md_label(nd)), 3)

    def snooze_menu(self, x, e):
        self.mini_menu(e.x_root, e.y_root, [
            ("내일 (다음 근무일)", lambda: self.snooze_item(x, 1)),
            ("모레", lambda: self.snooze_item(x, 2)),
            ("다음 주 월요일", lambda: self.snooze_item(x, to=next_monday())),
            ("1주 뒤", lambda: self.snooze_item(x, 7)),
            ("📅 날짜 골라서 (AD)", lambda: self.open_item(x)),
        ], title="언제로 미룰까요?")

    def bulk_menu(self, arr, e):
        ids = [x.get("id") for x in arr]

        def done_all():
            self.b.push({"type": "doneMany", "ids": ids})
            for x in arr:
                x["done"] = True
            _write_json(STATE_FILE, self.st)
            self.set_expr("ok", 2)
            self.open_panel()
            self.say("✓ 기한 지난 %d건을 완료로 정리했어요." % len(ids), 3)

        def later_all():
            self.b.push({"type": "snoozeMany", "ids": ids, "days": 1})
            for x in arr:
                x["date"] = snooze_to(x, 1)
            _write_json(STATE_FILE, self.st)
            self.open_panel()
            self.say("⏭ 기한 지난 %d건을 %s로 미뤘어요." % (len(ids), md_label(snooze_to({}, 1))), 3)
        self.mini_menu(e.x_root, e.y_root, [("✓ 모두 완료 (%d건)" % len(ids), done_all), ("⏭ 모두 다음 근무일로", later_all)],
                       title="기한 지난 일 한꺼번에")

    def yeobi_item(self, x):
        self.b.push({"type": "yeobi", "id": x.get("id")})
        self.close_panel()
        self.say("🚗 %s 출장을 여비정산에 채워서 열게요." % (x.get("place") or ""), 3, "note")
        bring_ad(self.url(), self.st.get("browser") or "chrome")

    def close_mini(self):
        if self.mini:
            try:
                self.mini.destroy()
            except Exception:
                pass
            self.mini = None

    def mini_menu(self, xr, yr, opts, title=""):
        """작은 선택 창: opts = [(글자, 함수)]"""
        tk = self.tk
        self.close_mini()
        th = self.theme()
        card, fg, sub = th["card"], th["fg"], th["sub"]

        def build(f):
            if title:
                tk.Label(f, text=title, bg=card, fg=sub, font=(FONT, 10, "bold"), anchor="w").pack(fill="x", padx=self.px(6), pady=(0, self.px(3)))
            for label, fn in opts:
                lb = tk.Label(f, text=label, bg=card, fg=fg, font=(FONT, 11), anchor="w", padx=self.px(10), pady=self.px(4), cursor="hand2")
                lb.pack(fill="x")
                hov = mix(card, th["accent"], 0.12)
                lb.bind("<Enter>", lambda e, l=lb, hv=hov: l.configure(bg=hv))
                lb.bind("<Leave>", lambda e, l=lb: l.configure(bg=card))

                def run(e=None, fn=fn):
                    self.close_mini()
                    try:
                        fn()
                    except Exception as ex:
                        _log("메뉴 오류: %s" % ex)
                lb.bind("<Button-1>", run)
        win, w, h = self.rounded(build, card, th["border"], radius=12)
        l, t, rr, b = self.area()
        x = min(max(l + 4, xr - w + self.px(12)), rr - w - 4)
        y = min(max(t + 4, yr + self.px(8)), b - h - 4)
        win.geometry("+%d+%d" % (x, y))
        self.mini = win
        win.bind("<Escape>", lambda e: self.close_mini())
        win.bind("<FocusOut>", lambda e: win.after(150, lambda: (self.mini is win) and self.close_mini()))
        try:
            win.focus_force()
        except Exception:
            pass
        win.after(12000, lambda: (self.mini is win) and self.close_mini())

    def paste_text(self, text):
        text = (text or "").strip()
        if not text:
            self.say("붙여 넣을 글이 없어요. 먼저 글을 복사해 주세요.", 4, "think")
            return
        self.b.push({"type": "paste", "text": text})
        self.close_panel()
        self.say("AD에서 정리해서 등록할게요.", 3, "note")
        bring_ad(self.url(), self.st.get("browser") or "chrome")

    def paste_clip(self):
        try:
            t = self.root.clipboard_get()
        except Exception:
            t = ""
        self.paste_text(t)

    # ---------- 파일 끌어 놓기
    def hook_drop(self):
        """파일 끌어 놓기 받기. 윈도우 창 처리기 안에서는 화면(tk)을 건드리지 않고
        파일 목록만 줄에 넣어 두고, 화면 쪽(pump)이 꺼내 처리합니다(처리기 안에서 tk를 부르면 프로그램이 꺼질 수 있음)."""
        if os.name != "nt":
            return
        try:
            self._drop_cb = hook_dropfiles(self.lbl.winfo_id(), lambda files: self.b.ui.put(("drop", list(files))))
            _log("끌어 놓기 연결됨")
        except Exception as e:
            _log("끌어 놓기 연결 실패: %s" % e)
            self.root.after(3000, lambda: self.say("⚠ 파일 끌어 놓기를 켜지 못했어요.", 8, "sorry"))

    def on_drop(self, files):
        _log("파일 받음: %d개" % len(files or []))
        paths, dirs = [], []
        for f in files:
            if isinstance(f, bytes):
                try:
                    f = f.decode("utf-8")
                except Exception:
                    f = f.decode("mbcs", "ignore")
            if os.path.isfile(f):
                paths.append(f)
            elif os.path.isdir(f):
                dirs.append(f)
        if not paths and dirs and desk_tidy:
            self.tidy_offer(dirs[0])
            return
        if not paths:
            self.say("폴더는 안 되고, 파일만 놓아 주세요.", 4, "sorry")
            return
        self.drop_menu(paths)

    # ---------- 폴더 정리
    def pick_dir(self):
        """정리할 폴더 고르기 창(취소하면 None)."""
        try:
            from tkinter import filedialog
            p = filedialog.askdirectory(parent=self.root, title="정리할 폴더 고르기", mustexist=True)
            return p or None
        except Exception as e:
            _log("폴더 고르기 실패: %s" % e)
            return None

    def tidy_offer(self, path):
        """끌어 놓은 폴더: 정리할지 한 번 묻습니다."""
        why = desk_tidy.blocked_reason(path)
        name = os.path.basename(path.rstrip("\\/")) or path
        if why:
            self.card("fail", "이 폴더는 정리할 수 없어요", note=why, sec=8, expr="sorry")
            return
        try:
            c = desk_tidy.conf()
            moves, _skip = desk_tidy.plan(path, c["opts"], rules=c["rules"], schools=c["schools"])
        except Exception as e:
            self.card("fail", "폴더를 읽지 못했어요", note=str(e)[:160], sec=8, expr="sorry")
            return
        if not moves:
            self.card("ok", "이미 깔끔해요!", note="📁 %s 에는 흩어진 파일이 없어요." % name, sec=5, expr="ok")
            return
        rows = [("%s %s" % (x["icon"], x["name"]), "%d개" % x["count"]) for x in desk_tidy._cats(moves, c["rules"])[:4]]
        self.card("busy", "📁 %s 정리할까요?" % name, rows, "파일 %d개를 폴더로 나눠 옮겨요. 지우지 않고, 되돌릴 수 있어요." % len(moves),
                  "🧹  정리 시작", lambda: self.tidy_run(path), 25, "point")

    def tidy_start(self):
        """메뉴의 [폴더 정리]: 등록한 폴더를 모두 정리. 처음이면 폴더부터 고릅니다."""
        if self.busy:
            self.say("지금 다른 일을 하고 있어요.\n끝나면 다시 눌러 주세요.", 4, "think")
            return
        try:
            folders = [f for f in desk_tidy.conf()["folders"] if os.path.isdir(f.get("path", ""))]
        except Exception:
            folders = []
        if not folders:
            p = self.pick_dir()
            if not p:
                return
            self.tidy_run(p)
            return
        self.tidy_run(None)

    def tidy_run(self, path):
        """path 가 있으면 그 폴더(등록해 둠), 없으면 등록한 폴더 전부."""
        self.busy = "폴더 정리하는 중"
        self._prog_at = 0
        self.card("busy", self.busy + "…", note="흩어진 파일을 종류별 폴더로 옮기고 있어요", sec=900, expr="note")

        def work():
            try:
                prog = lambda m: self.b.ui.put(("progress", m))
                if path:
                    f = desk_tidy.add_folder(path)
                    runs = [desk_tidy.run(f["id"], prog)]
                else:
                    runs = desk_tidy.run_all(prog)
                self.b.ui.put(("tidy_done", runs))
            except Exception as e:
                self.b.ui.put(("fail", "처리하지 못했어요.\n" + (str(e) or e.__class__.__name__)[:160]))
        threading.Thread(target=work, daemon=True).start()

    def tidy_done(self, runs, auto=False):
        if not auto:
            self.busy = None
        total = sum(r.get("total", 0) for r in runs)
        rows = [("📁 " + (r.get("folder") or {}).get("name", "폴더"), desk_tidy.summary_line(r)) for r in runs[:4]]
        first = next((r for r in runs if r.get("total")), None)
        if not total:
            if not auto:
                self.card("ok", "이미 깔끔해요!", rows, "옮길 파일이 없었어요.", sec=6, expr="ok")
            return
        self.b.push({"type": "tidied", "total": total})
        self.card("ok", ("🧹 자동 정리: %d개 옮겼어요" if auto else "🧹 %d개 정리했어요!") % total, rows, "오른쪽 클릭 → [방금 정리 되돌리기]로 돌릴 수 있어요.",
                  "📂  폴더 열기", lambda: desk_tidy.open_dir(first["folder"]["path"]), 20, "ok")

    def tidy_undo(self):
        try:
            r = desk_tidy.undo()
            self.card("ok", "원래대로 돌려놨어요", [("📁 " + (r.get("name") or "폴더"), "%d개를 제자리로" % r.get("restored", 0))],
                      ("찾지 못한 파일 %d개" % r["missing"]) if r.get("missing") else "", sec=8, expr="ok")
        except Exception as e:
            self.card("fail", "되돌리지 못했어요", note=str(e)[:160], sec=8, expr="sorry")

    def send_to_web(self, paths):
        """AD 화면이 필요한 일(엑셀 취합·개인정보 점검·사진대지·공문 작업실·메모·이름 정리 등)은 AD로 넘깁니다."""
        self.hide_bubble()
        items = [{"id": self.b.add_file(p), "name": os.path.basename(p), "size": os.path.getsize(p)} for p in paths]
        self.b.push({"type": "files", "files": items})
        self.say("AD에서 할 일을 골라 주세요.", 4, "ok")
        bring_ad(self.url(), self.st.get("browser") or "chrome")

    # ---------- 무지개 메뉴(머리 위 둥근 단추들)
    RAINBOW = ["#ff6b6b", "#ff922b", "#f59f00", "#40c057", "#339af0", "#845ef7", "#e64980"]

    def _circle_img(self, d, color, hover=False):
        """가장자리가 매끈한 동그란 단추 그림(투명 창용)."""
        Image = self.Image
        from PIL import ImageDraw
        k = 4
        big = Image.new("RGBA", (d * k, d * k), (0, 0, 0, 0))
        dr = ImageDraw.Draw(big)
        fill = mix(color, "#ffffff", 0.18) if hover else color
        dr.ellipse((0, 0, d * k - 1, d * k - 1), fill="#ffffff")                 # 흰 테두리
        ring = int(d * k * (0.07 if hover else 0.05))
        dr.ellipse((ring, ring, d * k - 1 - ring, d * k - 1 - ring), fill=fill)
        im = big.resize((d, d), Image.LANCZOS)
        edge = Image.new("RGBA", im.size, tuple(int(mix(color, "#000000", 0.25)[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
        comp = Image.alpha_composite(edge, im).convert("RGB")
        out = Image.new("RGB", im.size, KEY_RGB)
        out.paste(comp, (0, 0), im.getchannel("A").point(lambda a: 255 if a >= 110 else 0))
        return self.ImageTk.PhotoImage(out)

    def arc_menu(self, paths, acts):
        """파일을 놓으면 비서 머리 위에 무지개처럼 둥근 단추들이 펼쳐집니다."""
        import math
        tk = self.tk
        th = self.theme()
        tmb = self.st.get("compressMB") or 10
        icons = {"compress": "🗜", "pdf": "📕", "merge_hwp": "🧩", "merge_pdf": "📚", "pdf_shrink": "📉", "pdf_split": "✂️",
                 "pdf_lock": "🔒", "attach": "🧾"}
        names = {"compress": "용량 줄이기", "pdf": "PDF로", "merge_hwp": "한글 합치기", "merge_pdf": "PDF 합치기", "pdf_shrink": "PDF 줄이기", "pdf_split": "PDF 나누기",
                 "pdf_lock": "암호 걸기", "attach": "붙임 복사"}
        subs = {"compress": "%sMB 이하" % tmb, "pdf_shrink": "%sMB 이하" % tmb, "pdf_split": "한 쪽씩", "pdf_lock": "암호 자동", "attach": "공문 붙임 글"}
        items = [(icons.get(k, "•"), names.get(k, lab), subs.get(k, ""), (lambda k=k: self.start_job(k, paths))) for k, lab in acts]
        items.append(("🖥", "AD 열기", "취합·점검 등", lambda: self.send_to_web(paths)))
        n = len(items)
        # 무지개 모양: 비서 얼굴을 가운데 두고 단추를 펼침. 화면 가장자리면 반대쪽으로 부채처럼.
        D = self.px(78 if n <= 4 else 70)
        sub_h = self.px(26)
        first = os.path.basename(paths[0])
        title = (first if len(first) <= 16 else first[:15] + "…") + (" 외 %d개" % (len(paths) - 1) if len(paths) > 1 else "") + "  ·  무엇을 할까요?"
        tfont = (FONT, 10, "bold")
        try:
            import tkinter.font as tkfont
            tw = tkfont.Font(root=self.root, font=tfont).measure(title) + self.px(62)
        except Exception:
            tw = len(title) * self.px(11) + self.px(62)
        th_ = self.px(30)
        l, t, rr, b = self.area()
        ax, ay = self.root.winfo_x(), self.root.winfo_y()
        asx, asy = ax + self.W // 2, ay + self.px(60)          # 비서 얼굴 가운데(화면 좌표)

        def layout(kind):
            if kind == "center":
                span = math.radians(140 if n <= 3 else 170 if n == 4 else 200)
                start = math.pi + (math.pi - span) / 2
            else:
                # 왼쪽 부채: 왼쪽 옆 → 머리 위 / 오른쪽 부채: 머리 위 → 오른쪽 옆
                span = math.radians(min(115, 70 + 10 * n))
                start = 1.5 * math.pi - math.radians(2) - span if kind == "left" else 1.5 * math.pi + math.radians(2)
            step = span / (n - 1) if n > 1 else 0
            R = max(self.px(108), (D + self.px(12)) / (2 * math.sin(step / 2))) if n > 1 else self.px(108)
            Rx, Ry = R * 1.12, R * 0.92
            angs = [start + i * step for i in range(n)] if n > 1 else [start + span / 2]
            pts = [(Rx * math.cos(g), Ry * math.sin(g)) for g in angs]
            minx = min(p[0] for p in pts) - D / 2
            maxx = max(p[0] for p in pts) + D / 2
            miny = min(p[1] for p in pts) - D / 2
            maxy = max(p[1] for p in pts) + D / 2 + sub_h
            # 제목: 가운데 무지개면 가운데, 부채면 화면 안쪽으로 맞춤
            tcx = (minx + maxx) / 2 if kind == "center" else (maxx - tw / 2 if kind == "left" else minx + tw / 2)
            tty = miny - self.px(8) - th_
            minx, maxx = min(minx, tcx - tw / 2), max(maxx, tcx + tw / 2)
            pad = self.px(6)
            return {"pts": pts, "box": (minx - pad, tty - pad, maxx + pad, maxy + pad), "tcx": tcx, "tty": tty}

        def over(L):
            x0, y0, x1, y1 = L["box"]
            return max(0, l + 2 - (asx + x0)) + max(0, asx + x1 - (rr - 2)) + max(0, t + 2 - (asy + y0))
        order = ["center"] + (["left", "right"] if (asx - l) > (rr - asx) else ["right", "left"])
        cands = [layout(k) for k in order]
        L = min(cands, key=lambda c: (over(c), cands.index(c)))
        x0, y0, x1, y1 = L["box"]
        W, H = int(x1 - x0), int(y1 - y0)
        cx, cy = int(-x0), int(-y0)                               # 캔버스 안에서 얼굴 자리
        pos = [(cx + px_, cy + py_) for px_, py_ in L["pts"]]
        win = tk.Toplevel(self.root)
        win.overrideredirect(True)
        win.attributes("-topmost", True)
        win.configure(bg=KEY)
        try:
            win.attributes("-transparentcolor", KEY)
        except Exception:
            pass
        cv = tk.Canvas(win, width=W, height=H, bg=KEY, highlightthickness=0, bd=0)
        cv.pack()
        self._arc_imgs = []
        # 제목 알약(단추들 위)
        tcx, tcy = cx + L["tcx"], cy + L["tty"] + th_ / 2
        round_rect(cv, tcx - tw / 2, tcy - th_ / 2, tcx + tw / 2, tcy + th_ / 2, th_ / 2, fill=th["card"], outline=th["border"])
        cv.create_text(tcx - self.px(12), tcy, text=title, font=tfont, fill=th["fg"])
        xid = cv.create_text(tcx + tw / 2 - self.px(18), tcy, text="✕", font=(FONT, 11, "bold"), fill=th["sub"])
        cv.tag_bind(xid, "<Button-1>", lambda e: self.hide_bubble())
        # 단추들(빨주노초파남보 순서)
        targets = []
        for i, ((ic, lab, sub, fn), (tx, ty_)) in enumerate(zip(items, pos)):
            col = self.RAINBOW[round(i * (len(self.RAINBOW) - 1) / max(n - 1, 1))]
            norm, hov = self._circle_img(D, col), self._circle_img(D, col, True)
            self._arc_imgs += [norm, hov]
            tag = "b%d" % i
            img = cv.create_image(cx, cy, image=norm, tags=(tag,))
            cv.create_text(cx, cy - self.px(12), text=ic, font=("Segoe UI Emoji", 16), fill="#ffffff", tags=(tag,))
            cv.create_text(cx, cy + self.px(13), text=lab, font=(FONT, 9, "bold"), fill="#ffffff", tags=(tag,))
            if sub:
                lt = cv.create_text(cx, cy + D // 2 + self.px(14), text=sub, font=(FONT, 9), fill=th["fg"], tags=(tag,))
                lx1, ly1, lx2, ly2 = cv.bbox(lt)
                round_rect(cv, lx1 - self.px(7), ly1 - self.px(2), lx2 + self.px(7), ly2 + self.px(2), self.px(8), fill=th["card"], outline=col, tags=(tag,))
                cv.tag_raise(lt)
            targets.append((tag, img, tx, ty_))

            def enter(e, im=img, h=hov):
                cv.itemconfigure(im, image=h)
                cv.configure(cursor="hand2")

            def leave(e, im=img, nm=norm):
                cv.itemconfigure(im, image=nm)
                cv.configure(cursor="")

            def click(e, f=fn):
                self.hide_bubble()
                f()
            cv.tag_bind(tag, "<Enter>", enter)
            cv.tag_bind(tag, "<Leave>", leave)
            cv.tag_bind(tag, "<Button-1>", click)
        # 자리: 얼굴 자리(cx, cy)가 비서 얼굴에 오게, 모니터 안으로
        x = asx - cx
        y = asy - cy
        x = max(l + 4, min(x, rr - W - 4))
        y = max(t + 4, min(y, b - H - 4))
        win.geometry("+%d+%d" % (x, y))
        win.bind("<Escape>", lambda e: self.hide_bubble())
        self.bubble = win
        # 펼쳐지는 움직임
        steps = 7

        def anim(k=1):
            if self.bubble is not win:
                return
            f = 1 - (1 - k / steps) ** 3
            for tag, img, tx, ty in targets:
                c = cv.coords(img)
                if c:
                    nx, ny = cx + (tx - cx) * f, cy + (ty - cy) * f
                    cv.move(tag, nx - c[0], ny - c[1])
            if k < steps:
                win.after(22, lambda: anim(k + 1))
        anim()
        win.after(45000, lambda: (self.bubble is win) and self.hide_bubble())
        self.set_expr("ok", 3)

    def drop_menu(self, paths):
        if self.busy:
            self.say("지금 다른 파일을 처리하고 있어요.\n끝나면 다시 놓아 주세요.", 5, "think")
            return
        self.close_panel()
        self.hide_bubble()
        acts = desk_tools.actions_for(paths) if desk_tools else []
        try:
            self.arc_menu(paths, acts)
            return
        except Exception as e:
            _log("무지개 메뉴 실패, 보통 메뉴로: %s" % e)
            self.hide_bubble()
        self.list_menu(paths, acts)

    def list_menu(self, paths, acts):
        tk = self.tk
        th = self.theme()
        tmb = self.st.get("compressMB") or 10

        def build(f):
            names = [os.path.basename(p) for p in paths]
            head = "파일 %d개를 받았어요" % len(paths) if len(paths) > 1 else "파일을 받았어요"
            tk.Label(f, text=head, bg=th["card"], fg=th["fg"], font=(FONT, 12, "bold"), anchor="w").pack(fill="x")
            tk.Label(f, text="\n".join(n if len(n) < 34 else n[:32] + "…" for n in names[:3]) + ("\n외 %d개" % (len(names) - 3) if len(names) > 3 else ""),
                     bg=th["card"], fg=th["sub"], font=(FONT, 10), justify="left", anchor="w").pack(fill="x", pady=(self.px(2), self.px(8)))
            for key, label in acts:
                if key == "compress":
                    label += " (%sMB 이하)" % tmb
                self._btn(f, label, lambda k=key: self.start_job(k, paths), th, color=th["accent"]).pack(fill="x", pady=self.px(2))
            self._btn(f, "🖥 AD에서 다른 작업 (취합·개인정보 점검·사진대지 등)", lambda: self.send_to_web(paths), th).pack(fill="x", pady=(self.px(6), self.px(2)))
            self._btn(f, "닫기", self.hide_bubble, th, ghost=True).pack(anchor="e", pady=(self.px(4), 0))
            tk.Label(f, text="결과는 원래 파일 옆에 저장해요", bg=th["card"], fg=th["sub"], font=(FONT, 9)).pack(anchor="w")
        win, w, h = self.rounded(build, th["card"], th["border"], radius=14, tail="down")
        self.place_near(win, w, h, above_gap=self.px(12), right_pad=self.px(4))
        self.bubble = win
        win.bind("<Escape>", lambda e: self.hide_bubble())
        self.set_expr("ok", 3)

    def copy_clip(self, text):
        """글을 클립보드에 넣습니다(비서가 켜져 있는 동안 붙여 넣을 수 있어요)."""
        try:
            self.root.clipboard_clear()
            self.root.clipboard_append(text)
            self.root.update_idletasks()
            return True
        except Exception as e:
            _log("복사 실패: %s" % e.__class__.__name__)
            return False

    def attach_copy(self, paths):
        """놓은 파일 이름으로 공문 붙임 글을 만들어 바로 복사합니다."""
        self.hide_bubble()
        text = desk_tools.attach_text(paths)
        if not text:
            self.card("fail", "붙임 목록을 만들지 못했어요", sec=4, expr="think")
            return
        ok = self.copy_clip(text)
        lines = [l.strip() for l in text.split("\n")]
        rows = [(l if len(l) <= 30 else l[:29] + "…", "") for l in lines[:4]]
        note = ("외 %d줄 · " % (len(lines) - 4) if len(lines) > 4 else "") + ("공문 끝에 붙여 넣으세요 (Ctrl+V)" if ok else "복사하지 못했어요. AD 화면의 [붙임 목록 만들기]를 써 주세요.")
        self.card("ok" if ok else "fail", "붙임 목록을 복사했어요" if ok else "붙임 목록", rows, note, sec=12, expr="ok" if ok else "think")

    def show_lock(self, outs, pw, srcs):
        """PDF 암호 걸기 결과: 암호를 한 번 보여 주고 복사해 둡니다(저장하지 않음)."""
        self.busy = None
        done = [(p, info) for p, info in outs if p not in srcs]
        if not done:
            self.card("fail", "암호를 걸지 못했어요", [(os.path.basename(p), info) for p, info in outs[:3]], sec=8, expr="think")
            return
        ok = self.copy_clip(pw)
        rows = [("암호  " + pw, "복사해 뒀어요 — 메신저·메모에 바로 붙여 두세요" if ok else "받아 적어 두세요")]
        rows += [(os.path.basename(p), info) for p, info in done[:2]]
        skipped = len(outs) - len(done)
        note = ("외 %d개 더 걸었어요. " % (len(done) - 2) if len(done) > 2 else "") + ("%d개는 걸지 못했어요. " % skipped if skipped else "")
        note += "암호는 파일과 다른 길로 알려 주세요. 비서는 암호를 저장하지 않아요."
        first = done[0][0]
        self.card("ok", "암호를 걸었어요", rows, note, "📂  폴더 열기", lambda: open_folder(first), 90, "ok")

    def start_job(self, key, paths):
        if key == "attach":
            self.attach_copy(paths)
            return
        names = {"compress": "용량 줄이는 중", "pdf": "PDF 만드는 중", "merge_hwp": "한글 합치는 중", "merge_pdf": "PDF 합치는 중",
                 "pdf_shrink": "PDF 줄이는 중", "pdf_split": "PDF 나누는 중", "pdf_lock": "암호 거는 중"}
        self.busy = names.get(key, "처리 중")
        self._prog_at = 0
        self.card("busy", self.busy + "…", note="파일 %d개 · 잠시만 기다려 주세요" % len(paths), sec=900, expr="note")
        tmb = self.st.get("compressMB") or 10
        pw = make_password() if key == "pdf_lock" else None

        def work():
            try:
                outs = desk_tools.run(key, paths, self.b.hangul, target_mb=tmb, progress=lambda m: self.b.ui.put(("progress", m)), password=pw)
                if key == "pdf_lock":
                    self.b.ui.put(("lock_result", outs, pw, list(paths)))
                    return
                self.b.ui.put(("result", outs))
            except Exception as e:
                msg = str(e) or e.__class__.__name__
                if "PDF 합치기 도구" in msg or "AD 화면" in msg:
                    self.b.ui.put(("fail", msg))
                else:
                    self.b.ui.put(("fail", "처리하지 못했어요.\n" + msg[:160]))
        threading.Thread(target=work, daemon=True).start()

    def card(self, tone, title, rows=(), note="", button="", on_click=None, sec=8, expr=None):
        """머리 위 카드: tone = ok / busy / fail. rows = [(굵은 글, 작은 글)]."""
        if not self.b.visible:
            return
        tk = self.tk
        self.hide_bubble()
        th = self.theme()
        card, fg, sub = th["card"], th["fg"], th["sub"]
        color, icon = {"ok": (th["ok"], "✓"), "busy": (th["accent"], "⏳"), "fail": (th["danger"], "!"),
                       "edu": (EDU, "✉"), "urgent": (EDU_RED, "!"), "session": (th["warn"], "⏱")}.get(tone, (th["accent"], "i"))
        W = self.px(300)

        def click(e=None):
            self.hide_bubble()
            if on_click:
                try:
                    on_click()
                except Exception as ex:
                    _log("카드 클릭 오류: %s" % ex)

        def build(f):
            f.configure(width=W)
            hd = tk.Frame(f, bg=card)
            hd.pack(fill="x")
            tk.Label(hd, text=icon, bg=color, fg="#ffffff", font=(FONT, 11, "bold"), width=2, pady=self.px(1)).pack(side="left")
            tk.Label(hd, text=title, bg=card, fg=color if tone == "fail" else fg, font=(FONT, 12, "bold"),
                     anchor="w").pack(side="left", padx=(self.px(8), 0))
            if rows:
                box = tk.Frame(f, bg=mix(card, color, 0.06))
                box.pack(fill="x", pady=(self.px(8), 0))
                for big, small in rows:
                    tk.Label(box, text=big, bg=box["bg"], fg=fg, font=(FONT, 11, "bold"), anchor="w", justify="left",
                             wraplength=W - self.px(24)).pack(fill="x", padx=self.px(10), pady=(self.px(6), 0))
                    if small:
                        tk.Label(box, text=small, bg=box["bg"], fg=sub, font=(FONT, 10), anchor="w", justify="left",
                                 wraplength=W - self.px(24)).pack(fill="x", padx=self.px(10))
                tk.Frame(box, bg=box["bg"], height=self.px(6)).pack(fill="x")
            if note:
                tk.Label(f, text=note, bg=card, fg=sub, font=(FONT, 10), anchor="w", justify="left",
                         wraplength=W).pack(fill="x", pady=(self.px(6), 0))
            if button:
                bt = self._btn(f, button, click, th, primary=True)
                bt.pack(fill="x", pady=(self.px(10), 0))
        bw, w, h = self.rounded(build, card, mix(th["border"], color, 0.35), radius=16, tail="down")
        if on_click:
            bw.bind("<Button-1>", click)
        self.place_near(bw, w, h, above_gap=self.px(12), right_pad=self.px(4))
        self.bubble = bw
        bw.after(int(sec * 1000), lambda bb=bw: (self.bubble is bb) and self.hide_bubble())
        self.set_expr(expr or "normal_t", min(3, sec))

    def edufine_alert(self, ev):
        """에듀파인 알리미가 보낸 알림(새 결재·새 문서·로그아웃 임박)을 비서 카드로."""
        kind = ev.get("kind") or "info"
        tone = {"urgent": "urgent", "session": "session", "stale": "fail"}.get(kind, "edu")
        lines = [l.strip().lstrip("·").strip() for l in str(ev.get("message") or "").split("\n") if l.strip()]
        rows = [(l, "") for l in lines[:4]]
        if kind in ("session", "stale"):
            rows, note = [], " ".join(lines)
        else:
            note = ""
        sec = 120 if kind == "session" else 30
        expr = "alarm" if kind in ("urgent", "session") else "point"
        self.card(tone, ev.get("title", "에듀파인"), rows, note, "🏫  에듀파인 열기",
                  lambda: open_url(EDU_URL), sec, expr)

    def show_result(self, outs):
        self.busy = None
        if not outs:
            self.card("fail", "처리할 파일이 없었어요", sec=4, expr="think")
            return
        rows = [(os.path.basename(path), info) for path, info in outs[:3]]
        note = ("외 %d개 더 있어요" % (len(outs) - 3)) if len(outs) > 3 else ""
        first = outs[0][0]
        self.card("ok", "다 됐어요!", rows, note, "📂  폴더 열기", lambda: open_folder(first), 20, "ok")

    # ---------- 색
    def theme(self):
        t = self.st.get("theme") or {}
        return {
            "bg": t.get("bg") or "#f4f6fb", "card": t.get("card") or "#ffffff", "fg": t.get("fg") or "#1f2937",
            "sub": t.get("sub") or "#6b7280", "accent": t.get("accent") or "#4f6bed", "border": t.get("border") or "#e3e7ef",
            "danger": t.get("danger") or "#dc2626", "ok": t.get("ok") or "#16a34a", "warn": t.get("warn") or "#d97706",
        }

    # ---------- 오늘 할 일 패널
    def toggle_panel(self):
        if self.panel:
            self.close_panel()
        else:
            self.open_panel()

    def close_panel(self):
        if self.panel:
            try:
                self.panel.destroy()
            except Exception:
                pass
            self.panel = None

    def face(self, bg):
        """패널 머리에 쓸 동그란 얼굴."""
        key = (self.char, bg)
        if getattr(self, "_face_key", None) == key:
            return self._face
        try:
            Image = self.Image
            src = Image.open(os.path.join(self.dir, self.char + "_normal.png")).convert("RGBA")
            n = self.px(40)
            big = n * 4
            f = src.crop((30, 25, 200, 195)).resize((big, big), Image.LANCZOS)
            from PIL import ImageDraw
            m = Image.new("L", (big, big), 0)
            ImageDraw.Draw(m).ellipse((0, 0, big - 1, big - 1), fill=255)
            circle_bg = Image.new("RGBA", (big, big), mix(bg, "#000000", 0.04))
            circle_bg.alpha_composite(f)
            out = Image.new("RGBA", (big, big), bg)
            out.paste(circle_bg, (0, 0), m)
            self._face = self.ImageTk.PhotoImage(out.convert("RGB").resize((n, n), Image.LANCZOS))
            self._face_key = key
            return self._face
        except Exception:
            return None

    def open_panel(self, greet=False):
        tk = self.tk
        old = self.panel
        self.close_mini()
        self.hide_bubble()
        th = self.theme()
        b = briefing(self.st)
        card, fg, sub, bd = th["card"], th["fg"], th["sub"], th["border"]
        soft = mix(card, fg, 0.05)
        W = self.px(520)      # 아래 바로 가기 버튼 줄이 다 들어가는 폭(목록과 폭을 맞춤)
        G = {"overdue": ("⚠", "기한 지남", th["danger"]), "today_sc": ("📅", "오늘 일정", "#2563eb"),
             "today_dl": ("⏰", "오늘 마감", "#e5484d"), "soon": ("⌛", "3일 안 마감", "#e8590c"), "tasks": ("☑", "할 일", th["ok"])}

        def build(f):
            f.configure(width=W)
            # 머리
            hd = tk.Frame(f, bg=card)
            hd.pack(fill="x", pady=(0, self.px(8)))
            im = self.face(card)
            if im is not None:
                tk.Label(hd, image=im, bg=card).pack(side="left", padx=(0, self.px(10)))
            nm = tk.Frame(hd, bg=card)
            nm.pack(side="left")
            tk.Label(nm, text=self.st.get("name") or ("비비" if self.char == "f" else "바이브"), bg=card, fg=fg, font=(FONT, 14, "bold")).pack(anchor="w")
            tk.Label(nm, text=(self.st.get("call") or "선생님") + "의 오늘", bg=card, fg=sub, font=(FONT, 11)).pack(anchor="w")
            x = tk.Label(hd, text="✕", bg=card, fg=sub, font=(FONT, 14), cursor="hand2", padx=self.px(6))
            x.pack(side="right", anchor="n")
            x.bind("<Button-1>", lambda e: self.close_panel())
            tk.Frame(f, bg=bd, height=1, width=W).pack(fill="x", pady=(0, self.px(8)))
            if greet:      # 아침 첫 인사
                gb = tk.Label(f, text="☀ " + greet_text(self.st, b), bg=mix(card, th["accent"], 0.10), fg=fg, font=(FONT, 11),
                              justify="left", anchor="w", wraplength=W - self.px(20), padx=self.px(10), pady=self.px(6))
                gb.pack(fill="x", pady=(0, self.px(6)))

            # 요약 칩
            sm = tk.Frame(f, bg=card)
            sm.pack(fill="x", pady=(0, self.px(6)))
            for icon, label, n, warn in [("📅", "일정", len(b["today_sc"]), False), ("⏰", "마감", len(b["today_dl"]), False),
                                         ("⌛", "3일 안", len(b["soon"]), False), ("☑", "할 일", len(b["tasks"]), False),
                                         ("⚠", "지남", len(b["overdue"]), True)]:
                hot = warn and n
                bgc = mix(card, th["danger"], 0.12) if hot else (mix(card, th["accent"], 0.08) if n else soft)
                col = th["danger"] if hot else (fg if n else sub)
                chip = tk.Label(sm, text="%s %s %d" % (icon, label, n), bg=bgc, fg=col, font=(FONT, 11, "bold" if n else "normal"),
                                padx=self.px(7), pady=self.px(3))
                chip.pack(side="left", padx=(0, self.px(4)))
                if hot:          # 기한 지난 일: 눌러서 한꺼번에 완료/미루기
                    chip.configure(cursor="hand2")
                    chip.bind("<Button-1>", lambda e, arr=list(b["overdue"]): self.bulk_menu(arr, e))
            ef = self.b.edufine_snap()
            if ef and ef.get("counts") and not ef.get("stale") and ef["counts"].get("approval") is not None:
                c = ef["counts"]
                urg = c.get("urgent")
                ec = EDU_RED if urg else EDU
                chip = tk.Label(sm, text="📝 결재 %d%s" % (c.get("approval", 0), " · 긴급 %d" % urg if urg else ""), bg=mix(card, ec, 0.12), fg=ec,
                                font=(FONT, 11, "bold"), padx=self.px(7), pady=self.px(3), cursor="hand2")
                chip.pack(side="left", padx=(0, self.px(4)))
                chip.bind("<Button-1>", lambda e: (self.close_panel(), self.go("home")))

            # 목록(그룹별 상자) — 길어지면 이 부분만 스크롤
            sbw = self.px(7)
            mid = tk.Frame(f, bg=card)
            mid.pack(fill="x")
            cvs = tk.Canvas(mid, bg=card, highlightthickness=0, bd=0, width=W - sbw - self.px(4), yscrollincrement=self.px(24))
            cvs.pack(side="left", fill="both", expand=True)
            bar = tk.Canvas(mid, bg=card, highlightthickness=0, bd=0, width=sbw)
            lst = tk.Frame(cvs, bg=card)
            lw_id = cvs.create_window(0, 0, window=lst, anchor="nw", width=W - sbw - self.px(4))
            # 창이 아래 버튼 줄 때문에 더 넓어지면 목록도 그 폭을 꽉 채움(오른쪽이 비지 않게)
            cvs.bind("<Configure>", lambda e: cvs.itemconfigure(lw_id, width=e.width))
            lst.bind("<Configure>", lambda e: cvs.configure(scrollregion=(0, 0, 1, e.height)))
            self._scroll = (cvs, bar, lst, mid)
            f2 = f
            f = lst
            LW = W - sbw - self.px(4)
            any_item = False
            for key in ("overdue", "today_sc", "today_dl", "soon", "tasks"):
                arr = b[key]
                if not arr:
                    continue
                any_item = True
                icon, title, color = G[key]
                box = tk.Frame(f, bg=mix(card, color, 0.35))          # 테두리 색
                box.pack(fill="x", pady=self.px(4))
                inner = tk.Frame(box, bg=card)
                inner.pack(fill="x", padx=1, pady=1)
                gh = tk.Frame(inner, bg=mix(card, color, 0.10))
                gh.pack(fill="x")
                tk.Label(gh, text="%s %s" % (icon, title), bg=gh["bg"], fg=color, font=(FONT, 11, "bold"),
                         padx=self.px(9), pady=self.px(4)).pack(side="left")
                tk.Label(gh, text=" %d " % len(arr), bg=color, fg="#ffffff", font=(FONT, 10, "bold")).pack(side="right", padx=self.px(8))
                for it in arr[:5]:
                    self._row(inner, it, color, th, LW)
                if len(arr) > 5:
                    more = tk.Label(inner, text="외 %d건 · AD에서 보기 ›" % (len(arr) - 5), bg=card, fg=th["accent"], font=(FONT, 10), cursor="hand2")
                    more.pack(anchor="e", padx=self.px(8), pady=(0, self.px(4)))
                    more.bind("<Button-1>", lambda e: (self.close_panel(), self.go("home")))
            if not any_item:
                msg = "오늘은 챙길 일이 없어요 👍"
                if not self.st.get("items") and not self.st.get("savedAt"):
                    msg = "아직 AD와 연결되지 않았어요.\n[AD 열기]를 한 번 눌러 주세요."
                tk.Label(f, text=msg, bg=card, fg=sub, font=(FONT, 12), pady=self.px(12)).pack()
            f = f2

            # 붙여 넣어 등록
            ta_box = tk.Frame(f, bg=bd)
            ta_box.pack(fill="x", pady=(self.px(10), 0))
            ta = tk.Text(ta_box, height=3, font=(FONT, 11), bg=soft, fg=fg, relief="flat", wrap="char",
                         padx=self.px(8), pady=self.px(6), insertbackground=fg, bd=0, highlightthickness=0)
            ta.pack(fill="x", padx=1, pady=1)
            hint = "여기에 공문·메시지를 붙여 넣으면 마감·일정·업무로 정리해요"
            ta.insert("1.0", hint)
            ta.configure(fg=sub)

            def clear_hint(e):
                if ta.get("1.0", "end").strip() == hint:
                    ta.delete("1.0", "end")
                    ta.configure(fg=fg)
            ta.bind("<FocusIn>", clear_hint)
            ta.bind("<Control-Return>", lambda e: (self.paste_text(self._ta_text(ta, hint)), "break")[1])
            rowp = tk.Frame(f, bg=card)
            rowp.pack(fill="x", pady=(self.px(5), 0))
            self._btn(rowp, "📥 복사한 글 바로 등록", self.paste_clip, th).pack(side="left")
            self._btn(rowp, "등록", lambda: self.paste_text(self._ta_text(ta, hint)), th, primary=True).pack(side="right")

            # 바로 가기
            r1 = tk.Frame(f, bg=card)
            r1.pack(fill="x", pady=(self.px(10), 0))
            for label, view in [("🖥 AD 열기", "home"), ("📄 공문", "gongmun"), ("🧾 보고", "report"), ("🚗 여비", "yeobi"), ("📅 달력", "schedule")]:
                self._btn(r1, label, lambda v=view: (self.close_panel(), self.go(v)), th).pack(side="left", padx=(0, self.px(4)))
            r2 = tk.Frame(f, bg=card)
            r2.pack(fill="x", pady=(self.px(5), 0))
            for (name, u), col in zip(AI_SITES, ["#4285f4", "#d97757", "#10a37f"]):
                self._btn(r2, name, lambda u=u: open_url(u, self.st.get("browser") or "chrome"), th, color=col).pack(side="left", padx=(0, self.px(4)))
            tk.Frame(f, bg=bd, height=1).pack(fill="x", pady=(self.px(10), self.px(6)))
            ft = tk.Frame(f, bg=card)
            ft.pack(fill="x")
            tk.Label(ft, text="파일은 저한테 끌어 놓으세요", bg=card, fg=sub, font=(FONT, 10)).pack(side="left")
            self._btn(ft, "🙈 숨기기", self.hide_me, th, ghost=True).pack(side="right")
            self._btn(ft, "👦/👧", self.switch_char, th, ghost=True).pack(side="right", padx=(0, self.px(4)))

        p, w, h = self.rounded(build, card, bd, radius=16, fit=self._fit_scroll)
        p.bind("<Escape>", lambda e: self.close_panel())
        self.place_near(p, w, h, above_gap=-self.px(4))
        self.panel = p
        if old is not None:
            try:
                old.destroy()
            except Exception:
                pass
        try:
            p.focus_force()
        except Exception:
            pass
        self.set_expr("wave", 2)

    def _ta_text(self, ta, hint):
        t = ta.get("1.0", "end").strip()
        return "" if t == hint else t

    def _btn(self, parent, text, cmd, th, primary=False, color=None, ghost=False):
        card = th["card"]
        if primary:
            bg, fg, hov = th["accent"], "#ffffff", mix(th["accent"], "#000000", 0.12)
        elif color:
            bg, fg, hov = mix(card, color, 0.10), color, mix(card, color, 0.20)
        elif ghost:
            bg, fg, hov = card, th["sub"], mix(card, th["fg"], 0.06)
        else:
            bg, fg, hov = mix(card, th["fg"], 0.06), th["fg"], mix(card, th["fg"], 0.12)
        b = self.tk.Label(parent, text=text, bg=bg, fg=fg, font=(FONT, 11, "bold" if (primary or color) else "normal"),
                          padx=self.px(9), pady=self.px(4), cursor="hand2")
        b.bind("<Button-1>", lambda e: cmd())
        b.bind("<Enter>", lambda e: b.configure(bg=hov))
        b.bind("<Leave>", lambda e: b.configure(bg=bg))
        return b

    def _fit_scroll(self, inner):
        """패널이 화면 높이를 넘으면 가운데 목록만 스크롤되게 높이를 맞춤."""
        cvs, bar, lst, mid = self._scroll
        th = self.theme()
        l, t, rr, b = self.area()
        list_h = lst.winfo_reqheight()
        fixed = inner.winfo_reqheight() - cvs.winfo_reqheight()
        room = (b - t) - self.px(16) * 2 - self.px(12) - fixed
        h = min(list_h, max(self.px(140), room))
        cvs.configure(height=h, scrollregion=(0, 0, 1, list_h))
        if list_h <= h:
            return
        # 얇은 스크롤 막대(끌기 가능) + 마우스 휠
        bar.configure(height=h)
        bar.pack(side="right", fill="y", padx=(self.px(4), 0))
        thumb = {"a": 0.0, "b": 1.0}

        def draw(a, b2):
            a, b2 = float(a), float(b2)
            thumb["a"], thumb["b"] = a, b2
            bar.delete("all")
            H = bar.winfo_height()
            H = h if H < 10 else H
            w = int(bar["width"])
            round_rect(bar, 0, 0, w, H, w // 2, fill=mix(th["card"], th["fg"], 0.06), outline="")
            y1, y2 = int(a * H), max(int(a * H) + self.px(24), int(b2 * H))
            round_rect(bar, 0, y1, w, min(H, y2), w // 2, fill=mix(th["card"], th["fg"], 0.35), outline="")
        cvs.configure(yscrollcommand=draw)
        cvs.yview_moveto(0)
        drag = {"y": None, "a": 0.0}

        def press(e):
            H = bar.winfo_height()
            H = h if H < 10 else H
            if thumb["a"] * H <= e.y <= thumb["b"] * H:
                drag["y"], drag["a"] = e.y, thumb["a"]
            else:
                cvs.yview_moveto(max(0.0, e.y / H - (thumb["b"] - thumb["a"]) / 2))
                drag["y"], drag["a"] = e.y, thumb["a"]

        def move(e):
            if drag["y"] is None:
                return
            H = bar.winfo_height()
            H = h if H < 10 else H
            cvs.yview_moveto(max(0.0, drag["a"] + (e.y - drag["y"]) / H))
        bar.bind("<Button-1>", press)
        bar.bind("<B1-Motion>", move)
        bar.bind("<ButtonRelease-1>", lambda e: drag.update(y=None))

        def wheel(e):
            d = e.delta if e.delta else (120 if getattr(e, "num", 0) == 4 else -120)
            cvs.yview_scroll(int(-d / 120) * 2 or (-1 if d > 0 else 1), "units")
            return "break"

        def bind_all_children(w):
            w.bind("<MouseWheel>", wheel, add="+")
            w.bind("<Button-4>", wheel, add="+")
            w.bind("<Button-5>", wheel, add="+")
            for c in w.winfo_children():
                bind_all_children(c)
        bind_all_children(mid)
        try:
            inner.winfo_toplevel().bind("<MouseWheel>", wheel)     # 머리·버튼 위에서 굴려도 목록이 움직이게
        except Exception:
            pass
        draw(0, h / float(list_h))

    def _row(self, parent, it, color, th, W):
        tk = self.tk
        card, fg, sub = th["card"], th["fg"], th["sub"]
        hov = mix(card, color, 0.06)
        r = tk.Frame(parent, bg=card)
        r.pack(fill="x", padx=self.px(6), pady=self.px(2))
        badge = tk.Label(r, text=when_label(it), bg=mix(card, color, 0.14), fg=color, font=(FONT, 10, "bold"),
                         width=6, pady=self.px(3))
        badge.pack(side="left", anchor="n", pady=self.px(2))
        tx = tk.Frame(r, bg=card)
        tx.pack(side="left", fill="x", expand=True, padx=self.px(8))
        t = tk.Label(tx, text=(it.get("title") or "") + ("  🔁" if it.get("repeat") else ""), bg=card, fg=fg, font=(FONT, 11, "bold"), anchor="w", justify="left",
                     wraplength=W - self.px(160), cursor="hand2")
        t.pack(fill="x")
        meta = " · ".join([v for v in [it.get("time") if it.get("kind") != "schedule" else "", it.get("place") or "", it.get("submit") or ""] if v])
        widgets = [r, tx, t]
        if meta:
            m = tk.Label(tx, text=meta, bg=card, fg=sub, font=(FONT, 10), anchor="w", justify="left", wraplength=W - self.px(160))
            m.pack(fill="x")
            widgets.append(m)
        ck = tk.Label(r, text="✓", bg=card, fg=sub, font=(FONT, 12, "bold"), cursor="hand2",
                      highlightbackground=th["border"], highlightthickness=1, padx=self.px(6))
        ck.pack(side="right", anchor="n", pady=self.px(2))
        ck.bind("<Button-1>", lambda e: self.done_item(it))
        ck.bind("<Enter>", lambda e: ck.configure(fg=th["ok"], highlightbackground=th["ok"]))
        ck.bind("<Leave>", lambda e: ck.configure(fg=sub, highlightbackground=th["border"]))

        def side(txt, tip_color, fn):
            bt = tk.Label(r, text=txt, bg=card, fg=sub, font=(FONT, 11), cursor="hand2",
                          highlightbackground=th["border"], highlightthickness=1, padx=self.px(4))
            bt.pack(side="right", anchor="n", pady=self.px(2), padx=(0, self.px(4)))
            bt.bind("<Button-1>", fn)
            bt.bind("<Enter>", lambda e: bt.configure(fg=tip_color, highlightbackground=tip_color))
            bt.bind("<Leave>", lambda e: bt.configure(fg=sub, highlightbackground=th["border"]))
            return bt
        if it.get("kind") in ("deadline", "task"):
            side("⏭", th["accent"], lambda e: self.snooze_menu(it, e))       # 미루기
        if is_trip(it):
            side("🚗", "#0d9488", lambda e: self.yeobi_item(it))             # 출장 → 여비
        for wdg in widgets:
            wdg.bind("<Button-1>", lambda e: self.open_item(it))
            wdg.bind("<Enter>", lambda e: [w.configure(bg=hov) for w in widgets])
            wdg.bind("<Leave>", lambda e: [w.configure(bg=card) for w in widgets])

    def run(self):
        self.b.running = True
        try:
            self.root.mainloop()
        finally:
            self.b.running = False
            self.b.visible = False


def run(bridge, log=_safe_print):
    """화면 비서를 띄우고 멈춰 있습니다(주 스레드에서 불러야 함)."""
    global _log
    _log = log
    import tkinter as tk
    from PIL import Image, ImageTk
    if not res_dir():
        log("비서 그림을 찾지 못했습니다(avatar 폴더).")
    Avatar(bridge, tk, Image, ImageTk).run()


def selftest():
    """GitHub에서 exe를 만들기 전에 화면이 오류 없이 그려지는지 확인합니다."""
    import tkinter as tk
    from PIL import Image, ImageTk
    br = Bridge()
    t = datetime.date.today()
    br.state = {"on": True, "char": "m", "call": "홍길동 주무관님", "name": "바이브", "items": [
        {"id": "a", "kind": "deadline", "title": "실적 제출", "date": t.isoformat(), "time": "16:00"},
        {"id": "b", "kind": "schedule", "title": "협의회", "date": t.isoformat(), "time": "15:00", "place": "회의실"},
        {"id": "c", "kind": "task", "title": "품의", "prio": "높음"},
        {"id": "d", "kind": "deadline", "title": "지난 일", "date": (t - datetime.timedelta(days=2)).isoformat()},
        {"id": "e", "kind": "deadline", "title": "곧 마감", "date": (t + datetime.timedelta(days=2)).isoformat()}]}
    assert res_dir(), "비서 그림 폴더 없음"
    a = Avatar(br, tk, Image, ImageTk)
    assert len(a.imgs) >= 20, "그림 수 %d" % len(a.imgs)
    a.open_panel()
    a.say("시험", 1)
    a.switch_char()
    assert len(a.imgs) >= 20
    a.open_panel()
    a.close_panel()
    # 할 일이 아주 많으면 목록만 스크롤되고 패널은 화면 안에 들어와야 함
    br.state["items"] = br.state["items"] + [{"id": "m%d" % i, "kind": "task", "title": "긴 할 일 %d번 — 제목이 길어서 두 줄로 넘어가는 경우" % i} for i in range(40)] + \
        [{"id": "s%d" % i, "kind": "schedule", "title": "일정 %d" % i, "date": t.isoformat(), "time": "%02d:00" % (9 + i % 9)} for i in range(12)]
    a.st = br.state
    a.open_panel()
    a.panel.update_idletasks()
    cvs, bar, lst, mid = a._scroll
    l, tp, rr, bt = a.area()
    assert a.panel.winfo_reqheight() <= (bt - tp), "패널이 화면보다 큼 %d > %d" % (a.panel.winfo_reqheight(), bt - tp)
    _safe_print("scroll list=%d view=%s bar=%s" % (lst.winfo_reqheight(), cvs["height"], bar.winfo_ismapped()))
    a.panel.update()
    _safe_print("width panel=%d list=%d" % (a.panel.winfo_width(), lst.winfo_width()))
    assert lst.winfo_width() >= a.panel.winfo_width() - a.px(70), "목록이 창 폭을 못 채움"

    a.close_panel()
    # 새 기능: 아침 브리핑 · 미루기 · 한꺼번에 · 여비 · 알림 · 금요일 보고
    globals()["bring_ad"] = lambda *a_, **k_: None       # 시험 중에는 브라우저를 열지 않음
    nowm = datetime.datetime.now() + datetime.timedelta(minutes=40)
    br.state["items"] = [
        {"id": "x1", "kind": "deadline", "title": "강화훈련 계획서 제출", "date": t.isoformat(), "time": nowm.strftime("%H:%M"), "submit": "📮 업무관리시스템 · 👤 홍길동 장학사"},
        {"id": "x2", "kind": "schedule", "title": "평가회", "date": t.isoformat(), "time": "23:59", "place": "부산광역시체육회관 2층 중회의실", "repeat": "매주"},
        {"id": "x3", "kind": "deadline", "title": "지난 일", "date": (t - datetime.timedelta(days=3)).isoformat()},
        {"id": "x4", "kind": "task", "title": "지난 업무", "date": (t - datetime.timedelta(days=1)).isoformat()}]
    br.state["doneWeek"] = 5
    a.st = br.state
    a.prefs.pop("briefDay", None)
    assert a.morning_due() in (True, False)
    a.open_panel(greet=True)
    a.panel.update_idletasks()

    class Ev:
        x_root, y_root = 300, 300
    a.snooze_menu(br.state["items"][0], Ev())
    assert a.mini is not None
    a.close_mini()
    a.bulk_menu([br.state["items"][2], br.state["items"][3]], Ev())
    a.close_mini()
    a.snooze_item(br.state["items"][2], 1)
    assert br.state["items"][2]["date"] >= t.isoformat(), "미루기 날짜"
    assert is_trip(br.state["items"][1]) and not is_trip({"kind": "schedule", "place": "교육청 3층"}), "출장 판별"
    a.yeobi_item(br.state["items"][1])
    a.check_alarms()
    a.big_alert(br.state["items"][1], "schedule")
    a.alert.update_idletasks()
    assert a.alert.winfo_reqwidth() >= a.px(540), "큰 알림 폭"
    _safe_print("big alert %dx%d" % (a.alert.winfo_reqwidth(), a.alert.winfo_reqheight()))
    a.close_alert()
    a.remind.append((datetime.datetime.now() - datetime.timedelta(seconds=1), br.state["items"][0], "deadline"))
    a.check_alarms()
    assert a.alert is not None and not a.remind, "다시 알림"
    a.close_alert()
    a.check_report()
    cmds = [c["type"] for c in br.take()]
    _safe_print("cmds", cmds)
    assert "snooze" in cmds and "yeobi" in cmds, cmds
    a.close_panel()
    assert desk_tools is not None, "desk_tools 없음"
    if desk_tools.PdfWriter is None:
        _safe_print("warning: pypdf missing")
    png = os.path.join(tempfile.mkdtemp(), "시험.png")
    Image.new("RGB", (50, 40), (10, 20, 30)).save(png)
    a.on_menu(type("E", (), {"x_root": 600, "y_root": 600})())
    a.close_menu()
    a.drop_menu([png])
    a.hide_bubble()
    a.hover_brief()
    a.show_result([(png, "시험")])
    a.attach_copy([png, os.path.join(os.path.dirname(png), "붙임2_계획서(최종).hwp")])
    a.show_lock([(png, "암호를 걸었어요")], make_password(), [])
    a.card("busy", "PDF 나누는 중…", [("(3/10) 시험.pdf", "")], sec=1)
    a.card("fail", "처리하지 못했어요", [("오류 내용", "")], sec=1)
    br.set_edufine({"snap": {"counts": {"approval": 3, "urgent": 1, "progress": 3, "outbox": 0, "mail": 2}, "stale": False}})
    a.hide_bubble()
    a.hover_brief()
    a.edufine_alert({"title": "긴급 결재 1건 도착", "message": "[긴급] 2027 학교운동부 운영계획\n· 협의회 결과 보고", "kind": "urgent"})
    a.edufine_alert({"title": "에듀파인 로그아웃 약 5분 전", "message": "화면 위의 연장 버튼을 눌러 주세요.", "kind": "session"})
    br.set_state(dict(br.state, char="f"))
    br.show(True)
    a.root.after(1500, a.root.destroy)
    a.root.mainloop()
    print("selftest ok", len(a.imgs))


if __name__ == "__main__":
    if "--selftest" in sys.argv:
        selftest()
    else:
        run(Bridge())
