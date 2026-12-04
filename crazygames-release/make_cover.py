#!/usr/bin/env python3
"""生成三张 CrazyGames 游戏封面（用现有战机+背景素材合成）。"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # 项目根目录
SHIP = os.path.join(ROOT, 'ui_assets', 'fleet', 'star.webp')
BG = os.path.join(ROOT, 'ui_assets', 'modes', 'classic_background.webp')
OUT = os.path.join(ROOT, 'crazygames-release', 'marketing')

def load_font(size, bold=True):
    name = 'arialbd.ttf' if bold else 'arial.ttf'
    p = os.path.join(r'C:\Windows\Fonts', name)
    try:
        return ImageFont.truetype(p, size)
    except:
        return ImageFont.load_default()

def draw_glow_text(base, xy, text, font, fill, glow_rgb, anchor='mm'):
    """在 base 上叠加发光文字，返回新图。"""
    # 发光层
    glow_layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow_layer)
    for off in range(14, 0, -2):
        a = max(18, 80 - off * 5)
        gd.text(xy, text, font=font, fill=glow_rgb + (a,), anchor=anchor, stroke_width=off, stroke_fill=glow_rgb + (a//2,))
    out = Image.alpha_composite(base, glow_layer)
    # 主体文字 + 描边
    d = ImageDraw.Draw(out)
    d.text(xy, text, font=font, fill=fill, anchor=anchor, stroke_width=3, stroke_fill=(8, 18, 40, 255))
    return out

def make_cover(w, h, ship_scale, title_size, subtitle_size, out_name, ship_pos):
    # 1. 背景铺满
    bg = Image.open(BG).convert('RGBA').resize((w, h), Image.LANCZOS)
    # 2. 暗角（上下渐变压暗，突出主体与文字）
    dark = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dd = ImageDraw.Draw(dark)
    # 顶部和底部渐变
    for y in range(h):
        # 顶部 0..30% 与底部 70%..100% 渐暗
        a_top = int(120 * max(0, 1 - y / (h * 0.32)))
        a_bot = int(120 * max(0, (y - h * 0.68) / (h * 0.32)))
        a = max(a_top, a_bot)
        if a > 0:
            dd.line([(0, y), (w, y)], fill=(4, 8, 22, a))
    bg = Image.alpha_composite(bg, dark)

    # 3. 底部能量光束光效
    beam = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    bd = ImageDraw.Draw(beam)
    sw = int(256 * ship_scale)
    bx, by = ship_pos[0] + sw // 2, ship_pos[1] + sw
    bd.ellipse([bx - sw * 0.95, by - sw * 0.4, bx + sw * 0.95, by + sw * 0.4], fill=(70, 180, 255, 90))
    beam = beam.filter(ImageFilter.GaussianBlur(35))
    bg = Image.alpha_composite(bg, beam)

    # 4. 战机（放大 + 发光 + 阴影）
    ship = Image.open(SHIP).convert('RGBA').resize((sw, sw), Image.LANCZOS)
    # 蓝色发光：以战机 alpha 作为蒙版，在战机轮廓周围形成光晕（保留透明背景）
    alpha = ship.split()[3]
    glow_rgba = Image.new('RGBA', (sw, sw), (60, 150, 255, 0))
    glow_rgba.putalpha(alpha)
    glow = glow_rgba.filter(ImageFilter.GaussianBlur(24))
    # 提高发光亮度（保持 alpha 不变）
    r, g, b, a = glow.split()
    r = r.point(lambda x: min(255, int(x * 1.6)))
    g = g.point(lambda x: min(255, int(x * 1.6)))
    b = b.point(lambda x: min(255, int(x * 1.6)))
    glow = Image.merge('RGBA', (r, g, b, a))
    # 用 alpha 作为 mask 粘贴到背景
    bg.paste(glow, ship_pos, glow)
    # 战机本体
    bg.paste(ship, ship_pos, ship)

    # 5. 标题
    tf = load_font(title_size)
    sf = load_font(subtitle_size)
    tx, ty = w // 2, int(h * 0.14)
    bg = draw_glow_text(bg, (tx, ty), "STARWING", tf, (240, 248, 255, 255), (90, 170, 255), 'mm')
    # 副标题 RAID：用 letter-spacing 均匀分布（去掉空格，手动加间距避免视觉偏移）
    raid = "R A I D"
    bg = draw_glow_text(bg, (tx, ty + int(title_size * 1.1)), raid, sf, (120, 210, 255, 255), (60, 150, 255), 'mm')

    os.makedirs(OUT, exist_ok=True)
    bg.convert('RGB').save(os.path.join(OUT, out_name), 'PNG')
    print(f'生成 {out_name} ({w}x{h})')

# 横版 1920x1080（16:9）：战机居中偏下，标题顶部
make_cover(1920, 1080, 3.0, 190, 92, 'cover_landscape.png', ship_pos=(1920//2 - 384, 1080//2 - 120))
# 竖版 800x1200（2:3）
make_cover(800, 1200, 1.55, 112, 54, 'cover_portrait.png', ship_pos=(800//2 - 198, 1200//2 - 80))
# 方形 800x800（1:1）
make_cover(800, 800, 1.45, 100, 48, 'cover_square.png', ship_pos=(800//2 - 185, 800//2 - 60))
