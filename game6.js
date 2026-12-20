'use strict';
/* ===== part 6: save/load, camera, overlay, loop, boot ===== */
function saveGame(){if(!P||!started)return;let zone=Zid,x=P.x,z=P.z;if(Z&&Z.interior){const r=P.ret||{zone:'town',x:0,z:12};zone=r.zone;x=r.x;z=r.z}
  SAVE={lv:P.lv,exp:P.exp,pts:P.pts,a:P.a,mastery:P.mastery,disc:P.disc,weapons:P.weapons,wp:P.wp,q:P.q,flags:P.flags,kills:P.kills,hp:P.hp,qi:P.qi,zone,x,z,coins:P.coins,pot:P.pot,own:P.own,eq:P.eq,ways:P.ways};saveStore()}
function startGame(fresh){if(fresh)for(const k in bossDown)delete bossDown[k];if(P){scene.remove(P.m);disposeTree(P.m)}
  P=newPlayer();recalc();let zone='town',at=null;
  if(!fresh&&SAVE){const s=SAVE;Object.assign(P,{lv:s.lv,exp:s.exp,pts:s.pts,a:Object.assign(P.a,s.a),mastery:Object.assign(P.mastery,s.mastery),disc:s.disc||{},weapons:s.weapons||['sword'],wp:s.wp||'sword',q:s.q||{},flags:s.flags||{},kills:s.kills||0,coins:s.coins||0,pot:s.pot||{h:0,q:0},own:s.own||{},eq:s.eq||{armor:null,charm:null},ways:s.ways||{}});
    recalc();P.hp=Math.max(1,Math.min(s.hp||P.d.maxHp,P.d.maxHp));P.qi=Math.min(s.qi||P.d.maxQi,P.d.maxQi);zone=ZONES[s.zone]&&!ZONES[s.zone].interior?s.zone:'town';at={x:s.x,z:s.z};}
  else{P.hp=P.d.maxHp;P.qi=P.d.maxQi}P.st=P.d.maxSt;
  P.armed=false;P.m.userData.wpn=P.wp;setHeld(P,false);
  started=true;paused=false;menuOpen=false;$('title').style.display='none';$('menu').classList.remove('on');
  for(const k of['stats','mini','zoneName','menuBtn'])$(k).style.display='';
  loadZone(zone,null,at);applyMode();refreshHud();$('pts').style.display=P.pts>0?'block':'none';
  if(fresh||!SAVE){setTimeout(()=>{if(!dlg)openDlg('旁白',{lines:STORY.intro()})},700)}}

/* camera */
const _v=new THREE.Vector3();
function scr(x,y,z){_v.set(x,y,z).project(camera);return[(_v.x*.5+.5)*innerWidth,(-_v.y*.5+.5)*innerHeight]}
function updateCamera(dt){if(!P||!Z)return;let tx=P.x,tz=P.z;
  if(Z.interior){tx=P.x*.25;tz=P.z*.25-1.5}else{const mx=Math.max(0,Z.w/2-VH*camera.right/VH*.6),mz=Math.max(0,Z.h/2-9);tx=clamp(tx,-Z.w/2+6,Z.w/2-6);tz=clamp(tz,-Z.h/2+6,Z.h/2-6)}
  const k=Math.min(1,dt*7);camX+=(tx-camX)*k;camZ+=(tz-camZ)*k;const sh=shakeT>0?shakeT*.6:0;
  camera.position.set(camX+CAMOFF.x+(Math.random()-.5)*sh,CAMOFF.y+(Math.random()-.5)*sh,camZ+CAMOFF.z);camera.lookAt(camX,0,camZ);
  plight.position.set(P.x,3.6,P.z);sun.position.set(camX-12,24,camZ+10);sun.target.position.set(camX,0,camZ);sun.target.updateMatrixWorld()}

/* HUD, overlay, minimap */
function updateHud(){const d=P.d;$('hp').querySelector('i').style.width=clamp(P.hp/d.maxHp*100,0,100)+'%';$('hp').querySelector('b').textContent=Math.ceil(P.hp)+' / '+d.maxHp;
  $('qi').querySelector('i').style.width=clamp(P.qi/d.maxQi*100,0,100)+'%';$('qi').querySelector('b').textContent=Math.floor(P.qi)+' / '+d.maxQi;
  $('st').querySelector('i').style.width=clamp(P.st/d.maxSt*100,0,100)+'%';$('xp').querySelector('i').style.width=clamp(P.exp/expNeed(P.lv)*100,0,100)+'%';$('plv').textContent='Lv '+P.lv;
  hudExtra();const p=$('pts');p.style.display=P.pts>0?'block':'none';p.textContent='▲ '+P.pts+' attribute point'+(P.pts>1?'s':'')+' — open menu';$('menuBtn').classList.toggle('glow',P.pts>0)}
const nm=n=>n.n.replace(/[\u4e00-\u9fff]+/g,'').trim();
function drawOverlay(){const w=innerWidth,h=innerHeight;ovg.clearRect(0,0,w,h);ovg.textAlign='center';
  for(const e of enemies){if(e.wind>0){const[x,y]=scr(e.x,3.6*e.def.sc*.85,e.z);ovg.font='bold 26px sans-serif';ovg.lineWidth=4;ovg.strokeStyle='#000';ovg.fillStyle='#ff4a2a';ovg.strokeText('!',x,y-8);ovg.fillText('!',x,y-8)}}
  for(const e of enemies){if(!(e.hit>0||e.alert)&&e.hp>=e.maxHp)continue;if(e.boss)continue;const[x,y]=scr(e.x,3.4*e.def.sc*.8,e.z);if(x<-40||x>w+40||y<-20||y>h+20)continue;const bw=38;
    ovg.fillStyle='#000a';ovg.fillRect(x-bw/2-1,y-1,bw+2,6);ovg.fillStyle='#d83a2a';ovg.fillRect(x-bw/2,y,bw*clamp(e.hp/e.maxHp,0,1),4);
    ovg.font='10px sans-serif';ovg.fillStyle='#fff';ovg.fillText('Lv'+e.lv,x,y-3)}
  for(const n of npcs){const fl=npcFlag(n);const[x,y]=scr(n.x,4.1,n.z);if(x<-40||x>w+40)continue;ovg.font='bold 13px "Noto Serif SC",serif';ovg.lineWidth=4;ovg.strokeStyle='#000';ovg.strokeText(nm(n),x,y);ovg.fillStyle='#ffe9a8';ovg.fillText(nm(n),x,y);
    if(fl){const by=y-16+Math.sin(T*5)*3;ovg.font='bold 30px sans-serif';ovg.strokeText(fl==='new'?'!':fl==='ready'?'?':'…',x,by);ovg.fillStyle=fl==='doing'?'#bdbdbd':'#ffd24a';ovg.fillText(fl==='new'?'!':fl==='ready'?'?':'…',x,by)}}}
const mctx=$('mini').getContext('2d');
function drawMini(){const c=mctx,S=96,k=S/Math.max(Z.w,Z.h);c.clearRect(0,0,S,S);c.fillStyle='#000a';c.fillRect(0,0,S,S);const ox=S/2,oz=S/2;
  c.strokeStyle='#d9b45a55';c.strokeRect(ox-Z.w*k/2,oz-Z.h*k/2,Z.w*k,Z.h*k);
  for(const s in Z.exits){const v=SIDE_V[s],lk=SIDE_LOCK[Zid+'.'+s],open=!lk||lk();c.fillStyle=open?'#6fe0a8':'#e0584a';c.fillRect(ox+v[0]*Z.w*k/2-2+(v[0]?0:0),oz+v[1]*Z.h*k/2-2,4,4)}
  for(const it of Z.inter){c.fillStyle=it.npc?'#ffd36a':'#ff8a3a';c.fillRect(ox+it.x*k-1.5,oz+it.z*k-1.5,3,3)}
  c.fillStyle='#e0584a';for(const e of enemies){c.fillStyle=e.boss?'#ff2a8a':'#e0584a';c.fillRect(ox+e.x*k-1,oz+e.z*k-1,e.boss?4:2,e.boss?4:2)}
  c.fillStyle='#fff';c.beginPath();c.arc(ox+P.x*k,oz+P.z*k,2.6,0,TAU);c.fill()}

let last=performance.now(),miniT=0;
function loop(now){requestAnimationFrame(loop);let dt=Math.min(.05,(now-last)/1000);last=now;if(hitStop>0){hitStop-=dt;dt*=.06}else if(slowT>0){slowT-=dt;dt*=.35}
  if(started&&P&&Z){if(!paused)update(dt);else if(!menuOpen)animIdle(dt);updateCamera(dt);updateHud();drawOverlay();if(paused)$('prompt').style.display='none';miniT-=dt;if(miniT<=0){miniT=.12;drawMini()}}
  renderer.render(scene,camera)}
function animIdle(dt){}

/* boot */
resize();initTouch();applyMode();
$('btnContinue').style.display=SAVE?'':'none';
$('btnStart').onclick=()=>{ac();startGame(true)};$('btnContinue').onclick=()=>{ac();startGame(false)};
for(const k of['stats','mini','zoneName','menuBtn'])$(k).style.display='none';
document.addEventListener('visibilitychange',()=>{if(document.hidden)KEYS.clear()});
requestAnimationFrame(loop);
window.__game={update,press,loadZone,startGame,interact,doRoll,doJump,spawnEnemy,acceptQuest,completeQuest,questEvent,COMBOS,QUESTS,
  get P(){return P},get Z(){return Z},get enemies(){return enemies},get npcs(){return npcs},get dlg(){return dlg},get paused(){return paused},set paused(v){paused=v},advDlg,renderMenu,openMenu,closeMenu,setMenuTab(t){menuTab=t}};
