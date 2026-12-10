# -*- coding: utf-8 -*-
"""
AD 도우미 (AD · Admin Desk용)  ·  Windows + pywin32 (+ 한컴오피스 한글)
---------------------------------------------------------------------------
· 바탕화면 비서: 데스크앱처럼 테두리 없이 다른 프로그램 위에 늘 떠 있습니다(desk_avatar.py).
웹앱(GitHub Pages)에서 한글 파일을 다룰 때, 브라우저가 할 수 없는 일을 내 PC의 한글이 대신 합니다.
  · HWP/HWPX → PDF 변환
  · HWP ↔ HWPX 변환 (HWP 파일 용량 줄이기에 사용)
  · 여러 한글 파일을 한글로 합치기 (쪽 나눔으로 이어 붙임) → HWP / HWPX / PDF
  · 한글 파일의 글 뽑기 (AI 공문 작성 참고 자료용)
  · 폴더 정리: 다운로드·바탕화면 등에 흩어진 파일을 종류별 폴더로 옮기기 · 되돌리기 (desk_tidy.py)

설치 : python -m pip install pywin32 pillow windnd pypdf
실행 : python hangul_helper.py          (창을 닫으면 꺼집니다)   · 비서 없이: --no-avatar
주소 : http://127.0.0.1:8765   (내 PC 안에서만 열립니다. 바깥에서는 접속할 수 없습니다)

※ 허용한 웹 주소(ALLOWED_ORIGINS)에서 온 요청만 받습니다. 웹앱 주소가 다르면 아래 목록에 넣으세요.
"""
import json
import os
import re
import shutil
import sys
import tempfile
import threading
import time
import traceback
import queue
import urllib.parse
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer, ThreadingHTTPServer

VERSION = "3.0"
PORT = 8765
ALLOWED_ORIGINS = [
    "https://heatlove-1.github.io",
    "http://localhost",
    "http://127.0.0.1",
    "null",                # index.html 을 더블클릭해서 연 경우(file://)
]
MAX_UPLOAD = 300 * 1024 * 1024
WORK = os.path.join(tempfile.gettempdir(), "admin_desk_hangul_helper")
UPLOADS = {}          # id -> (경로, 원래 이름, 올린 시각)
KEEP_SEC = 60 * 60    # 올린 파일은 1시간 뒤 지웁니다


FROZEN = getattr(sys, "frozen", False)          # exe 로 실행 중인지
LOG_FILE = os.path.join(tempfile.gettempdir(), "AD_hangul_helper.log")
RUN_KEY = r"Software\Microsoft\Windows\CurrentVersion\Run"
RUN_NAME = "AD_HangulHelper"
BRIDGE = None         # 바탕화면 비서와 주고받는 상자(desk_avatar.Bridge)

try:
    import desk_tidy      # 폴더 정리
except Exception:
    desk_tidy = None
try:
    import desk_tools     # PDF 암호 걸기·풀기
except Exception:
    desk_tools = None


def log(msg):
    line = time.strftime("[%H:%M:%S] ") + msg
    try:
        print(line, flush=True)
    except Exception:
        pass
    try:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")
    except Exception:
        pass


def msgbox(text, title="AD 한글 도우미", yesno=False):
    """창 없이(exe) 실행할 때 알림을 띄웁니다. 예/아니요 질문이면 True/False."""
    try:
        import ctypes
        flags = (0x04 if yesno else 0x40) | 0x40000   # 예/아니요 또는 정보 · 맨 앞으로
        return ctypes.windll.user32.MessageBoxW(0, text, title, flags) == 6
    except Exception:
        return False


INSTALLED = None      # 자동 실행에 쓸 exe 위치(다운로드 폴더 대신 고정된 곳)


def install_copy():
    """받은 exe를 고정된 곳(%LOCALAPPDATA%\\AD_Helper)에 복사해 둡니다.
    다운로드 폴더의 파일을 지우거나 옮겨도 컴퓨터를 켤 때 비서가 뜹니다."""
    src = sys.executable
    if not FROZEN or os.name != "nt":
        return src
    dst_dir = os.path.join(os.environ.get("LOCALAPPDATA") or tempfile.gettempdir(), "AD_Helper")
    dst = os.path.join(dst_dir, "AD-Hangul-Helper.exe")
    if os.path.normcase(os.path.abspath(src)) == os.path.normcase(dst):
        return dst
    try:
        os.makedirs(dst_dir, exist_ok=True)
        for _ in range(8):
            try:
                shutil.copy2(src, dst)
                log("자동 실행용으로 복사했습니다: " + dst)
                return dst
            except PermissionError:
                time.sleep(0.5)       # 예전 도우미가 아직 닫히는 중
    except Exception as e:
        log("복사 실패(받은 위치 그대로 씀): %s" % e)
    return src


def run_command():
    if FROZEN:
        return '"%s" --quiet' % (INSTALLED or sys.executable)
    return '"%s" "%s" --quiet' % (sys.executable.replace("python.exe", "pythonw.exe"), os.path.abspath(__file__))


def autostart_get():
    try:
        import winreg
        with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_KEY) as k:
            winreg.QueryValueEx(k, RUN_NAME)
            return True
    except Exception:
        return False


def autostart_set(on):
    """컴퓨터 켤 때 자동 실행(현재 사용자 시작프로그램 레지스트리)."""
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER, RUN_KEY, 0, winreg.KEY_SET_VALUE) as k:
        if on:
            winreg.SetValueEx(k, RUN_NAME, 0, winreg.REG_SZ, run_command())
        else:
            try:
                winreg.DeleteValue(k, RUN_NAME)
            except FileNotFoundError:
                pass


def register_protocol():
    """AD 화면의 [바탕화면에 꺼내기]로 꺼진 도우미를 다시 켤 수 있게 adhelper:// 주소를 등록합니다(이 사용자만)."""
    if not FROZEN or os.name != "nt":
        return
    try:
        import winreg
        exe = INSTALLED or sys.executable
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\adhelper") as k:
            winreg.SetValueEx(k, None, 0, winreg.REG_SZ, "URL:AD 도우미")
            winreg.SetValueEx(k, "URL Protocol", 0, winreg.REG_SZ, "")
        with winreg.CreateKey(winreg.HKEY_CURRENT_USER, r"Software\Classes\adhelper\shell\open\command") as k:
            winreg.SetValueEx(k, None, 0, winreg.REG_SZ, '"%s" --quiet --wake "%%1"' % exe)
    except Exception as e:
        log("adhelper:// 등록 실패: %s" % e)


def origin_ok(origin):
    if not origin:
        return True   # 브라우저가 아닌 곳(직접 실행)에서 온 요청
    for a in ALLOWED_ORIGINS:
        if origin == a or origin.startswith(a + ":"):
            return True
    return False


# ---------------------------------------------------------------- 한글 COM
_hwp = None


def hwp_get():
    """한글을 한 번 띄워 두고 계속 씁니다(파일마다 새로 켜면 느립니다)."""
    global _hwp
    if _hwp is not None:
        try:
            _hwp.XHwpDocuments.Count  # 살아 있는지 확인
            return _hwp
        except Exception:
            _hwp = None
    import pythoncom
    import win32com.client
    pythoncom.CoInitialize()
    hwp = win32com.client.DispatchEx("HWPFrame.HwpObject")
    try:
        hwp.RegisterModule("FilePathCheckDLL", "FilePathCheckerModule")
    except Exception:
        pass
    try:
        hwp.XHwpWindows.Item(0).Visible = False
    except Exception:
        pass
    try:
        hwp.SetMessageBoxMode(0x00020000)   # 확인 창은 자동으로 '확인'
    except Exception:
        pass
    _hwp = hwp
    return hwp


def hwp_quit():
    global _hwp
    if _hwp is not None:
        try:
            _hwp.Clear(1)
            _hwp.Quit()
        except Exception:
            pass
        _hwp = None


def hwp_open(hwp, path):
    ext = os.path.splitext(path)[1].lower()
    fmts = ["HWPX", "HWP", ""] if ext == ".hwpx" else ["HWP", "HWPX", ""]
    errs = []
    for fmt in fmts:
        for opt in ("forceopen:true", "lock:false;forceopen:true", ""):
            try:
                res = hwp.Open(path, fmt, opt)
                if res is False or res == 0:
                    errs.append("%s/%s 결과 False" % (fmt or "자동", opt or "-"))
                    continue
                return
            except Exception as e:
                errs.append("%s/%s %s" % (fmt or "자동", opt or "-", e))
    raise RuntimeError("파일을 열지 못했습니다: " + os.path.basename(path) + " / " + "; ".join(errs[:3]))


def hwp_save_as(hwp, path, to):
    fmt = {"pdf": "PDF", "hwpx": "HWPX", "hwp": "HWP"}[to]
    errs = []
    for args in ((path, fmt, ""), (path, fmt)):
        try:
            hwp.SaveAs(*args)
            if os.path.exists(path):
                return
        except Exception as e:
            errs.append(str(e))
    try:
        hwp.HAction.GetDefault("FileSaveAs_S", hwp.HParameterSet.HFileOpenSave.HSet)
        hwp.HParameterSet.HFileOpenSave.filename = path
        hwp.HParameterSet.HFileOpenSave.Format = fmt
        hwp.HAction.Execute("FileSaveAs_S", hwp.HParameterSet.HFileOpenSave.HSet)
        if os.path.exists(path):
            return
    except Exception as e:
        errs.append(str(e))
    raise RuntimeError("저장하지 못했습니다(%s): %s" % (fmt, "; ".join(errs[:3])))


def _try(*fns):
    """한글 버전마다 COM 함수의 인자 개수가 달라서, 되는 방법을 차례로 시도합니다."""
    errs = []
    for f in fns:
        try:
            r = f()
            if r is not False:
                return True
            errs.append("결과 False")
        except Exception as e:
            errs.append(str(e))
    raise RuntimeError("; ".join(errs[:3]))


def hwp_insert_file(hwp, path):
    """문서 끝에 쪽을 나누고 다른 한글 파일을 끼워 넣습니다(쪽 모양·글자 모양 유지)."""
    try:
        _try(lambda: hwp.HAction.Run("MoveDocEnd"), lambda: hwp.MovePos(3, 0, 0), lambda: hwp.MovePos(3))
    except Exception as e:
        log("문서 끝 이동 실패: %s" % e)
    try:
        hwp.HAction.Run("BreakPage")
    except Exception as e:
        log("쪽 나누기 실패: %s" % e)

    def by_action():
        pset = hwp.HParameterSet.HInsertFile
        hwp.HAction.GetDefault("InsertFile", pset.HSet)
        pset.filename = path
        pset.KeepSection = 1
        pset.KeepCharshape = 1
        pset.KeepParashape = 1
        pset.KeepStyle = 1
        try:
            pset.MoveNextPos = 1
        except Exception:
            pass
        return hwp.HAction.Execute("InsertFile", pset.HSet)
    try:
        _try(by_action,
             lambda: hwp.InsertFile(path, 1, 1, 1, 1, 1),
             lambda: hwp.InsertFile(path, 1, 1, 1, 1),
             lambda: hwp.InsertFile(path))
    except Exception as e:
        raise RuntimeError("파일을 끼워 넣지 못했습니다: %s / %s" % (os.path.basename(path), e))


# 한글 COM은 만든 스레드에서만 써야 해서, 한글 일은 모두 한 줄로 세워 한 스레드에서 처리합니다.
_jobs = queue.Queue()


def _hwp_worker():
    while True:
        fn, args, box, ev = _jobs.get()
        try:
            box["r"] = fn(*args)
        except Exception as e:
            box["e"] = e
        ev.set()


threading.Thread(target=_hwp_worker, daemon=True).start()


def hwp_call(fn, *args, timeout=None):
    box, ev = {}, threading.Event()
    _jobs.put((fn, args, box, ev))
    if not ev.wait(timeout):
        raise RuntimeError("한글이 응답하지 않습니다.")
    if "e" in box:
        raise box["e"]
    return box.get("r")


def do_convert(src, to):
    out_dir = tempfile.mkdtemp(dir=WORK)
    base = os.path.splitext(UPLOADS_NAME(src))[0]
    out = os.path.join(out_dir, base + "." + to)
    hwp = hwp_get()
    try:
        hwp_open(hwp, src)
        hwp_save_as(hwp, out, to)
    finally:
        try:
            hwp.Clear(1)
        except Exception:
            pass
    return out


def do_merge(paths, to):
    out_dir = tempfile.mkdtemp(dir=WORK)
    out = os.path.join(out_dir, "합친문서_%s.%s" % (time.strftime("%Y%m%d_%H%M"), to))
    hwp = hwp_get()
    try:
        hwp_open(hwp, paths[0])
        for i, p in enumerate(paths[1:], 2):
            log("  합치기 %d/%d %s" % (i, len(paths), os.path.basename(p)))
            hwp_insert_file(hwp, p)
        hwp_save_as(hwp, out, to)
    finally:
        try:
            hwp.Clear(1)
        except Exception:
            pass
    return out


def do_text(src):
    hwp = hwp_get()
    try:
        hwp_open(hwp, src)
        return hwp.GetTextFile("TEXT", "") or ""
    finally:
        try:
            hwp.Clear(1)
        except Exception:
            pass


_names = {}


def UPLOADS_NAME(path):
    return _names.get(path, os.path.basename(path))


def cleanup():
    now = time.time()
    for k, (p, _n, t) in list(UPLOADS.items()):
        if now - t > KEEP_SEC:
            try:
                shutil.rmtree(os.path.dirname(p), ignore_errors=True)
            except Exception:
                pass
            UPLOADS.pop(k, None)


# ---------------------------------------------------------------- HTTP
class Handler(BaseHTTPRequestHandler):
    timeout = 15          # 말없이 붙잡고 있는 연결은 15초 뒤 끊음
    server_version = "HangulHelper/" + VERSION

    def log_message(self, fmt, *args):
        pass

    def _cors(self):
        origin = self.headers.get("Origin", "")
        ext_ok = origin.startswith("chrome-extension://") and any(self.path.startswith(p) for p in ("/edufine", "/ping", "/ext/version"))
        if origin and (origin_ok(origin) or ext_ok):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Filename")
        self.send_header("Access-Control-Expose-Headers", "X-Filename, X-Weak")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Max-Age", "600")

    def _json(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _file(self, path, extra=None):
        name = os.path.basename(path)
        with open(path, "rb") as f:
            data = f.read()
        self.send_response(200)
        self._cors()
        self.send_header("Content-Type", "application/octet-stream")
        self.send_header("X-Filename", urllib.parse.quote(name))
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _guard(self):
        origin = self.headers.get("Origin", "")
        # 에듀파인 알리미(크롬 확장)는 현황 보내기와 연결 확인만 허용
        if origin.startswith("chrome-extension://") and (self.path.startswith("/edufine") or self.path.startswith("/ping") or self.path.startswith("/ext/version")):
            return True
        if not origin_ok(origin):
            log("거부한 요청: " + origin)
            self._json(403, {"error": "허용하지 않은 웹 주소입니다: " + origin + " (hangul_helper.py 의 ALLOWED_ORIGINS 에 넣으세요)"})
            return False
        if not origin:
            # 주소(Origin) 없이 온 요청: 프로그램이 직접 보낸 것(머리글 없음)·주소창에 친 것(none)은 받고,
            # 다른 사이트 화면 안에서 몰래 보낸 것(그림 주소 등)은 끄기·자동 실행 같은 일을 못 하게 막습니다.
            site = self.headers.get("Sec-Fetch-Site", "")
            harmless = any(self.path.startswith(p) for p in ("/ping", "/edufine", "/ext/version"))
            if site in ("cross-site", "same-site") and not harmless:
                log("거부한 요청(다른 사이트에서 몰래 보냄): " + self.path[:40])
                self._json(403, {"error": "허용하지 않은 요청입니다."})
                return False
        return True

    def _tidy_guard(self):
        """폴더 정리는 파일을 옮기는 일이라 더 엄격하게: 등록된 AD 주소에서 온 요청만(주소 없음·file:// 불가)."""
        origin = self.headers.get("Origin", "")
        if not desk_tidy:
            self._json(404, {"error": "이 도우미에는 폴더 정리가 없어요. 새 도우미로 바꿔 주세요."})
            return False
        if not origin or origin == "null" or not origin_ok(origin):
            self._json(403, {"error": "폴더 정리는 인터넷 주소로 연 AD 화면에서만 쓸 수 있어요. (바탕화면 비서 메뉴의 [폴더 정리]는 언제든 됩니다)"})
            return False
        return True

    def _tidy(self, data):
        """/tidy/… 요청 처리. 실패해도 한글에는 손대지 않습니다."""
        try:
            p = self.path.split("?")[0]
            if p == "/tidy/add":
                if data.get("preset"):
                    f = desk_tidy.add_preset(data["preset"])
                else:
                    path = pick_folder()          # 내 PC의 폴더 고르기 창(웹이 경로를 마음대로 넣을 수 없게)
                    if not path:
                        self._json(200, {"ok": True, "cancelled": True})
                        return
                    f = desk_tidy.add_folder(path)
                self._json(200, {"ok": True, "folder": f})
            elif p == "/tidy/remove":
                desk_tidy.remove_folder(data.get("id"))
                self._json(200, {"ok": True})
            elif p == "/tidy/opts":
                self._json(200, {"ok": True, "opts": desk_tidy.set_opts(data.get("opts") or {})})
            elif p == "/tidy/rules":            # 내 규칙(낱말 → 업무 폴더)
                self._json(200, {"ok": True, "rules": desk_tidy.set_rules(data.get("rules") or [])})
            elif p == "/tidy/schools":          # 학교별 정리에 쓸 이름(제출·취합 명단)
                self._json(200, {"ok": True, "count": desk_tidy.set_schools(data.get("names") or [])})
            elif p == "/tidy/scan":             # 흩어진 파일 이름·자주 나오는 낱말(내용은 읽지 않음)
                self._json(200, dict(desk_tidy.scan(data.get("ids") or None), ok=True))
            elif p == "/tidy/preview":
                self._json(200, dict(desk_tidy.preview(data.get("id")), ok=True))
            elif p == "/tidy/run":
                runs = desk_tidy.run_all() if data.get("all") else [desk_tidy.run(data.get("id"))]
                n = sum(r.get("total", 0) for r in runs)
                log("폴더 정리: %d곳 · %d개 옮김" % (len(runs), n))
                if BRIDGE and n:
                    BRIDGE.say("폴더 정리 끝! %d개를 옮겼어요 🧹" % n, 5, "ok")
                self._json(200, {"ok": True, "runs": runs})
            elif p == "/tidy/undo":
                r = desk_tidy.undo(data.get("run"))
                log("폴더 정리 되돌림: %d개" % r.get("restored", 0))
                self._json(200, dict(r, ok=True))
            elif p == "/tidy/open":
                f = desk_tidy._find(data.get("id"))
                desk_tidy.open_dir(f["path"])
                self._json(200, {"ok": True})
            else:
                self._json(404, {"error": "없는 주소"})
        except desk_tidy.TidyError as e:
            self._json(400, {"error": str(e)})
        except Exception as e:
            log("폴더 정리 오류: %s\n%s" % (e, traceback.format_exc()))
            self._json(500, {"error": "폴더 정리 중 문제가 생겼어요: %s" % str(e)[:160]})

    def _body_json(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n).decode("utf-8") or "{}")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if not self._guard():
            return
        if self.path.startswith("/ping"):
            ok = True
            try:
                import win32com.client  # noqa: F401
            except Exception:
                ok = False
            self._json(200, {"ok": True, "version": VERSION, "pywin32": ok, "os": os.name,
                             "autostart": autostart_get() if os.name == "nt" else False, "exe": FROZEN,
                             "tidy": bool(desk_tidy),
                             "pdflock": bool(desk_tools and desk_tools.PdfWriter),
                             "avatar": BRIDGE.status() if BRIDGE else None})
            return
        if self.path.startswith("/tidy/list"):
            if not self._tidy_guard():
                return
            self._json(200, dict(desk_tidy.listing(), ok=True))
            return
        if self.path.startswith("/avatar/"):
            if not BRIDGE:
                self._json(404, {"error": "바탕화면 비서가 꺼져 있습니다"})
                return
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            if self.path.startswith("/avatar/inbox"):
                self._json(200, {"cmds": BRIDGE.take(), "avatar": BRIDGE.status(), "edufine": BRIDGE.edufine_snap()})
                return
            if self.path.startswith("/avatar/file"):
                f = BRIDGE.file((q.get("id") or [""])[0])
                if not f or not os.path.isfile(f[0]):
                    self._json(404, {"error": "파일을 찾지 못했습니다"})
                    return
                self._file(f[0])
                return
            if self.path.startswith("/avatar/show"):
                BRIDGE.show((q.get("on") or ["1"])[0] == "1")
                self._json(200, {"ok": True})
                return
            if self.path.startswith("/avatar/say"):
                BRIDGE.say((q.get("text") or [""])[0][:300], 6)
                self._json(200, {"ok": True})
                return
        if self.path.startswith("/edufine"):
            self._json(200, {"edufine": BRIDGE.edufine_snap() if BRIDGE else None})
            return
        if self.path.startswith("/ext/version"):          # 알리미가 "내 파일이 새로 바뀌었나?" 물을 때
            self._json(200, {"version": ext_local_version()})
            return
        if self.path.startswith("/ext/status"):
            seen = (BRIDGE.edufine.get("ext") if BRIDGE else None) or None
            self._json(200, {"dir": ext_dir(), "version": ext_local_version(), "connected": seen})
            return
        if self.path.startswith("/ext/install"):
            try:
                r = ext_sync(force="force=1" in self.path)
                self._json(200, dict(r, ok=True))
            except Exception as e:
                self._json(500, {"ok": False, "error": "알리미 파일을 받지 못했어요: %s" % e})
            return
        if self.path.startswith("/ext/open"):
            try:
                os.makedirs(ext_dir(), exist_ok=True)
                if os.name == "nt":
                    os.startfile(ext_dir())
                self._json(200, {"ok": True, "dir": ext_dir()})
            except Exception as e:
                self._json(500, {"ok": False, "error": str(e)})
            return
        if self.path.startswith("/autostart"):
            on = "on=1" in self.path
            try:
                autostart_set(on)
                self._json(200, {"ok": True, "autostart": autostart_get()})
            except Exception as e:
                self._json(500, {"error": str(e)})
            return
        if self.path.startswith("/quit"):
            self._json(200, {"ok": True})
            log("웹앱에서 끄기를 눌렀습니다.")
            threading.Thread(target=lambda: (time.sleep(0.5), os._exit(0)), daemon=True).start()
            return
        self._json(404, {"error": "없는 주소"})

    def do_POST(self):
        if not self._guard():
            return
        try:
            cleanup()
            if self.path.startswith("/upload"):
                n = int(self.headers.get("Content-Length") or 0)
                if n <= 0 or n > MAX_UPLOAD:
                    self._json(400, {"error": "파일 크기 오류"})
                    return
                name = urllib.parse.unquote(self.headers.get("X-Filename") or "file.hwp")
                name = re.sub(r'[\\/:*?"<>|]+', "_", os.path.basename(name)) or "file.hwp"
                d = tempfile.mkdtemp(dir=WORK)
                # 한글이 긴 경로·특수문자를 싫어해서 짧은 이름으로 저장하고, 원래 이름은 따로 기억합니다.
                ext = os.path.splitext(name)[1].lower()
                path = os.path.join(d, "in" + ext)
                remain = n
                with open(path, "wb") as f:
                    while remain > 0:
                        chunk = self.rfile.read(min(remain, 1 << 20))
                        if not chunk:
                            break
                        f.write(chunk)
                        remain -= len(chunk)
                fid = uuid.uuid4().hex
                UPLOADS[fid] = (path, name, time.time())
                _names[path] = name
                self._json(200, {"id": fid})
                return
            data = self._body_json()
            if self.path.startswith("/tidy/"):
                if self._tidy_guard():
                    self._tidy(data)
                return
            if self.path.startswith("/edufine"):
                if BRIDGE:
                    BRIDGE.set_edufine(data)
                self._json(200, {"ok": True, "avatar": BRIDGE.status() if BRIDGE else None})
                return
            if self.path.startswith("/avatar/state"):
                if BRIDGE:
                    BRIDGE.set_state(data)
                self._json(200, {"ok": True, "avatar": BRIDGE.status() if BRIDGE else None})
                return
            if self.path.startswith("/convert"):
                to = data.get("to")
                if to not in ("pdf", "hwpx", "hwp"):
                    self._json(400, {"error": "to 는 pdf/hwpx/hwp 가운데 하나"})
                    return
                src = UPLOADS[data["id"]][0]
                log("변환 %s → %s" % (UPLOADS_NAME(src), to))
                self._file(hwp_call(do_convert, src, to))
                return
            if self.path.startswith("/merge"):
                to = data.get("to", "hwp")
                if to not in ("pdf", "hwpx", "hwp"):
                    self._json(400, {"error": "to 는 pdf/hwpx/hwp 가운데 하나"})
                    return
                paths = [UPLOADS[i][0] for i in data.get("ids", [])]
                if len(paths) < 2:
                    self._json(400, {"error": "두 개 이상 필요합니다"})
                    return
                log("합치기 %d개 → %s" % (len(paths), to))
                self._file(hwp_call(do_merge, paths, to))
                return
            if self.path.startswith("/text"):
                src = UPLOADS[data["id"]][0]
                self._json(200, {"text": hwp_call(do_text, src)})
                return
            if self.path.startswith("/pdflock"):         # PDF 암호 걸기·풀기 — 암호는 기록하지 않습니다
                if not desk_tools or desk_tools.PdfWriter is None:
                    self._json(400, {"error": "이 도우미에는 PDF 도구가 없습니다"})
                    return
                src = UPLOADS[data["id"]][0]
                unlock = data.get("mode") == "unlock"
                base = os.path.splitext(UPLOADS_NAME(src))[0]
                dst = os.path.join(os.path.dirname(src), base + ("_암호해제" if unlock else "_암호") + ".pdf")
                try:
                    weak = (desk_tools.pdf_unlock if unlock else desk_tools.pdf_lock)(src, dst, str(data.get("pw") or ""))
                except desk_tools.ToolError as e:
                    self._json(400, {"error": str(e)})
                    return
                log("PDF 암호 %s: %s" % ("풀기" if unlock else "걸기", UPLOADS_NAME(src)))
                self._file(dst, {"X-Weak": "1"} if weak else None)
                return
            self._json(404, {"error": "없는 주소"})
        except KeyError:
            self._json(400, {"error": "올린 파일을 찾지 못했습니다(시간이 지나 지워졌을 수 있습니다). 다시 시도하세요."})
        except Exception as e:
            log("오류: %s\n%s" % (e, traceback.format_exc()))
            try:
                hwp_call(hwp_quit, timeout=5)
            except Exception:
                pass
            self._json(500, {"error": str(e)})


class LocalServer(ThreadingHTTPServer):
    """여러 요청을 동시에 받습니다(브라우저가 미리 열어 두고 안 쓰는 연결 하나가 나머지를 막지 않게).
    윈도우는 같은 포트를 두 프로그램이 함께 잡을 수 있어(주소 재사용) 막아 둡니다."""
    daemon_threads = True
    allow_reuse_address = os.name != "nt"     # 리눅스·맥은 같이 잡을 수 없어 그대로 둠

    def server_bind(self):
        import socket
        if hasattr(socket, "SO_EXCLUSIVEADDRUSE"):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        ThreadingHTTPServer.server_bind(self)


def pick_folder():
    """정리할 폴더를 고르는 윈도우 창을 띄웁니다. 취소하면 None.
    비서가 떠 있으면 비서 쪽(화면 스레드)에서, 없으면 여기서 잠깐 창을 만들어 띄웁니다."""
    if BRIDGE and getattr(BRIDGE, "running", False):
        box = {"ev": threading.Event(), "path": None}
        BRIDGE.ui.put(("tidy_pick", box))
        box["ev"].wait(300)
        return box["path"]
    try:
        import tkinter as tk
        from tkinter import filedialog
        root = tk.Tk()
        root.withdraw()
        try:
            root.attributes("-topmost", True)
        except Exception:
            pass
        p = filedialog.askdirectory(parent=root, title="정리할 폴더 고르기", mustexist=True)
        root.destroy()
        return p or None
    except Exception as e:
        log("폴더 고르기 창을 띄우지 못했습니다: %s" % e)
        return None


# ---------------------------------------------------------------- 스스로 업데이트
REPO = "heatlove-1/admin-desk"
UPDATE_FILE = os.path.join(os.environ.get("APPDATA", tempfile.gettempdir()), "AD_helper", "update.json")


def _read_update():
    try:
        with open(UPDATE_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {}


def _write_update(d):
    try:
        os.makedirs(os.path.dirname(UPDATE_FILE), exist_ok=True)
        with open(UPDATE_FILE, "w", encoding="utf-8") as f:
            json.dump(d, f)
    except Exception:
        pass


def check_update():
    """GitHub에 새 도우미가 올라왔으면 받아서 바꿔 끼우고 다시 켭니다(사용자가 다시 받을 필요 없음)."""
    if not FROZEN or os.name != "nt" or "--no-update" in sys.argv:
        return False
    import urllib.request
    import urllib.error
    # GitHub API는 학교처럼 여러 PC가 한 주소로 나가면 한도(시간당 60번)에 걸려서, 웹 주소의 넘겨주기로 최신 판을 알아냅니다.
    class _NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    ua = {"User-Agent": "AD-Helper"}
    loc = ""
    try:
        urllib.request.build_opener(_NoRedirect).open(
            urllib.request.Request("https://github.com/%s/releases/latest/download/AD-Hangul-Helper.exe" % REPO, headers=ua), timeout=15)
    except urllib.error.HTTPError as e:
        loc = e.headers.get("Location") or ""
    m = re.search(r"/releases/download/([^/]+)/", loc)
    tag = m.group(1) if m else ""
    if not tag:
        return False
    url = "https://github.com/%s/releases/download/%s/AD-Hangul-Helper.exe" % (REPO, tag)
    size = 0
    with urllib.request.urlopen(urllib.request.Request(url, headers=dict(ua, Range="bytes=0-0")), timeout=30) as r:
        cr = r.headers.get("Content-Range") or ""
        if "/" in cr:
            size = int(cr.rsplit("/", 1)[-1])
    target = INSTALLED or sys.executable
    # 파일 크기가 같으면 같은 판(새로 만든 exe는 크기가 달라짐)
    if not size or (os.path.exists(target) and os.path.getsize(target) == size):
        _write_update({"tag": tag, "at": time.time()})
        log("업데이트 확인: 최신(%s)입니다." % tag)
        return False
    new = target + ".new"
    log("새 도우미(%s)를 받는 중…" % tag)
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "AD-Helper"}), timeout=120) as r, open(new, "wb") as f:
        shutil.copyfileobj(r, f)
    if os.path.getsize(new) < 1024 * 1024:
        os.remove(new)
        return False
    old = target + ".old"
    try:
        if os.path.exists(old):
            os.remove(old)
    except Exception:
        pass
    if os.path.normcase(os.path.abspath(sys.executable)) == os.path.normcase(os.path.abspath(target)):
        os.replace(target, old)       # 실행 중인 exe도 이름은 바꿀 수 있음
    os.replace(new, target)
    _write_update({"tag": tag, "at": time.time()})
    log("새 도우미로 바꿨습니다. 다시 켭니다.")
    if BRIDGE:
        BRIDGE.say("새 버전으로 바꿨어요.\n잠깐 다시 켜질게요 🔄", 4, "ok")
        time.sleep(3)
    restart_self(target, ["--quiet", "--updated"])


def restart_self(exe, args):
    """새 도우미를 깨끗한 환경으로 띄우고 지금 것은 끝냅니다.
    (exe 하나짜리 프로그램이 자기를 그냥 다시 띄우면, 새 것이 끝나 가는 옛 것의 임시 폴더를 물려받아 바로 꺼집니다.)"""
    import subprocess
    env = {k: v for k, v in os.environ.items() if not k.startswith("_PYI") and k not in ("_MEIPASS2", "TCL_LIBRARY", "TK_LIBRARY")}
    env["PYINSTALLER_RESET_ENVIRONMENT"] = "1"
    flags = 0x00000008 | 0x00000200      # DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP
    try:
        subprocess.Popen([exe] + args, env=env, close_fds=True, creationflags=flags, cwd=os.path.dirname(exe))
    except Exception as e:
        log("다시 켜기 실패: %s" % e)
        return
    time.sleep(0.3)
    os._exit(0)


# ---------- 에듀파인 알리미(크롬 확장) 파일을 내 PC에 두고 최신으로 유지 ----------
EXT_BASE = "https://heatlove-1.github.io/admin-desk/extension/edufine/"
EXT_LOCK = threading.Lock()


def ext_dir():
    return os.path.join(os.environ.get("LOCALAPPDATA") or tempfile.gettempdir(), "AD_Helper", "edufine")


def _ver(v):
    try:
        return tuple(int(x) for x in str(v).split("."))
    except Exception:
        return (0,)


def ext_local_version():
    try:
        with open(os.path.join(ext_dir(), "manifest.json"), encoding="utf-8") as f:
            return json.load(f).get("version", "")
    except Exception:
        return ""


def ext_sync(force=False):
    """웹(GitHub Pages)에 올린 알리미가 더 새것이면 내 PC 폴더를 바꿉니다. 크롬이 이 폴더를 읽습니다."""
    import urllib.request
    with EXT_LOCK:
        get = lambda name: urllib.request.urlopen(urllib.request.Request(
            EXT_BASE + name + "?t=%d" % time.time(), headers={"User-Agent": "AD-Helper", "Cache-Control": "no-cache"}), timeout=30).read()
        files = json.loads(get("files.json").decode("utf-8"))
        remote = json.loads(get("manifest.json").decode("utf-8")).get("version", "")
        local = ext_local_version()
        if local and not force and _ver(remote) <= _ver(local):
            return {"dir": ext_dir(), "version": local, "updated": False}
        tmp = ext_dir() + ".new"
        shutil.rmtree(tmp, ignore_errors=True)
        os.makedirs(tmp)
        for name in files:
            if "/" in name or "\\" in name or name.startswith("."):
                continue
            with open(os.path.join(tmp, name), "wb") as f:
                f.write(get(name))
        os.makedirs(ext_dir(), exist_ok=True)
        for name in os.listdir(tmp):          # 폴더는 그대로 두고 안의 파일만 바꿈(크롬이 같은 폴더를 계속 씀)
            shutil.copyfile(os.path.join(tmp, name), os.path.join(ext_dir(), name))
        shutil.rmtree(tmp, ignore_errors=True)
        log("에듀파인 알리미 파일 %s → %s" % (local or "없음", remote))
        return {"dir": ext_dir(), "version": remote, "updated": True}


def tidy_auto_loop():
    """자동 정리(켜 둔 사람만): 도우미가 켜지고 조금 뒤, 그리고 날짜가 바뀌면 하루 한 번.
    받은 지 하루(설정값)가 지난 파일만 옮기고, 끝나면 비서가 알려 줍니다. 되돌리기는 그대로 됩니다."""
    time.sleep(90)
    while True:
        try:
            if desk_tidy and desk_tidy.auto_due():
                runs = desk_tidy.run_auto()
                n = sum(r.get("total", 0) for r in runs)
                log("자동 폴더 정리: %d곳 · %d개 옮김" % (len(runs), n))
                if n and BRIDGE and getattr(BRIDGE, "running", False):
                    BRIDGE.ui.put(("tidy_done", runs, "auto"))
        except Exception as e:
            log("자동 폴더 정리 실패: %s" % e)
        time.sleep(30 * 60)


def update_loop():
    time.sleep(40)
    while True:
        try:
            check_update()
        except Exception as e:
            log("업데이트 확인 실패: %s" % e)
        try:
            if ext_local_version():           # 알리미를 설치한 사람만 자동으로 최신 유지
                ext_sync()
        except Exception as e:
            log("알리미 업데이트 확인 실패: %s" % e)
        time.sleep(6 * 3600)


def kill_others():
    """다른 AD 도우미(예전 버전·반쯤 꺼진 것)가 남아 있으면 모두 끕니다. 비서가 둘 뜨는 일을 막습니다."""
    if not FROZEN or os.name != "nt":
        return
    try:
        import subprocess
        name = os.path.basename(sys.executable)
        cmd = ["taskkill", "/F", "/IM", name, "/FI", "PID ne %d" % os.getpid(), "/FI", "PID ne %d" % os.getppid()]
        r = subprocess.run(cmd, capture_output=True, creationflags=0x08000000, timeout=10)   # 창 없이
        out = (r.stdout or b"").decode("mbcs", "ignore").strip()
        if out:
            log("다른 도우미 정리: " + out[:200])
    except Exception as e:
        log("다른 도우미 정리 실패: %s" % e)


def _local_get(path):
    try:
        import urllib.request
        op = urllib.request.build_opener(urllib.request.ProxyHandler({}))   # 학교 프록시를 거치지 않게
        with op.open("http://127.0.0.1:%d%s" % (PORT, path), timeout=2) as r:
            return json.loads(r.read().decode("utf-8") or "{}")
    except Exception:
        return None


def main():
    global PORT, BRIDGE, INSTALLED
    for a in sys.argv[1:]:
        if a.isdigit():
            PORT = int(a)
    os.makedirs(WORK, exist_ok=True)
    if os.name != "nt":
        log("※ Windows 가 아니라 한글을 쓸 수 없습니다. 연결 확인만 됩니다.")
    srv = None
    # 이미 켜져 있는 도우미가 있는지 먼저 물어봅니다.
    old = _local_get("/ping")
    if old:
        if old.get("version") == VERSION and (old.get("avatar") or {}).get("running") and "--updated" not in sys.argv:
            _local_get("/avatar/show?on=1")      # 같은 버전: 숨긴 비서만 다시 부르고 끝
            log("이미 켜져 있어 비서만 다시 불렀습니다.")
            return
        log("예전 도우미(%s)를 끄고 새로 켭니다." % old.get("version"))
        _local_get("/quit")
        for _ in range(20):
            time.sleep(0.25)
            if not _local_get("/ping"):
                break
    kill_others()
    for attempt in range(60):          # 포트가 풀릴 때까지 최대 30초
        try:
            srv = LocalServer(("127.0.0.1", PORT), Handler)   # 내 PC 안에서만 받습니다
            break
        except OSError:
            time.sleep(0.5)
    if srv is None:
        if FROZEN and "--quiet" not in sys.argv:
            msgbox("AD 도우미를 켜지 못했습니다. 컴퓨터를 다시 켠 뒤 실행해 주세요.")
        return
    log("AD 도우미 %s 켜짐 → http://127.0.0.1:%d" % (VERSION, PORT))
    log("허용한 웹 주소: " + ", ".join(ALLOWED_ORIGINS))
    # 처음 실행(exe)이면 묻지 않고 '컴퓨터 켤 때 자동 실행'을 켭니다(비서 오른쪽 클릭 메뉴에서 끌 수 있음).
    first = False
    if FROZEN and os.name == "nt":
        INSTALLED = install_copy()
        register_protocol()
        try:
            if os.path.exists(INSTALLED + ".old"):
                os.remove(INSTALLED + ".old")
        except Exception:
            pass
        flag = os.path.join(os.environ.get("APPDATA", tempfile.gettempdir()), "AD_helper_v12_started")
        if not os.path.exists(flag):
            first = True
            try:
                open(flag, "w").close()
            except Exception:
                pass
            try:
                autostart_set(True)
            except Exception as e:
                log("자동 실행 설정 실패: %s" % e)
        elif autostart_get():
            try:
                autostart_set(True)     # 늘 고정된 곳의 exe를 가리키게
            except Exception:
                pass
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    threading.Thread(target=update_loop, daemon=True).start()
    threading.Thread(target=tidy_auto_loop, daemon=True).start()
    try:
        want = "--no-avatar" not in sys.argv and (os.name == "nt" or "--avatar" in sys.argv)
        if want:
            try:
                import desk_avatar
                BRIDGE = desk_avatar.Bridge()
                BRIDGE.first_run = first
                BRIDGE.hangul = {"convert": lambda src, to: hwp_call(do_convert, src, to),
                                 "merge": lambda paths, to: hwp_call(do_merge, paths, to)} if os.name == "nt" else None
                if os.name == "nt":
                    BRIDGE.autostart = (autostart_get, autostart_set)
                log("바탕화면 비서를 띄웁니다.")
                desk_avatar.run(BRIDGE, log)          # 비서를 끄면 여기서 돌아옵니다
                log("바탕화면 비서가 꺼졌습니다. 도우미는 계속 일합니다.")
            except Exception as e:
                log("바탕화면 비서를 띄우지 못했습니다: %s\n%s" % (e, traceback.format_exc()))
                if BRIDGE:
                    BRIDGE.running = False
                # 업데이트 직후처럼 환경이 꼬여 못 띄운 경우: 깨끗하게 한 번 다시 켬
                if FROZEN and "--retry" not in sys.argv:
                    log("깨끗한 환경으로 한 번 다시 켭니다.")
                    try:
                        srv.server_close()
                    except Exception:
                        pass
                    restart_self(INSTALLED or sys.executable, ["--quiet", "--retry"])
        while th.is_alive():
            th.join(1)
    except KeyboardInterrupt:
        pass
    finally:
        try:
            hwp_call(hwp_quit, timeout=5)
        except Exception:
            pass
        shutil.rmtree(WORK, ignore_errors=True)


if __name__ == "__main__":
    main()
