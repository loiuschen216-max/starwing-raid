#!/usr/bin/env python3
"""合成"高手刷怪"展示视频：竖屏用竖版帧，横屏用横版帧。"""
import imageio_ffmpeg, subprocess, os, glob, shutil
from PIL import Image

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = os.path.dirname(os.path.abspath(__file__))
MARKETING = os.path.join(ROOT, 'marketing')

def make_video(cover_path, frames_dir, out_path, w, h, fps=12, cover_seconds=1.0):
    work = os.path.join(MARKETING, '_seq')
    if os.path.exists(work): shutil.rmtree(work)
    os.makedirs(work)

    cover = Image.open(cover_path).convert('RGB').resize((w, h), Image.LANCZOS)
    n_cover = int(fps * cover_seconds)
    idx = 0
    for _ in range(n_cover):
        cover.save(os.path.join(work, f'seq_{idx:05d}.png')); idx += 1

    game_frames = sorted(glob.glob(os.path.join(frames_dir, 'frame_*.png')))
    for f in game_frames:
        im = Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS)
        im.save(os.path.join(work, f'seq_{idx:05d}.png')); idx += 1

    cmd = [
        FFMPEG, '-y', '-framerate', str(fps),
        '-i', os.path.join(work, 'seq_%05d.png'),
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        out_path
    ]
    print('合成:', os.path.basename(out_path), f'({w}x{h})')
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print('FFMPEG ERR:', r.stderr[-500:])
    shutil.rmtree(work, ignore_errors=True)

# 竖屏：竖版帧 -> 720x1080
make_video(
    os.path.join(MARKETING, 'cover_portrait.png'),
    os.path.join(MARKETING, 'frames_portrait'),
    os.path.join(MARKETING, 'preview_portrait.mp4'),
    720, 1080
)
# 横屏：横版帧 -> 1280x720
make_video(
    os.path.join(MARKETING, 'cover_landscape.png'),
    os.path.join(MARKETING, 'frames_landscape'),
    os.path.join(MARKETING, 'preview_landscape.mp4'),
    1280, 720
)

for f in ['preview_portrait.mp4','preview_landscape.mp4']:
    p = os.path.join(MARKETING, f)
    print(f'{f}: {os.path.getsize(p)/1048576:.2f} MB')
