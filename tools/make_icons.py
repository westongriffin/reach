"""Generate Reach's favicon and home-screen icons from the logo geometry.

Run from the project root:  python3 tools/make_icons.py
Needs Pillow. Re-run whenever the logo or brand color changes.
"""
from pathlib import Path
from PIL import Image, ImageDraw

TEAL = (15, 123, 108, 255)        # --accent in the Calm brand
WHITE = (255, 255, 255, 255)
SOFT = (255, 255, 255, 184)       # second bar: white at 72%
OUT = Path(__file__).resolve().parent.parent / "icons"
SS = 4                            # supersampling factor for smooth edges


def bar(canvas_px, k, s, x, y, w, h, r, angle, color):
    """One rounded bar from the 64-unit logo grid, scaled by s about the centre and rotated."""
    def t(v):
        return (32 + (v - 32) * s) * k
    layer = Image.new("RGBA", (canvas_px, canvas_px), (0, 0, 0, 0))
    ImageDraw.Draw(layer).rounded_rectangle([t(x), t(y), t(x + w), t(y + h)], radius=r * s * k, fill=color)
    centre = (t(x + w / 2), t(33))
    # SVG rotates clockwise for positive angles; Pillow rotates counter-clockwise.
    return layer.rotate(-angle, resample=Image.BICUBIC, center=centre)


def render(size, full_bleed, glyph_scale):
    px = size * SS
    k = px / 64
    img = Image.new("RGBA", (px, px), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    if full_bleed:
        draw.rectangle([0, 0, px, px], fill=TEAL)
    else:
        draw.rounded_rectangle([0, 0, px - 1, px - 1], radius=18 * k, fill=TEAL)
    img.alpha_composite(bar(px, k, glyph_scale, 17, 14, 13, 38, 6.5, 14, WHITE))
    img.alpha_composite(bar(px, k, glyph_scale, 34, 14, 13, 38, 6.5, -14, SOFT))
    return img.resize((size, size), Image.LANCZOS)


def main():
    OUT.mkdir(exist_ok=True)
    # Browser tab and Android "any" icons: rounded square on a transparent background.
    for size in (32, 192, 512):
        render(size, False, 1.0).save(OUT / f"icon-{size}.png")
    # Android maskable icon: full bleed, logo kept inside the safe zone so any mask shape works.
    render(512, True, 0.78).save(OUT / "maskable-512.png")
    render(192, True, 0.78).save(OUT / "maskable-192.png")
    # iPhone home screen: full bleed and opaque, because iOS rounds the corners itself.
    render(180, True, 0.94).convert("RGB").save(OUT / "apple-touch-icon.png")
    # Classic favicon.ico for browsers that ask for it at the site root.
    render(256, False, 1.0).save(OUT.parent / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print("wrote", ", ".join(sorted(p.name for p in OUT.iterdir())), "and favicon.ico")


if __name__ == "__main__":
    main()
