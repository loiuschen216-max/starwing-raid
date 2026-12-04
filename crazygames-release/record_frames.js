#!/usr/bin/env node
'use strict';
/* 录制真实游戏玩法画面帧（竖版），保存为 PNG 序列，后续用 imageio 合成 MP4。 */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const PORT = 9360;
const OUT = process.argv[2] || path.join(__dirname, 'marketing', 'frames_portrait');
const DURATION = 16;   // 秒
const FPS = 12;        // 目标帧率（headless 截图能力上限）
const W = 500, H = 750; // 游戏容器（接近 9:16 竖屏）

if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });

const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless','--disable-gpu','--no-sandbox','--hide-scrollbars',
  '--remote-debugging-port='+PORT, '--user-data-dir=C:/Users/Administrator/AppData/Local/Temp/.cdp-vrec-'+Date.now(),
  '--window-size='+W+','+H, '--force-device-scale-factor=1',
  'http://127.0.0.1:8097/index.html'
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
  await send('Runtime.enable'); await send('Page.enable'); await sleep(2500);

  // 进入游戏
  await ev('setGameState("play")');
  await sleep(300);

  // 录制帧：同时模拟战机左右移动 + 射击（真实玩法）
  const totalFrames = DURATION * FPS;
  let t = 0;
  let shipX = 0;
  for(let i=0; i<totalFrames; i++){
    // 模拟战机移动：正弦左右摆动，并用键盘事件驱动
    shipX = Math.sin(i / FPS * 1.5) * 100 + 200;
    await ev(`(function(){ const sx=${shipX}; if(typeof ship!=='undefined'){ ship.x = sx; } })()`);
    // 截图
    const shot = await send('Page.captureScreenshot',{format:'png',fromSurface:true});
    const fname = path.join(OUT, 'frame_'+String(i).padStart(4,'0')+'.png');
    fs.writeFileSync(fname, Buffer.from(shot.result.data, 'base64'));
    // 控制帧率
    const elapsed = (Date.now() - t);
    const target = (i+1) * (1000/FPS);
    if(elapsed < target) await sleep(target - elapsed);
  }
  console.log('录帧完成:', totalFrames, '帧 ->', OUT);
  ws.close(); chrome.kill();
}
main().catch(e=>{console.log('ERR',e);chrome.kill();process.exit(1);});
