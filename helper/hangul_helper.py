# -*- coding: utf-8 -*-
"""
한글 도우미 (AD · Admin Desk용)  ·  Windows + 한컴오피스 한글 + pywin32
---------------------------------------------------------------------------
웹앱(GitHub Pages)에서 한글 파일을 다룰 때, 브라우저가 할 수 없는 일을 내 PC의 한글이 대신 합니다.
  · HWP/HWPX → PDF 변환
  · HWP ↔ HWPX 변환 (HWP 파일 용량 줄이기에 사용)
  · 여러 한글 파일을 한글로 합치기 (쪽 나눔으로 이어 붙임) → HWP / HWPX / PDF
  · 한글 파일의 글 뽑기 (AI 공문 작성 참고 자료용)

설치 : python -m pip install pywin32
실행 : python hangul_helper.py          (창을 닫으면 꺼집니다)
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
import urllib.parse
import uuid
from http.server import BaseHTTPRequestHandler, HTTPServer

VERSION = "1.0"
PORT = 8765
ALLOWED_ORIGINS = [
    "https://heatlove-1.github.io",
    "http://localhost",
    "http://127.0.0.1",
]
MAX_UPLOAD = 300 * 1024 * 1024
WORK = os.path.join(tempfile.gettempdir(), "admin_desk_hangul_helper")
UPLOADS = {}          # id -> (경로, 원래 이름, 올린 시각)
KEEP_SEC = 60 * 60    # 올린 파일은 1시간 뒤 지웁니다


def log(msg):
    print(time.strftime("[%H:%M:%S] ") + msg, flush=True)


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


def hwp_insert_file(hwp, path):
    """문서 끝에 쪽을 나누고 다른 한글 파일을 끼워 넣습니다(쪽 모양·글자 모양 유지)."""
    hwp.MovePos(3)                       # 문서 끝
    hwp.HAction.Run("BreakPage")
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
    if not hwp.HAction.Execute("InsertFile", pset.HSet):
        # 예전 버전용
        hwp.InsertFile(path, 1, 1, 1, 1)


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
    server_version = "HangulHelper/" + VERSION

    def log_message(self, fmt, *args):
        pass

    def _cors(self):
        origin = self.headers.get("Origin", "")
        if origin and origin_ok(origin):
            self.send_header("Access-Control-Allow-Origin", origin)
            self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Filename")
        self.send_header("Access-Control-Expose-Headers", "X-Filename")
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

    def _file(self, path):
        name = os.path.basename(path)
        with open(path, "rb") as f:
            data = f.read()
        self.send_response(200)
        self._cors()
        self.send_header("Content-Type", "application/octet-stream")
        self.send_header("X-Filename", urllib.parse.quote(name))
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def _guard(self):
        origin = self.headers.get("Origin", "")
        if not origin_ok(origin):
            log("거부한 요청: " + origin)
            self._json(403, {"error": "허용하지 않은 웹 주소입니다: " + origin + " (hangul_helper.py 의 ALLOWED_ORIGINS 에 넣으세요)"})
            return False
        return True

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
            self._json(200, {"ok": True, "version": VERSION, "pywin32": ok, "os": os.name})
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
            if self.path.startswith("/convert"):
                to = data.get("to")
                if to not in ("pdf", "hwpx", "hwp"):
                    self._json(400, {"error": "to 는 pdf/hwpx/hwp 가운데 하나"})
                    return
                src = UPLOADS[data["id"]][0]
                log("변환 %s → %s" % (UPLOADS_NAME(src), to))
                self._file(do_convert(src, to))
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
                self._file(do_merge(paths, to))
                return
            if self.path.startswith("/text"):
                src = UPLOADS[data["id"]][0]
                self._json(200, {"text": do_text(src)})
                return
            self._json(404, {"error": "없는 주소"})
        except KeyError:
            self._json(400, {"error": "올린 파일을 찾지 못했습니다(시간이 지나 지워졌을 수 있습니다). 다시 시도하세요."})
        except Exception as e:
            log("오류: %s\n%s" % (e, traceback.format_exc()))
            hwp_quit()
            self._json(500, {"error": str(e)})


def main():
    global PORT
    if len(sys.argv) > 1 and sys.argv[1].isdigit():
        PORT = int(sys.argv[1])
    os.makedirs(WORK, exist_ok=True)
    if os.name != "nt":
        log("※ Windows 가 아니라 한글을 쓸 수 없습니다. 연결 확인만 됩니다.")
    srv = HTTPServer(("127.0.0.1", PORT), Handler)   # 내 PC 안에서만 받습니다
    log("한글 도우미 %s 켜짐 → http://127.0.0.1:%d  (끄려면 이 창을 닫으세요)" % (VERSION, PORT))
    log("허용한 웹 주소: " + ", ".join(ALLOWED_ORIGINS))
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        hwp_quit()
        shutil.rmtree(WORK, ignore_errors=True)


if __name__ == "__main__":
    main()
