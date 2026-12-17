"""The fonts as WOFF2 and the wallpaper at the screen's widths, for the size budget (D37).

    compress.py CACHE fonts SRC.ttf:DST.woff2 ...
    compress.py CACHE wallpaper SRC.jpg DST_DIR

WOFF2 is lossless: the same glyphs and outlines, Brotli-compressed (fontTools, the reference
implementation). The wallpaper stays a JPEG at quality 92, the encoding my-kde renders it with
(src/wallpaper/SOURCE.md): WebP measured on 2026-12-17 lost the picture's fine grain (0.9 levels)
at every quality. Results are cached by the source's hash, so a second run copies them.
"""
import hashlib
import os
import shutil
import sys


def place(src, dst):
    """Copy, and mark as written now: prune() in the Node scripts goes by the modification time."""
    shutil.copyfile(src, dst)
    os.utime(dst)

VERSION = "1"  # bump when the conversion changes


def cached(cache, src, tag, make):
    with open(src, "rb") as f:
        key = hashlib.sha256(f.read() + (VERSION + tag).encode()).hexdigest()
    path = os.path.join(cache, key)
    if not os.path.exists(path):
        os.makedirs(cache, exist_ok=True)
        make(path + ".tmp")
        os.replace(path + ".tmp", path)
    return path


def fonts(cache, pairs):
    from fontTools.ttLib import TTFont

    def woff2(src):
        def make(dst):
            font = TTFont(src)
            font.flavor = "woff2"
            font.save(dst)
        return make

    for pair in pairs:
        src, dst = pair.split(":", 1)
        place(cached(cache, src, "woff2", woff2(src)), dst)


WIDTHS = (1920, 2560, 3840)


def wallpaper(cache, src, out):
    from PIL import Image

    for w in WIDTHS:
        def make(dst, w=w):
            im = Image.open(src).convert("RGB")
            if im.width != w:
                im = im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)
            im.save(dst, "JPEG", quality=92, optimize=True, progressive=True)
        place(cached(cache, src, "jpeg%d" % w, make), os.path.join(out, "wallpaper-%d.jpg" % w))


if __name__ == "__main__":
    cache, what, *rest = sys.argv[1:]
    if what == "fonts":
        fonts(cache, rest)
    elif what == "wallpaper":
        wallpaper(cache, *rest)
    else:
        sys.exit("unknown: " + what)
