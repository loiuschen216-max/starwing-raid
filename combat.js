/* 普通脚本；每局重置后调用 reset，主循环累加 elapsed 后调用 tick（秒）。
 * 替换旧编队、敌机移动及开火；hostile 的移动、擦弹、碰撞和回收仍由宿主负责。
 * 击杀顺序：kills++; score += killReward(hit.reward); Combat.dead(hit);
 * dead 可能切屏，之后检查 state。独立血条可读取 Combat.major。
 */
const Combat = (() => {
  'use strict';
  const TAU = 2*Math.PI;
  let enemyPool, bulletPool;
  // 机型、涂装、耐久、半径、巡航速度、射击间隔、轮廓（随半径缩放）。
  const types = [
    ['dart','#66e6ff',2,12,112,2.1,[[0,1],[-.7,-.8],[0,-.45],[.7,-.8]]],
    ['weaver','#79ffa1',3,14,75,2.5,[[0,.85],[-1,.3],[-.7,-.8],[0,-.2],[.7,-.8],[1,.3]]],
    ['lancer','#ffce65',3,15,58,2.8,[[0,1.2],[-.45,.05],[-.5,-1],[0,-.65],[.5,-1],[.45,.05]]],
    ['spinner','#c291ff',4,16,62,3,[[0,-1],[.3,-.3],[1,0],[.3,.3],[0,1],[-.3,.3],[-1,0],[-.3,-.3]]],
    ['hunter','#ff737d',3,15,84,2,[[0,.65],[-1,1],[-.55,-.65],[0,-1],[.55,-.65],[1,1]]],
    ['splitter','#84baff',4,17,66,3.2,[[0,1],[-.88,.1],[-.6,-.82],[0,-.35],[.6,-.82],[.88,.1]]],
    ['bulwark','#ff9753',7,21,45,3.1,[[-.6,.85],[-1,.3],[-.92,-.5],[0,-.88],[.92,-.5],[1,.3],[.6,.85]]],
    ['skater','#ff85ce',3,14,89,2.3,[[-1,-.65],[.3,-.35],[1,.35],[.05,.95],[-.2,.15]]],
    ['carrier','#ff536d',110,41,52,1.45,[[-1,.35],[-.9,-.55],[-.4,-.65],[0,-1],[.4,-.65],[.9,-.55],[1,.35],[.4,.2],[0,1],[-.4,.2]]]
  ];
  let nextWave, eliteAt, eliteSent, major;
  const notice = s => { if(typeof VNotice==='function') VNotice(s); };
  const sound = k => { if(typeof Meta!=='undefined') Meta.sound(k); };
  const clamp = (x,a,b) => Math.max(a,Math.min(x,b));
  function reset(){
    rocks.length=hostile.length=0; wave=0; bossSent=false; major=null;
    enemyPool ??= VBalance.createPool(VBalance.enemyCap);
    bulletPool ??= VBalance.createPool(VBalance.enemyBulletCap);
    enemyPool.sync(rocks); bulletPool.sync(hostile);
    nextWave=0; eliteAt=rand(45,60); eliteSent=false;
  }
  function spawn(id,x,y,elite=false,minion=false){
    const boss=id===8, special=boss||elite;
    if(rocks.length >= VBalance.enemyCap - Number(!special)) return;
    const o=enemyPool.acquire(); if(!o)return;
    const [kind,color,health,size,speed]=types[id];
    const r=size*(elite?1.45:1), hp=health*(elite?4:1)+(boss&&gameMode==='endless'?Math.floor(wave/10)*6:0);
    x=clamp(x,r,W-r);
    const points=Array.from({length:9},(_,i)=>{
      const a=i*TAU/9, d=r*(.56+.16*Math.cos(i*3+id));
      return [d*Math.cos(a),d*Math.sin(a)];
    });
    Object.assign(o,{id,kind,color,x,y,base:x,hp,maxHp:hp,r,heavy:elite||id===6||boss,boss,elite,minion,
      reward:boss?3000:elite?750:id===6?350:100,points,angle:0,speed,age:0,seed:rand(0,TAU),cool:rand(.8,1.6),phase:1,escort:4,volley:0});
    rocks.push(o);
    if(special){ major=o; notice(boss?'MOTHERSHIP APPROACHING · PHASE 1':'ELITE APPROACHING'); sound('alert'); }
    if(boss) bossSent=true;
    return o;
  }
  function schedule(){
    const endless=gameMode==='endless';
    if(bossSent) return;
    if(!endless && elapsed>=VBalance.bossTime){spawn(8,W/2,-45);return;}
    if(!endless && !eliteSent && elapsed>=eliteAt){eliteSent=!!spawn(6,W/2,-24,true);}
    if(elapsed<nextWave) return;
    wave++; nextWave=elapsed+3.4;
    if(endless && wave%10===0){spawn(8,W/2,-45);return;}
    if(endless && wave%5===0) spawn(6,W/2,-24,true);
    for(let i=0;i<3;i++) spawn(((wave-1)*3+i)%8,W*(i+1)/4+rand(-18,18),-18-i*10);
  }
  function fire(o){
    const aim=Math.atan2(ship.x-o.x,ship.y-o.y), n=o.volley++;
    function shot(a,v){
      if(hostile.length>=VBalance.enemyBulletCap)return;
      const b=bulletPool.acquire(); if(!b)return;
      const rate=(typeof Growth==='undefined'?1:Growth.bulletScale)*(typeof slowTime!=='undefined'&&slowTime>0?0.55:1); b.x=o.x; b.y=o.y+o.r*.6; b.vx=v*Math.sin(a)*rate; b.vy=v*Math.cos(a)*rate; b.color=o.color; b.asset=o.id===2?'enemy_dart':o.boss&&o.phase>=2||o.id===3?'enemy_orb_purple':o.id===6||o.id===7?'enemy_orb_amber':'enemy_orb_red';
      hostile.push(b);
    }
    if(o.boss){
      const count=[0,3,5,7][o.phase];
      for(let i=0;i<count;i++) shot(aim+(i-(count-1)/2)*.2,128+12*o.phase);
      if(o.phase===3 && n%2===0) for(let i=0;i<12;i++) shot(n*.17+i*TAU/12,104);
    } else if(o.id===3){for(let i=0;i<5;i++) shot(o.age+i*TAU/5,106);}
    else if(o.id===6||o.id===1||o.id===7){for(const d of (o.id===6?[-.35,0,.35]:o.id===7?[-.4,-.2,0,.2,.4]:[-.14,.14])) shot(aim+d,138);}
    else shot(o.id===0?0:o.id===7?.45*Math.sin(o.age):aim,o.id===2?225:150);
  }
  function move(o,dt){
    const t=o.age+=dt, s=t+o.seed;
    if(o.boss){
      const p=o.hp<=o.maxHp/3?3:o.hp<=2*o.maxHp/3?2:1;
      if(p!==o.phase){o.phase=p;notice('MOTHERSHIP · PHASE '+p);burst(o.x,o.y,16);AssetsV3.emit('boss_burst',o.x,o.y,145);sound('alert');}
      o.y=Math.min(H*.2,o.y+o.speed*dt); o.x=W/2+(W/2-o.r)*.68*Math.sin(.85*t);
      o.escort-=dt;
      if(p>=2&&o.escort<=0){o.escort=p===3?3.5:5;
        for(const side of [-1,1]) if(rocks.filter(e=>e.minion&&e.hp>0).length<4) spawn(p===2?0:4,o.x+side*o.r,o.y,false,true);
      }
    }else{
      o.y+=dt*o.speed*(o.id===2&&o.y>H*.53?2.8:1);
      switch(o.id){
        case 1:o.x=o.base+52*Math.sin(s*2.6);break;
        case 2:o.x=o.base;break;
        case 3:o.x=o.base+26*Math.cos(s*2);o.angle=t*2;break;
        case 4:o.x+=clamp(ship.x-o.x,-57,57)*dt;break;
        case 5:o.x=o.base+24*Math.sin(s);break;
        case 6:o.x=o.base+12*Math.sin(s*.7);break;
        case 7:o.x=o.base+82*Math.asin(Math.sin(s*1.8));break;
        default:o.x=o.base+9*Math.sin(s*3);
      }
      o.x=clamp(o.x,o.r,W-o.r);
    }
    o.cool-=dt;
    if(o.cool<=0 && o.y>=o.r && o.y<ship.y-15){fire(o);o.cool=types[o.id][5]*(o.boss?1-.18*(o.phase-1):o.elite?.62:1);}
  }
  function tick(dt){
    if(state!=='play'||!(dt>0)) return;
    for(let i=rocks.length-1;i>=0;i--) if(rocks[i].hp<=0||rocks[i].y>H+rocks[i].r){
      if(rocks[i]===major) major=null; rocks.splice(i,1);
    }
    if(major&&!rocks.includes(major)) major=null;
    enemyPool.sync(rocks); bulletPool.sync(hostile);
    schedule();
    const count=rocks.length;
    for(let i=0;i<count;i++){
      const o=rocks[i];move(o,dt);
      if(Math.hypot(o.x-ship.x,o.y-ship.y)<o.r+8){hurt();if(state!=='play')return;}
    }
  }
  function dead(o){
    if(o.hp>0||o.resolved) return;
    o.resolved=true;burst(o.x,o.y,o.boss?48:o.heavy?26:14);AssetsV3.emit(o.boss?'boss_burst':'impact',o.x,o.y,o.boss?190:o.r*4);
    if(major===o) major=null;
    if(o.id===5) for(const side of [-1,1]) spawn(0,o.x+side*o.r,o.y);
    if(o.boss){sound('bossDown');
      if(gameMode==='endless'){bossSent=false;nextWave=elapsed+2;notice('MOTHERSHIP DOWN · NEXT WAVE');}
      else screen('won');
    }else if(o.elite){notice('ELITE DOWN');sound('reward');}
  }
  function draw(o){
    if(o.hp<=0)return;
    // 敌机素材已经朝下；旋转尾焰而不是把机头再次翻转。
    const size=o.boss?o.r*3.4:o.r/.26;
    ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.angle);
    ctx.save();ctx.translate(0,-(o.boss?size*300/512:size)*.4);ctx.rotate(Math.PI);AssetsV3.atlas('thruster',0,0,o.boss?48:size*.55,o.age,true);ctx.restore();
    AssetsV3.draw(o.boss?'mothership_phase_'+o.phase:o.elite?'elite':AssetsV3.enemies[o.id],o.boss?'03_boss':'02_enemy',0,0,size,size);
    if(o.elite){ctx.strokeStyle=o.color;ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,o.r*1.25,o.age,o.age+Math.PI*1.5);ctx.stroke();}
    ctx.restore();
  }
  return Object.freeze({reset,tick,dead,draw,get major(){return major&&major.hp>0&&rocks.includes(major)?major:null;}});
})();
