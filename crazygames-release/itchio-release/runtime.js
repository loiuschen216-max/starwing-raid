'use strict';
const modeNames={classic:'CLASSIC',trial:'ACE TRIAL',endless:'ENDLESS'};
let gameMode='classic',score=0,kills=0,wave=0,fireTimer=0,bossSent=false,power=1;
const shots=[],hostile=[],drops=[];
let charge=0,grazeCount=0,noticeUntil=0,autoPulseTimer=12,slowTime=0;
const particlePool=VBalance.createPool(VBalance.particleCap);
function element(tag,id,parent){const n=document.createElement(tag);n.id=id;parent.append(n);return n;}
const arena=el('arena'),pulse=element('button','pulse',arena),stats=element('div','stats',arena),notice=element('div','notice',arena);
const combatHud=element('section','combat-hud',arena);
combatHud.setAttribute('aria-label','Flight status');
const scoreHud=element('div','score-hud',combatHud);
const liveScore=element('strong','live-score',scoreHud),liveCombo=element('span','live-combo',scoreHud);
combatHud.append(el('header'),scoreHud,notice);
const bottomHud=element('section','combat-bottom',arena);
bottomHud.setAttribute('aria-label','Progress and equipment');
bottomHud.append(stats,el('footer'));
const MODES=[['classic','CLASSIC'],['trial','ACE TRIAL'],['endless','ENDLESS']];
// 主菜单模式卡片（HTML 层），绑定真实点击事件
const modeCards=[...document.querySelectorAll('#menu .mode-card')];
function paintModes(){for(const b of modeCards)b.classList.toggle('selected',b.dataset.mode===gameMode);}

// ===== 主界面：模式背景（Layer 1）+ 战机展示（Layer 3） =====
const MODE_BG = {classic:'ui_assets/modes/classic_background.png', trial:'ui_assets/modes/ace_trial_background.png', endless:'ui_assets/modes/endless_background.png'};
const menuEl = el('menu');
const menuBg = el('menu-bg');
// 双背景层做 0.3s 交叉淡入淡出
const bgA = menuBg, bgB = document.createElement('div');
bgB.id = 'menu-bg-l2'; bgB.className = 'l2';
bgB.style.cssText = 'position:absolute;inset:0;background-size:cover;background-position:center;opacity:0;transform:scale(1.02);transition:opacity .3s ease;pointer-events:none';
menuEl.insertBefore(bgB, el('menu-content'));
let bgShowA = true, bgTimer = null, bgSwitching = false;
function preloadModeBg(){ // 预加载三张背景，避免切换闪屏
  for(const m in MODE_BG){ const im = new Image(); im.src = MODE_BG[m]; }
}
preloadModeBg();
function setModeBackground(mode, instant){
  const url = MODE_BG[mode] || MODE_BG.classic;
  menuEl.dataset.mode = mode;
  if(instant){ bgA.style.backgroundImage = `url('${url}')`; bgB.style.opacity = '0'; bgShowA = true; return; }
  // 交叉淡入淡出：新背景先铺到非活动层，再淡入
  const to = bgShowA ? bgB : bgA, from = bgShowA ? bgA : bgB;
  to.style.backgroundImage = `url('${url}')`;
  to.style.opacity = '1';
  from.style.opacity = '0';
  bgShowA = !bgShowA;
}
// 战机展示：独立于背景（Layer 3），淡入淡出切换，未购买不可装备
const shipImg = el('ship-img');
const shipStage = el('ship-stage');
const shipDots = el('ship-dots');
const shipCards = el('ship-cards');
const shipArrowPrev = document.querySelector('.ship-arrow.prev');
const shipArrowNext = document.querySelector('.ship-arrow.next');
const shipNameEl = el('ship-name');
const shipStateEl = el('ship-state');
const shipStateTxt = el('ship-state-txt');
let shipFading = false;
function buildShipDots(){
  const count = (typeof Meta !== 'undefined' && Meta.fleetCount) ? Meta.fleetCount : 5;
  shipDots.replaceChildren();
  for(let i=0;i<count;i++){ const d = document.createElement('i'); d.dataset.idx = i; shipDots.append(d); }
  paintShipDots();
}
function paintShipDots(){
  const cur = typeof Meta !== 'undefined' ? Meta.ship : 0;
  [...shipDots.children].forEach((d,i)=>d.classList.toggle('on', i===cur));
}
function paintShipDisplay(fade){
  const cur = (typeof Meta !== 'undefined' && Meta.ship != null) ? Meta.ship : 0;
  const key = (typeof Meta !== 'undefined' && Meta.shipKeys) ? Meta.shipKeys[cur] : ['star','phantom','thunder','guardian','galaxy'][cur];
  const url = 'ui_assets/fleet/' + key + '.png';
  const apply = () => { shipImg.src = url; shipImg.classList.remove('fading'); shipFading = false; };
  if(fade && shipImg.src !== url && !shipFading){
    shipFading = true;
    shipImg.classList.add('fading');
    setTimeout(apply, 220);
  } else if(shipImg.src !== url){
    apply();
  }
  shipImg.alt = (typeof Meta !== 'undefined' && Meta.shipNames) ? Meta.shipNames[cur] : 'Starfighter';
  paintShipDots();
}
function refreshMenuShip(fade){ paintShipDisplay(fade); }

// ===== 五战机卡片槽 + 名称牌 + 状态标签 + 箭头显隐 =====
function buildShipCards(){
  const count = (typeof Meta !== 'undefined' && Meta.fleetCount) ? Meta.fleetCount : 5;
  shipCards.replaceChildren();
  for(let i=0;i<count;i++){
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'ship-card';
    card.dataset.idx = i;
    const key = (typeof Meta !== 'undefined' && Meta.shipKeys) ? Meta.shipKeys[i] : ['star','phantom','thunder','guardian','galaxy'][i];
    const name = (typeof Meta !== 'undefined' && Meta.shipNames) ? Meta.shipNames[i] : 'Ship';
    card.setAttribute('aria-label', name);
    const img = document.createElement('img');
    img.className = 'thumb';
    img.src = 'ui_assets/fleet/' + key + '.png';
    img.alt = name;
    // 勾选标识（已购买）
    const check = document.createElement('span');
    check.className = 'check';
    check.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#06250f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>';
    // 锁定标识（未购买）
    const lock = document.createElement('span');
    lock.className = 'lock';
    lock.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#9fc0dc" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
    card.append(img, check, lock);
    card.onclick = () => onShipCardClick(i);
    shipCards.append(card);
  }
  paintShipCards();
}
function paintShipCards(){
  const cur = (typeof Meta !== 'undefined' && Meta.ship != null) ? Meta.ship : 0;
  [...shipCards.children].forEach((card, i) => {
    const owned = (typeof Meta !== 'undefined') ? Meta.isOwned(i) : (i === 0);
    card.classList.toggle('owned', owned);
    card.classList.toggle('locked', !owned);
    card.classList.toggle('active', i === cur);
  });
}
function onShipCardClick(i){
  if(typeof Meta === 'undefined') return;
  if(state !== 'ready') return;
  if(Meta.isOwned(i)){
    // 已购买：直接切换中央展示战机
    if(Meta.ship !== i){ Meta.equipShip(i); Meta.sound('coin'); }
  } else {
    // 未购买：打开机库购买界面（HANGAR 页面）
    Meta.openPage(0);
  }
  paintShipUI();
}
// 刷新名称牌 + 状态标签
function paintShipNameplate(){
  const cur = (typeof Meta !== 'undefined' && Meta.ship != null) ? Meta.ship : 0;
  const name = (typeof Meta !== 'undefined' && Meta.shipNames) ? Meta.shipNames[cur] : 'STARWING';
  shipNameEl.textContent = name;
  const owned = (typeof Meta !== 'undefined') ? Meta.isOwned(cur) : (cur === 0);
  if(owned){
    shipStateEl.classList.remove('locked');
    shipStateTxt.textContent = 'OWNED';
  } else {
    shipStateEl.classList.add('locked');
    const price = (typeof Meta !== 'undefined' && Meta.fleet) ? Meta.fleet[cur][1] : '';
    shipStateTxt.textContent = price ? (price + ' COINS') : 'LOCKED';
  }
}
// 刷新左右切换按钮显隐：仅拥有 ≥2 架时显示
function paintShipArrows(){
  const owned = (typeof Meta !== 'undefined') ? Meta.ownedList() : [0];
  const show = owned.length >= 2;
  shipArrowPrev.hidden = !show;
  shipArrowNext.hidden = !show;
}
// 统一刷新战机相关 UI（展示图 + 名称牌 + 卡片 + 箭头 + 圆点）
function paintShipUI(){
  paintShipDisplay(true);
  paintShipNameplate();
  paintShipCards();
  paintShipArrows();
}
const statsText=element('span','statstext',stats);const xpbar=element('div','xpbar',stats),xpfill=element('i','xpfill',xpbar);xpbar.style.cssText='height:8px;margin-top:4px;border-radius:4px;background:#1c3a5a;border:1px solid rgba(126,253,224,.25);overflow:hidden;box-shadow:inset 0 0 4px rgba(0,0,0,.5)';xpfill.style.cssText='display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,#4ef0ff,#7ec9ff)';
const label=(id,text)=>{const n=el(id);if(n.textContent!==text)n.textContent=text;};
function VNotice(text){if(/^(LEVEL|MAX|Unlocked:|Upgraded:|Supply:)/.test(text)){notice.textContent=text;noticeUntil=elapsed+1.6;}}
function burst(x,y,count){for(let i=0;i<count;i++){const p=particlePool.acquire();if(!p)break;sparks.push(Object.assign(p,{x,y,dx:rand(-150,150),dy:rand(-150,150),life:rand(.13,.5)}));}}
function hurt(){if(state!=='play'||invincible>0)return;if(Growth.guard>0){Growth.guard--;}else if(shieldLv>0){shieldLv--;}else hp--;AssetsV3.emit('shield',ship.x,ship.y,85);Meta.shieldOnHit();invincible=Growth.hurtTime;impact=.38;burst(ship.x,ship.y,24);Meta.sound('hit');if(hp<=0)setGameState('lost');}
function pulseHud(){pulse.hidden=state!=='play';pulse.disabled=charge<100;pulse.classList.toggle('charged',charge>=100);pulse.style.setProperty('--pulse-pct',charge+'%');if(!pulse.dataset.built){pulse.dataset.built='1';const hex=document.createElement('span'),ring=document.createElement('span'),txt=document.createElement('span');hex.className='hex';ring.className='ring';txt.className='txt';txt.id='pulse-txt';pulse.append(hex,ring,txt);}const t=el('pulse-txt');if(t){t.hidden=charge>=100;t.textContent=charge>=100?'READY':'PULSE '+charge+'%';}}
function discharge(){
  if(state!=='play'||charge<100)return;
  const R=Math.min(W,H)*1.8;
  AssetsV3.emit('pulse',ship.x,ship.y,R);
  charge=0;
  EmpVfx.fire(ship.x,ship.y);
  for(const b of hostile)burst(b.x,b.y,3);
  hostile.length=0;
  // 歼灭范围内所有敌人（boss 除外，boss 不参与一击歼灭）
  for(const o of rocks){
    if(o.hp<=0||o.resolved)continue;
    if(o.boss)continue;
    const d=Math.hypot(o.x-ship.x,o.y-ship.y);
    if(d<=R+o.r){
      kills++;
      score+=killReward(o.reward);
      o.hp=0;
      Growth.loot(o);
      Combat.dead(o);
    }
  }
  invincible=Math.max(invincible,.65+.35*(Growth.skills['Pulse Echo']||0));
  if(Meta.ship===4)slowTime=Math.max(slowTime,1);
  Meta.sound('pulse');
  pulseHud();
}
function hud(){const playing=state==='play'||state==='skill';scoreHud.hidden=!playing;if(playing){liveScore.textContent=score.toLocaleString('en-US')+' PTS';const active=chain>1&&elapsed<chainUntil;liveCombo.textContent=active?chain+' COMBO':'COMBO —';liveCombo.classList.toggle('active',active);}if(state==='ready'){const v=el('menu-coins-val');if(v&&+v.textContent!==Meta.coins)v.textContent=Meta.coins;}const t=Math.floor(elapsed);label('clock',String(t/60|0).padStart(2,'0')+':'+String(t%60).padStart(2,'0'));const life=el('life');while(life.children.length<Growth.maxHp)life.append(document.createElement('i'));while(life.children.length>Growth.maxHp)life.lastChild.remove();[...life.children].forEach((n,i)=>n.classList.toggle('off',i>=hp));life.setAttribute('aria-label',`Lives ${hp}/${Growth.maxHp}`);stats.hidden=!playing;notice.hidden=!playing||elapsed>=noticeUntil;if(playing){label('statstext',`${modeNames[gameMode]} · WAVE ${wave}　Lv.${Growth.level}　XP ${Growth.xp}/${Growth.need}`);label('status',`POWER ${power}　SHIELD ${shieldLv}　BARRIER ${Growth.guard}　COINS ${Growth.coins}`);}el('progress').style.width=(gameMode==='endless'?0:Math.min(100,100*elapsed/VBalance.bossTime))+'%';xpfill.style.width=Math.min(100,100*Growth.xp/Growth.need)+'%';paintModes();pulseHud();AssetsV3.skillHud();}
function clearInput(){keys.clear();if(drag&&canvas.hasPointerCapture(drag.id))canvas.releasePointerCapture(drag.id);drag=null;}
function syncState(){clearInput();const menu=!['play','skill'].includes(state);el('overlay').hidden=!menu||state==='ready'||state==='paused';el('menu').hidden=state!=='ready';el('header').hidden=state!=='play';el('pause').hidden=state!=='play';el('footer').hidden=state!=='play';el('home').hidden=!['won','lost'].includes(state);el('pause-ui').hidden=state!=='paused';if(state==='ready'){const v=el('menu-coins-val');if(v)v.textContent=Meta.coins;setModeBackground(gameMode,true);refreshMenuShip(false);paintShipNameplate();paintShipCards();paintShipArrows();}if(state==='paused'){const pm=el('pause-mode');if(pm)pm.textContent=modeNames[gameMode]+' / FRONTIER';}paintModes();Meta.sync(state);hud();}
// CrazyGames SDK 玩法事件：进入/恢复玩法触发 start，离开玩法触发 stop（避免重复触发）
let cgInGameplay = false;
function cgSyncGameplay(isPlaying){
  if(typeof CrazyBridge === 'undefined') return;
  if(isPlaying && !cgInGameplay){ cgInGameplay = true; CrazyBridge.gameplayStart(); }
  else if(!isPlaying && cgInGameplay){ cgInGameplay = false; CrazyBridge.gameplayStop(); }
}
function setGameState(next){state=next;previous=performance.now();if(next==='won'||next==='lost')Meta.settle(next==='won');const copy={ready:['STARWING RAID','READY',gameMode==='trial'?'Slip through the energy walls and collect beacons.':gameMode==='endless'?'Every 10 waves, a mothership arrives. Destroy it and keep going.':'Defeat the mothership that arrives at '+VBalance.bossTime+' seconds.','LAUNCH'],paused:['FLIGHT SUSPENDED','ON HOLD','Battle and skill timers are frozen.','RESUME'],won:['SECTOR CLEAR','MISSION COMPLETE','Mothership destroyed.','FLY AGAIN'],lost:['SIGNAL LOST','MISSION FAILED','All lives lost.','FLY AGAIN']}[next];if(copy){['title','subtitle','hint','go'].forEach((id,i)=>label(id,copy[i]));label('tag',modeNames[gameMode]+' / FRONTIER');label('status',next==='ready'?('COINS '+Meta.coins):copy[0]);}cgSyncGameplay(next==='play');if(next==='won'||next==='lost'){paintRevive();tryMidgameAd();}syncState();}
// Combat 使用旧入口；词法别名不会改写浏览器的 window.screen。
const screen=setGameState;
function resetRun(){AssetsV3.reset();EmpVfx.reset();warn=0;elapsed=score=kills=fireTimer=invincible=impact=charge=grazeCount=noticeUntil=slowTime=0;autoPulseTimer=12;shots.length=sparks.length=0;particlePool.sync(sparks);ship.x=W/2;ship.y=H*.74;resetExtras();Meta.reset();Growth.reset();Combat.reset();if(gameMode==='trial')TrialV2.reset();}
function vHome(){resetRun();setGameState('ready');}
el('go').onclick=()=>{if(state!=='paused')resetRun();setGameState('play');};el('home').onclick=()=>{vHome();};pulse.onclick=discharge;

// ===== CrazyGames 广告：插屏（结算后自然间隔）+ 激励视频（复活，玩家主动触发） =====
// Basic Launch 下 CrazyBridge.isAdsEnabled() 为 false，广告按钮隐藏、请求直接走 adError 回调，不影响游戏流程。
let adCooldownUntil = 0; // 插屏广告冷却（避免连续触发）
function tryMidgameAd(){
  if(typeof CrazyBridge === 'undefined') return;
  if(!CrazyBridge.isAdsEnabled()) return;
  const now = performance.now();
  if(now < adCooldownUntil) return;      // 3 分钟冷却
  adCooldownUntil = now + 180000;
  // 结算画面属于自然游戏间隔，符合官方广告规范
  CrazyBridge.requestMidgame({
    adStarted: () => {},
    adFinished: () => {},
    adError: () => {}
  });
}
// 激励视频复活：仅失败结算且 Full Launch 环境显示入口
function paintRevive(){
  const btn = el('revive');
  if(!btn) return;
  const allow = state === 'lost' && typeof CrazyBridge !== 'undefined' && CrazyBridge.isAdsEnabled();
  btn.hidden = !allow;
}
el('revive').onclick = () => {
  if(state !== 'lost') return;
  if(typeof CrazyBridge === 'undefined') return;
  CrazyBridge.requestRewarded({
    adStarted: () => {},
    adFinished: () => {
      // 观看完成：复活（回满护盾与 1 条命），继续当前局
      hp = 3; shieldLv = 0;
      if(typeof Meta !== 'undefined') Meta.shieldOnHit();
      setGameState('play');
    },
    adError: () => {
      // 广告失败/无填充/被拦截：不卡死，玩家可正常重开
    }
  });
};
// 无边框悬浮暂停：RESUME → 继续；MENU → 返回菜单
function pauseResume(){ if(state==='paused') setGameState('play'); }
el('pause-resume').onclick = pauseResume;
el('pause-menu').onclick = () => { if(state==='paused') vHome(); };
// 主菜单：模式卡选择 → 切换背景 + 主题色，不改变战机
for(const c of modeCards)c.onclick=()=>{if(state!=='ready')return;const m=c.dataset.mode;if(m===gameMode)return;gameMode=m;paintModes();setModeBackground(gameMode);Meta.sound('click');};
// 主菜单：战机切换箭头（只能切已购买战机）
function stepShip(dir){
  if(typeof Meta === 'undefined') return;
  const owned = Meta.ownedList();
  if(owned.length <= 1) return;
  const cur = Meta.ship;
  const ci = owned.indexOf(cur);
  const ni = (ci + dir + owned.length) % owned.length;
  const next = owned[ni];
  if(next !== cur){ Meta.equipShip(next); paintShipUI(); Meta.sound('coin'); }
}
shipArrowPrev.onclick = () => stepShip(-1);
shipArrowNext.onclick = () => stepShip(1);
// 主菜单：PLAY 按钮
el('play-btn').onclick=()=>{if(state!=='ready')return;resetRun();setGameState('play');};
// 主菜单：底部导航（打开 meta 面板）
document.querySelectorAll('#menu-nav button').forEach(b=>{b.onclick=()=>{Meta.openPage(Number(b.dataset.page));};});
// 主菜单：右上设置按钮 → 设置页
el('menu-settings').onclick=()=>{Meta.openPage(3);};
function suspend(){if(state==='play')setGameState('paused');}
el('pause').onclick=suspend;window.addEventListener('blur',suspend);document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
const moves={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};
window.addEventListener('keydown',e=>{if(state==='paused'&&e.code==='Escape'&&!e.repeat){setGameState('play');return;}if(state!=='play')return;if(e.code in moves){e.preventDefault();keys.add(e.code);}else if(e.code==='Escape'&&!e.repeat)suspend();else if(e.code==='Space'){e.preventDefault();if(!e.repeat)discharge();}});window.addEventListener('keyup',e=>keys.delete(e.code));
function bottomLimit(){const bh=bottomHud&&!bottomHud.hidden?bottomHud.getBoundingClientRect().height:0;const px=W/canvas.clientWidth;return H-(bh*px+18);}
function boundShip(){ship.x=clamp(ship.x,18,W-18);ship.y=clamp(ship.y,H*.13+18,bottomLimit());}
canvas.onpointerdown=e=>{if(state!=='play'||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};canvas.onpointermove=e=>{if(state!=='play'||drag?.id!==e.pointerId)return;const f=W/canvas.clientWidth;ship.x+=(e.clientX-drag.x)*f;ship.y+=(e.clientY-drag.y)*f;drag.x=e.clientX;drag.y=e.clientY;boundShip();};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null;};
function update(dt){
  Growth.tick(dt);if(state!=='play')return;
  AssetsV3.tick(dt);elapsed+=dt;phase+=dt;invincible=Math.max(0,invincible-dt);impact=Math.max(0,impact-dt);slowTime=Math.max(0,slowTime-dt);Meta.shieldTick(dt);EmpVfx.tick(dt);
  if(Meta.ship===2&&state==='play'){autoPulseTimer-=dt;if(autoPulseTimer<=0){autoPulseTimer=12;for(const b of hostile)burst(b.x,b.y,2);hostile.length=0;AssetsV3.emit('pulse',ship.x,ship.y,Math.min(W,H)*.9);EmpVfx.fire(ship.x,ship.y);Meta.sound('pulse');}}
  const dx=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')),dy=Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'));const speed=250*Meta.shipSpec.speed*dt/Math.max(1,Math.hypot(dx,dy));ship.x+=dx*speed;ship.y+=dy*speed;boundShip();
  Combat.tick(dt);if(Combat.major?.boss&&warn<=0)warn=2.4;warn=Math.max(0,warn-dt);if(state!=='play')return;advanceExtras(dt);if(state!=='play')return;if(gameMode==='trial'){TrialV2.tick(dt);if(state!=='play')return;}
  fireTimer-=dt;if(fireTimer<=0){fireTimer+=Growth.fire();Meta.sound('shoot',{power:Growth.lanes});}if(shots.length>VBalance.shotCap)shots.length=VBalance.shotCap;
  for(let i=shots.length-1;i>=0;i--){const s=shots[i];s.x+=s.vx*dt;s.y-=520*dt;const hit=rocks.find(o=>o.hp>0&&Math.hypot(o.x-s.x,o.y-s.y)<o.r+4);if(hit||s.y< -15||s.x< -10||s.x>W+10)shots.splice(i,1);if(!hit)continue;hit.hp-=s.dmg??1;burst(s.x,s.y,3);if(hit.hp<=0){kills++;score+=killReward(hit.reward);charge=Math.min(100,charge+3);Growth.loot(hit);Combat.dead(hit);if(state!=='play')return;}}
  for(let i=hostile.length-1;i>=0;i--){const b=hostile[i];b.x+=b.vx*dt;b.y+=b.vy*dt;const d=Math.hypot(ship.x-b.x,ship.y-b.y);if(d<11){hostile.splice(i,1);hurt();if(state!=='play')return;}else if(b.y< -50||b.y>H+12||b.x< -10||b.x>W+10)hostile.splice(i,1);else if(!invincible&&!b.grazed&&d<31*Meta.shipSpec.graze){b.grazed=true;grazeCount++;charge=Math.min(100,charge+Math.round(Growth.grazeCharge*(Meta.ship===4?1.25:1)*(Meta.ship===1?1.1:1)));score+=25;AssetsV3.emit('graze',ship.x,ship.y,64);}}
  for(let i=sparks.length-1;i>=0;i--){const p=sparks[i];p.x+=p.dx*dt;p.y+=p.dy*dt;p.life-=dt;if(p.life<=0){sparks.splice(i,1);particlePool.release(p);}}
  Meta.musicTick(dt,Combat.major?.boss?Combat.major.phase:0);
}
function render(){ctx.clearRect(0,0,W,H);if(state==='ready'){ctx.fillStyle='#06091a';ctx.fillRect(0,0,W,H);return;}ctx.save();if(impact)ctx.translate(Math.sin(phase*120)*impact*9,Math.cos(phase*90)*impact*9);drawOrbit();drawExtras();if(gameMode==='trial')TrialV2.draw();rocks.forEach(Combat.draw);Growth.draw();for(const s of shots)AssetsV3.draw(s.asset||(Meta.ship===4?'player_bolt_purple':s.dmg>=2||Meta.ship===2?'player_bolt_gold':'player_bolt'),'06_projectile',s.x,s.y-3,6,18);for(const b of hostile)AssetsV3.draw(b.asset||'enemy_orb_red','06_projectile',b.x,b.y,b.asset==='enemy_dart'?10:13,b.asset==='enemy_dart'?20:13,b.asset==='enemy_dart'?Math.atan2(-b.vx,b.vy):0);Meta.drawShield(ship.x,ship.y);if(hp>0)Meta.drawShip(ship.x,ship.y,.95);EmpVfx.render();ctx.strokeStyle='#ffcb86';for(const p of sparks){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.dx*.035,p.y-p.dy*.035);ctx.stroke();}if(warn>0){const a=Math.abs(Math.sin(phase*7))*.85+.15;ctx.save();ctx.globalAlpha=a;ctx.textAlign='center';ctx.shadowColor='#000';ctx.shadowBlur=8;ctx.fillStyle='#ff6f86';ctx.font='bold 26px system-ui';ctx.fillText('W A R N I N G',W*.5,H*.34);ctx.fillStyle='#ffd6dd';ctx.font='bold 12px system-ui';ctx.fillText('MOTHERSHIP APPROACHING',W*.5,H*.34+20);ctx.restore();}const major=Combat.major;if(major){ctx.fillStyle='#452945';ctx.fillRect(28,H*.18,W-56,5);ctx.fillStyle=major.color;ctx.fillRect(28,H*.18,(W-56)*major.hp/major.maxHp,5);ctx.textAlign='left';ctx.font='12px sans-serif';ctx.fillStyle='#ffc9d4';ctx.fillText(major.boss?'MOTHERSHIP · PHASE '+major.phase:'ELITE',28,H*.18+17);}ctx.restore();}
let lastState='ready',warn=0,lastShip=-1,lastOwnedCount=0;
function frame(now){const dt=clamp((now-previous)/1000,0,.08);previous=now;if(lastState!==state)syncState();if(state==='ready'){phase+=dt;if(typeof Meta!=='undefined'){const oc=Meta.ownedList().length;if(Meta.ship!==lastShip||oc!==lastOwnedCount){lastShip=Meta.ship;lastOwnedCount=oc;paintShipUI();}}}for(let rest=dt;rest>0&&state==='play';){const step=Math.min(rest,1/60);update(step);rest-=step;}if(lastState!==state)syncState();lastState=state;hud();render();requestAnimationFrame(frame);}
arena.addEventListener('click',e=>{if(e.target.closest('dialog')&&state==='play'){syncState();lastState=state;}});
document.title='STARWING RAID';
// CrazyGames SDK：开始加载 → 初始化 SDK → 资源就绪后 loadingStop（全程不阻塞游戏启动）
if(typeof CrazyBridge !== 'undefined'){ CrazyBridge.loadingStart(); }
Meta.init();buildShipDots();buildShipCards();setModeBackground(gameMode,true);refreshMenuShip(false);paintShipNameplate();paintShipCards();paintShipArrows();vHome();requestAnimationFrame(frame);
// 资源加载完成：上报 loadingStop 并完成 SDK 初始化
Promise.resolve(AssetsV3.ready).then(()=>{
  if(typeof CrazyBridge !== 'undefined'){
    CrazyBridge.init().then(()=>{ CrazyBridge.loadingStop(); });
  }
}).catch(()=>{});
