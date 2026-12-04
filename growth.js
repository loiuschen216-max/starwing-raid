'use strict';
/* 经验、POWER、自动随机升级、道具与卫星。 */
const Growth = (() => {
  let panel, orbit = 0, cooldown = 0, overdrive = 0, support = 0, magnet = 0;
  const g = {level:1, xp:0, need:12, guard:0, coins:0, skills:{}, reset, tick, fire, loot, draw};
  // ===== 金色磁铁特效 =====
  // 预加载：8 帧光环动画 + 激活图 + 拖尾 + 收集闪光。复用纹理，避免每帧新建。
  const MAGNET_RING_FRAMES = 8, MAGNET_RING_FPS = 8, MAGNET_ACTIVATE_TIME = 0.18, MAGNET_FADE_TIME = 0.15;
  const magnetImgs = {};
  (function preloadMagnet(){
    for(let i=1;i<=MAGNET_RING_FRAMES;i++){
      const im = new Image(); im.onload=()=>{magnetImgs['ring_'+i]=im;}; im.onerror=()=>{};
      im.src = 'ui_assets/magnet/ring_'+String(i).padStart(2,'0')+'.png';
    }
    ['magnet_pickup','magnet_activate','coin_attract_trail','magnet_spark'].forEach(id=>{
      const im = new Image(); im.onload=()=>{magnetImgs[id]=im;}; im.onerror=()=>{};
      im.src = 'ui_assets/magnet/'+id+'.png';
    });
  })();
  // 视觉状态：magnetFlash 激活特效剩余时间，magnetAnim 光环动画累计时间，magnetPrev 上帧磁铁值（检测拾取瞬间）
  let magnetFlash = 0, magnetAnim = 0, magnetPrev = 0;
  // 金币拖尾：记录每枚金币上一帧位置，用于计算移动方向
  const coinTrail = new Map();
  function magnetImg(name){ const im=magnetImgs[name]; return (im && im.complete && im.naturalWidth) ? im : null; }
  const shipId = () => typeof Meta === 'undefined' ? 0 : Number(Meta.ship) || 0;
  const spec = () => typeof Meta === 'undefined' ? SHIP_FALLBACK : (Meta.shipSpec || SHIP_FALLBACK);
  const SHIP_FALLBACK = {rate:1,dmg:1,power:1,shield:3,speed:1,magnet:1,graze:1};
  // [稀有度 0普通/1稀有/2史诗, 最大等级, 图标, 效果名, 单位, 数值函数]
  const catalog = {
    'Rapid Cannon':[0,5,'⚡','Fire interval',n => Math.round(180*Math.pow(.82,n)),'ms'],
    'Damage Boost':[0,5,'✦','Shot damage',n => +(1+.15*n).toFixed(2),'x'],
    'Double Shot':[2,2,'⇉','Extra lanes',n => n,'lanes'],
    'Shield Boost':[2,2,'▣','Max shield',n => Math.min(5,spec().shield+n),'pips'],
    'Repair':[0,99,'✚','Instant heal',() => 1,'pip'],
    'Orbit Satellite':[1,3,'◉','Permanent satellite',n => n,'orbits'],
    'Magnet':[0,3,'◎','Pickup radius',n => Math.round(56*(1+.3*n)),'px'],
    'Pulse Boost':[1,2,'⌁','Graze charge',n => 30+5*n,'%'],
    'Slow Time':[1,3,'⏳','Enemy bullet speed',n => Math.round(Math.pow(.9,n)*100),'%'],
    'XP Boost':[0,3,'✧','XP gain',n => Math.round((1+.2*n)*100),'%'],
    'Invulnerability':[1,3,'☄','Hurt protection',n => +(1.5+.3*n).toFixed(1),'s'],
    'Lucky Supply':[0,3,'◈','Drop rate',n => Math.round((.4+.12*n)*100),'%'],
    'Combo Master':[1,3,'∞','Combo window',n => +(3+.5*n).toFixed(1),'s'],
    'Energy Guard':[2,1,'⛨','Blocks collisions',n => n,'times'],
    'Pulse Echo':[2,2,'◌','Post-pulse protection',n => +(.65+.35*n).toFixed(2),'s']
  };
  const rank = k => g.skills[k] || 0;
  const value = k => catalog[k][4](rank(k));
  Object.defineProperty(g,'maxHp',{get:()=>Math.min(5,spec().shield+rank('Shield Boost'))});
  Object.defineProperty(g,'hurtTime',{get:()=>value('Invulnerability')+(shipId()===3?0.5:0)});
  Object.defineProperty(g,'grazeCharge',{get:()=>value('Pulse Boost')});
  Object.defineProperty(g,'chainWindow',{get:()=>value('Combo Master')});
  Object.defineProperty(g,'bulletScale',{get:()=>value('Slow Time')/100});
  Object.defineProperty(g,'magnetTime',{get:()=>magnet});
  Object.defineProperty(g,'lanes',{get:()=>Math.min(7, power + rank('Double Shot'))});
  const items = {
    xp:['CRYSTAL','X','#7efde0'], coin:['COIN','G','#ffda78'], repair:['REPAIR','+','#aff292'],
    power:['POWER','P','#ffa980'], battery:['BATTERY','E','#85ceff'], guard:['BARRIER','S','#b9aeff'],
    haste:['OVERDRIVE','F','#ff9dd7'], satellite:['SATELLITE','V','#dad0ff'], magnet:['MAGNET','M','#7cf2ff'],
    shield:['SHIELD','◇','#5cf0ff']
  };
  const names = Object.keys(catalog);
  function sound(key){ if(typeof Meta !== 'undefined') Meta.sound?.(key); }
  function notice(text){ if(typeof VNotice === 'function') VNotice(text); }
  function reset(){
    if(panel){ panel.remove(); panel = null; }
    const s = spec();
    Object.assign(g,{level:1,xp:0,need:12,coins:0,guard:(shipId()===4?1:0),
      skills:Object.fromEntries(names.map(k => [k,0]))});
    hp = 3; shieldLv = 0; power = s.power; // 开局 3 条命；护盾光环 0 级，靠捡「护盾」道具升级
    orbit = cooldown = overdrive = support = magnet = 0; drops.length = 0;
    magnetFlash = 0; magnetAnim = 0; magnetPrev = 0; coinTrail.clear();
  }
  // 同一次三选一不重复；满级排除；不足三张时用即时奖励补位。
  function offer(){
    const pool = names.filter(k => catalog[k][1] > rank(k));
    const picks = [];
    while(picks.length < 3 && pool.length){
      const total = pool.reduce((s,k) => s + [60,30,10][catalog[k][0]], 0);
      let ticket = Math.random()*total, idx = 0;
      for(let i = 0; i < pool.length; i++){ if((ticket -= [60,30,10][catalog[pool[i]][0]]) < 0){ idx = i; break; } }
      picks.push(pool.splice(idx,1)[0]);
    }
    return picks;
  }
  function levelUp(){
    if(state !== 'play' || g.xp < g.need) return;
    // 每次调用只处理一次，溢出经验留给后续帧，避免集中升级卡顿。
    g.xp -= g.need; g.level++; g.need += 6;
    const k = offer()[0];
    if(k){
      const n = rank(k);
      g.skills[k] = n+1;
      if(k === 'Shield Boost' || k === 'Repair') hp = Math.min(g.maxHp, hp+1);
      if(k === 'Energy Guard') g.guard = Math.min(5, g.guard+1);
      if(k === 'XP Boost') g.xp += 8;
      notice(`${n===0?'Unlocked':'Upgraded'}: ${k}`);
    }else{
      score += 300; hp = Math.min(g.maxHp, hp+1);
      notice('Supply: +300 PTS / +1 HP');
    }
    burst(ship.x,ship.y,10); AssetsV3.emit('upgrade',ship.x,ship.y,105); sound('level'); pulseHud();
  }
  function loot(enemy){
    if(state !== 'play') return;
    const {x,y} = enemy;
    drops.push({x,y,type:'xp',amount:enemy.boss?36:enemy.heavy?12:4});
    if(enemy.heavy || enemy.boss || Math.random() < value('Lucky Supply')/100){
      const bag = ['coin','coin','coin','repair','power','battery','guard','haste','satellite','magnet','shield'];
      drops.push({x:Math.max(10,Math.min(W-10,x+18)),y,type:bag[Math.floor(Math.random()*bag.length)]});
    }
  }
  function collect(p){
    switch(p.type){
      case 'xp':{ const amount = Math.round((p.amount ?? 4)*(value('XP Boost')/100)); g.xp += amount; break; }
      case 'coin':{ g.coins += 1; break; }
      case 'repair':{ hp = Math.min(g.maxHp, hp+1); break; }
      case 'guard':{ g.guard = Math.min(5, g.guard+1); break; }
      case 'battery':{ charge = Math.min(100, charge+40); pulseHud(); break; }
      case 'haste':{ overdrive = 8; break; }
      case 'satellite':{ support = 10; break; }
      case 'magnet':{ magnet = 10; magnetFlash = MAGNET_ACTIVATE_TIME; break; }
      case 'shield':{ if(shieldLv < 3) shieldLv++; else hp = Math.min(g.maxHp, hp+1); break; }
      case 'power':{ if(power < 5) power++; else score += 200; break; }
    }
    burst(p.x,p.y,6); AssetsV3.emit('pickup',p.x,p.y,55); sound('pickup');
  }
  function fire(){
    const interval = value('Rapid Cannon')/1000*(overdrive > 0 ? .6 : 1)/spec().rate;
    if(state === 'play'){
      const lanes = Math.min(7, power + rank('Double Shot'));
      for(let i = 0; i < lanes; i++){
        const lane = i - (lanes-1)/2;
        shots.push({x:ship.x+lane*7,y:ship.y-20,vx:lanes > 2 ? lane*18 : 0,dmg:+(spec().dmg*(1+.15*rank('Damage Boost'))).toFixed(2)});
      }
    }
    return interval;
  }
  function satellites(fn){
    const count = rank('Orbit Satellite') + Number(support > 0);
    for(let i = 0; i < count; i++){
      const a = orbit + i*2*Math.PI/count;
      fn(Math.max(6,Math.min(W-6,ship.x+Math.cos(a)*34)),ship.y+Math.sin(a)*16);
    }
  }
  function tick(dt){
    if(state !== 'play') return;
    levelUp(); if(state !== 'play') return;
    overdrive = Math.max(0,overdrive-dt); support = Math.max(0,support-dt); magnet = Math.max(0,magnet-dt); orbit += dt*2.4;
    magnetFlash = Math.max(0, magnetFlash-dt); magnetAnim += dt;
    cooldown = Math.max(0,cooldown-dt);
    if(!cooldown) satellites((x,y) => { shots.push({x,y,vx:0,dmg:+(1+.5*rank('Orbit Satellite')).toFixed(2),asset:'satellite_shot'}); cooldown = .8; });
    for(let i = drops.length-1; i >= 0; i--){
      const p = drops[i]; if(!items[p.type]) continue;
      const dx = ship.x-p.x, dy = ship.y-p.y, d = Math.hypot(dx,dy);
      if(d <= 22){ drops.splice(i,1); if(p.type==='coin') coinTrail.delete(p); collect(p); levelUp(); if(state !== 'play') break; }
      else if(magnet > 0 || d <= value('Magnet')*spec().magnet){ const f = Math.min(1,(magnet > 0 ? 560 : 320)*dt/d); p.x += dx*f; p.y += dy*f; if(p.type==='coin' && magnet>0) coinTrail.set(p,{x:p.x, y:p.y, angle:Math.atan2(dy,dx)}); }
      else if(p.y > H+20) drops.splice(i,1);
      else p.y += 95*dt;
    }
  }
  function draw(){
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 12px monospace';
    for(const p of drops){
      const def = items[p.type]; if(!def) continue;
      // 金币吸附拖尾：磁铁激活时沿移动方向绘制金色拖尾
      if(p.type==='coin' && magnet > 0){
        const trail = magnetImg('coin_attract_trail');
        if(trail){
          const t = coinTrail.get(p);
          const ang = t ? t.angle : Math.atan2(ship.y-p.y, ship.x-p.x);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(ang);
          ctx.globalAlpha = 0.6;
          ctx.drawImage(trail, -34, -16, 34, 32);
          ctx.restore();
          ctx.globalAlpha = 1;
        }
      }
      AssetsV3.draw(AssetsV3.pickups[p.type],'04_pickup',p.x,p.y,28,28);
    }
    satellites((x,y) => AssetsV3.draw('satellite','07_environment',x,y,25,25));
    // 磁铁激活闪光（0.18s）
    if(magnetFlash > 0){
      const act = magnetImg('magnet_activate');
      if(act){
        const prog = 1 - magnetFlash/MAGNET_ACTIVATE_TIME; // 0→1
        const a = prog < 0.5 ? prog*2 : (1-prog)*2; // 快闪淡出
        ctx.save();
        ctx.globalAlpha = Math.max(0, a) * 0.85;
        ctx.drawImage(act, ship.x-40, ship.y-40, 80, 80);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
    // 金色磁力光环：八帧循环动画（8 FPS），随战机中心移动，结束时平滑淡出
    if(magnet > 0 || magnetFlash > 0){
      const remain = magnet;
      // 淡出：最后 0.15s 透明度渐变到 0
      let alpha = 0.7;
      if(remain < MAGNET_FADE_TIME) alpha = 0.7 * (remain / MAGNET_FADE_TIME);
      const frameIdx = Math.floor(magnetAnim * MAGNET_RING_FPS) % MAGNET_RING_FRAMES + 1;
      const ring = magnetImg('ring_'+frameIdx);
      if(ring){
        // 光环主要分布在素材半径 60~100px（256 素材），最亮约 r=80px。
        // 按最亮处对应原版磁铁半径 64px 缩放：D = 256 * (64/80) ≈ 205px。
        // 这样光环落在战机外圈（约 50~80px），避开内侧护盾（约 30px），两者分层清晰。
        const D = 205;
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.drawImage(ring, ship.x-D/2, ship.y-D/2, D, D);
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    }
    ctx.restore();
  }
  return g;
})();
