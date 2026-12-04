'use strict';
const Meta = (() => {
  const baseDraw = drawShip;
  // 每台战机独立属性：射速、伤害、初始火力、护盾、移速、拾取半径、擦弹半径 + 专属被动技能。
  const SHIPS = [
    {name:'STARWING',   price:0,    color:'#6dfbe0', cost:0,   rate:1.0,  dmg:1.0,  power:1, shield:3, speed:1.0,  magnet:1.2, graze:1.0,  note:'Balanced · Pickup range +20%',        passive:'Balanced Core', passiveDesc:'Pickup radius +20%'},
    {name:'PHANTOM',    price:500,  color:'#69cfff', cost:168, rate:1.0,  dmg:0.85, power:1, shield:3, speed:1.32, magnet:1.0, graze:1.25, note:'High mobility · Graze window +25%',   passive:'Phase Glide', passiveDesc:'Speed +32% · Graze window +25% · Graze charge +10%'},
    {name:'THUNDER',    price:1200, color:'#ffb066', cost:36,  rate:1.25, dmg:1.15, power:2, shield:3, speed:0.9,  magnet:1.0, graze:1.0,  note:'Heavy firepower · Power Lv.2',       passive:'Storm Core', passiveDesc:'Fire rate +25% · Damage +15% · Auto mini-pulse every 12s'},
    {name:'GUARDIAN',   price:1800, color:'#8affc1', cost:250, rate:0.8,  dmg:1.0,  power:1, shield:4, speed:0.85, magnet:1.0, graze:0.9,  note:'Fortress · 4 starting shields',      passive:'Aegis Matrix', passiveDesc:'4 shields · Hurt protection +0.5s · Starting barrier'},
    {name:'GALAXY WING',price:3000, color:'#d3a6ff', cost:292, rate:0.9,  dmg:1.1,  power:1, shield:3, speed:1.0,  magnet:1.1, graze:1.0,  note:'Charge burst · Pulse charge +25%',   passive:'Star Reflux', passiveDesc:'Pulse charge +25% · Pulse slows time 1s'}
  ];
  const fleet = SHIPS.map(s => [s.name, s.price, s.color, s.cost, s.note]);
  const modes = {classic:'CLASSIC', trial:'ACE TRIAL', endless:'ENDLESS'};
  const tabs = ['HANGAR','ACHIEVEMENTS','LEADERBOARD','SETTINGS'];
  const medals = ['FIRST FLIGHT','BREAK THE LINE','10 COMBO','GRAZE MASTER','FULL COLLECTION'];
  const key = 'starwing.meta.v2';
  const num = v => Number.isFinite(+v) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(0, Math.floor(+v))) : 0;
  const validMode = m => Object.hasOwn(modes,m) ? m : 'classic';
  let storageOK = true;
  function load() {
    let d = {};
    try {
      for (const k of [key,'starwing.meta.v1','starwing.meta']) {
        const s = localStorage.getItem(k); if (!s) continue;
        try { const x = JSON.parse(s); if (x && typeof x === 'object' && !Array.isArray(x)) {d=x; break;} } catch (_) {}
      }
    } catch (_) {storageOK=false;}
    const ids = a => Array.isArray(a) ? [...new Set(a.filter(i=>Number.isInteger(i)&&i>=0&&i<5))] : [];
    const owned = [...new Set([0,...ids(d.owned ?? d.unlocked)])];
    const ranks = Array.isArray(d.ranks) ? d.ranks.filter(r=>r&&typeof r==='object').map(r=>({mode:validMode(r.mode),score:num(r.score),wave:num(r.wave)})) : [];
    let coins = num(d.coins);
    return {version:2, coins, owned, ship:owned.includes(d.ship)?d.ship:0,
      medals:ids(d.medals), ranks:trimRanks(ranks), sfx:d.sfx!==false, music:d.music!==false};
  }
  function trimRanks(rows) {return Object.keys(modes).flatMap(m=>rows.filter(r=>r.mode===m).sort((a,b)=>b.score-a.score||b.wave-a.wave).slice(0,10));}
  const save = load();
  // 存档：localStorage 同步兜底 + CrazyGames Data 模块异步跨设备同步（失败不阻塞）
  function persist(){
    try { localStorage.setItem(key, JSON.stringify(save)); storageOK = true; } catch (_) { storageOK = false; }
    try {
      if (typeof CrazyBridge !== 'undefined' && CrazyBridge.isAvailable()) {
        CrazyBridge.save('starwing.meta.v2', save);
      }
    } catch (_) {}
  }
  // 启动时：SDK 初始化完成后，若平台端有更完整的存档则合并（仅首次，避免覆盖本地新进度）
  function syncFromCrazy(){
    try {
      if (typeof CrazyBridge === 'undefined') return;
      CrazyBridge.init().then(() => {
        if (!CrazyBridge.isAvailable()) return;
        CrazyBridge.load('starwing.meta.v2', null).then((remote) => {
          if (!remote || typeof remote !== 'object') return;
          // 平台端金币更多或已购更多战机时，用平台存档覆盖本地（老玩家迁移）
          const remoteCoins = Number(remote.coins) || 0;
          const remoteOwned = Array.isArray(remote.owned) ? remote.owned.length : 0;
          const localOwned = save.owned.length;
          if (remoteCoins > save.coins || remoteOwned > localOwned) {
            Object.assign(save, {
              coins: Math.max(save.coins, remoteCoins),
              owned: [...new Set([...save.owned, ...(Array.isArray(remote.owned) ? remote.owned : [])])].filter(i => Number.isInteger(i) && i >= 0 && i < 5),
              medals: [...new Set([...save.medals, ...(Array.isArray(remote.medals) ? remote.medals : [])])],
              ranks: remote.ranks || save.ranks,
              sfx: remote.sfx !== false,
              music: remote.music !== false
            });
            if (save.owned.includes(save.ship) === false) save.ship = 0;
            try { localStorage.setItem(key, JSON.stringify(save)); } catch (_) {}
          }
        });
      });
    } catch (_) {}
  }
  // 主界面展示辅助：战机名/键、售价、是否拥有、是否装备
  const shipNames = ['STARWING','PHANTOM','THUNDER','GUARDIAN','GALAXY WING'];
  const shipKeys  = ['star','phantom','thunder','guardian','galaxy'];
  function equipShip(i){ if(i<0||i>4) return; if(!save.owned.includes(i)) return; save.ship=i; persist(); }
  function isOwned(i){ return save.owned.includes(i); }
  function ownedList(){ return [...save.owned]; }
  let nav, panel, receipt, last=null, page=-1, current='', rankMode='classic';
  function node(tag, text, parent){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(parent)parent.append(n);return n;}
  function button(parent,text,fn){const b=node('button',text,parent); b.type='button'; b.onclick=fn; return b;}
  // ===== 音频系统：真实音效文件（CC0：Kenney Digital SFX）+ 双背景音乐（CC0：HydroGene / wipics） =====
  const SFX_ROOT = 'audio/sfx_kenney/';
  const BGM_URL = 'audio/bgm_8bit.mp3';        // 战斗 BGM（8-bit 快节奏）
  const BGM_MENU_URL = 'audio/bgm_menu.mp3';   // 主菜单 BGM（舒缓太空氛围）
  // 事件 → 音效文件映射。数组表示多个变体，播放时随机轮换（射击等高频音效避免单调）。
  const SFX_MAP = {
    shoot: ['alienshoot1.wav','alienshoot2.wav','alienshoot3.wav'], // 玩家射击（外星飞船激光）
    hit:   ['spaceTrash2.mp3','zap1.mp3'],              // 战机受击
    pulse: ['laser_gun.mp3'],                           // 电磁脉冲 EMP 爆发（激光枪）
    kill:  ['spaceTrash1.mp3','spaceTrash3.mp3'],       // 普通敌机爆炸
    reward:['powerUp7.mp3'],                            // 精英击落
    bossDown:['powerUp8.mp3'],                          // 母舰击落
    alert: ['twoTone1.mp3','lowThreeTone.mp3'],         // 母舰/精英接近警告
    coin:  ['tone1.mp3','pepSound1.mp3'],               // 金币/战机切换
    click: ['pepSound2.mp3'],                           // 菜单点击
    level: ['powerUp4.mp3'],                            // 升级
    pickup:['pepSound2.mp3'],                           // 道具拾取
    win:   ['win_goodresult.mp3'],                      // 胜利
    lose:  ['gameover.mp3']                             // 失败（游戏结束）
  };
  const sfxPool = {};       // key → Audio 对象池（支持高频重叠播放）
  const sfxCursor = {};     // key → 变体轮换索引
  const sfxThrottle = {};   // key → 上次播放时间戳（节流，防打 Boss 时音效风暴）
  const SFX_POOL_MAX = 4;   // 每个 key 最多实例数，防止真实浏览器高频 play() 耗尽音频资源
  const SFX_MIN_INTERVAL = { shoot:0.04, kill:0.05, pulse:0.3, hit:0.1 }; // 各类音效最小触发间隔（秒）
  let bgm = null;           // 战斗背景音乐 <audio>
  let bgmMenu = null;       // 主菜单背景音乐 <audio>
  let activeBgm = null;     // 当前正在播放的 BGM 引用
  let audioUnlocked = false;
  // 惰性创建 Audio 对象池；每次取下一个可复用实例，播完回到池中
  function sfxAudio(key){
    const files = SFX_MAP[key]; if(!files) return null;
    let pool = sfxPool[key]; if(!pool) pool = sfxPool[key] = [];
    const idx = (sfxCursor[key] = ((sfxCursor[key]||0) + 1) % files.length);
    const src = SFX_ROOT + files[idx];
    // 优先复用空闲实例；池未满时才新建
    let a = pool.find(x => x.paused || x.ended);
    if(!a){
      if(pool.length >= SFX_POOL_MAX){
        // 池已满：复用最早的一个实例（打断最旧的声音，避免无限新建）
        a = pool[0];
        pool.push(pool.shift());
      } else {
        a = new Audio(); a.preload = 'auto'; pool.push(a);
      }
    }
    if(a._src !== src){ a.src = src; a._src = src; }
    a.volume = key==='shoot' ? 0.5 : (key==='pulse'||key==='bossDown' ? 0.9 : 0.75);
    return a;
  }
  // 射击音效档位：炮数越多，音调越低越厚重（火力升级的音色变化）
  function shootProfile(power){
    const n = Math.max(1, Math.min(7, Number(power)||1));
    if(n <= 2)      return {rate:1.28, vol:0.40};  // 1-2 炮：轻快单发
    if(n <= 4)      return {rate:1.00, vol:0.52};  // 3-4 炮：标准火力
    if(n <= 5)      return {rate:0.85, vol:0.62};  // 5 炮：厚重
    return           {rate:0.70, vol:0.72};        // 6-7 炮：重型炮火
  }
  function sound(k, opt){
    if(!save.sfx) return;
    // 节流：同一类音效在最小间隔内只触发一次，防止 Boss 阶段音效风暴拖垮浏览器
    const minInt = SFX_MIN_INTERVAL[k];
    if(minInt){
      const now = performance.now();
      const last = sfxThrottle[k] || 0;
      if(now - last < minInt*1000) return;
      sfxThrottle[k] = now;
    }
    try {
      const a = sfxAudio(k); if(!a) return;
      if(k === 'shoot' && opt && opt.power){
        const pr = shootProfile(opt.power);
        a.playbackRate = pr.rate;
        a.volume = pr.vol;
      } else {
        a.playbackRate = 1;
      }
      a.currentTime = 0;
      const p = a.play(); if(p && p.catch) p.catch(()=>{});
    } catch(_){}
  }
  function makeBgm(url, volume){
    const a = new Audio(url);
    a.loop = true;
    a.preload = 'auto';
    a.volume = volume;
    a.addEventListener('ended', ()=>{ if(save.music && activeBgm===a){ try{ a.currentTime=0; const p=a.play(); if(p)p.catch(()=>{}); }catch(_){} } });
    return a;
  }
  // 背景音乐：跟随 music 开关 + 游戏状态。
  // ready（主菜单）→ 主菜单舒缓 BGM；play（战斗）→ 8-bit 战斗 BGM；其余（paused/won/lost）→ 暂停。
  function bgmSync(){
    if(!audioUnlocked) return;
    const on = save.music;
    const want = !on ? null : (current==='play' ? bgm : (current==='ready' ? bgmMenu : null));
    if(want === activeBgm){
      // 目标不变：若音乐开着但当前应播的 BGM 被暂停了，恢复它
      if(want && want.paused){
        try { const p = want.play(); if(p) p.catch(()=>{}); } catch(_){}
      }
      return;
    }
    // 切换：暂停旧的，播放新的
    if(activeBgm && !activeBgm.paused){ activeBgm.pause(); activeBgm.currentTime = 0; }
    activeBgm = want;
    if(want){
      try { const p = want.play(); if(p) p.catch(()=>{}); } catch(_){}
    }
  }
  function ensureBgm(){
    if(!bgm) bgm = makeBgm(BGM_URL, 0.35);
    if(!bgmMenu) bgmMenu = makeBgm(BGM_MENU_URL, 0.45);
  }
  // 首次用户交互后解锁音频（浏览器自动播放策略要求）
  function unlockAudio(){
    if(audioUnlocked) return;
    audioUnlocked = true;
    ensureBgm();
    // 预加载所有音效
    for(const k in SFX_MAP) sfxAudio(k);
    bgmSync();
  }
  // 兼容旧签名：主循环每帧调用，现在只负责让 BGM 与状态同步
  function musicTick(){ bgmSync(); }
  function medal(i){if(!save.medals.includes(i))save.medals.push(i);}
  function notice(text){let tip=panel&&panel.querySelector('.mt-tip');if(!tip)return;tip.textContent=text;tip.style.opacity='1';clearTimeout(notice._t);notice._t=setTimeout(()=>{tip.style.opacity='0';},1700);}
  function renderPage(focusIndex){panel.replaceChildren();if(page<0)return;
    const tip=node('div',null,panel);tip.className='mt-tip';tip.style.cssText='min-height:22px;margin:2px 0;text-align:center;font:bold 13px system-ui;color:#ffd58a;opacity:0;transition:opacity .3s';
    const head=node('div',null,panel);head.className='mt-head';node('small','FLIGHT DECK  /  0'+(page+1),head);
    const back=button(head,'BACK',()=>open(-1));node('h2',tabs[page],panel);
    const balance=()=>node('p',`Coins  ${save.coins}`,panel);
    if(page===0){balance();fleet.forEach(([name,price,color,,note],i)=>{const s=SHIPS[i],row=node('div',null,panel);row.className='mt-row';row.style.setProperty('--accent',color);const preview=AssetsV3.icon(AssetsV3.fleets[i],'01_player',row,60);preview.className='mt-ship';preview.alt=name;const info=node('div',null,row);node('strong',`0${i+1}  ${name}`,info);node('small',note,info);const stats=node('small',`Rate ${Math.round(s.rate*100)}% · DMG ${Math.round(s.dmg*100)}% · Power Lv.${s.power} · Shield ${s.shield} · Speed ${Math.round(s.speed*100)}%`,info);stats.style.cssText='display:block;color:#9fc4cf;margin-top:2px';const pass=node('small',`◆ ${s.passive} — ${s.passiveDesc}`,info);pass.style.cssText='display:block;color:#ffd694;margin-top:3px';const own=save.owned.includes(i), active=save.ship===i;
      const b=button(row,active?'EQUIPPED':own?'EQUIP':`${price} COINS`,()=>{if(!save.owned.includes(i)){if(save.coins<price){notice(`Not enough coins — ${price-save.coins} more needed`);sound('lose');return;}save.coins-=price;save.owned.push(i);if(save.owned.length===5)medal(4);}save.ship=i;persist();sound('coin');renderPage(i);});b.disabled=active;
      if(!own&&!active)b.setAttribute('data-price',price);});node('p','Auto-equipped after purchase. Earn coins from coin pickups, 1 coin per 100 points, and clear bonuses.',panel);}
    if(page===1){node('p',`Unlocked ${save.medals.length} / 5`,panel);medals.forEach((m,i)=>{const row=node('div',null,panel);row.className='mt-row';node('strong',m,row);node('span',save.medals.includes(i)?'UNLOCKED':['Finish a run','Win a run','Reach 10 combo','Graze 20 times in one run','Own all ships'][i],row);});}
    if(page===2){const filters=node('div',null,panel);filters.className='mt-tabs';Object.entries(modes).forEach(([m,label])=>{button(filters,label,()=>{rankMode=m;renderPage();}).disabled=m===rankMode;});const rows=save.ranks.filter(r=>r.mode===rankMode);if(!rows.length)node('p','No local records yet. Finish a run to save your best score.',panel);rows.forEach((r,i)=>{const row=node('div',null,panel);row.className='mt-row';node('strong',`#${i+1}　${r.score} PTS`,row);node('span',`Wave ${r.wave}`,row);});}
    if(page===3){[['sfx','Sound FX'],['music','Music']].forEach(([k,label])=>{const b=button(panel,label+': '+(save[k]?'ON':'OFF'),()=>{save[k]=!save[k];persist();sound('click');renderPage();panel.querySelector(`[data-toggle=${k}]`).focus();});b.dataset.toggle=k;b.setAttribute('aria-pressed',save[k]);});node('p','Settings and records are saved locally in this browser.',panel);}
    if(!storageOK)node('p','Cannot write to local storage. Progress is valid for this session only.',panel);
    if(focusIndex!=null)back.focus();
  }
  function open(i){const old=page;page=i;panel.hidden=i<0;renderPage();
    // 底部导航高亮同步
    document.querySelectorAll('#menu-nav button').forEach(b=>{const p=Number(b.dataset.page);b.classList.toggle('sel', i>=0 && p===i);});
    if(i>=0){panel.scrollTop=0;panel.querySelector('button').focus();}else if(old>=0){const nb=document.querySelector('#menu-nav button[data-page="'+old+'"]');if(nb)nb.focus();}
    // 购买/装备后主界面战机 UI 由 runtime frame 循环检测刷新
  }
  function init(){if(nav)return;
    const style=node('style',null,document.head);style.textContent=`
    #mt-nav,#mt-panel,#mt-receipt{pointer-events:auto;font:14px/1.4 system-ui,sans-serif;color:#def5f6} #mt-nav[hidden],#mt-panel[hidden],#mt-receipt[hidden]{display:none!important}
    #mt-nav,.mt-tabs{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:6px 0} #mt-nav button,#mt-panel button{border:1px solid #42707f;background:#112a38;color:#c3fff6;border-radius:6px;padding:6px 8px;min-height:34px;font:inherit} #mt-panel button:disabled{color:#96a5ac;background:#1b2531}
    #mt-panel{position:absolute;inset:0;z-index:30;text-align:left;padding:clamp(10px,3vw,22px);overflow:auto;overscroll-behavior:contain;touch-action:pan-y;border:1px solid #486a78;border-radius:12px;background:linear-gradient(180deg,rgba(9,16,34,.96),rgba(8,14,30,.96))} #overlay.mt-open>#titles,#overlay.mt-open>#action{visibility:hidden} #arena:has(#mt-panel:not([hidden])),#arena:has(#mt-receipt:not([hidden])){touch-action:pan-y}
    #mt-panel h2{margin:12px 0 6px} #mt-panel p{margin:10px 0;color:#c0cdd7} .mt-head,.mt-row{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap}.mt-row{margin:6px 0;padding:8px;border-left:3px solid var(--accent,#71dcca);background:#203243} #mt-panel [data-toggle]{display:block;width:100%;margin:8px 0} .mt-row button[data-price]{border-color:#a8843f;color:#ffd58a}
    #mt-receipt{background:linear-gradient(180deg,rgba(9,16,34,.94),rgba(8,14,30,.94));border:1px solid #436275;border-radius:8px;margin:5px 0;padding:8px;text-align:left} #mt-receipt strong{color:#ffd397} .mt-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,86px),1fr));gap:3px;font-size:12px} #action:has(#mt-receipt:not([hidden])){max-height:78%;overflow:auto;pointer-events:auto;touch-action:pan-y}
    #mt-panel button,#mt-receipt button{background-image:none!important;background-color:#112a38!important;color:#c3fff6!important;border:1px solid #42707f;border-radius:6px;padding:6px 10px;min-height:34px;font:inherit}
    #mt-panel button:disabled{color:#7f929b!important;background:#1b2531!important}
    #mt-panel button[aria-pressed="true"]{color:#06222a!important;background:#7df6e2!important;border-color:#b6fff4}
    #mt-panel{background:linear-gradient(180deg,#0a1222,#080e1c)!important}
    #mt-panel h2{letter-spacing:2px}
    .mt-row strong,.mt-row small{display:block;line-height:1.35}
    .mt-row small{color:#a9c4d6}
    @media(max-height:580px){#overlay:has(#mt-nav:not([hidden])) #titles{position:static} #overlay:has(#mt-nav:not([hidden])){overflow:auto;pointer-events:auto;touch-action:pan-y} #overlay:has(#mt-nav:not([hidden])) #action{position:static;max-height:none} #arena:has(#mt-nav:not([hidden])){touch-action:pan-y}}
    `;
    receipt=node('section');receipt.id='mt-receipt';el('action').insertBefore(receipt,el('go'));receipt.hidden=true;
    nav=node('nav',null,el('action'));nav.id='mt-nav';nav.hidden=true;nav.setAttribute('aria-label','Menu');tabs.forEach((t,i)=>{const b=button(nav,t,()=>open(i));AssetsV3.icon(['shop','achievement','leaderboard','settings'][i],'08_ui',b,20);});const home=button(nav,'BACK',()=>vHome());home.dataset.home='';
    panel=node('section',null,el('arena'));panel.id='mt-panel';panel.hidden=true;panel.setAttribute('aria-label','Menu details');panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();open(-1);}});
    document.addEventListener('click',unlockAudio,{capture:true,once:true});sync(state);
    syncFromCrazy();
  }
  function sync(s){if(!nav)return;const end=s==='won'||s==='lost';if(s!==current&&page>=0)open(-1);current=s;nav.hidden=true;receipt.hidden=!end||!last;bgmSync();}
  function settle(win){if(last)return last;
    const g=typeof Growth==='undefined'?{}:Growth;
    const r={win:!!win,mode:validMode(typeof gameMode==='undefined'?'classic':gameMode),score:num(score),kills:num(kills),wave:num(wave),power:num(power),seconds:num(elapsed),chain:num(bestChain),graze:num(typeof grazeCount==='undefined'?0:grazeCount),loot:num(g.coins),skills:g.skills&&typeof g.skills==='object'?Object.entries(g.skills).filter(([,v])=>v>0).map(([k,v])=>`${k}${v}`).join(', ')||'None':String(g.skills??0)};
    r.bonus=r.win?(r.mode==='trial'?150:100):0;
    r.reward=r.loot+Math.floor(r.score/100)+r.bonus;last=Object.freeze(r);const before=save.medals.length;medal(0);if(r.win)medal(1);if(r.chain>=10)medal(2);if(r.graze>=20)medal(3);save.coins=num(save.coins+r.reward);save.ranks=trimRanks([...save.ranks,r]);persist();sound(win?'win':'lose');
    receipt.replaceChildren();node('strong',`${modes[r.mode]} · ${win?'MISSION COMPLETE':'MISSION FAILED'}　COINS +${r.reward}`,receipt);const grid=node('div',null,receipt);grid.className='mt-stats';const skillCount=typeof g.skills==='object'?Object.entries(g.skills).filter(([,v])=>v>0).length:0;[['SCORE',r.score],['KILLS',r.kills],['WAVE',r.wave],['POWER',r.power],['TIME',r.seconds+' s'],['BEST COMBO',r.chain],['GRAZES',r.graze],['COINS',r.loot],['BONUS',r.bonus],['SKILLS',skillCount||'0'],['BALANCE',save.coins]].forEach(([k,v])=>node('span',`${k} ${v}`,grid));if(save.medals.length>before)node('small','Unlocked: '+save.medals.slice(before).map(i=>medals[i]).join(' / '),receipt);if(!storageOK)node('small','Save unavailable. This run was not saved.',receipt);sync(win?'won':'lost');return last;
  }
  function reset(){last=null;shieldAlpha=0;shieldFlash=0;shieldPrev=-1;if(receipt){receipt.hidden=true;receipt.replaceChildren();}}
  // 双僚机编队素材（透明底），按战机索引预加载，避免切换卡顿。
  const WINGMAN_KEYS = ['star','phantom','thunder','guardian','galaxy'];
  const wingmanImgs = {};
  (function preloadWingman(){
    WINGMAN_KEYS.forEach((k,i)=>{
      const im = new Image();
      im.onload = () => { wingmanImgs[k] = im; };
      im.onerror = () => {};
      im.src = 'ui_assets/wingman/wingman_'+k+'.png';
    });
  })();
  function paintWingman(x,y,size,alpha){
    const k = WINGMAN_KEYS[save.ship] || 'star';
    const im = wingmanImgs[k];
    if(!im || !im.complete || !im.naturalWidth) return false;
    // 编队素材：主机机身纵向贯穿（y62~518/600），僚机在机身两侧偏下。
    // 缩放系数 1.11：让编队素材主机机身高度与原版单机一致（216/256 vs 456/600）。
    const h = size*1.11, w = h * im.naturalWidth / im.naturalHeight;
    // 锚点：主机机身中心（约 48.3% 高度）对齐到战机中心 (x,y)，保证中心点不变、无位置偏移。
    const anchorY = h*0.483;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(im, x - w/2, y - anchorY, w, h);
    ctx.restore();
    return true;
  }
  function paint(x,y,scale){const size=(state==='ready'?100:64)*scale;const fading = typeof escortFade!=='undefined' && escortFade>0;const wingman = (typeof escort!=='undefined' && escort>0 || fading) && state!=='ready';AssetsV3.atlas('thruster',x,y+size*.43,size*.62,phase,true);if(wingman){let a=1;if(fading&&escort<=0){const maxFade=.35;a=Math.max(0,escortFade/maxFade);}paintWingman(x,y,size,a);}else{AssetsV3.draw(AssetsV3.fleets[save.ship],'01_player',x,y,size,size);}}
  // ===== 三级护盾视觉层 =====
  // 素材：512×512 RGBA，中心透明，光环半径约 200px。作为独立特效层渲染，跟随主战机中心。
  const shieldImgs = {};
  (function preloadShield(){
    ['shield_lv1','shield_lv2','shield_lv3'].forEach(id=>{
      const im = new Image();
      im.onload = () => { shieldImgs[id] = im; };
      im.onerror = () => {};
      im.src = 'ui_assets/shield/'+id+'.png';
    });
  })();
  // 动画状态：shieldAlpha 透明度，shieldFlash 受击/升级闪光，shieldPrev 上次护盾等级（检测变化触发闪光）
  let shieldAlpha = 0, shieldFlash = 0, shieldPrev = -1;
  // 当前护盾等级：独立于「命」（hp），靠捡「护盾」道具升级，开局 0 级（无护盾光环）
  function shieldLevel(){
    const v = (typeof shieldLv!=='undefined') ? shieldLv : 0;
    if(!v || v<=0) return 0;
    if(v===1) return 1;
    if(v===2) return 2;
    return 3; // 3 级护盾
  }
  // 每帧调用：根据当前护盾等级更新护盾动画状态（淡入/闪光/降级/淡出）
  function shieldTick(dt){
    const target = shieldLevel();
    if(target !== shieldPrev){
      if(target > shieldPrev){ shieldFlash = Math.max(shieldFlash, 0.5); } // 升级：轻微能量闪光
      shieldPrev = target;
    }
    // 受击：invincible 激活瞬间闪光（在 hurt 里由 runtime 调用 flashShield 更精确，这里做平滑衰减）
    const targetAlpha = target > 0 ? 1 : 0;
    const speed = target > 0 ? 5 : 12; // 激活 0.2s 淡入；耗尽快速淡出
    shieldAlpha += (targetAlpha - shieldAlpha) * Math.min(1, speed*dt);
    if(targetAlpha===0 && shieldAlpha<0.01) shieldAlpha = 0;
    shieldFlash = Math.max(0, shieldFlash - dt*3);
  }
  // 受击时短暂亮度变化（由 runtime 的 hurt() 触发）
  function shieldOnHit(){ shieldFlash = 0.8; }
  // 渲染护盾：独立特效层，位于战机下方（渲染顺序由 runtime 决定）
  function drawShield(x,y){
    const lv = shieldLevel();
    if(lv<=0 && shieldAlpha<=0) return;
    const useLv = lv>0 ? lv : shieldPrev;
    const img = shieldImgs['shield_lv'+(useLv||1)];
    if(!img || !img.complete || !img.naturalWidth) return;
    // 护盾半径 30px（与原版光圈一致）。素材光环半径 200/512，缩放系数让光环半径=30px。
    // 素材直径 512，光环半径 200；渲染直径 D 满足 D/2 * (200/256) = 30 → D ≈ 77。
    const D = 78;
    let a = shieldAlpha;
    if(shieldFlash>0){ a = Math.min(1, a + shieldFlash*0.35); } // 受击/升级闪光提亮
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.drawImage(img, x-D/2, y-D/2, D, D);
    ctx.restore();
  }
  return {init,get ship(){return save.ship;},get coins(){return save.coins;},get shipSpec(){return SHIPS[save.ship]||SHIPS[0];},sound,musicTick,settle,reset,drawShip:paint,drawShield,shieldTick,shieldOnHit,sync,openPage:open,
    shipNames, shipKeys, equipShip, isOwned, ownedList, get fleetCount(){return SHIPS.length;}, get fleet(){return SHIPS;}};
})();
