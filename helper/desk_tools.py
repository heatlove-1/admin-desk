# -*- coding: utf-8 -*-
"""
바탕화면 비서가 바로 처리하는 파일 작업 (브라우저 없이)
· 한글 용량 줄이기(HWPX 안 사진을 단계적으로 줄여 목표 용량 안으로, HWP는 한글로 HWPX로 바꾼 뒤)
· PDF로 바꾸기(한글 파일은 내 PC의 한글로, 사진은 바로)
· 한글 여러 개 하나로 합치기(한글), PDF·사진·한글 섞어서 PDF 하나로
· PDF 암호 걸기·풀기, 붙임 목록 글 만들기
결과는 원래 파일 옆에 저장합니다(쓸 수 없는 곳이면 '다운로드' 폴더).
"""
import io
import os
import re
import shutil
import tempfile
import time
import zipfile

try:
    from PIL import Image
except Exception:            # 시험 환경용
    Image = None
try:
    from pypdf import PdfWriter, PdfReader
except Exception:
    PdfWriter = PdfReader = None

HW = {".hwp", ".hwpx"}
IMG = {".png", ".jpg", ".jpeg", ".bmp", ".gif", ".webp", ".tif", ".tiff"}
PDF = {".pdf"}
# (긴 변, JPEG 품질, 이 크기(KB)보다 작은 그림은 건드리지 않음)
STEPS = [(2000, 82, 60), (1600, 75, 40), (1400, 70, 30), (1200, 65, 20), (1000, 60, 15), (850, 55, 10), (700, 50, 8)]


class ToolError(Exception):
    pass


def ext(p):
    return os.path.splitext(p)[1].lower()


def human(n):
    n = float(n or 0)
    if n >= 1024 * 1024:
        return "%.1fMB" % (n / 1024 / 1024)
    if n >= 1024:
        return "%dKB" % round(n / 1024)
    return "%dB" % n


def natural_key(p):
    name = os.path.basename(p)
    return [int(t) if t.isdigit() else t.lower() for t in re.split(r"(\d+)", name)]


def downloads_dir():
    d = os.path.join(os.path.expanduser("~"), "Downloads")
    return d if os.path.isdir(d) else tempfile.gettempdir()


def out_path(src, suffix, new_ext=None):
    """원래 파일 옆에 겹치지 않는 이름을 만듭니다. 그 폴더에 쓸 수 없으면 다운로드 폴더."""
    folder = os.path.dirname(os.path.abspath(src))
    base = os.path.splitext(os.path.basename(src))[0]
    e = new_ext or ext(src)
    tmp_like = folder.lower().startswith(tempfile.gettempdir().lower())
    if tmp_like or not os.access(folder, os.W_OK):
        folder = downloads_dir()
    p = os.path.join(folder, base + suffix + e)
    i = 2
    while os.path.exists(p):
        p = os.path.join(folder, "%s%s (%d)%s" % (base, suffix, i, e))
        i += 1
    return p


def place(tmp, dst):
    try:
        shutil.move(tmp, dst)
    except PermissionError:
        dst = out_path(os.path.join(downloads_dir(), os.path.basename(dst)), "")
        shutil.move(tmp, dst)
    return dst


def actions_for(paths):
    """끌어 놓은 파일에 맞는 작업 목록 [(키, 이름)]."""
    es = [ext(p) for p in paths]
    hw = [e for e in es if e in HW]
    img = [e for e in es if e in IMG]
    pdf = [e for e in es if e in PDF]
    known = len(hw) + len(img) + len(pdf) == len(es)
    acts = []
    if hw or img:
        acts.append(("compress", "🗜 용량 줄이기"))
    if hw or (img and len(img) == 1 and len(es) == 1):
        acts.append(("pdf", "📕 PDF로 바꾸기" + (" (파일마다)" if len(es) > 1 else "")))
    if len(hw) >= 2 and len(hw) == len(es):
        acts.append(("merge_hwp", "🧩 한글 하나로 합치기"))
    if len(es) >= 2 and known and PdfWriter is not None:
        acts.append(("merge_pdf", "📚 PDF 하나로 합치기"))
    if pdf and PdfWriter is not None:
        acts.append(("pdf_shrink", "📉 PDF 용량 줄이기"))
        if len(es) == 1 and pdf_pages(paths[0]) >= 2:
            acts.append(("pdf_split", "✂️ PDF 쪽 나누기"))
        if len(pdf) == len(es):
            acts.append(("pdf_lock", "🔒 PDF 암호 걸기"))
    acts.append(("attach", "🧾 붙임 목록 복사"))
    return acts


# ---------------------------------------------------------------- 붙임 목록
def doc_name(p):
    """파일 이름 → 문서 이름: 확장자·앞 번호·'붙임1_'·끝의 (1)·최종 따위를 뗍니다(AD 화면의 attachName 과 같은 규칙)."""
    base = os.path.splitext(os.path.basename(p))[0]
    s = re.sub(r"^(?:붙임|첨부|별첨)(?:\s*\d+\s*[._)\-:]?\s*|\s*[._)\-:]\s*|\s+)", "", base.strip())
    s = re.sub(r"^\(?\d{1,2}\)?[._)\-]\s*|^0\d\s+", "", s)
    s = re.sub(r"\s+", " ", s.replace("_", " ")).strip()
    s = re.sub(r"\s*\(\d+\)$", "", s)
    s = re.sub(r"[\s\-]*\(?(?:최종본?|수정본|진짜최종|final)\)?\d*$", "", s, flags=re.I).strip()
    return s or base


def attach_text(paths):
    """공문 끝에 붙이는 붙임 글. 하나면 '붙임  ○○ 1부.  끝.', 여럿이면 번호를 매깁니다."""
    names = [doc_name(p) for p in sorted(paths, key=natural_key)]
    if not names:
        return ""
    if len(names) == 1:
        return "붙임  %s 1부.  끝." % names[0]
    lines = [("붙임  " if i == 1 else "      ") + "%d. %s 1부." % (i, n) for i, n in enumerate(names, 1)]
    lines[-1] += "  끝."
    return "\n".join(lines)


# ---------------------------------------------------------------- PDF 암호
def pdf_is_locked(src):
    try:
        return bool(PdfReader(src).is_encrypted)
    except Exception:
        return False


def _pdf_copy(reader):
    try:
        return PdfWriter(clone_from=reader)
    except TypeError:                      # 아주 예전 pypdf
        w = PdfWriter()
        w.append(reader)
        return w


def pdf_lock(src, dst, password):
    """PDF에 여는 암호를 겁니다(AES-256). 암호 꾸러미가 없는 PC면 옛 방식(RC4-128)으로 걸고 True 를 돌려줍니다."""
    if PdfWriter is None:
        raise ToolError("PDF 도구가 없어요.")
    if not password:
        raise ToolError("암호를 넣어 주세요.")
    try:
        r = PdfReader(src)
    except Exception:
        raise ToolError("PDF를 열지 못했어요.")
    if r.is_encrypted:
        raise ToolError("이미 암호가 걸려 있어요.")
    last = None
    for algo in ("AES-256", "RC4-128"):
        try:
            w = _pdf_copy(r)
            w.encrypt(user_password=password, owner_password=None, algorithm=algo)
            with open(dst, "wb") as f:
                w.write(f)
            return algo != "AES-256"
        except Exception as e:             # AES 는 cryptography 꾸러미가 있어야 함 → 없으면 RC4 로
            last = e
    raise ToolError("암호를 걸지 못했어요. (%s)" % (str(last)[:80] or last.__class__.__name__))


def pdf_unlock(src, dst, password):
    """암호를 아는 PDF의 암호를 없앤 사본을 만듭니다."""
    if PdfWriter is None:
        raise ToolError("PDF 도구가 없어요.")
    try:
        r = PdfReader(src)
    except Exception:
        raise ToolError("PDF를 열지 못했어요.")
    if not r.is_encrypted:
        raise ToolError("암호가 걸려 있지 않은 PDF예요.")
    try:
        ok = r.decrypt(password or "")
    except Exception as e:
        raise ToolError("이 PDF의 암호 방식은 풀지 못해요. (%s)" % (str(e)[:60] or e.__class__.__name__))
    if not ok:
        raise ToolError("암호가 맞지 않아요.")
    w = _pdf_copy(r)
    with open(dst, "wb") as f:
        w.write(f)
    return False


# ---------------------------------------------------------------- 한글(HWPX) 줄이기
def _shrink(data, name, max_side, quality):
    """그림 하나 줄이기 → (새 데이터, 새 확장자) 또는 None."""
    e = os.path.splitext(name)[1].lower().lstrip(".")
    im = Image.open(io.BytesIO(data))
    im.load()
    preview = name.startswith("Preview/")
    alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    to_jpg = not preview and not (e == "png" and alpha)
    w, h = im.size
    if max(w, h) > max_side:
        r = max_side / float(max(w, h))
        im = im.resize((max(1, int(w * r)), max(1, int(h * r))), Image.LANCZOS)
    buf = io.BytesIO()
    if to_jpg:
        if im.mode not in ("RGB", "L"):
            bg = Image.new("RGB", im.size, (255, 255, 255))
            try:
                bg.paste(im, mask=im.convert("RGBA").getchannel("A"))
            except Exception:
                bg.paste(im.convert("RGB"))
            im = bg
        im.save(buf, "JPEG", quality=quality, optimize=True, progressive=True)
        new_e = "jpg"
    else:
        fmt = "PNG" if e == "png" else ("JPEG" if e in ("jpg", "jpeg") else "PNG")
        if fmt == "JPEG" and im.mode not in ("RGB", "L"):
            im = im.convert("RGB")
        im.save(buf, fmt, optimize=True, **({"quality": quality} if fmt == "JPEG" else {}))
        new_e = e if fmt != "PNG" or e == "png" else "png"
    nb = buf.getvalue()
    if len(nb) >= len(data) * 0.9:
        return None
    return nb, new_e


def compress_hwpx_once(src, dst, max_side, quality, min_kb, progress=None):
    zin = zipfile.ZipFile(src)
    names = zin.namelist()
    pics = [n for n in names if re.match(r"^(BinData|Preview)/[^/]+\.(png|jpe?g|bmp)$", n, re.I)]
    hpf = zin.read("Contents/content.hpf").decode("utf-8") if "Contents/content.hpf" in names else ""
    head = zin.read("Contents/header.xml").decode("utf-8") if "Contents/header.xml" in names else ""
    new_data, rename = {}, {}
    for i, n in enumerate(pics, 1):
        if progress and (i == 1 or i % 3 == 0):
            progress("그림 %d/%d 줄이는 중" % (i, len(pics)))
        data = zin.read(n)
        if len(data) < min_kb * 1024:
            continue
        try:
            r = _shrink(data, n, max_side, quality)
        except Exception:
            r = None
        if not r:
            continue
        nb, new_e = r
        old_e = os.path.splitext(n)[1].lower().lstrip(".")
        if new_e != old_e and n.startswith("BinData/"):
            base = os.path.splitext(n[len("BinData/"):])[0]
            nn = "BinData/" + base + "." + new_e
            # content.hpf 의 경로·형식, header.xml(옛 형식)의 파일 이름을 함께 바꿉니다.
            hpf = re.sub(r'<opf:item\b[^>]*href="' + re.escape(n) + r'"[^>]*>',
                         lambda m: re.sub(r'media-type="[^"]*"', 'media-type="image/jpeg"', m.group(0).replace('href="%s"' % n, 'href="%s"' % nn)), hpf)
            head = re.sub(r'BinData="' + re.escape(base + "." + old_e) + r'"([^>]*?)Format="[^"]*"', r'BinData="' + base + r'.jpg"\1Format="jpg"', head)
            rename[n] = nn
        new_data[rename.get(n, n)] = nb
    with zipfile.ZipFile(dst, "w") as zout:
        order = names[:]
        if "mimetype" in order:
            order.remove("mimetype")
            zout.writestr(zipfile.ZipInfo("mimetype"), zin.read("mimetype"), compress_type=zipfile.ZIP_STORED)
        for n in order:
            if n in rename:
                nn = rename[n]
                zout.writestr(nn, new_data[nn], compress_type=zipfile.ZIP_DEFLATED)
                continue
            if n == "Contents/content.hpf" and hpf:
                zout.writestr(n, hpf.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
            elif n == "Contents/header.xml" and head:
                zout.writestr(n, head.encode("utf-8"), compress_type=zipfile.ZIP_DEFLATED)
            elif n in new_data:
                zout.writestr(n, new_data[n], compress_type=zipfile.ZIP_DEFLATED)
            else:
                zout.writestr(zin.getinfo(n), zin.read(n), compress_type=zipfile.ZIP_DEFLATED)
    zin.close()
    return os.path.getsize(dst)


def compress_hwpx(src, target, progress=None):
    """목표 용량 안에 들 때까지 단계적으로 → (임시 결과 경로, 목표 달성 여부)."""
    tmpd = tempfile.mkdtemp(prefix="ad_cmp_")
    best = None
    for k, (side, q, mk) in enumerate(STEPS, 1):
        if progress:
            progress("%d단계 (긴 변 %dpx)" % (k, side))
        out = os.path.join(tmpd, "s%d.hwpx" % k)
        size = compress_hwpx_once(src, out, side, q, mk, progress)
        best = out
        if size <= target:
            return out, True
    return best, False


def compress_image(src, target):
    im = Image.open(src)
    im.load()
    alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    tmp = tempfile.mktemp(suffix=".png" if alpha else ".jpg")
    for side, q, _ in STEPS:
        x = im.copy()
        w, h = x.size
        if max(w, h) > side:
            r = side / float(max(w, h))
            x = x.resize((int(w * r), int(h * r)), Image.LANCZOS)
        if alpha:
            x.save(tmp, "PNG", optimize=True)
        else:
            x.convert("RGB").save(tmp, "JPEG", quality=q, optimize=True, progressive=True)
        if os.path.getsize(tmp) <= target:
            break
    return tmp


# ---------------------------------------------------------------- PDF 줄이기 · 나누기
def pdf_pages(src):
    try:
        return len(PdfReader(src).pages)
    except Exception:
        return 0


def pdf_shrink_once(src, dst, max_side, quality, min_kb):
    """PDF 안 사진을 줄이고 내용 흐름을 압축합니다. 글자는 그대로라 검색·복사가 됩니다."""
    w = PdfWriter(clone_from=src)
    changed = 0
    for page in w.pages:
        try:
            imgs = list(page.images)
        except Exception:
            imgs = []
        for im in imgs:
            try:
                if len(im.data) < min_kb * 1024:
                    continue
                pil = im.image
                if pil.mode in ("RGBA", "LA", "P") or "transparency" in pil.info:
                    continue                     # 투명한 그림은 깨질 수 있어 그대로 둠
                ww, hh = pil.size
                if max(ww, hh) > max_side:
                    r = max_side / float(max(ww, hh))
                    pil = pil.resize((max(1, int(ww * r)), max(1, int(hh * r))), Image.LANCZOS)
                if pil.mode not in ("RGB", "L"):
                    pil = pil.convert("RGB")
                im.replace(pil, quality=quality)
                changed += 1
            except Exception:
                pass
        try:
            page.compress_content_streams()
        except Exception:
            pass
    try:
        w.compress_identical_objects(remove_identicals=True, remove_orphans=True)
    except Exception:
        pass
    with open(dst, "wb") as f:
        w.write(f)
    return os.path.getsize(dst), changed


def pdf_shrink(src, target, progress=None):
    tmpd = tempfile.mkdtemp(prefix="ad_pdf_")
    best, best_size = None, None
    for k, (side, q, mk) in enumerate(STEPS, 1):
        if progress:
            progress("%d단계 (사진 긴 변 %dpx)" % (k, side))
        out = os.path.join(tmpd, "s%d.pdf" % k)
        size, changed = pdf_shrink_once(src, out, side, q, mk)
        if best_size is None or size < best_size:
            best, best_size = out, size
        if size <= target or not changed:
            break
    return best, best_size <= target


def pdf_split(src, ranges=None, progress=None):
    """쪽 나누기. ranges 가 없으면 한 쪽씩, '1-3,4,5-8' 처럼 주면 묶음별로. → 결과 폴더"""
    r = PdfReader(src)
    n = len(r.pages)
    groups = []
    if ranges:
        for part in re.split(r"[,\s]+", ranges.strip()):
            if not part:
                continue
            m = re.match(r"^(\d+)(?:-(\d+))?$", part)
            if not m:
                raise ToolError("쪽 범위를 알 수 없어요: " + part)
            a, b = int(m.group(1)), int(m.group(2) or m.group(1))
            a, b = max(1, a), min(n, b)
            if a <= b:
                groups.append((a, b))
    else:
        groups = [(i, i) for i in range(1, n + 1)]
    base = os.path.splitext(os.path.basename(src))[0]
    folder = out_path(src, "_나눔", ".pdf")[:-4]
    i = 2
    while os.path.exists(folder):
        folder = out_path(src, "_나눔 (%d)" % i, ".pdf")[:-4]
        i += 1
    os.makedirs(folder)
    wid = len(str(n))
    for gi, (a, b) in enumerate(groups, 1):
        if progress and (gi == 1 or gi % 5 == 0):
            progress("%d/%d 묶음" % (gi, len(groups)))
        w = PdfWriter()
        for i in range(a - 1, b):
            w.add_page(r.pages[i])
        name = "%s_%s쪽.pdf" % (base, str(a).zfill(wid) if a == b else "%s-%s" % (str(a).zfill(wid), str(b).zfill(wid)))
        with open(os.path.join(folder, name), "wb") as f:
            w.write(f)
    return folder, len(groups)


# ---------------------------------------------------------------- PDF
def image_pdf(paths, dst):
    pages = []
    for p in paths:
        im = Image.open(p)
        im.load()
        if im.mode in ("RGBA", "LA", "P"):
            bg = Image.new("RGB", im.size, (255, 255, 255))
            try:
                bg.paste(im, mask=im.convert("RGBA").getchannel("A"))
            except Exception:
                bg.paste(im.convert("RGB"))
            im = bg
        else:
            im = im.convert("RGB")
        pages.append(im)
    pages[0].save(dst, "PDF", resolution=150, save_all=True, append_images=pages[1:])
    return dst


# ---------------------------------------------------------------- 실행
def run(action, paths, hangul, target_mb=10, progress=None, password=None):
    """작업을 하고 [(결과 경로, 설명)] 을 돌려줍니다. hangul: {'convert': f(src,to)->임시경로, 'merge': f(paths,to)->임시경로}"""
    paths = sorted(paths, key=natural_key)
    target = int(float(target_mb or 10) * 1024 * 1024)
    out = []
    say = progress or (lambda m: None)

    def need_hangul():
        if not hangul or not hangul.get("convert"):
            raise ToolError("이 PC에서 한글(한컴오피스)을 쓸 수 없어요.")

    if action == "compress":
        for i, p in enumerate(paths, 1):
            e = ext(p)
            tag = "(%d/%d) " % (i, len(paths)) if len(paths) > 1 else ""
            before = os.path.getsize(p)
            if e in HW:
                src = p
                if e == ".hwp":
                    need_hangul()
                    say(tag + "한글로 HWPX로 바꾸는 중")
                    src = hangul["convert"](p, "hwpx")
                tmp, ok = compress_hwpx(src, target, lambda m: say(tag + m))
                after = os.path.getsize(tmp)
                if after >= before and e == ".hwpx":
                    out.append((p, "더 줄일 사진이 없어요 (%s)" % human(before)))
                    continue
                dst = place(tmp, out_path(p, "_압축", ".hwpx"))
                out.append((dst, "%s → %s%s" % (human(before), human(after), "" if ok else " (목표 %dMB엔 못 미쳐요)" % target_mb)))
            elif e in IMG:
                say(tag + "사진 줄이는 중")
                tmp = compress_image(p, min(target, 2 * 1024 * 1024))
                after = os.path.getsize(tmp)
                if after >= before:
                    out.append((p, "이미 작아요 (%s)" % human(before)))
                    continue
                dst = place(tmp, out_path(p, "_작게", ext(tmp)))
                out.append((dst, "%s → %s" % (human(before), human(after))))
        return out

    if action == "pdf":
        for i, p in enumerate(paths, 1):
            e = ext(p)
            tag = "(%d/%d) " % (i, len(paths)) if len(paths) > 1 else ""
            if e in HW:
                need_hangul()
                say(tag + "한글로 PDF 만드는 중")
                tmp = hangul["convert"](p, "pdf")
            elif e in IMG:
                tmp = image_pdf([p], tempfile.mktemp(suffix=".pdf"))
            else:
                continue
            dst = place(tmp, out_path(p, "", ".pdf"))
            out.append((dst, human(os.path.getsize(dst))))
        return out

    if action == "merge_hwp":
        need_hangul()
        say("한글로 %d개를 잇는 중" % len(paths))
        to = "hwpx" if all(ext(p) == ".hwpx" for p in paths) else "hwp"
        tmp = hangul["merge"](paths, to)
        dst = place(tmp, out_path(paths[0], "_외%d건_합본" % (len(paths) - 1), "." + to))
        return [(dst, "%d개 → 1개 (%s)" % (len(paths), human(os.path.getsize(dst))))]

    if action == "merge_pdf":
        if PdfWriter is None:
            raise ToolError("PDF 합치기 도구가 없어요. AD 화면에서 합쳐 주세요.")
        w = PdfWriter()
        imgs = []

        def flush_imgs():
            if imgs:
                t = image_pdf(imgs, tempfile.mktemp(suffix=".pdf"))
                w.append(t)
                imgs.clear()
        for i, p in enumerate(paths, 1):
            e = ext(p)
            say("(%d/%d) %s" % (i, len(paths), os.path.basename(p)[:24]))
            if e in IMG:
                imgs.append(p)
                continue
            flush_imgs()
            if e in PDF:
                w.append(p)
            elif e in HW:
                need_hangul()
                w.append(hangul["convert"](p, "pdf"))
        flush_imgs()
        tmp = tempfile.mktemp(suffix=".pdf")
        with open(tmp, "wb") as f:
            w.write(f)
        dst = place(tmp, out_path(paths[0], "_외%d건_합본" % (len(paths) - 1), ".pdf"))
        return [(dst, "%d개 → 1개 (%s)" % (len(paths), human(os.path.getsize(dst))))]
    if action == "pdf_shrink":
        if PdfWriter is None:
            raise ToolError("PDF 도구가 없어요.")
        for i, p in enumerate([p for p in paths if ext(p) in PDF], 1):
            before = os.path.getsize(p)
            tmp, ok = pdf_shrink(p, target, lambda m: say(m))
            after = os.path.getsize(tmp)
            if after >= before * 0.97:
                out.append((p, "더 줄일 사진이 없어요 (%s)" % human(before)))
                continue
            dst = place(tmp, out_path(p, "_압축", ".pdf"))
            out.append((dst, "%s → %s%s" % (human(before), human(after), "" if ok else " (목표 %sMB엔 못 미쳐요)" % target_mb)))
        return out

    if action == "pdf_lock":
        # 걸지 못한 파일은 (원래 경로, 까닭) 으로 돌려줍니다 — 암호는 어디에도 적지 않습니다.
        for i, p in enumerate([p for p in paths if ext(p) in PDF], 1):
            say("(%d) %s" % (i, os.path.basename(p)[:24]))
            tmp = tempfile.mktemp(suffix=".pdf")
            try:
                weak = pdf_lock(p, tmp, password)
            except ToolError as e:
                out.append((p, str(e)))
                continue
            dst = place(tmp, out_path(p, "_암호", ".pdf"))
            out.append((dst, "암호를 걸었어요" + (" (옛 방식)" if weak else "")))
        return out

    if action == "pdf_split":
        p = next(p for p in paths if ext(p) in PDF)
        folder, k = pdf_split(p, None, lambda m: say(m))
        return [(folder, "%d개 파일로 나눴어요" % k)]
    raise ToolError("모르는 작업이에요: " + action)
