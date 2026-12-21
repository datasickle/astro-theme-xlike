"""生成 public/og.png（1200×630 社交分享图）。

用法：python scripts/generate-og.py
需要 Pillow 和 numpy；脚本会从系统字体中挑选中文无衬线体，也可自行替换下面的 FONT_* 路径。
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og.png"
W, H = 2400, 1260  # 2× 超采样后缩小，边缘更干净


def find_font(candidates: list[str]) -> str:
    for candidate in candidates:
        if Path(candidate).exists():
            return candidate
    raise FileNotFoundError("找不到可用字体，请在脚本顶部手动指定字体路径。")


FONT_CJK_BOLD = find_font(
    [
        r"C:\Windows\Fonts\msyhbd.ttc",
        "/System/Library/Fonts/PingFang.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    ]
)
FONT_CJK = find_font(
    [
        r"C:\Windows\Fonts\msyh.ttc",
        "/System/Library/Fonts/PingFang.ttc",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    ]
)
FONT_LATIN_BOLD = find_font(
    [
        r"C:\Windows\Fonts\segoeuib.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    ]
)


def font(path: str, size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(path, size)


def gradient(w: int, h: int, left: tuple[int, int, int], right: tuple[int, int, int]) -> Image.Image:
    """左上到右下的线性渐变。"""
    x = np.linspace(0, 1, w, dtype=np.float32)[None, :]
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    t = np.clip(0.55 * x + 0.45 * y, 0, 1)[..., None]
    a = np.array(left, dtype=np.float32)[None, None, :]
    b = np.array(right, dtype=np.float32)[None, None, :]
    rgb = (a * (1 - t) + b * t).astype(np.uint8)
    return Image.fromarray(rgb, "RGB").convert("RGBA")


def rounded_gradient(size: tuple[int, int], radius: int, c1: tuple[int, int, int], c2: tuple[int, int, int]) -> Image.Image:
    layer = gradient(size[0], size[1], c1, c2)
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    layer.putalpha(mask)
    return layer


def glow(canvas: Image.Image, center: tuple[int, int], radius: int, color: tuple[int, int, int], alpha: int) -> None:
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse((center[0] - radius, center[1] - radius, center[0] + radius, center[1] + radius), fill=(*color, alpha))
    layer = layer.filter(ImageFilter.GaussianBlur(radius // 2.4))
    canvas.alpha_composite(layer)


def build_card() -> Image.Image:
    """右侧那张抽象的信息流卡片。"""
    cw, ch = 790, 940
    card = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle((2, 2, cw - 3, ch - 3), radius=52, fill=(15, 27, 45, 255), outline=(43, 65, 94, 255), width=4)

    # 顶栏：头像 + 作者 + 更多
    d.ellipse((72, 76, 172, 176), fill=(69, 194, 255, 255))
    d.ellipse((102, 156, 142, 196), fill=(47, 98, 255, 255))
    d.text((202, 78), "xlike", font=font(FONT_LATIN_BOLD, 46), fill=(242, 247, 255, 255))
    d.text((202, 140), "@xlike · 刚刚", font=font(FONT_CJK, 28), fill=(140, 163, 192, 255))
    for i in range(3):
        x = 658 + i * 24
        d.ellipse((x, 120, x + 9, 129), fill=(94, 119, 149, 255))

    d.text((72, 232), "好的博客，", font=font(FONT_CJK_BOLD, 56), fill=(244, 248, 255, 255))
    d.text((72, 314), "应该像一条时间线。", font=font(FONT_CJK_BOLD, 56), fill=(244, 248, 255, 255))

    for i, width in enumerate((640, 590, 470)):
        y = 444 + i * 44
        d.rounded_rectangle((72, y, 72 + width, y + 17), radius=9, fill=(42, 63, 92, 255))

    # 封面：抽象的时间线 / 地平线
    cover = rounded_gradient((646, 258), 28, (21, 58, 116), (73, 47, 139))
    card.alpha_composite(cover, (72, 592))
    d = ImageDraw.Draw(card)
    d.arc((110, 690, 700, 1040), 205, 335, fill=(111, 184, 255, 110), width=4)
    d.arc((190, 748, 620, 1020), 205, 335, fill=(180, 151, 255, 95), width=4)
    d.ellipse((470, 640, 634, 804), fill=(255, 180, 112, 225))
    d.ellipse((495, 665, 609, 779), fill=(255, 204, 142, 255))
    wave = [(112, 750), (190, 750), (235, 672), (298, 792), (358, 700), (408, 760), (682, 760)]
    d.line(wave, fill=(255, 255, 255, 235), width=9, joint="curve")
    d.ellipse((103, 741, 121, 759), fill=(255, 255, 255, 255))
    d.ellipse((673, 751, 691, 769), fill=(255, 255, 255, 255))

    # 底部的互动图标占位
    for cx, color in ((96, (140, 163, 192, 255)), (250, (140, 163, 192, 255)), (408, (140, 163, 192, 255)), (704, (90, 169, 255, 255))):
        d.ellipse((cx - 14, 885 - 14, cx + 14, 885 + 14), outline=color, width=4)

    return card.rotate(-2.6, resample=Image.Resampling.BICUBIC, expand=True)


def main() -> None:
    canvas = gradient(W, H, (6, 10, 20), (12, 24, 44))
    glow(canvas, (1950, 260), 660, (36, 133, 255), 95)
    glow(canvas, (2050, 1180), 520, (101, 66, 255), 85)
    glow(canvas, (410, 1130), 520, (19, 91, 172), 55)

    # 细网格
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(grid)
    for x in range(0, W, 120):
        gd.line((x, 0, x, H), fill=(255, 255, 255, 8), width=2)
    for y in range(0, H, 120):
        gd.line((0, y, W, y), fill=(255, 255, 255, 8), width=2)
    canvas.alpha_composite(grid)

    # 品牌
    icon = rounded_gradient((136, 136), 38, (69, 194, 255), (47, 98, 255))
    canvas.alpha_composite(icon, (166, 116))
    d = ImageDraw.Draw(canvas)
    d.line([(190, 194), (212, 194), (226, 160), (248, 220), (264, 180), (278, 194), (294, 194)], fill=(255, 255, 255, 255), width=10, joint="curve")
    d.text((334, 116), "xlike", font=font(FONT_LATIN_BOLD, 108), fill=(247, 250, 255, 255))
    d.text((1690, 160), "ASTRO THEME", font=font(FONT_LATIN_BOLD, 34), fill=(127, 167, 219, 255))

    # 主标题
    d.text((166, 410), "把博客写成", font=font(FONT_CJK_BOLD, 156), fill=(247, 250, 255, 255))
    d.text((166, 594), "一条信息流。", font=font(FONT_CJK_BOLD, 156), fill=(127, 190, 255, 255))

    # 副标题
    d.text((172, 846), "三栏时间线 · 深浅双色 · RSS 与 SEO 开箱即用", font=font(FONT_CJK, 48), fill=(160, 180, 206, 255))

    # 页脚
    d.rounded_rectangle((172, 1000, 258, 1012), radius=6, fill=(90, 169, 255, 255))
    d.text((282, 980), "XLIKE.ASTRO", font=font(FONT_LATIN_BOLD, 36), fill=(120, 180, 250, 255))
    d.text((172, 1070), "一个为独立写作者打造的三栏时间线博客主题", font=font(FONT_CJK, 38), fill=(112, 136, 165, 255))

    # 右侧信息流卡片，带柔和投影
    card = build_card()
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sx, sy = 1520, 132
    shadow.alpha_composite(Image.new("RGBA", card.size, (0, 0, 0, 180)), (sx + 12, sy + 46))
    shadow = shadow.filter(ImageFilter.GaussianBlur(46))
    canvas.alpha_composite(shadow)
    canvas.alpha_composite(card, (sx, sy))

    final = canvas.convert("RGB").resize((1200, 630), Image.Resampling.LANCZOS)
    OUT.parent.mkdir(parents=True, exist_ok=True)
    final.save(OUT, "PNG", optimize=True)
    print(f"已生成 {OUT}（{final.width}×{final.height}，{OUT.stat().st_size / 1024:.1f} KB）")


if __name__ == "__main__":
    main()
