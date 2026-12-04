'use strict';
const TrialV2 = (() => {
  const warning = 1.2, labels = ['FIXED','SWEEP','RETURN','TWIN']; 
  let wall, next, sequence, beacons;
  function reset() {
    wall = null; next = VBalance.wallFirst; sequence = beacons = 0;
  }
  // 每个门先分配独立区间，再移动其中心；门的两边始终留在区间内。
  function gaps(w, age) {
    const h = Math.min(w.half, W/2);
    if (w.kind === 3 && W >= 4*h+24) return [[W*.25-h,W*.25+h],[W*.75-h,W*.75+h]];
    const t = Math.max(age,0), phase = w.phase + t*.95;
    const offset = w.kind === 1 ? Math.sin(phase) : w.kind === 2 ? 2*Math.asin(Math.sin(phase))/Math.PI : Math.sin(w.phase);
    const x = W/2 + (W/2-h)*.8*offset;
    return [[x-h,x+h]];
  }
  function tick(dt) {
    if (gameMode !== 'trial' || state !== 'play' || !Number.isFinite(dt) || dt<=0) return;
    if (!wall && elapsed >= next-warning) {
      wall = {kind:sequence++%4, half:bossSent?39:59, phase:rand(0,2*Math.PI), start:next, hit:false, picked:false};
      next += VBalance.wallPeriod;
    }
    if (!wall) return;
    const w=wall, age=elapsed-w.start, speed=H*.24;
    if (age<0) return;
    const y=-16+speed*age, prev=-16+speed*Math.max(0,age-dt);
    if (!w.hit && y>=ship.y-15 && prev<=ship.y+15) {
      const at=Math.max(0,age-dt,Math.min(age,(ship.y+16)/speed));
      const pass=gaps(w,at).find(([l,r])=>ship.x>=l+8 && ship.x<=r-8);
      if (!pass) { w.hit=true; hurt(); }
      else if (!w.picked && Math.abs(ship.x-(pass[0]+pass[1])/2)<15) {
        w.picked=true; beacons++; burst(ship.x,ship.y,8);
        if (beacons%3===0) { if(hp<Growth.maxHp) hp=Math.min(Growth.maxHp,hp+1); else score+=300; }
      }
    }
    if(y>H+20) wall=null;
  }
  function draw() {
    if(gameMode!=='trial') return;
    ctx.save(); ctx.font='bold 12px sans-serif'; ctx.fillStyle='#ffd888';
    ctx.fillText('BEACON '+beacons%3+'/3',15,H*.155);
    if(wall) {
      const w=wall, age=elapsed-w.start, y=age<0?18:-16+H*.24*age;
      if(age<0) ctx.fillText(labels[w.kind]+' WALL · '+(-age).toFixed(1)+' s',15,H*.155+18);
      ctx.fillStyle=age<0?'#ffbd6080':'#df608fc0';
      let edge=0;
      for(const [l,r] of gaps(w,age)) {
        ctx.fillRect(edge,y-6,l-edge,12); edge=r;
        const x=(l+r)/2;
        if(!w.picked && !w.hit) {ctx.save(); poly([[x,y-8],[x+7,y],[x,y+8],[x-7,y]],'#ffcf70'); ctx.restore();}
      }
      ctx.fillRect(edge,y-6,W-edge,12);
    }
    ctx.restore();
  }
  return Object.freeze({reset,tick,draw});
})();
