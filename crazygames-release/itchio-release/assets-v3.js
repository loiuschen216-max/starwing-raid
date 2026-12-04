'use strict';
const AssetsV3 = (() => {
  const root = 'space_assets_v3/';
  // manifest.json 的离线映射快照；分类键避免两个 satellite ID 相互覆盖。
  const groups = [
    ['01_player',256,256,'star phantom thunder guardian galaxy'],
    ['02_enemy',160,160,'scout swift serpent heavy spread orbiter splitter elite'],
    ['03_boss',512,300,'mothership_phase_1 mothership_phase_2 mothership_phase_3'],
    ['04_pickup',96,96,'xp_crystal weapon_energy shield_repair magnet_pickup rapid_pickup pulse_energy temporary_shield gold_coin trial_beacon'],
    ['05_skill',128,128,'rapid_fire damage_boost double_shot shield_upgrade repair satellite magnet pulse_boost slow_time xp_boost invulnerability lucky_supply combo_master energy_guard pulse_echo'],
    ['06_projectile',32,88,'player_bolt player_bolt_gold player_bolt_purple'],
    ['06_projectile',48,48,'enemy_orb_red enemy_orb_purple enemy_orb_amber'],
    ['06_projectile',36,72,'enemy_dart'],['06_projectile',28,60,'satellite_shot'],
    ['07_environment',128,64,'energy_wall_tile'],['07_environment',64,64,'wall_edge'],['07_environment',96,96,'satellite'],
    ['08_ui',384,112,'button_primary button_secondary button_danger button_disabled button_pressed'],
    ['08_ui',640,780,'panel_main'],['08_ui',640,840,'panel_shop'],['08_ui',640,720,'panel_result'],['08_ui',600,460,'panel_pause'],['08_ui',640,650,'panel_upgrade'],['08_ui',420,210,'panel_small'],
    ['08_ui',320,420,'skill_card_common skill_card_rare skill_card_epic'],['08_ui',320,32,'xp_fill boss_hp_fill pulse_fill hp_fill bar_track'],
    ['08_ui',96,96,'play pause resume restart home settings achievement leaderboard shop close check next locked sound_on sound_off warning shield_full shield_empty pulse_ready pulse_empty'],
    ['10_background',768,1344,'space_blue space_violet']
  ];
  const definitions = new Map(), images = new Map(), used = new Set(), effects = [], failures = [];
  const fleets = ['star','phantom','thunder','guardian','galaxy'];
  const enemies = ['scout','serpent','swift','orbiter','elite','splitter','heavy','spread'];
  const skills = Object.fromEntries(['Rapid Cannon:rapid_fire','Damage Boost:damage_boost','Double Shot:double_shot','Shield Boost:shield_upgrade','Repair:repair','Orbit Satellite:satellite','Magnet:magnet','Pulse Boost:pulse_boost','Slow Time:slow_time','XP Boost:xp_boost','Invulnerability:invulnerability','Lucky Supply:lucky_supply','Combo Master:combo_master','Energy Guard:energy_guard','Pulse Echo:pulse_echo'].map(s=>s.split(':')));
  const pickups = {xp:'xp_crystal',coin:'gold_coin',repair:'shield_repair',power:'weapon_energy',battery:'pulse_energy',guard:'temporary_shield',haste:'rapid_pickup',magnet:'magnet_pickup',satellite:'weapon_energy',shield:'temporary_shield'};
  for(const [category,width,height,ids] of groups) for(const id of ids.split(' ')) definitions.set(category+'/'+id,{id,category,width,height,png:category+'/'+id+'.png'});
  for(const name of ['thruster','impact','pickup','shield','graze','pulse','upgrade','boss_burst']) {
    for(let frame=0;frame<8;frame++) {const id=name+'_'+String(frame).padStart(2,'0'); definitions.set('09_vfx/'+id,{id,category:'09_vfx',width:192,height:192,png:'09_vfx/'+id+'.png'});}
    const id=name+'_atlas'; definitions.set('11_atlas/'+id,{id,category:'11_atlas',width:1536,height:192,png:'11_atlas/'+id+'.png',frame_width:192,frame_height:192,columns:8,frame_count:8,duration_ms:name==='thruster'?65:55,loop:name==='thruster'});
  }
  function key(id,category){return category+'/'+id;}
  function source(id,category){return root+definitions.get(key(id,category)).png;}
  function load(){return Promise.all([...definitions].map(([k,d])=>new Promise(resolve=>{const image=new Image();images.set(k,image);image.onload=()=>resolve();image.onerror=()=>{failures.push(d.png);resolve();};image.src=root+d.png;})));}
  const ready=load();
  function draw(id,category,x,y,width,height=width,angle=0){
    const k=key(id,category),image=images.get(k),d=definitions.get(k); if(!image?.naturalWidth||!d)return false;
    const scale=Math.min(width/d.width,height/d.height),w=d.width*scale,h=d.height*scale;
    ctx.save();ctx.translate(x,y);if(angle)ctx.rotate(angle);ctx.drawImage(image,-w/2,-h/2,w,h);ctx.restore();used.add(k);return true;
  }
  function atlas(name,x,y,size,seconds,loop=false){
    const k='11_atlas/'+name+'_atlas',d=definitions.get(k),image=images.get(k);if(!image?.naturalWidth||!d)return false;
    let f=Math.floor(Math.max(0,seconds)*1000/d.duration_ms);if(loop||d.loop)f%=d.frame_count;else if(f>=d.frame_count)return false;
    ctx.drawImage(image,(f%d.columns)*d.frame_width,Math.floor(f/d.columns)*d.frame_height,d.frame_width,d.frame_height,x-size/2,y-size/2,size,size);used.add(k);return true;
  }
  function emit(name,x,y,size=70){if(effects.length>=64)effects.shift();effects.push({name,x,y,size,age:0});}
  function tick(dt){for(let i=effects.length-1;i>=0;i--){effects[i].age+=dt;if(effects[i].age>=.44)effects.splice(i,1);}}
  function drawEffects(){for(const e of effects)atlas(e.name,e.x,e.y,e.size,e.age);}
  function background(){const id=gameMode==='trial'?'space_violet':'space_blue',k='10_background/'+id,image=images.get(k);if(!image?.naturalWidth)return false;const scale=Math.max(W/image.naturalWidth,H/image.naturalHeight),sw=W/scale,sh=H/scale;ctx.drawImage(image,(image.naturalWidth-sw)/2,(image.naturalHeight-sh)/2,sw,sh,0,0,W,H);used.add(k);
    // 霓虹星云光晕：青蓝 + 品红发光，营造赛博霓虹氛围
    const glow=(gx,gy,gr,c0,c1)=>{const g=ctx.createRadialGradient(gx,gy,0,gx,gy,gr);g.addColorStop(0,c0);g.addColorStop(1,c1);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};
    ctx.globalCompositeOperation='lighter';
    glow(W*.22,H*.16,W*.6,'rgba(70,170,255,.28)','rgba(70,170,255,0)');
    glow(W*.82,H*.32,W*.55,'rgba(220,90,255,.22)','rgba(220,90,255,0)');
    glow(W*.5,H*.9,W*.7,'rgba(50,140,240,.24)','rgba(50,140,240,0)');
    glow(W*.4,H*.5,W*.8,'rgba(90,110,220,.10)','rgba(90,110,220,0)');
    ctx.globalCompositeOperation='source-over';
    return true;}
  function tile(x,y,width){const image=images.get('07_environment/energy_wall_tile');if(!image?.naturalWidth||width<=0)return;ctx.save();ctx.beginPath();ctx.rect(x,y-10,width,20);ctx.clip();for(let p=x;p<x+width;p+=40)draw('energy_wall_tile','07_environment',p+20,y,40,20);ctx.restore();}
  function ui(){const style=document.createElement('style');style.textContent=`
    #go,#mt-nav button,#mt-panel button,#modes button{background-image:url('${source('button_secondary','08_ui')}');background-size:100% 100%;background-color:#102c40!important;color:#dffff9!important;clip-path:none}
    #go{background-image:url('${source('button_primary','08_ui')}')}
    button:active:not(#pulse):not(#pause):not(#pause-ui button):not(#menu-nav button){background-image:url('${source('button_pressed','08_ui')}')!important}button:disabled:not(#pulse):not(#pause):not(#pause-ui button):not(#menu-nav button){background-image:url('${source('button_disabled','08_ui')}')!important}
    #mt-panel{background:#101c2bf5 url('${source('panel_shop','08_ui')}') center/100% 100%}#mt-receipt{background:#101c2bed url('${source('panel_result','08_ui')}') center/100% 100%}
    #xpbar{background-image:none!important;height:8px!important;border-radius:4px!important;background:#1c3a5a!important;border:1px solid rgba(126,253,224,.25)!important;box-shadow:inset 0 0 4px rgba(0,0,0,.5)}#xpfill{background:linear-gradient(90deg,#4ef0ff,#7ec9ff)!important;border-radius:4px!important;box-shadow:0 0 8px rgba(92,240,255,.55)}
    #life i{background:transparent url('${source('shield_full','08_ui')}') center/contain no-repeat;transform:none;width:19px;height:19px;box-shadow:none}#life i.off{background:transparent url('${source('shield_empty','08_ui')}') center/contain no-repeat}
    #pause{background:#102235 url('${source('pause','08_ui')}') center/28px no-repeat;color:transparent}
    .mt-ship{width:60px;height:60px;object-fit:contain;flex:0 0 60px}.mt-row>div{flex:1;min-width:100px}
    #skill-strip{display:flex;gap:4px;flex-wrap:nowrap;margin-top:4px;max-width:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;pointer-events:auto;touch-action:pan-x}#skill-strip::-webkit-scrollbar{display:none}#skill-strip img{width:18px;height:18px;object-fit:contain}#skill-strip span{flex:0 0 auto;font-size:8px;color:#e8faff;display:flex;align-items:center;gap:2px;padding:2px 3px;border-radius:4px;background:rgba(7,18,38,.7)}
    `;document.head.append(style);}
  function skillHud(){let strip=document.getElementById('skill-strip');if(!strip){strip=document.createElement('div');strip.id='skill-strip';document.getElementById('stats').append(strip);}const signature=JSON.stringify(Growth.skills);if(strip.dataset.signature===signature)return;strip.dataset.signature=signature;strip.replaceChildren();for(const [name,level] of Object.entries(Growth.skills)){if(!level)continue;const n=document.createElement('span'),img=document.createElement('img');img.src=source(skills[name],'05_skill');img.alt=name;img.title=name+' Lv.'+level;n.append(img,document.createTextNode(String(level)));strip.append(n);}}
  function icon(id,category,parent,size=24){const img=document.createElement('img');img.src=source(id,category);img.alt='';img.style.cssText=`width:${size}px;height:${size}px;object-fit:contain;vertical-align:middle;pointer-events:none`;parent.prepend(img);return img;}
  ui();
  return {ready,draw,atlas,emit,tick,drawEffects,background,tile,source,icon,skillHud,fleets,enemies,skills,pickups,reset(){effects.length=0;},get report(){return {defined:definitions.size,loaded:[...images.values()].filter(i=>i.complete&&i.naturalWidth).length,failed:[...failures],drawn:used.size,drawnKeys:[...used]};}};
})();
