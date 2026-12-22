"""Renders HD assets straight from the page's own HTML/SVG (so they stay perfectly sharp):
 images/invitation-card.png (4x, transparent corners), images/og-image.jpg (1200x630), apple-touch-icon.png.
Run with the site served at http://localhost:PORT  ->  python3 scripts/render-assets.py 4183"""
import asyncio, sys, json, tempfile, os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
PORT = sys.argv[1] if len(sys.argv) > 1 else "4183"; URL = f"http://localhost:{PORT}/index.html"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        ctx = await b.new_context(viewport={"width": 1000, "height": 1200}, device_scale_factor=4); pg = await ctx.new_page()
        await pg.goto(URL); await pg.click("#skip"); await pg.wait_for_timeout(1500)
        await pg.add_style_tag(content=".sweep,.hint,.rays,.twinkle,canvas.fx{display:none!important}html,body,.inv{background:transparent!important}.inv::before{display:none}.tilt{box-shadow:none!important;border-radius:0!important;overflow:visible!important}.reveal-card{opacity:1!important;transform:none!important}")
        await pg.evaluate("document.getElementById('nkCard').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(1500)
        await pg.locator("#nkCard").screenshot(path="images/invitation-card.png", omit_background=True)
        # touch icon: gold emblem on navy
        g = json.loads(open("js/glyphs.js").read()[len("window.GLYPHS="):-1])["nikah"]
        icon = await ctx.new_page(); await icon.set_viewport_size({"width": 180, "height": 180})
        await icon.set_content(f"""<body style='margin:0;background:radial-gradient(circle at 50% 35%,#1d3f8f,#0b1838 70%);display:grid;place-items:center;height:100vh'>
          <svg width='116' viewBox='0 0 {g["w"]} {g["h"]}'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#fff1c2'/><stop offset='.5' stop-color='#d9b25a'/><stop offset='1' stop-color='#f6e4aa'/></linearGradient></defs><path fill='url(#g)' fill-rule='evenodd' d='{g["d"]}'/></svg></body>""")
        await icon.screenshot(path="apple-touch-icon.png"); await b.close()
    # Open Graph card
    tmp = tempfile.mkdtemp()
    def ttf(n):
        pth = f"{tmp}/{n}.ttf"; f = TTFont(f"fonts/{n}.woff2"); f.flavor = None; f.save(pth); return pth
    GV, CG = ttf("great-vibes-latin-400-normal"), ttf("cormorant-garamond-latin-500-normal")
    og = Image.new("RGB", (1200, 630)); px = og.load()
    for y in range(630):
        for x in range(1200):
            t = min(1, (((x - 800) / 700) ** 2 + ((y - 200) / 500) ** 2) ** .5); px[x, y] = (int(29 - 24 * t), int(63 - 52 * t), int(143 - 111 * t))
    card = Image.open("images/invitation-card.png").convert("RGBA"); card = card.resize((int(570 * card.width / card.height), 570), Image.LANCZOS)
    og.paste(card, (70, 30), card)
    d = ImageDraw.Draw(og); cx = 70 + card.width + (1200 - 70 - card.width - 50) // 2
    def line(t, f, y, fill): d.text((cx, y), t, font=f, fill=fill, anchor="mm")
    line("Nikah Ceremony", ImageFont.truetype(CG, 54), 150, (246, 236, 212)); line("of", ImageFont.truetype(CG, 34), 205, (241, 219, 160))
    line("Zubair Hussain", ImageFont.truetype(GV, 92), 290, (241, 219, 160))
    line("Monday, 21 December 2026", ImageFont.truetype(CG, 40), 395, (246, 236, 212)); line("AFTER NAMAZ-E-ESHA", ImageFont.truetype(CG, 30), 455, (212, 175, 95))
    line("Ameen Town, Faisalabad", ImageFont.truetype(CG, 34), 510, (246, 236, 212)); og.save("images/og-image.jpg", quality=88)
    print("card", Image.open("images/invitation-card.png").size)
asyncio.run(main())
