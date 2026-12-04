'use strict';
/* EMP NOVA 脉冲特效：四阶段（能量汇聚→瞬间爆发→多层冲击波→粒子消散），
 * 全部围绕玩家战机位置渲染，加法混合(globalCompositeOperation='lighter')。
 * 素材为近似抠图的 RGBA，黑色背景在 lighter 混合下自然透明。
 * 只替换视觉，不改变伤害/范围/充能/计时。 */
const EmpVfx = (() => {
  const ROOT = 'ui_assets/emp/';
  // 用到的素材清单（id -> 文件名）
  const NAMES = {
    core_glow:'emp_core_glow', core_flash:'emp_core_flash', tech_ring:'emp_tech_ring',
    hex_ring:'emp_hex_ring', ring_clean:'emp_ring_clean', segment_ring:'emp_segment_ring',
    shockwave:'emp_shockwave', shield_ring:'emp_shield_ring', arc:'emp_arc',
    lightning:'emp_lightning', beams:'emp_beams', burst:'emp_burst', vortex:'emp_vortex',
    crystals:'emp_crystals', particles:'emp_particles', shards:'emp_shards'
  };
  const images = {};
  const DURATION = 1.2; // 总时长（秒）
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let age = 999, x = 0, y = 0;

  // 预加载所有素材
  (function load() {
    for (const [id, file] of Object.entries(NAMES)) {
      const img = new Image();
      img.onload = () => { images[id] = img; };
      img.onerror = () => {};
      img.src = ROOT + file + '.png';
    }
  })();

  function has(id) { return images[id] && images[id].complete && images[id].naturalWidth > 0; }
  // 以中心点绘制素材，按宽度缩放（保持宽高比），可选旋转与透明度
  function blit(id, cx, cy, w, alpha, angle) {
    if (!has(id)) return;
    const img = images[id], h = w * img.naturalHeight / img.naturalWidth;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(cx, cy);
    if (angle) ctx.rotate(angle);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function fire(px, py) { x = px; y = py; age = 0; }
  function active() { return age < DURATION; }
  function tick(dt) { if (active()) age += dt; }
  function reset() { age = 999; }

  // 缓动
  const eo = t => 1 - Math.pow(1 - t, 3);      // ease-out cubic
  const ei = t => t * t * t;                    // ease-in cubic
  const lin = t => t;

  function render() {
    if (!active()) return;
    const t = age / DURATION; // 0..1
    // 全局加法混合
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 尺寸基准：随屏幕缩放，最大约战机 6 倍宽
    const base = Math.min(W, H);

    // ===== 阶段 1：能量汇聚 (t 0 ~ 0.21) =====
    if (t < 0.21) {
      const p = t / 0.21; // 0..1
      const gather = 1 - eo(p); // 从大到小收拢
      const glowA = ei(p) * 0.9;
      const R = base * (0.42 + 0.22 * gather);
      blit('core_glow', x, y, base * (0.5 + 0.25 * ei(p)), glowA, 0);
      // 旋转汇聚环
      blit('segment_ring', x, y, R * 2, 0.5 + 0.4 * p, phase * 2.2 + p * 3);
      blit('tech_ring', x, y, R * 1.7, 0.45 * p, -phase * 1.8);
      blit('arc', x, y, R * 1.9, 0.5 * p, phase * 3 + p * 2);
      // 晶体向内汇聚
      if (has('crystals')) {
        const cw = base * 0.32;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + phase * 2;
          const d = base * (0.55 - 0.4 * eo(p));
          blit('crystals', x + Math.cos(a) * d, y + Math.sin(a) * d, cw, 0.55 * p, a + Math.PI / 2);
        }
      }
    }

    // ===== 阶段 2：瞬间爆发 (t 0.21 ~ 0.33) =====
    if (t >= 0.21 && t < 0.33) {
      const p = (t - 0.21) / 0.12; // 0..1
      const flashA = Math.sin(p * Math.PI); // 峰值闪烁一次，避免持续过曝
      blit('core_flash', x, y, base * (0.5 + 0.5 * p), flashA, phase * 0.5);
      blit('core_glow', x, y, base * 0.9, 0.9 * flashA + 0.15, 0);
      blit('beams', x, y, base * (0.8 + 0.6 * p), 0.8 * flashA, 0);
      blit('burst', x, y, base * (0.7 + 0.5 * p), 0.7 * flashA, 0);
      // 爆发后残光持续
      blit('vortex', x, y, base * 0.55, 0.4 * (1 - p), phase * 4);
    }

    // ===== 阶段 3：多层冲击波扩散 (t 0.33 ~ 0.78) =====
    if (t >= 0.33 && t < 0.78) {
      const p = (t - 0.33) / 0.45; // 0..1
      const R = base * (0.25 + 0.85 * eo(p));
      const fade = 1 - p; // 扩散时淡出
      // 多层冲击波环
      blit('shockwave', x, y, R * 1.6, 0.85 * fade, 0);
      blit('hex_ring', x, y, R * 1.35, 0.6 * fade, phase * 0.6);
      blit('ring_clean', x, y, R * 1.15, 0.7 * fade, -phase * 0.5);
      blit('shield_ring', x, y, R * 0.95, 0.55 * fade, phase * 0.4);
      // 中心持续发光
      blit('core_glow', x, y, base * (0.55 - 0.2 * p), 0.55 * fade, 0);
      // 电弧（阶段 3 中后段出现）
      if (p > 0.25) {
        const lp = (p - 0.25) / 0.75;
        const flicker = 0.5 + 0.5 * Math.sin(p * 24);
        blit('lightning', x, y, base * (0.7 + 0.5 * p), (0.75 * fade) * (0.4 + 0.6 * flicker), 0);
        blit('lightning', x, y, base * (0.6 + 0.4 * p), (0.6 * fade) * (0.4 + 0.6 * Math.sin(p * 24 + 2)), phase * 0.3);
      }
    }

    // ===== 阶段 4：粒子消散 (t 0.78 ~ 1.0) =====
    if (t >= 0.78) {
      const p = (t - 0.78) / 0.22; // 0..1
      const fade = 1 - p;
      // 残留冲击波淡出
      blit('ring_clean', x, y, base * 1.4, 0.5 * fade, 0);
      blit('shockwave', x, y, base * 1.55, 0.4 * fade, 0);
      // 粒子与碎片向外飞散
      if (has('particles')) {
        const pw = base * 0.22;
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + phase * 1.5;
          const d = base * (0.4 + 0.9 * eo(p));
          blit('particles', x + Math.cos(a) * d, y + Math.sin(a) * d, pw, 0.7 * fade, a);
        }
      }
      if (has('shards')) {
        const sw = base * 0.18;
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + phase * 2 + 0.5;
          const d = base * (0.5 + 0.8 * eo(p));
          blit('shards', x + Math.cos(a) * d, y + Math.sin(a) * d, sw, 0.6 * fade, a + Math.PI / 2);
        }
      }
    }

    ctx.restore();
  }

  return { fire, active, tick, reset, render, get duration() { return DURATION; }, get reduced() { return reduced; } };
})();
