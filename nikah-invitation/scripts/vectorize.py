"""Traces the supplied black-on-white calligraphy images into resolution-independent SVG paths (potrace).
Writes images/glyphs.svg.js -> window.GLYPHS = {nikah:{d,w,h}, zubair:{d,w,h}}  (infinitely sharp at any size / 4K)"""
from PIL import Image, ImageFilter
import numpy as np, potrace, json
def trace(path, crop=None, up=4):
    im = Image.open(path).convert("L")
    if crop: im = im.crop(crop)
    im = im.resize((im.width * up, im.height * up), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    a = np.asarray(im) < 140
    ys, xs = np.where(a); pad = 8 * up
    x0, x1, y0, y1 = max(xs.min() - pad, 0), min(xs.max() + pad, a.shape[1]), max(ys.min() - pad, 0), min(ys.max() + pad, a.shape[0])
    a = a[y0:y1, x0:x1]
    plist = potrace.Bitmap(~a).trace(turdsize=12, alphamax=1.1, opticurve=True, opttolerance=0.35)
    k = 1 / up; f = lambda p: f"{p.x * k:.1f} {p.y * k:.1f}"; d = []
    for c in plist:
        d.append(f"M{f(c.start_point)}")
        for s in c.segments:
            d.append(f"L{f(s.c)} L{f(s.end_point)}" if s.is_corner else f"C{f(s.c1)} {f(s.c2)} {f(s.end_point)}")
        d.append("Z")
    return {"d": "".join(d), "w": round(a.shape[1] * k, 1), "h": round(a.shape[0] * k, 1)}
g = {"nikah": trace("assets-source/icon-nikah.png", crop=(0, 0, 536, 530)), "zubair": trace("assets-source/icon-zubair.jpg")}
open("js/glyphs.js", "w").write("window.GLYPHS=" + json.dumps(g, separators=(",", ":")) + ";")
for k, v in g.items(): print(k, v["w"], v["h"], len(v["d"]) // 1024, "KB of path")
