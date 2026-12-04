'use strict';
/* 录制"高手刷怪 + 脉冲清屏"表演视频帧（竖版）。 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9362;
const OUT = process.argv[2] || path.join(__dirname, 'marketing', 'frames_portrait');
const DURATION = 14;
const FPS = 12;
const W = 500, H = 750;

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless','--disable-gpu','--no-sandbox','--hide-scrollbars',
  '--remote-debugging-port='+PORT, '--user-data-dir=C:/Users/Administrator/AppData/Local/Temp/.cdp-showcase2-'+Date.now(),
  '--window-size='+W+','+H, '--force-device-scale-factor=1',
  'http://127.0.0.1:8080/starwing.html?v=101'
], { stdio: 'ignore' });

const sleep = ms => new Promise(r=>setTimeout(r,ms));
async function getWsUrl(){ for(let i=0;i<40;i++){ try{ const r=await fetch('http://127.0.0.1:'+PORT+'/json'); const l=await r.json(); const p=l.find(t=>t.type==='page'); if(p)return p.webSocketDebuggerUrl; }catch(e){} await sleep(400);} return null; }

async function main(){
  const ws = new WebSocket(await getWsUrl());
  let id=0; const pend=new Map();
  ws.addEventListener('message',ev=>{const m=JSON.parse(ev.data); if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id);}});
  await new Promise(r=>ws.addEventListener('open',r));
  const send=(method,params={})=>new Promise(res=>{const i=++id;pend.set(i,res);ws.send(JSON.stringify({id:i,method,params}));});
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result&&r.result.result?r.result.result.value:undefined;};
  await send('Runtime.enable'); await send('Page.enable'); await sleep(3000);
  // 强制竖屏视口，确保截图是精确的 500x750（2:3）
  await send('Emulation.setDeviceMetricsOverride',{width:500,height:750,deviceScaleFactor:1,mobile:true,screenWidth:500,screenHeight:750,screenOrientation:{type:'portraitPrimary',angle:0}});
  await sleep(500);

  await ev('setGameState("play")');
  await sleep(300);

  const totalFrames = DURATION * FPS;
  const startTime = Date.now();
  let lastPulse = -10;  // 上次脉冲时间

  for(let i=0; i<totalFrames; i++){
    const t = i / FPS;

    // === 高手走位 ===
    const shipX = W/2 + Math.sin(t*2.0)*W*0.30 + Math.sin(t*5.1)*W*0.05;
    const shipY = H*0.70 + Math.sin(t*1.4)*H*0.04;

    // === 每帧逻辑：持续刷怪（推进 wave）+ 周期性脉冲清屏 ===
    let logic = '';
    // 脉冲节奏：约每 2.5 秒释放一次
    const sincePulse = t - lastPulse;
    if (sincePulse >= 2.5 && t > 0.4) {
      // 释放脉冲：满充能 + discharge，清掉场上敌人
      logic = `charge=100; discharge();`;
      lastPulse = t;
    }

    await ev(`(function(){
      if(typeof ship!=='undefined'){ ship.x=${shipX.toFixed(1)}; ship.y=${shipY.toFixed(1)}; }
      // 持续刷怪：推进 elapsed 触发新一波，但限制在 boss 前（<85s），保持纯刷怪爽感
      if(typeof elapsed!=='undefined'){
        elapsed += 1.2;
        if(elapsed > 80) elapsed = 20;  // 循环在 20~80 秒之间，不触发 boss(90s)
      }
      ${logic}
      if(typeof charge!=='undefined' && charge<100 && ${sincePulse.toFixed(1)} < 0.6){ charge = 100; }
    })()`);

    const shot = await send('Page.captureScreenshot',{format:'png',fromSurface:true});
    fs.writeFileSync(path.join(OUT, 'frame_'+String(i).padStart(4,'0')+'.png'), Buffer.from(shot.result.data,'base64'));

    const target = startTime + (i+1)*(1000/FPS);
    const wait = target - Date.now();
    if(wait > 0) await sleep(wait);
  }
  console.log('录帧完成:', totalFrames, '帧 ->', OUT);
  ws.close(); chrome.kill();
}
main().catch(e=>{console.log('ERR',e);chrome.kill();process.exit(1);});
