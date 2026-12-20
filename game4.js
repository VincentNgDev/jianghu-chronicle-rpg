'use strict';
/* ===== part 4: combat — enemies, projectiles, traps, combos, leap & roll ===== */
let hitStop=0,slowT=0;
function pushCols(o,r,ah){for(const c of Z.cols){if(ah&&c.h<ah+.8)continue;
    if(c.box){const qx=clamp(o.x,c.x-c.hw,c.x+c.hw),qz=clamp(o.z,c.z-c.hd,c.z+c.hd);let dx=o.x-qx,dz=o.z-qz,d=Math.hypot(dx,dz);
      if(d<1e-4){const px=c.hw-Math.abs(o.x-c.x),pz=c.hd-Math.abs(o.z-c.z);if(px<pz)o.x=c.x+Math.sign(o.x-c.x||1)*(c.hw+r);else o.z=c.z+Math.sign(o.z-c.z||1)*(c.hd+r)}
      else if(d<r){o.x=qx+dx/d*r;o.z=qz+dz/d*r}continue}
    const dx=o.x-c.x,dz=o.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;if(d<m&&d>1e-4){o.x=c.x+dx/d*m;o.z=c.z+dz/d*m}}
  const hw=Z.w/2-(Z.interior?1.6:.8),hh=Z.h/2-.8,ht=Z.h/2-(Z.interior?3.4:.8);o.x=clamp(o.x,-hw,hw);o.z=clamp(o.z,-ht,hh)}
function blocksShot(x,z){for(const c of Z.cols){if(c.pass||c.h<1.7)continue;if(c.box){if(Math.abs(x-c.x)<c.hw&&Math.abs(z-c.z)<c.hd)return true}else if(Math.hypot(x-c.x,z-c.z)<c.r*.8)return true}return false}
const addFx=f=>{fxs.push(f);return f};
function fxRing(x,z,r,color,dur){const mt=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false});mt.userData.u=1;const m=mesh(new THREE.RingGeometry(.85,1,28),mt,x,.12,z,zg);m.rotation.x=-Math.PI/2;m.userData.own=1;addFx({m,t:0,dur:dur||.35,r,k:'ring'})}
function fxSlash(x,z,fx,fz,range,arc,color){const a=Math.atan2(fz,fx),ar=Math.min(arc,6.2);const mt=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false});mt.userData.u=1;
  const m=new THREE.Mesh(new THREE.RingGeometry(range*.4,range,18,1,-a-ar/2,ar),mt);m.rotation.x=-Math.PI/2;m.position.set(x,.9,z);m.userData.own=1;zg.add(m);addFx({m,t:0,dur:.2,k:'slash'})}
function fxPop(x,y,z,color,n,sp){for(let i=0;i<(n||6);i++){const m=mesh(GSPH,BM(color,{transparent:true}),x,y,z,zg);m.scale.setScalar(.14+Math.random()*.1);const a=Math.random()*TAU,s=(sp||4)*(.4+Math.random()*.8);addFx({m,t:0,dur:.4,k:'pop',vx:Math.cos(a)*s,vz:Math.sin(a)*s,vy:2+Math.random()*3})}}
function fxFlash(x,z,color){fxPop(x,1.2,z,color,5,5)}
function shake(a){shakeT=Math.max(shakeT,a)}

/* ---- enemies ---- */
function spawnEnemy(type,x,z,lv){const d=ET[type];if(!d)return;const m=mkEntity(d.spec,d.sc);m.position.set(x,0,z);zg.add(m);const k=1+(lv-1)*.14;
  const e={t:type,def:d,m,x,z,vx:0,vz:0,kx:0,kz:0,lv,hp:d.hp*k,maxHp:d.hp*k,dmg:d.dmg*(1+(lv-1)*.1),cd:rnd(.5,2),wind:0,swing:-1,swingDur:.3,ph:Math.random()*6,hit:0,boss:!!d.boss,sp:rnd(4,7),wander:0,wx:0,wz:0,alert:false,lunge:0,hopY:0,stun:0,air:0};
  m.userData.fz=1;if(['sword','blade','spear','staff'].includes(m.userData.wpn))setHeld(e,false);else e.drawn=true;enemies.push(e);return e}
function hurt(e,dmg,kx,kz,style,opt){opt=opt||{};let crit=false;if(Math.random()<P.d.crit){dmg*=1.8;crit=true}dmg=Math.round(dmg);e.hp-=dmg;e.hit=.14;e.alert=true;e.stun=Math.max(e.stun,e.boss?0:.18);
  const kb=(opt.kb||4)*(e.boss?.25:1)/(e.def.sc>1.3?1.4:1);const L=Math.hypot(kx,kz)||1;e.kx+=kx/L*kb*2.5;e.kz+=kz/L*kb*2.5;
  dnum(e.x,2.8*e.def.sc,e.z,dmg,crit?'crit':'');fxFlash(e.x,e.z,crit?'#ffe08a':'#ffffff');SFX.hit();if(style)gainMastery(style,e.boss?2:1);P.combatT=0;
  if(e.hp<=0)hitStop=Math.max(hitStop,.075);else if(crit||e.boss)hitStop=Math.max(hitStop,.05);else if((opt.kb||0)>6)hitStop=Math.max(hitStop,.035);
  if(e.hp<=0)killEnemy(e)}
function killEnemy(e){const i=enemies.indexOf(e);if(i<0)return;enemies.splice(i,1);zg.remove(e.m);disposeTree(e.m);P.kills++;{const c=Math.round(e.def.exp*(.8+Math.random()*.6)*(e.boss?4:1));P.coins+=c;dnum(e.x+.6,3,e.z,'+'+c+'💰','exp')}
  fxPop(e.x,1,e.z,'#ffd36a',10,6);gainExp(e.def.exp*(1+(e.lv-1)*.1));
  if(Math.random()<(e.boss?1:.2))dropPickup('herb',e.x,e.z);if(Math.random()<(e.boss?1:.1))dropPickup('pill',e.x+.8,e.z);
  questEvent('kill',e.t);if(typeof storyKill==='function')storyKill(e);
  if(e.boss){bossDown[Zid]=T;toast('★ '+e.def.n+' defeated!','gold',4500);shake(.7);SFX.boom();$('bossbar').style.display='none'}
  else if(!Z.interior&&Z.spawns.length)respawns.push({t:T+28,type:e.t,lv:e.lv})}
function dropPickup(kind,x,z){const m=mesh(GSPH,BM(kind==='herb'?'#5aff6a':'#6ad0ff',{transparent:true}),x,.7,z,zg);m.scale.setScalar(.32);pickups.push({kind,x,z,m,t:0})}
function gainExp(n){n=Math.round(n*P.d.expMul);P.exp+=n;dnum(P.x,3.6,P.z,'+'+n+' EXP','exp');
  while(P.exp>=expNeed(P.lv)){P.exp-=expNeed(P.lv);P.lv++;P.pts+=3;recalc();P.hp=P.d.maxHp;P.qi=P.d.maxQi;toast('LEVEL UP! Lv '+P.lv+' — +3 attribute points','gold',4200);SFX.lvl();fxRing(P.x,P.z,5,'#ffd36a',.6)}}
function gainMastery(k,n){const before=mLv(k);P.mastery[k]+=n;if(mLv(k)>before)toast(STYLES[k]+' mastery Lv '+mLv(k),'good')}

/* ---- player damage ---- */
function hitPlayer(dmg,sx,sz){if(P.dead)return;if(P.inv>0){if(P.dash&&T-(P.pdT||-9)>.7){P.pdT=T;slowT=.55;P.st=Math.min(P.d.maxSt,P.st+25);P.qi=Math.min(P.d.maxQi,P.qi+8);dnum(P.x,3.4,P.z,'PERFECT 闪','crit');fxRing(P.x,P.z,3,'#ffffff',.4);SFX.pick()}return}dmg*=1-P.d.def;
  if(P.shield>0){P.shieldHits=(P.shieldHits||0)+1;fxRing(P.x,P.z,2.4,'#aee6ff',.3);if(P.refl){const e=enemies.reduce((a,b)=>(!a||Math.hypot(b.x-P.x,b.z-P.z)<Math.hypot(a.x-P.x,a.z-P.z))?b:a,null);if(e)hurt(e,dmg*1.4+qiD()*.6,e.x-P.x,e.z-P.z,'qi')}return}
  dmg=Math.max(1,Math.round(dmg));P.hp-=dmg;P.inv=.55;P.combatT=0;SFX.hurt();shake(.25);dnum(P.x,3.2,P.z,'-'+dmg,'dmg');const h=$('hurtfx');h.style.opacity=1;setTimeout(()=>h.style.opacity=0,120);
  if(sx!=null){const L=Math.hypot(P.x-sx,P.z-sz)||1;P.kx+=(P.x-sx)/L*4;P.kz+=(P.z-sz)/L*4}P.lock=Math.min(P.lock,.1);
  if(P.hp<=0)die()}
function die(){if(P.dead)return;P.dead=true;P.hp=0;banner('你死了','You have fallen…');
  setTimeout(()=>{$('fade').classList.add('on');setTimeout(()=>{P.dead=false;P.hp=P.d.maxHp;P.qi=P.d.maxQi;P.st=P.d.maxSt;P.inv=1.5;P.ret=null;P.dash=null;P.jump=null;P.air=0;P.buf=[];const t=ZONES.town;loadZone('town',null,{x:t.spawn.x,z:t.spawn.z});setTimeout(()=>$('fade').classList.remove('on'),150)},450)},1800)}

/* ---- projectiles, blasts ---- */
function shoot(owner,x,z,dx,dz,speed,dmg,color,o){o=o||{};const L=Math.hypot(dx,dz)||1;const m=mesh(GSPH,BM(color,{transparent:true,opacity:.95}),x,o.y||1.3,z,zg);m.scale.set(o.sz||.2,o.sz||.2,o.sz||.2);if(o.flat)m.scale.set(o.sz*1.6,o.sz*.4,o.sz*.6);
  projs.push({owner,x,z,vx:dx/L*speed,vz:dz/L*speed,dmg,m,life:o.life||1.4,r:o.r||.5,pierce:o.pierce,hit:[],style:o.style,kb:o.kb||3,color})}
function blastAt(x,z,r,dmg,style,kb){let n=0;for(const e of enemies.slice()){const d=Math.hypot(e.x-x,e.z-z);if(d<r+e.def.r){hurt(e,dmg,e.x-x,e.z-z,style,{kb:kb||5});n++}}fxRing(x,z,r,style==='mech'?'#ffb040':style==='qi'?'#6fdcff':'#ffffff',.4);return n}
function faceDir(){return[P.fx,P.fz]}
function aim(range,arc){let best=null,bd=1e9;for(const e of enemies){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>range+e.def.r)continue;const dot=(dx*P.fx+dz*P.fz)/(d||1);if(dot<Math.cos(arc/2))continue;if(d<bd){bd=d;best=e}}
  if(best){const L=bd||1;P.fx=(best.x-P.x)/L;P.fz=(best.z-P.z)/L}return best}
function arcHit(range,arc,dmg,kb,style){let n=0;for(const e of enemies.slice()){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>range+e.def.r)continue;if(arc<6){const dot=(dx*P.fx+dz*P.fz)/(d||1);if(dot<Math.cos(arc/2))continue}hurt(e,dmg,dx,dz,style,{kb});n++}
  const ang=Math.atan2(P.fz,P.fx);if(n===0&&arc<6)fxPop(P.x+P.fx*range*.7,1.2,P.z+P.fz*range*.7,'#ccd',3,3);return n}
function placeTrap(x,z,kind,dmg){if(traps.length>=7){const o=traps.shift();zg.remove(o.m);disposeTree(o.m)}
  const m=new THREE.Group();cy(.7,.12,M('#444'),0,.06,0,m);mesh(GSPH,BM(kind==='dart'?'#6ad0ff':'#ff7a2a'),0,.25,0,m).scale.set(.25,.2,.25);m.position.set(x,0,z);zg.add(m);traps.push({x,z,kind,dmg,m,t:0,ttl:30})}
function fireTrap(tr){const i=traps.indexOf(tr);if(i>=0)traps.splice(i,1);zg.remove(tr.m);disposeTree(tr.m);SFX.boom();
  if(tr.kind==='dart'){for(let k=0;k<10;k++){const a=k*TAU/10;shoot('p',tr.x,tr.z,Math.cos(a),Math.sin(a),16,tr.dmg*.55,'#9ee8ff',{style:'mech',life:.9})}fxRing(tr.x,tr.z,3,'#6ad0ff',.4)}
  else{blastAt(tr.x,tr.z,3.4,tr.dmg,'mech',7);fxPop(tr.x,.8,tr.z,'#ffa040',14,7);shake(.3)}}

/* ---- leap (Qinggong) & roll ---- */
function useSt(n){if(P.st<n){const b=$('st');b.classList.add('low');setTimeout(()=>b.classList.remove('low'),250);if(T-(P.stT||-9)>1.5){P.stT=T;toast('Out of stamina 体力不足','warn',1200)}return false}P.st-=n;P.stDelay=.9;return true}
function doJump(slam){if(P.jump&&!slam)return false;if(P.jumpCd>0&&!slam)return false;if(P.dash)return false;if(!slam&&!useSt(16))return false;
  const mv=getMove();let dx=P.fx,dz=P.fz;if(mv.x||mv.z){dx=mv.x;dz=mv.z}const L=Math.hypot(dx,dz)||1;
  P.jump={t:0,dur:.66,h:2.7,dx:dx/L,dz:dz/L,sp:1.55,slam:slam||null,base:0};P.jumpCd=.3;SFX.leap();fxRing(P.x,P.z,1.4,'#ffffff',.25);return true}
function doRoll(){if(P.rollCd>0||P.dash||P.air>.6)return false;if(!useSt(30))return false;const mv=getMove();let dx=P.fx,dz=P.fz;if(mv.x||mv.z){dx=mv.x;dz=mv.z}const L=Math.hypot(dx,dz)||1;
  P.dash={t:0,dur:.45,dx:dx/L,dz:dz/L,sp:11};P.inv=Math.max(P.inv,.46);P.rollCd=.8;P.lock=0;SFX.swing();fxPop(P.x,.4,P.z,'#d9cdb0',4,2);return true}
function landing(){const j=P.jump;P.jump=null;P.air=0;if(!j)return;fxPop(P.x,.3,P.z,'#d9cdb0',5,3);
  if(j.slam==='crane'){const n=blastAt(P.x,P.z,4.6,weapD()*2.6,'weapon',9);shake(.5);SFX.boom();gainMastery('weapon',2)}
  else if(j.slam==='moon'){blastAt(P.x,P.z,3.6,fistD()*2.2+qiD()*.8,'qi',8);shake(.35);SFX.boom()}}

/* ---- combos ---- */
const COMBOS=[
 {id:'wuji',n:'Wuji Ultimate 无极归一',seq:[2,4,3,1,5],cost:60,lv:8,flag:'scripture',desc:'Weapon → Hidden → Qi → Fist → Trap. Requires the full Wuji Scripture.',fn:()=>{blastAt(P.x,P.z,10,weapD()*3+qiD()*3+fistD()*2,'qi',10);for(let k=0;k<16;k++){const a=k*TAU/16;shoot('p',P.x,P.z,Math.cos(a),Math.sin(a),17,hidD()*2,'#ffe08a',{pierce:1,style:'hid',life:1})}fxRing(P.x,P.z,10,'#ffe08a',.7);shake(.9);P.shield=2;P.refl=0;P.shieldT=2}},
 {id:'chain',n:'Linked Mechanisms 连环机关',seq:[5,5,5],cost:30,desc:'Trap ×3: three mines around you.',fn:()=>{for(let k=0;k<3;k++){const a=k*TAU/3+Math.atan2(P.fz,P.fx);placeTrap(P.x+Math.cos(a)*2.4,P.z+Math.sin(a)*2.4,'mine',mechD()*1.7)}}},
 {id:'taichi',n:'Taichi Shield 太极圆转',seq:[3,1,3],cost:28,desc:'Qi → Fist → Qi: a Qi shield that reflects blows for 4s.',fn:()=>{P.shield=4;P.shieldT=4;P.refl=1;fxRing(P.x,P.z,2.6,'#aee6ff',.5)}},
 {id:'pear',n:'Pear-Blossom Rain 梨花暴雨',seq:[4,2,4],cost:14,desc:'Hidden → Weapon → Hidden: nine darts in a fan.',fn:()=>{const b=Math.atan2(P.fz,P.fx);for(let k=-4;k<=4;k++){const a=b+k*.12;shoot('p',P.x,P.z,Math.cos(a),Math.sin(a),21,hidD()*1.15,'#e8f0ff',{style:'hid',life:1})}SFX.dart()}},
 {id:'burst',n:'Sword Qi 剑气纵横',seq:[2,3],cost:18,desc:'Weapon → Qi: a piercing crescent of sword energy.',fn:()=>{shoot('p',P.x,P.z,P.fx,P.fz,17,weapD()*1.4+qiD()*.8,'#bfeaff',{pierce:1,style:'qi',sz:.7,flat:1,life:1.1,r:1,kb:6});SFX.qi()}},
 {id:'dragon',n:'Dragon-Subduing Palm 降龙掌',seq:[1,2,3],cost:30,desc:'Fist → Weapon → Qi: a mighty shock-palm.',fn:()=>{shoot('p',P.x,P.z,P.fx,P.fz,13,fistD()*2+qiD()*2.4,'#ffd36a',{pierce:1,style:'qi',sz:.9,life:1,r:1.3,kb:10});shake(.3);SFX.boom()}},
 {id:'bait',n:'Decoy Needles 诱敌暗针',seq:[5,4],cost:12,desc:'Trap → Hidden: a trap that bursts into darts.',fn:()=>{placeTrap(P.x+P.fx*2,P.z+P.fz*2,'dart',mechD()*1.5)}},
 {id:'plum',n:'Plum-Blossom Needles 梅花针',seq:[4,4,4],cost:10,desc:'Hidden ×3: five darts.',fn:()=>{const b=Math.atan2(P.fz,P.fx);for(let k=-2;k<=2;k++){const a=b+k*.16;shoot('p',P.x,P.z,Math.cos(a),Math.sin(a),22,hidD()*1.1,'#fff',{style:'hid',life:1})}SFX.dart()}},
 {id:'qifan',n:'Qi Eruption 乾坤气爆',seq:[3,3],cost:25,desc:'Qi ×2: a burst ring.',fn:()=>{blastAt(P.x,P.z,6,qiD()*2.4,'qi',8);shake(.4);SFX.boom()}},
 {id:'cleave',n:'Whirlwind Cleave 旋风斩',seq:[2,2,2],cost:0,desc:'Weapon ×3: a full spin.',fn:()=>{arcHit(WEAPONS[P.wp].range+.8,6.28,weapD()*2.1,9,'weapon');fxRing(P.x,P.z,WEAPONS[P.wp].range+.8,'#ffffff',.3);shake(.2)}},
 {id:'palm3',n:'Triple Thunder Palm 连环三掌',seq:[1,1,1],cost:0,desc:'Fist ×3: a heavy finishing blow.',fn:()=>{arcHit(3.6,1.8,fistD()*2.3,9,'fist');shake(.25)}},
 /* Qinggong & Roll combos */
 {id:'moon',n:'Moon-Treading Leap 凌空踏月',seq:[6,6],cost:12,desc:'Leap → Leap in mid-air: a second, higher leap.',fn:()=>{const j=P.jump;const dx=P.fx,dz=P.fz;P.jump={t:0,dur:.8,h:3.7,dx,dz,sp:1.9,slam:'moon',base:P.air};fxRing(P.x,P.z,1.8,'#ffffff',.3);SFX.leap();if(j)P.jumpCd=.2}},
 {id:'mines',n:'Rolling Thunder 滚雷',seq:[7,5],cost:14,desc:'Roll → Trap: leave two mines in your wake.',fn:()=>{for(let k=1;k<=2;k++)placeTrap(P.x-P.fx*k*1.6,P.z-P.fz*k*1.6,'mine',mechD()*1.6)}},
 {id:'coil',n:'Coiling Dragon Breath 盘龙吐息',seq:[7,3],cost:20,desc:'Roll → Qi: three pulses of Qi.',fn:()=>{P.pulse={n:3,t:0}}},
 {id:'blossom',n:'Heavenly Blossom 天女散花',seq:[6,4],cost:14,desc:'Leap → Hidden: darts rain in every direction.',fn:()=>{for(let k=0;k<14;k++){const a=k*TAU/14;shoot('p',P.x,P.z,Math.cos(a),Math.sin(a),17,hidD()*1.1,'#ffd0e8',{style:'hid',life:1})}fxRing(P.x,P.z,3,'#ffd0e8',.4);SFX.dart()}},
 {id:'crane',n:'Crane Dive 鹤冲九霄',seq:[6,2],cost:12,desc:'Leap → Weapon: slam down from the sky.',fn:()=>{if(P.jump)P.jump.slam='crane';else doJump('crane')}},
 {id:'counter',n:'Rolling Counter 翻身反击',seq:[7,1],cost:0,desc:'Roll → Fist: a spinning strike with brief invulnerability.',fn:()=>{P.inv=Math.max(P.inv,.45);arcHit(3.4,6.28,fistD()*2.4,10,'fist');fxRing(P.x,P.z,3.4,'#ffffff',.3);shake(.2)}}
];
COMBOS.sort((a,b)=>b.seq.length-a.seq.length);
function matchCombo(){for(const c of COMBOS){const n=c.seq.length;if(P.buf.length<n)continue;let ok=true;for(let i=0;i<n;i++)if(P.buf[P.buf.length-n+i]!==c.seq[i]){ok=false;break}if(ok)return c}return null}
const WCOMBO=['cleave','burst','dragon','pear','crane','wuji'],FCOMBO=['palm3','counter'];
function perform(c){if(c.lv&&P.lv<c.lv){toast('Requires Lv '+c.lv,'bad');return false}if(c.flag&&!P.flags[c.flag]){toast('You haven’t earned the Wuji Scripture yet…','bad');return false}
  if(P.qi<c.cost){toast('Not enough Qi','bad');return false}P.qi-=c.cost;
  if(!['moon','crane','blossom','counter','mines','coil'].includes(c.id)||true)aim(8,1.2);turn(P.m,P.fx,P.fz);
  if(!P.disc[c.id]){P.disc[c.id]=1;banner('Secret Art Discovered!',c.n);toast('New art: '+c.n,'gold',4500);SFX.disc()}
  if(!['moon','crane','blossom'].includes(c.id)){P.swing=0;P.swingDur=.35;P.lock=Math.max(P.lock,.38)}
  if(WCOMBO.includes(c.id)){if(!P.armed)setArmed(true);P.armT=T+4.5}else if(FCOMBO.includes(c.id)&&P.armed)setArmed(false);
  c.fn();turn(P.m,P.fx,P.fz);P.buf=[];return true}
function setArmed(on){if(P.armed===on)return;P.armed=on;const u=P.m.userData;u.wpn=P.wp;setHeld(P,on);if(on){P.drawT=.16;P.armT=T+4.5;tone(900,1500,.09,'triangle',.03);fxPop(P.x+P.fx*.6,1.6,P.z+P.fz*.6,'#e4ecf6',4,2)}else{tone(500,260,.08,'triangle',.02)}}
function basic(b){
  if(b===6)return doJump();if(b===7)return doRoll();
  if(b===1){if(P.armed)setArmed(false);aim(3.4,1.3);turn(P.m,P.fx,P.fz);P.swing=0;P.swingDur=.26;P.lock=.3;arcHit(2.9,2.0,fistD(),3,'fist');fxSlash(P.x,P.z,P.fx,P.fz,2.7,1.5,'#ffd9b0');SFX.swing();P.kx+=P.fx*2;P.kz+=P.fz*2}
  else if(b===2){const W=WEAPONS[P.wp];if(!P.armed)setArmed(true);P.armT=T+4.5;aim(W.range+.5,1.3);turn(P.m,P.fx,P.fz);P.swing=0;P.swingDur=W.lock*.8;P.lock=W.lock;arcHit(W.range,W.arc,weapD(),W.kb,'weapon');fxSlash(P.x,P.z,P.fx,P.fz,W.range,W.arc,'#ffffff');P.kx+=P.fx*2.2;P.kz+=P.fz*2.2;SFX.swing()}
  else if(b===3){turn(P.m,P.fx,P.fz);if(P.qi<8){toast('Not enough Qi','bad');return}P.qi-=8;aim(14,.9);P.swing=0;P.swingDur=.3;P.lock=.34;shoot('p',P.x,P.z,P.fx,P.fz,14,qiD(),'#6fdcff',{style:'qi',sz:.38,life:1.1,kb:4});SFX.qi()}
  else if(b===4){if(P.qi<2){toast('Not enough Qi','bad');return}P.qi-=2;aim(16,.7);P.swing=0;P.swingDur=.2;P.lock=.2;shoot('p',P.x,P.z,P.fx,P.fz,23,hidD(),'#f4f4ff',{style:'hid',sz:.15,life:.9,kb:2});SFX.dart()}
  else if(b===5){if(P.mechCd>0)return;if(P.qi<10){toast('Not enough Qi','bad');return}P.qi-=10;P.mechCd=.9;P.swing=0;P.swingDur=.25;P.lock=.3;placeTrap(P.x+P.fx*1.8,P.z+P.fz*1.8,'mine',mechD()*1.8)}}
function press(b){if(!started||paused||!P||P.dead||P.frozen)return;
  if(P.lock>0&&b!==6&&b!==7){P.queue=b;P.queueT=.25;return}
  if(T-P.lastIn>P.d.win+.25)P.buf=[];P.lastIn=T;
  if(b===6&&P.jump&&P.buf[P.buf.length-1]!==6&&!P.buf.length)P.buf=[];
  P.buf.push(b);if(P.buf.length>6)P.buf.shift();showCombo();
  const c=matchCombo();
  if(c){if(!perform(c)){basic(b)}}else basic(b)}

/* ---- enemy AI ---- */
function startWind(e){const d=e.def;e.wind=d.wind;if(d.ai!=='ranged')fxRing(e.x,e.z,Math.max(1,d.range-.4),'#ff4a2a',d.wind)}
function enemyAttack(e){const d=e.def;e.swing=0;e.swingDur=.3;
  if(d.ai==='ranged'){const dx=P.x-e.x,dz=P.z-e.z;shoot('e',e.x,e.z,dx,dz,11,e.dmg,d.proj||'#fff',{sz:.22,life:1.8,r:.5})}
  else{const dist=Math.hypot(P.x-e.x,P.z-e.z);fxSlash(e.x,e.z,P.x-e.x,P.z-e.z,d.range+.3,1.6,'#ff9a8a');if(d.ai==='charger'&&dist>d.range*.8){const L=dist||1;e.kx+=(P.x-e.x)/L*9;e.kz+=(P.z-e.z)/L*9}
    setTimeout(()=>{if(!enemies.includes(e)||P.dead)return;const dd=Math.hypot(P.x-e.x,P.z-e.z);if(dd<d.range+.8&&P.air<1.1)hitPlayer(e.dmg,e.x,e.z)},110)}}
function bossSpecial(e){const d=e.def;e.sp=rnd(6,9)/(d.rage||1);const r0=Math.random();
  if(d.volley&&r0<.3){e.special='volley';e.wind=.7;fxRing(e.x,e.z,2.4,'#ffd060',.7)}
  else if(d.summon&&r0<.45&&enemies.length<7){e.special='summon';e.wind=.9;fxRing(e.x,e.z,3,'#60ffd0',.9)}
  else if(Math.random()<.5){e.special='slam';e.wind=.95;e.swing=-1;fxRing(e.x,e.z,5.2,'#ff3030',.95)}
  else{e.special='burst';e.wind=.7;fxRing(e.x,e.z,2,'#d060ff',.7)}}
function updateEnemy(e,dt){const d=e.def,u=e.m.userData;const dx=P.x-e.x,dz=P.z-e.z,dist=Math.hypot(dx,dz)||1;
  if(e.alert&&!e.drawn&&u.wpn){e.drawn=true;setHeld(e,true);e.drawT=.2;fxPop(e.x,1.6,e.z,'#e4ecf6',3,2)}
  if(e.hit>0)e.hit-=dt;e.cd-=dt;e.stun-=dt;
  if(dist<d.aggro)e.alert=true;else if(dist>d.aggro*2.2&&!e.boss)e.alert=false;
  let mx=0,mz=0,sp=d.spd*(e.lv>3?1.04:1);
  if(e.wind>0){e.wind-=dt;setTint(e,0xff9a6a);if(e.wind<=0){setTint(e,tintBase());
      if(e.special==='slam'){e.special=null;e.swing=0;if(dist<5.2+.5&&P.air<1.3)hitPlayer(e.dmg*1.5,e.x,e.z);shake(.4);fxPop(e.x,.3,e.z,'#cbb28a',10,6);SFX.boom()}
      else if(e.special==='volley'){e.special=null;e.swing=0;const a0=Math.atan2(dz,dx);for(let k=-3;k<=3;k++){const a=a0+k*.22;shoot('e',e.x,e.z,Math.cos(a),Math.sin(a),10,e.dmg*.55,'#ffd060',{sz:.26,life:2})}SFX.dart()}
      else if(e.special==='summon'){e.special=null;e.swing=0;for(let k=0;k<2;k++){const a=Math.random()*TAU,n=spawnEnemy('puppet',e.x+Math.cos(a)*3,e.z+Math.sin(a)*3,Math.max(8,P.lv));if(n)n.alert=true}fxPop(e.x,1,e.z,'#60ffd0',10,5);SFX.qi()}
      else if(e.special==='burst'){e.special=null;e.swing=0;for(let k=0;k<10;k++){const a=k*TAU/10+Math.random()*.3;shoot('e',e.x,e.z,Math.cos(a),Math.sin(a),8.5,e.dmg*.7,'#d060ff',{sz:.28,life:2.2})}SFX.qi()}
      else enemyAttack(e)}}
  else if(e.stun<=0&&e.alert&&!P.dead){
    if(e.boss){e.sp-=dt;if(e.sp<=0&&dist<14){bossSpecial(e)}}
    if(d.ai==='ranged'){const want=dist<6?-1:dist>9.5?1:0;mx=dx/dist*want;mz=dz/dist*want;if(dist<12&&e.cd<=0&&e.wind<=0&&e.sp!==-1){startWind(e);e.cd=rnd(1.6,2.4)}}
    else{if(dist>d.range*.8){mx=dx/dist;mz=dz/dist}
      if(dist<d.range+(d.ai==='charger'?2.2:.3)&&e.cd<=0&&e.wind<=0&&!e.special){startWind(e);e.cd=rnd(1.1,1.7)}}}
  else if(!e.alert){e.wander-=dt;if(e.wander<=0){e.wander=rnd(1.5,4);const a=Math.random()*TAU,on=Math.random()<.5;e.wx=on?Math.cos(a):0;e.wz=on?Math.sin(a):0}mx=e.wx*.35;mz=e.wz*.35}
  if(d.hop){e.ph+=0;const hp=Math.abs(Math.sin(T*4+e.id||0));sp*=hp>.4?1.4:.2;e.hopY=hp*.7}
  e.vx=lerp(e.vx,mx*sp,Math.min(1,dt*10));e.vz=lerp(e.vz,mz*sp,Math.min(1,dt*10));
  e.x+=(e.vx+e.kx)*dt;e.z+=(e.vz+e.kz)*dt;e.kx*=Math.pow(.0008,dt);e.kz*=Math.pow(.0008,dt);
  if(dist<d.r+.45){const push=(d.r+.45-dist);e.x-=dx/dist*push*.5;e.z-=dz/dist*push*.5;if(P.air<.8){P.x+=dx/dist*push*.35;P.z+=dz/dist*push*.35}}
  pushCols(e,d.r,0);
  if(e.hit>0)setTint(e,0xff6a6a);else if(e.wind<=0&&e._tint!==tintBase())setTint(e,tintBase());
  if(dist>.1&&(mx||mz||e.wind>0)){turn(e.m,dx/dist,dz/dist)}
  e.m.position.set(e.x,0,e.z);animSpr(e,dt,Math.hypot(e.vx,e.vz)>.5)}

/* ---- main update ---- */
function updatePlayer(dt){
  if(P.armed&&T>P.armT&&P.lock<=0&&!P.dash&&!P.jump)setArmed(false);P.inv=Math.max(0,P.inv-dt);P.stDelay=Math.max(0,(P.stDelay||0)-dt);if(P.stDelay<=0&&P.st<P.d.maxSt)P.st=Math.min(P.d.maxSt,P.st+dt*(20+P.a.agi*.3));P.rollCd=Math.max(0,P.rollCd-dt);P.jumpCd=Math.max(0,P.jumpCd-dt);P.mechCd=Math.max(0,P.mechCd-dt);P.lock=Math.max(0,P.lock-dt);P.combatT+=dt;
  if(P.shieldT>0){P.shieldT-=dt;if(P.shieldT<=0){P.shield=0;P.refl=0}}
  if(P.queueT>0){P.queueT-=dt;if(P.lock<=0&&P.queue){const q=P.queue;P.queue=0;press(q)}}
  if(T-P.lastIn>P.d.win+.25&&P.buf.length){P.buf=[]}
  if(T>comboHide)$('combo').style.opacity=0;
  if(P.pulse){P.pulse.t-=dt;if(P.pulse.t<=0){P.pulse.t=.16;P.pulse.n--;const ang=Math.atan2(P.fz,P.fx);for(const e of enemies.slice()){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);if(d>6+e.def.r)continue;if((dx*P.fx+dz*P.fz)/(d||1)<.5)continue;hurt(e,qiD()*1.3,dx,dz,'qi',{kb:6})}
    for(let k=0;k<5;k++)fxPop(P.x+P.fx*(1.5+k*.9),1.2,P.z+P.fz*(1.5+k*.9),'#6fdcff',2,2);SFX.qi();if(P.pulse.n<=0)P.pulse=null}}
  const mv=getMove(),moving=mv.x||mv.z;
  if(P.dead){animSpr(P,dt,false);return}
  if(P.dash){const D=P.dash;D.t+=dt;P.x+=D.dx*D.sp*dt*(1-D.t/D.dur*.55);P.z+=D.dz*D.sp*dt*(1-D.t/D.dur*.55);turn(P.m,D.dx,D.dz);P.fx=D.dx;P.fz=D.dz;if(Math.random()<.5)fxPop(P.x,.3,P.z,'#d9cdb0',1,1.5);if(D.t>=D.dur)P.dash=null;pushCols(P,.5,0)}
  else if(P.jump){const J=P.jump;J.t+=dt;const k=Math.min(1,J.t/J.dur);P.air=J.base*(1-k)+Math.sin(Math.PI*k)*J.h;let mx=mv.x||0,mz=mv.z||0;
    P.x+=(J.dx*J.sp*P.d.speed*.8+mx*P.d.speed*.4)*dt;P.z+=(J.dz*J.sp*P.d.speed*.8+mz*P.d.speed*.4)*dt;pushCols(P,.5,P.air);if(k>=1)landing()}
  else{let sp=P.d.speed;if(P.lock>0)sp*=.25;if(P.meditating)sp=0;let inW=false;for(const w of Z.water||[])if(P.x>w.x1&&P.x<w.x2&&P.z>w.z1&&P.z<w.z2){inW=true;sp*=.62}
    const tx=mv.x*sp,tz=mv.z*sp;P.vx=lerp(P.vx,tx,Math.min(1,dt*14));P.vz=lerp(P.vz,tz,Math.min(1,dt*14));
    P.x+=(P.vx+P.kx)*dt;P.z+=(P.vz+P.kz)*dt;if(moving&&P.lock<=0){P.fx=mv.x/Math.hypot(mv.x,mv.z);P.fz=mv.z/Math.hypot(mv.x,mv.z);turn(P.m,P.fx,P.fz)}
    if(inW&&moving&&Math.random()<.2)fxPop(P.x,.2,P.z,'#9fd8ff',1,1.5);pushCols(P,.5,0)}
  P.kx*=Math.pow(.001,dt);P.kz*=Math.pow(.001,dt);
  /* gates */
  for(const s in Z.exits){const v=SIDE_V[s],hw=Z.w/2,hh=Z.h/2;let past=false;
    if(s==='E')past=P.x>hw-2.4&&Math.abs(P.z)<GAP;else if(s==='W')past=P.x<-hw+2.4&&Math.abs(P.z)<GAP;else if(s==='N')past=P.z<-hh+2.4&&Math.abs(P.x)<GAP;else past=P.z>hh-2.4&&Math.abs(P.x)<GAP;
    if(!past)continue;const lk=SIDE_LOCK[Zid+'.'+s];
    if(lk&&!lk()){if(T-(P.hintT||-9)>3){P.hintT=T;toast(SIDE_HINT[Zid+'.'+s],'bad',4000);SFX.hurt()}if(s==='E')P.x=hw-2.5;else if(s==='W')P.x=-hw+2.5;else if(s==='N')P.z=-hh+2.5;else P.z=hh-2.5;P.vx=P.vz=0}
    else{switchZone(Z.exits[s],Zid)}}
  /* regen / meditate */
  const still=!moving&&!P.dash&&!P.jump&&P.lock<=0;P.stillT=still?(P.stillT||0)+dt:0;P.meditating=P.stillT>1.2&&P.combatT>3&&P.qi<P.d.maxQi*.999;
  P.qi=Math.min(P.d.maxQi,P.qi+dt*P.d.qiRegen*(P.meditating?3:(P.combatT>3?1:.4)));if(P.meditating&&P.hp<P.d.maxHp)P.hp=Math.min(P.d.maxHp,P.hp+dt*2);
  P.aura.material.opacity=lerp(P.aura.material.opacity,P.meditating?.7:P.shield>0?.8:0,Math.min(1,dt*6));P.aura.scale.setScalar(1+Math.sin(T*5)*.08+(P.shield>0?1.2:0));
  P.m.position.set(P.x,0,P.z);P.ph+=0;const rolling=!!P.dash;
  P.m.userData.spr.material.opacity=(P.inv>0&&!rolling&&Math.floor(T*20)%2)?.45:1;
  animSpr(P,dt,moving&&!P.dash,rolling?Math.min(1,P.dash.t/P.dash.dur):null);P.m.children.forEach(c=>{if(c.isMesh&&c.geometry===shadowGeo){const f=1-Math.min(.6,P.air*.25);c.scale.set(.66*f,1,.45*f)}});
  /* pickups */
  for(const p of pickups.slice()){p.t+=dt;p.m.position.y=.7+Math.sin(p.t*4)*.15;if(Math.hypot(p.x-P.x,p.z-P.z)<1.5){pickups.splice(pickups.indexOf(p),1);zg.remove(p.m);SFX.pick();
    if(p.kind==='herb'){P.hp=Math.min(P.d.maxHp,P.hp+P.d.maxHp*.3);dnum(P.x,3,P.z,'+HP','heal');questEvent('herb')}else{P.qi=Math.min(P.d.maxQi,P.qi+P.d.maxQi*.5);dnum(P.x,3,P.z,'+Qi','exp')}}else if(p.t>40){pickups.splice(pickups.indexOf(p),1);zg.remove(p.m)}}
}
function updateWorld(dt){
  for(const e of enemies.slice())updateEnemy(e,dt);
  for(const n of npcs){const d=Math.hypot(P.x-n.x,P.z-n.z);if(d<6)turn(n.m,(P.x-n.x)/(d||1),(P.z-n.z)/(d||1));animSpr(n,dt,false);
    const fl=npcFlag(n);if(fl!==n._fl){n._fl=fl}}
  for(const p of projs.slice()){p.life-=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.m.position.x=p.x;p.m.position.z=p.z;let dead=p.life<=0;
    if(p.owner==='p'){for(const e of enemies.slice()){if(p.hit.includes(e))continue;if(Math.hypot(e.x-p.x,e.z-p.z)<e.def.r+p.r){p.hit.push(e);hurt(e,p.dmg,p.vx,p.vz,p.style,{kb:p.kb});if(!p.pierce){dead=true;break}}}}
    else if(!P.dead&&P.air<1.2&&Math.hypot(P.x-p.x,P.z-p.z)<.7){hitPlayer(p.dmg,p.x-p.vx,p.z-p.vz);dead=true}
    if(Math.abs(p.x)>Z.w/2+2||Math.abs(p.z)>Z.h/2+2)dead=true;if(!dead&&blocksShot(p.x,p.z)){dead=true;fxPop(p.x,1.2,p.z,'#ddd',3,2)}
    if(dead){projs.splice(projs.indexOf(p),1);zg.remove(p.m);disposeTree(p.m)}}
  for(const tr of traps.slice()){tr.t+=dt;tr.m.children[1].position.y=.25+Math.sin(tr.t*6)*.05;if(tr.t>tr.ttl){fireTrap(tr);continue}if(tr.t>.5)for(const e of enemies)if(Math.hypot(e.x-tr.x,e.z-tr.z)<1.5+e.def.r){fireTrap(tr);break}}
  for(const h of hazards){h.ph+=dt;const c=h.ph%2.6,up=c>1.9,warn=c>1.3&&c<=1.9;h.sg.position.y=lerp(h.sg.position.y,up?0:-1.4,Math.min(1,dt*20));h.ring.material.opacity=up?.9:warn?(Math.floor(T*10)%2?.7:.2):.15;
    if(up&&!h.hitDone&&Math.hypot(P.x-h.x,P.z-h.z)<h.r&&P.air<.9){h.hitDone=1;hitPlayer(16+Z.lv[1]*1.5,h.x,h.z)}if(!up)h.hitDone=0}
  for(const f of fxs.slice()){f.t+=dt;const k=f.t/f.dur;if(f.k==='ring'){f.m.scale.setScalar(1+f.r*k);f.m.material.opacity=.8*(1-k)}else if(f.k==='slash'){f.m.scale.setScalar(1+.2*k);f.m.material.opacity=.75*(1-k)}else{f.m.position.x+=f.vx*dt;f.m.position.z+=f.vz*dt;f.vy-=14*dt;f.m.position.y=Math.max(.05,f.m.position.y+f.vy*dt);f.m.material.opacity=1-k}
    if(k>=1){fxs.splice(fxs.indexOf(f),1);zg.remove(f.m);if(f.m.userData.own)disposeTree(f.m)}}
  for(const s of sway){if(s.bob)s.bob.position.y=s.y0+Math.sin(T*2+s.p)*.12;else if(s.flick){s.g.scale.y=s.sy*(1+Math.sin(T*18+s.p)*.1)}}
  for(const m of mists){if(m.fire){m.m.position.y+=Math.sin(T*2+m.p)*.004;m.m.material.opacity=.5+Math.sin(T*3+m.p)*.4}else{m.m.position.x+=m.v*dt*.5;if(m.m.position.x>Z.w/2)m.m.position.x=-Z.w/2}}
  for(const t of waterMats){t.offset.x=(T*.05)%1;t.offset.y=Math.sin(T*.5)*.05}
  for(const r of respawns.slice())if(T>=r.t&&!Z.interior){const p=randSpawn();if(Math.hypot(p.x-P.x,p.z-P.z)>16){respawns.splice(respawns.indexOf(r),1);spawnEnemy(r.type,p.x,p.z,r.lv)}else r.t+=3}
  const boss=enemies.find(e=>e.boss&&e.alert&&Math.hypot(e.x-P.x,e.z-P.z)<e.def.aggro*1.4);const bb=$('bossbar');
  if(boss){bb.style.display='block';$('bossname').textContent=boss.def.n;bb.querySelector('i').style.width=Math.max(0,boss.hp/boss.maxHp*100)+'%'}else bb.style.display='none'}
function update(dt){T+=dt;if(!P)return;updatePlayer(dt);updateWorld(dt);updateNear();shakeT=Math.max(0,shakeT-dt*2)}
