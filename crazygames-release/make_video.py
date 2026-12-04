#!/usr/bin/env python3
"""重新合成 MP4：封面作为开场第一帧（约1秒），随后接真实游戏玩法帧。"""
import imageio_ffmpeg, subprocess, os, glob, shutil

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
ROOT = os.path.dirname(os.path.abspath(__file__))
MARKETING = os.path.join(ROOT, 'marketing')
FRAMES_DIR = os.path.join(MARKETING, 'frames_portrait')

# 准备封面帧序列（把封面缩放到目标尺寸，复制多帧覆盖约1秒）
def prep_cover_frames(cover_path, target_w, target_h, fps=12, seconds=1.2, out_dir=None):
    from PIL import Image
    im = Image.open(cover_path).convert('RGB').resize((target_w, target_h), Image.LANCZOS)
    n = int(fps * seconds)
    tmp = out_dir or os.path.join(MARKETING, '_cover_frames')
    os.makedirs(tmp, exist_ok=True)
    for i in range(n):
        im.save(os.path.join(tmp, f'cover_{i:04d}.png'))
    return tmp, n

def concat_video(parts, out_path):
    """用 concat filter 拼接多段（封面段 + 玩法段）。"""
    # 简单方案：把封面帧复制到玩法帧前面，重新命名连续编号
    pass

def make_final(cover_path, frames_dir, out_path, w, h, fps=12):
    # 1. 生成封面帧
    cover_dir, cover_n = prep_cover_frames(cover_path, w, h, fps)
    # 2. 收集玩法帧，重新编号接到封面帧后
    game_frames = sorted(glob.glob(os.path.join(frames_dir, 'frame_*.png')))
    work = os.path.join(MARKETING, '_concat')
    if os.path.exists(work): shutil.rmtree(work)
    os.makedirs(work)
    idx = 0
    for f in sorted(glob.glob(os.path.join(cover_dir, '*.png'))):
        shutil.copy(f, os.path.join(work, f'seq_{idx:05d}.png')); idx += 1
    for f in game_frames:
        shutil.copy(f, os.path.join(work, f'seq_{idx:05d}.png')); idx += 1
    # 3. ffmpeg 合成（先缩放到 w×h 再 pad，玩法帧任意比例）
    vf = (
        f"scale={w}:{h}:force_original_aspect_ratio=decrease,"
        f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:color=0x070b1a,"
        f"fps={fps},format=yuv420p"
    )
    cmd = [
        FFMPEG, '-y', '-framerate', str(fps),
        '-i', os.path.join(work, 'seq_%05d.png'),
        '-vf', vf, '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
        '-movflags', '+faststart', out_path
    ]
    print('合成:', os.path.basename(out_path))
    subprocess.run(cmd, check=True, capture_output=True)
    # 清理
    shutil.rmtree(cover_dir, ignore_errors=True)
    shutil.rmtree(work, ignore_errors=True)

make_final(
    os.path.join(MARKETING, 'cover_portrait.png'),
    FRAMES_DIR,
    os.path.join(MARKETING, 'preview_portrait.mp4'),
    1080, 1620
)
make_final(
    os.path.join(MARKETING, 'cover_landscape.png'),
    FRAMES_DIR,
    os.path.join(MARKETING, 'preview_landscape.mp4'),
    1920, 1080
)

for f in ['preview_portrait.mp4','preview_landscape.mp4']:
    p = os.path.join(MARKETING, f)
    print(f'{f}: {os.path.getsize(p)/1048576:.2f} MB')
