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

_log = print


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


# ------------------------------------------------------------------ 화면(tk)
class Avatar:
    W = 140      # 비서 그림 너비(px)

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

        r = self.root = tk.Tk()
        r.title("AD 비서")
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
        self.lbl.bind("<Enter>", lambda e: (self.hold <= time.time()) and self.set_expr("happy", 1.2))
        self.lbl.bind("<Button-3>", self.on_menu)
        self.hook_drop()
        self.apply_visible()
        r.after(150, self.pump)
        r.after(900, self.tick)
        if bridge.first_run:
            r.after(1500, lambda: self.say("안녕하세요! 이제 제가 바탕화면에 있을게요 😊\n· 저를 누르면 오늘 할 일\n· 파일을 저한테 끌어 놓으면 변환·합치기\n· 컴퓨터를 켜면 저도 같이 켜져요\n(오른쪽 클릭: 숨기기·끄기)", 14, "wave"))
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
    def place_home(self):
        self.root.update_idletasks()
        sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
        w = self.W
        h = self.lbl.winfo_reqheight() or 180
        p = self.prefs.get("pos")
        if p and 0 <= p[0] < sw - 40 and 0 <= p[1] < sh - 40:
            x, y = p
        else:
            x, y = sw - w - 24, sh - h - 56
        self.root.geometry("+%d+%d" % (x, y))

    def on_press(self, e):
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
        except Exception as e:
            _log("비서 tick 오류: %s" % e)
        self.root.after(900, self.tick)

    def check_alarms(self):
        """오늘 일정 10분 전에 말풍선으로 알려 줍니다."""
        now = datetime.datetime.now()
        for x in briefing(self.st)["today_sc"]:
            tm = x.get("time") or ""
            if len(tm) < 4 or x.get("id") in self.alarmed:
                continue
            try:
                hh, mm = [int(v) for v in tm[:5].split(":")]
            except Exception:
                continue
            at = now.replace(hour=hh, minute=mm, second=0, microsecond=0)
            left = (at - now).total_seconds() / 60
            if 0 <= left <= 10:
                self.alarmed.add(x.get("id"))
                self.say("⏰ %s %s\n%d분 뒤에 시작해요.%s" % (tm, x.get("title", ""), round(left), ("\n📍 " + x["place"]) if x.get("place") else ""), 30, "alarm")

    # ---------- 말풍선
    def hide_bubble(self):
        if self.bubble:
            try:
                self.bubble.destroy()
            except Exception:
                pass
            self.bubble = None

    def say(self, text, sec=6, expr=None):
        if not self.b.visible:
            return
        tk = self.tk
        self.hide_bubble()
        bw = tk.Toplevel(self.root)
        bw.overrideredirect(True)
        bw.attributes("-topmost", True)
        th = self.theme()
        fr = tk.Frame(bw, bg=th["card"], highlightbackground=th["border"], highlightthickness=1)
        fr.pack()
        lb = tk.Label(fr, text=text, bg=th["card"], fg=th["fg"], font=(FONT, 10), justify="left", wraplength=230, padx=12, pady=9)
        lb.pack()
        for w in (bw, fr, lb):
            w.bind("<Button-1>", lambda e: self.hide_bubble())
        bw.update_idletasks()
        w, h = bw.winfo_reqwidth(), bw.winfo_reqheight()
        x = self.root.winfo_x() + self.W - w - 6
        y = self.root.winfo_y() - h + 14
        if y < 0:
            y = self.root.winfo_y() + 30
            x = self.root.winfo_x() - w - 4
        bw.geometry("+%d+%d" % (max(0, x), max(0, y)))
        self.bubble = bw
        bw.after(int(sec * 1000), lambda b=bw: (self.bubble is b) and self.hide_bubble())
        self.set_expr(expr or random.choice(["point", "normal_t"]), min(3, sec))

    # ---------- 오른쪽 클릭 메뉴
    def on_menu(self, e):
        tk = self.tk
        m = tk.Menu(self.root, tearoff=0, font=(FONT, 10))
        m.add_command(label="📋 오늘 할 일 보기", command=self.open_panel)
        m.add_command(label="🖥 AD 열기", command=lambda: self.go("home"))
        m.add_command(label="📥 복사한 글 붙여 넣어 등록", command=self.paste_clip)
        m.add_separator()
        m.add_command(label="👦 바이브로 바꾸기" if self.char == "f" else "👧 비비로 바꾸기", command=self.switch_char)
        m.add_command(label="↘ 오른쪽 아래로 옮기기", command=self.reset_pos)
        m.add_command(label="🙈 비서 숨기기", command=self.hide_me)
        if self.b.autostart:
            try:
                on = bool(self.b.autostart[0]())
            except Exception:
                on = False
            m.add_command(label=("✅ " if on else "⬜ ") + "컴퓨터 켤 때 같이 켜기", command=lambda: self.set_autostart(not on))
        m.add_separator()
        m.add_command(label="⏻ 도우미 끄기", command=self.quit_all)
        try:
            m.tk_popup(e.x_root, e.y_root)
        finally:
            m.grab_release()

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
        try:
            import windnd
        except Exception:
            return
        try:
            windnd.hook_dropfiles(self.lbl, func=self.on_drop, force_unicode=True)
        except Exception as e:
            _log("끌어 놓기 연결 실패: %s" % e)

    def on_drop(self, files):
        paths = []
        for f in files:
            if isinstance(f, bytes):
                try:
                    f = f.decode("utf-8")
                except Exception:
                    f = f.decode("mbcs", "ignore")
            if os.path.isfile(f):
                paths.append(f)
        if not paths:
            self.root.after(0, lambda: self.say("폴더는 안 되고, 파일만 놓아 주세요.", 4, "sorry"))
            return
        items = [{"id": self.b.add_file(p), "name": os.path.basename(p), "size": os.path.getsize(p)} for p in paths]
        self.b.push({"type": "files", "files": items})

        def after():
            self.say("파일 %d개를 받았어요.\nAD에서 할 일을 골라 주세요." % len(items), 5, "ok")
            bring_ad(self.url(), self.st.get("browser") or "chrome")
        self.root.after(0, after)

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

    def open_panel(self):
        tk = self.tk
        old = self.panel
        self.hide_bubble()
        th = self.theme()
        b = briefing(self.st)
        p = tk.Toplevel(self.root)
        p.overrideredirect(True)
        p.attributes("-topmost", True)
        p.configure(bg=th["border"])
        box = tk.Frame(p, bg=th["card"], padx=0, pady=0)
        box.pack(padx=1, pady=1, fill="both", expand=True)

        # 머리
        hd = tk.Frame(box, bg=th["card"])
        hd.pack(fill="x", padx=12, pady=(10, 6))
        nm = self.st.get("name") or ("비비" if self.char == "f" else "바이브")
        tk.Label(hd, text="🙋 " + nm, bg=th["card"], fg=th["fg"], font=(FONT, 11, "bold")).pack(side="left")
        tk.Label(hd, text="  " + (self.st.get("call") or "선생님") + "의 오늘", bg=th["card"], fg=th["sub"], font=(FONT, 9)).pack(side="left")
        x = tk.Label(hd, text="✕", bg=th["card"], fg=th["sub"], font=(FONT, 11), cursor="hand2")
        x.pack(side="right")
        x.bind("<Button-1>", lambda e: self.close_panel())
        tk.Frame(box, bg=th["border"], height=1).pack(fill="x")

        body = tk.Frame(box, bg=th["card"])
        body.pack(fill="both", expand=True, padx=12, pady=8)

        # 요약
        sm = tk.Frame(body, bg=th["card"])
        sm.pack(fill="x", pady=(0, 6))
        for icon, label, n, warn in [("📅", "일정", len(b["today_sc"]), False), ("⏰", "마감", len(b["today_dl"]), False),
                                     ("⌛", "3일 안", len(b["soon"]), False), ("☑", "할 일", len(b["tasks"]), False),
                                     ("⚠", "지남", len(b["overdue"]), True)]:
            col = th["danger"] if (warn and n) else (th["fg"] if n else th["sub"])
            tk.Label(sm, text="%s %s %d" % (icon, label, n), bg=th["bg"], fg=col, font=(FONT, 9, "bold" if n else "normal"),
                     padx=6, pady=2).pack(side="left", padx=(0, 4))

        any_item = False
        for key, icon, title, color in [("overdue", "⚠", "기한 지남", th["danger"]), ("today_sc", "📅", "오늘 일정", "#2563eb"),
                                        ("today_dl", "⏰", "오늘 마감", "#e5484d"), ("soon", "⌛", "3일 안 마감", "#d9480f"),
                                        ("tasks", "☑", "할 일", th["ok"])]:
            arr = b[key]
            if not arr:
                continue
            any_item = True
            g = tk.Frame(body, bg=th["card"], highlightbackground=th["border"], highlightthickness=1)
            g.pack(fill="x", pady=4)
            gh = tk.Frame(g, bg=th["bg"])
            gh.pack(fill="x")
            tk.Label(gh, text="%s %s" % (icon, title), bg=th["bg"], fg=color, font=(FONT, 9, "bold"), padx=8, pady=3).pack(side="left")
            tk.Label(gh, text=str(len(arr)), bg=color, fg="#ffffff", font=(FONT, 8, "bold"), padx=6).pack(side="right", padx=6, pady=3)
            for it in arr[:5]:
                self._row(g, it, color, th)
            if len(arr) > 5:
                tk.Label(g, text="외 %d건 · AD에서 보기" % (len(arr) - 5), bg=th["card"], fg=th["sub"], font=(FONT, 8), pady=2).pack(anchor="e", padx=8)
        if not any_item:
            msg = "오늘은 챙길 일이 없어요 👍"
            if not self.st.get("items") and not self.st.get("savedAt"):
                msg = "아직 AD와 연결되지 않았어요.\n[AD 열기]를 한 번 눌러 주세요."
            tk.Label(body, text=msg, bg=th["card"], fg=th["sub"], font=(FONT, 10), pady=10).pack()

        # 붙여 넣어 등록
        tk.Label(body, text="공문·메시지를 붙여 넣고 [등록] → 마감/일정/업무로 정리", bg=th["card"], fg=th["sub"], font=(FONT, 8)).pack(anchor="w", pady=(8, 2))
        ta = tk.Text(body, height=3, width=40, font=(FONT, 9), bg=th["bg"], fg=th["fg"], relief="flat",
                     highlightbackground=th["border"], highlightthickness=1, wrap="char")
        ta.pack(fill="x")
        rowp = tk.Frame(body, bg=th["card"])
        rowp.pack(fill="x", pady=(4, 0))
        self._btn(rowp, "📥 복사한 글 바로 등록", self.paste_clip, th).pack(side="left")
        self._btn(rowp, "등록", lambda: self.paste_text(ta.get("1.0", "end")), th, primary=True).pack(side="right")
        ta.bind("<Control-Return>", lambda e: (self.paste_text(ta.get("1.0", "end")), "break")[1])

        # 바로 가기
        r1 = tk.Frame(body, bg=th["card"])
        r1.pack(fill="x", pady=(8, 0))
        for label, view in [("🖥 AD 열기", "home"), ("📄 공문", "gongmun"), ("🧰 파일 도구", "files"), ("🚗 여비", "yeobi"), ("📅 달력", "schedule")]:
            self._btn(r1, label, lambda v=view: (self.close_panel(), self.go(v)), th).pack(side="left", padx=(0, 4))
        r2 = tk.Frame(body, bg=th["card"])
        r2.pack(fill="x", pady=(4, 0))
        for name, u in AI_SITES:
            self._btn(r2, name, lambda u=u: open_url(u, self.st.get("browser") or "chrome"), th).pack(side="left", padx=(0, 4))
        tk.Label(r2, text="파일은 저한테 끌어 놓으세요", bg=th["card"], fg=th["sub"], font=(FONT, 8)).pack(side="right")
        ft = tk.Frame(body, bg=th["card"])
        ft.pack(fill="x", pady=(8, 0))
        self._btn(ft, "👦/👧 바꾸기", self.switch_char, th).pack(side="left")
        self._btn(ft, "🙈 비서 숨기기", self.hide_me, th).pack(side="right")

        p.bind("<Escape>", lambda e: self.close_panel())
        # 자리 잡기: 비서 왼쪽 위, 화면 안으로
        p.update_idletasks()
        w, h = p.winfo_reqwidth(), p.winfo_reqheight()
        sw, sh = self.root.winfo_screenwidth(), self.root.winfo_screenheight()
        ax, ay = self.root.winfo_x(), self.root.winfo_y()
        x = ax + self.W - w
        if x < 4:
            x = ax + self.W + 4
        y = ay - h + 40
        if y < 4:
            y = 4
        if y + h > sh - 40:
            y = max(4, sh - 40 - h)
        p.geometry("+%d+%d" % (min(max(4, x), sw - w - 4), y))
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

    def _btn(self, parent, text, cmd, th, primary=False):
        bg = th["accent"] if primary else th["bg"]
        fg = "#ffffff" if primary else th["fg"]
        b = self.tk.Label(parent, text=text, bg=bg, fg=fg, font=(FONT, 9, "bold" if primary else "normal"), padx=8, pady=3, cursor="hand2")
        b.bind("<Button-1>", lambda e: cmd())
        return b

    def _row(self, parent, it, color, th):
        tk = self.tk
        r = tk.Frame(parent, bg=th["card"])
        r.pack(fill="x", padx=6, pady=2)
        tk.Label(r, text=when_label(it), bg=th["bg"], fg=color, font=(FONT, 8, "bold"), width=6, pady=2).pack(side="left")
        tx = tk.Frame(r, bg=th["card"])
        tx.pack(side="left", fill="x", expand=True, padx=6)
        t = tk.Label(tx, text=(it.get("title") or "")[:34], bg=th["card"], fg=th["fg"], font=(FONT, 9, "bold"), anchor="w", cursor="hand2")
        t.pack(fill="x")
        meta = " · ".join([v for v in [it.get("time") if it.get("kind") != "schedule" else "", it.get("place") or ""] if v])
        if meta:
            tk.Label(tx, text=meta[:40], bg=th["card"], fg=th["sub"], font=(FONT, 8), anchor="w").pack(fill="x")
        t.bind("<Button-1>", lambda e: self.open_item(it))
        ck = tk.Label(r, text="✓", bg=th["card"], fg=th["sub"], font=(FONT, 10, "bold"), cursor="hand2",
                      highlightbackground=th["border"], highlightthickness=1, padx=5)
        ck.pack(side="right")
        ck.bind("<Button-1>", lambda e: self.done_item(it))

    def run(self):
        self.b.running = True
        try:
            self.root.mainloop()
        finally:
            self.b.running = False
            self.b.visible = False


def run(bridge, log=print):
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
