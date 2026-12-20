'use strict';
/* ===== JIANGHU CHRONICLE 江湖录 — part 1: core, settings, renderer, catalogue ===== */
const $=id=>document.getElementById(id);
const rnd=(a,b)=>a+Math.random()*(b-a),rint=(a,b)=>Math.floor(rnd(a,b+1)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const isTouchDev=('ontouchstart' in window)||navigator.maxTouchPoints>0;

/* ---------- settings & save ---------- */
const STORE='jianghu25d_v2';
const DEF={mode:'auto',sound:true,music:true,voice:true,
  keys:{up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',b1:'KeyJ',b2:'KeyK',b3:'KeyL',b4:'KeyU',b5:'KeyI',jump:'Space',roll:'ControlLeft',act:'KeyE',pot1:'KeyQ',pot2:'KeyF'},
  touch:{scale:1,opacity:.8,extra:true,pos:{joy:[.13,.74],b1:[.9,.78],b2:[.78,.85],b3:[.75,.67],b4:[.89,.57],b5:[.63,.85],b6:[.62,.66],b7:[.5,.86],act:[.9,.4]}}};
let SET=JSON.parse(JSON.stringify(DEF)),SAVE=null;
function loadStore(){try{const s=JSON.parse(localStorage.getItem(STORE)||'null');if(!s)return;
  if(s.set){const o=s.set;SET.mode=o.mode||SET.mode;if(typeof o.sound==='boolean')SET.sound=o.sound;if(typeof o.music==='boolean')SET.music=o.music;if(typeof o.voice==='boolean')SET.voice=o.voice;
    SET.keys=Object.assign({},DEF.keys,o.keys||{});const t=o.touch||{};SET.touch={scale:t.scale||1,opacity:t.opacity||.8,extra:t.extra!==false,pos:Object.assign({},DEF.touch.pos,t.pos||{})}}
  SAVE=s.save||null}catch(e){}}
function saveStore(){try{localStorage.setItem(STORE,JSON.stringify({set:SET,save:SAVE}))}catch(e){}}
loadStore();

/* ---------- audio ---------- */
let AC=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){}}return AC}
function tone(f1,f2,dur,type,vol){if(!SET.sound)return;const a=ac();if(!a)return;try{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type||'sine';o.frequency.setValueAtTime(f1,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);g.gain.setValueAtTime(vol||.05,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g);g.connect(a.destination);o.start();o.stop(t+dur)}catch(e){}}
const SFX={hit:()=>tone(220,60,.12,'square',.04),swing:()=>tone(520,160,.1,'sawtooth',.025),qi:()=>tone(400,1000,.25,'sine',.05),dart:()=>tone(1200,500,.08,'triangle',.035),hurt:()=>tone(150,50,.2,'sawtooth',.06),boom:()=>tone(120,30,.4,'square',.07),
  lvl:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f,.25,'triangle',.05),i*90)),pick:()=>tone(700,1200,.12,'sine',.04),leap:()=>tone(300,900,.18,'sine',.04),
  disc:()=>[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,f*1.01,.4,'sine',.05),i*110)),talk:()=>tone(500,520,.05,'square',.02)};

/* ---------- renderer (pixel look: low-res buffer, nearest upscale) ---------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
$('game').appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.OrthographicCamera(-10,10,10,-10,8,120);
const CAMOFF=new THREE.Vector3(0,40,28.5);
const amb=new THREE.AmbientLight(0xffffff,.75),sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(-12,24,10);
const plight=new THREE.PointLight(0xffd9a0,0,24,1.3);
scene.add(amb,sun,plight);
const ovc=$('ov'),ovg=ovc.getContext('2d');
let PSC=2,VH=24;
function resize(){const w=innerWidth,h=innerHeight;PSC=1;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(w,h);const asp=w/h;VH=asp<1?Math.max(28,19/asp):28;
  camera.left=-VH*asp/2;camera.right=VH*asp/2;camera.top=VH/2;camera.bottom=-VH/2;camera.updateProjectionMatrix();ovc.width=w;ovc.height=h;if(typeof layoutTouch==="function")layoutTouch()}
addEventListener('resize',resize);

/* ---------- three helpers ---------- */
const GBOX=new THREE.BoxGeometry(1,1,1),GSPH=new THREE.SphereGeometry(1,10,8),GCYL=new THREE.CylinderGeometry(1,1,1,10);
[GBOX,GSPH,GCYL].forEach(g=>g.userData.keep=1);
const mc={},bc={};
function M(c,o){const k=c+(o?JSON.stringify(o):'');return mc[k]||(mc[k]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})))}
function BM(c,o){const k=c+(o?JSON.stringify(o):'');return bc[k]||(bc[k]=new THREE.MeshBasicMaterial(Object.assign({color:c},o||{})))}
function disposeTree(o){o.traverse(c=>{if(c.geometry&&!c.geometry.userData.keep)c.geometry.dispose();if(c.material&&c.material.userData&&c.material.userData.u){if(c.material.map)c.material.map.dispose();c.material.dispose()}})}
function mesh(geo,mat,x,y,z,parent){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(parent)parent.add(m);return m}
function bx(w,h,d,mat,x,y,z,parent){const m=mesh(GBOX,mat,x,y,z,parent);m.scale.set(w,h,d);return m}
function cy(r,h,mat,x,y,z,parent){const m=mesh(GCYL,mat,x,y,z,parent);m.scale.set(r,h,r);return m}
const shadowGeo=new THREE.CircleGeometry(1,14);shadowGeo.rotateX(-Math.PI/2);shadowGeo.userData.keep=1;
const shadowMat=new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function blob(r,parent){const m=mesh(shadowGeo,shadowMat,0,.1,0,parent);m.scale.set(r*1.2,1,r*.8);return m}

/* ---------- sprite entities ---------- */
const tintBase=()=>(typeof Z!=='undefined'&&Z&&Z.dark)?0xb4b4d0:0xffffff;
function mkEntity(spec,scale){const fr=getFrames(spec),g=new THREE.Group(),sc=scale||1;
  const mat=new THREE.SpriteMaterial({map:fr.dirs?fr.d.down.idle:fr.d.idle,transparent:true,alphaTest:.4});mat.color.setHex(tintBase());
  const s=new THREE.Sprite(mat);s.center.set(.5,.06);s.scale.set(fr.w*PX*sc,fr.h*PX*sc,1);g.add(s);
  g.userData={spr:s,fr,spec,wpn:(spec.k==='human'&&spec.weapon&&spec.weapon!=='none')?spec.weapon:null,sw:fr.w*PX*sc,sh:fr.h*PX*sc,fx:0,fz:1,base:tintBase()};blob(.55*sc*(fr.dirs?1:1.5),g);return g}
function setTint(e,hex){const u=e.m.userData;if(e._tint===hex)return;e._tint=hex;u.spr.material.color.setHex(hex)}
function setWeaponSpr(e,type){const u=e.m.userData;u.spec=Object.assign({},u.spec,{weapon:type});u.fr=getFrames(u.spec)}
function setHeld(e,on){const u=e.m.userData,W=u.wpn;if(!W)return;u.spec=Object.assign({},u.spec,{weapon:on?W:'none',back:on?undefined:W});u.fr=getFrames(u.spec)}
function turn(m,tx,tz){m.userData.fx=tx;m.userData.fz=tz}
/* billboards share one depth (their feet); nudge toward the camera along the view ray so tall props/counters don't slice through bodies. Ortho => no visible shift */
const SKY=.814*1.7,SKZ=.58*1.7;
function flipOf(t){if(t._fl)return t._fl;const im=t.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.translate(c.width,0);x.scale(-1,1);x.drawImage(im,0,0);const n=new THREE.CanvasTexture(c);n.magFilter=t.magFilter;n.minFilter=t.minFilter;n.generateMipmaps=t.generateMipmaps;t._fl=n;return n}
function animSpr(e,dt,moving,roll){const u=e.m.userData,fr=u.fr,s=u.spr;e.ph+=dt*(moving?9:2);
  const fx=u.fx,fz=u.fz;let dir='down',flip=false;
  if(fr.dirs){if(Math.abs(fz)>=Math.abs(fx)*.9)dir=fz>0?'down':'up';else{dir='side';flip=fx<0}}else{dir='side';flip=fx<0}
  let an='idle';if(e.swing>=0){e.swing+=dt/e.swingDur;if(e.swing>=1)e.swing=-1;else{an=e.swing<.28?'prep':'atk';if(an==='atk'&&fr.dirs&&dir==='side'){const vy=fz/(Math.hypot(fx,fz)||1);if(vy>.4)an='atkD';else if(vy<-.4)an='atkU'}}}
  if(e.drawT>0){e.drawT-=dt;if(an==='idle'||an==='walkA'||an==='walkB')an='prep'}
  if(an==='idle'&&moving)an=(Math.floor(e.ph/1.5)%2)?'walkA':'walkB';
  const set=fr.dirs?fr.d[dir]:fr.d;let mp=set[an]||(an==='prep'?set.atk:null)||set.idle;if(flip)mp=flipOf(mp);s.material.map=mp;
  const rolling=roll!=null&&roll!==false;
  if(rolling){if(!fr.roll)fr.roll=drawRoll(u.spec);s.material.map=fr.roll;const k=u.sw*.56,pr=Math.min(1,roll),ez=pr<.5?2*pr*pr:1-2*pr*(1-pr)*0-Math.pow(-2*pr+2,2)/2;s.center.set(.5,.5);s.scale.set(k,k,1);
    const side=Math.abs(fx)>=Math.abs(fz),sg=side?(fx<0?1:-1):(fz>0?-1:1);s.material.rotation=ez*TAU*2*sg;
    s.position.set(0,k*.5+Math.sin(pr*Math.PI)*.45+(e.air||0)+SKY,SKZ)}
  else{s.center.set(.5,.06);s.material.rotation=0;s.scale.set(u.sw,u.sh,1);
    s.position.set(0,(e.hopY||0)+(e.air||0)+(fr.float?.5+Math.sin(T*2+e.ph)*.22:0)+SKY,SKZ)}}

/* ---------- catalogue ---------- */
const PAL=o=>Object.assign({skin:'#f4d2b0',skinShade:'#e0b08a',hair:'#1d1a22',hairHi:'#4a4658',robe:'#f2efe6',robeShade:'#d4cfc2',trim:'#2b5d8a',belt:'#3a2a22',pants:'#2a2a36',boot:'#1c1a22',eye:'#1a1218',ribbon:'#c0392b'},o);
const H=(o,hat,weapon,ex)=>Object.assign({k:'human',pal:PAL(o),hat:hat||'none',weapon:weapon||'none'},ex||{});
const HERO=w=>H({},'none',w,{cape:'#2b5d8a'});
const ET={
 bandit:{n:'Bandit 山贼',hp:42,dmg:7,spd:3.3,exp:10,ai:'melee',r:.5,range:1.9,aggro:11,wind:.55,sc:1,spec:H({robe:'#7a4e2f',robeShade:'#5e3a22',trim:'#222',pants:'#4a3a2a',eye:'#a02020',hair:'#222'},'none','blade')},
 thug:{n:'Street Thug 地痞',hp:32,dmg:5,spd:3.7,exp:8,ai:'melee',r:.5,range:1.8,aggro:10,wind:.45,sc:1,spec:H({robe:'#8a7650',trim:'#a33',pants:'#443'},'bald','club')},
 dartman:{n:'Dart Thrower 飞镖客',hp:34,dmg:6,spd:3.4,exp:12,ai:'ranged',r:.5,aggro:14,wind:.5,proj:'#cfd8e8',sc:1,spec:H({robe:'#3b3b4a',trim:'#c33'},'straw')},
 swordsman:{n:'Wandering Swordsman 游侠',hp:58,dmg:9,spd:4.1,exp:16,ai:'melee',r:.5,range:2.2,aggro:12,wind:.45,sc:1,spec:H({robe:'#3a6aa0',robeShade:'#2a4a70',trim:'#dde'},'none','sword',{cape:'#2a4a70'})},
 viper:{n:'Bamboo Viper 竹叶青',hp:28,dmg:7,spd:5.2,exp:11,ai:'charger',r:.45,range:1.5,aggro:9,wind:.4,sc:1,spec:{k:'snake',c:'#7ac143',dark:'#c8e06a'}},
 wolf:{n:'Grey Wolf 灰狼',hp:48,dmg:9,spd:5.3,exp:15,ai:'charger',r:.6,range:1.6,aggro:13,wind:.45,sc:1,spec:{k:'beast',c:'#8a8a94',c2:'#b8b8c4',dark:'#44444e',tailTip:'#ddd'}},
 snake:{n:'Jungle Cobra 眼镜蛇',hp:40,dmg:10,spd:4.6,exp:15,ai:'charger',r:.5,range:1.7,aggro:10,wind:.4,sc:1.3,spec:{k:'snake',c:'#4a5a2a',dark:'#b0a040'}},
 boar:{n:'Wild Boar 野猪',hp:80,dmg:12,spd:4,exp:18,ai:'charger',r:.7,range:1.8,aggro:9,wind:.6,sc:1.1,spec:{k:'beast',c:'#6a4a3a',c2:'#8a6a58',dark:'#2a1a12',tusk:1,eye:'#ffcc33'}},
 disciple:{n:'Heretic Disciple 邪派弟子',hp:75,dmg:11,spd:4,exp:24,ai:'ranged',r:.5,aggro:14,wind:.6,proj:'#d060ff',sc:1,spec:H({robe:'#4a1f5a',robeShade:'#3a1048',trim:'#e0b0ff',eye:'#d060ff'},'none','none',{cape:'#2a0f35'})},
 monk:{n:'Rogue Monk 恶僧',hp:120,dmg:15,spd:3.1,exp:28,ai:'melee',r:.65,range:2.6,aggro:11,wind:.7,sc:1.15,spec:H({robe:'#c07a2a',robeShade:'#a06020',trim:'#7a1a1a',skin:'#d8a070',skinShade:'#b88050'},'bald','staff')},
 ape:{n:'Mountain Ape 山魈',hp:130,dmg:16,spd:4.3,exp:30,ai:'charger',r:.8,range:2,aggro:12,wind:.55,sc:1.35,spec:H({robe:'#5a4430',robeShade:'#4a3624',trim:'#2a1a10',pants:'#3a2a1c',skin:'#8a6a4a',skinShade:'#6a4a30',eye:'#ffcc33'},'bald','claw')},
 assassin:{n:'Shadow Assassin 影刺客',hp:70,dmg:18,spd:5,exp:34,ai:'charger',r:.5,range:1.9,aggro:15,wind:.4,sc:1,spec:H({robe:'#18181f',robeShade:'#101014',trim:'#a02020',pants:'#101014',skin:'#26262e',skinShade:'#18181f',eye:'#ff3030'},'bald','blade')},
 jiangshi:{n:'Hopping Corpse 僵尸',hp:150,dmg:17,spd:3.2,exp:36,ai:'melee',hop:1,r:.55,range:1.9,aggro:12,wind:.6,sc:1,spec:H({robe:'#1f4a44',robeShade:'#163a34',trim:'#d4c050',skin:'#a9c7a0',skinShade:'#8aa882',eye:'#ff3030'},'jiangshi','none',{stiff:1})},
 skeleton:{n:'Bone Warrior 骷髅兵',hp:110,dmg:15,spd:3.6,exp:32,ai:'melee',r:.5,range:2.1,aggro:11,wind:.5,sc:1,spec:H({robe:'#d8d4c0',robeShade:'#b8b4a0',trim:'#888',pants:'#d8d4c0',skin:'#ece8d4',skinShade:'#cfcab4',eye:'#ff6a2a',boot:'#b8b4a0'},'bald','blade')},
 ghost:{n:'Wailing Spirit 怨灵',hp:80,dmg:14,spd:3.3,exp:38,ai:'ranged',r:.5,aggro:15,wind:.7,proj:'#8fb0ff',sc:1.1,spec:{k:'ghost'}},
 cavespider:{n:'Cave Spider 洞蛛',hp:110,dmg:16,spd:4.9,exp:36,ai:'charger',r:.8,range:1.9,aggro:12,wind:.45,sc:1.2,spec:{k:'spider',c:'#2a2230',mark:'#a02020'}},
 guardian:{n:'Mechanism Guardian 机关人',hp:220,dmg:22,spd:2.8,exp:52,ai:'melee',r:.7,range:2.4,aggro:11,wind:.8,sc:1.3,spec:H({robe:'#8a6a3a',robeShade:'#6a4a22',trim:'#4ad0d0',skin:'#a88848',skinShade:'#8a6a30',eye:'#4af0f0',pants:'#6a4a22'},'bald','blade')},
 b_bandit:{boss:1,n:'Black Wind Chief 黑风寨主',hp:340,dmg:11,spd:3.4,exp:90,ai:'melee',r:.9,range:2.8,aggro:16,wind:.7,sc:1.6,spec:H({robe:'#4a1818',robeShade:'#380e0e',trim:'#d4a93a',eye:'#ff3030'},'none','blade',{cape:'#2a0a0a'})},
 b_bamboo:{boss:1,n:'Bamboo Sword Saint 竹剑圣',hp:520,dmg:14,spd:4.6,exp:150,ai:'melee',r:.8,range:3,aggro:16,wind:.5,sc:1.55,spec:H({robe:'#3f8a4a',robeShade:'#2f6a38',trim:'#e8f0c0'},'straw','sword',{cape:'#2a5a30'})},
 b_tiger:{boss:1,n:'Mountain Tyrant Tiger 山君',hp:820,dmg:19,spd:5,exp:240,ai:'charger',r:1.1,range:2.6,aggro:16,wind:.6,sc:2.1,spec:{k:'beast',c:'#d0782a',c2:'#f0c080',dark:'#2a1608',stripes:1,eye:'#ffee33'}},
 b_leader:{boss:1,n:'Tianluo Sect Leader 天罗掌门',hp:1150,dmg:23,spd:4.2,exp:340,ai:'melee',r:.9,range:3,aggro:18,wind:.6,sc:1.65,spec:H({robe:'#e0e0ea',robeShade:'#b8b8c8',trim:'#2a4a90',hair:'#ddd',hairHi:'#fff',eye:'#6ac0ff'},'none','sword',{cape:'#4a6ac0'})},
 b_corpse:{boss:1,n:'Corpse King 尸王',hp:1600,dmg:28,spd:3.6,exp:480,ai:'melee',hop:1,r:1,range:3,aggro:18,wind:.7,sc:1.9,spec:H({robe:'#202a28',trim:'#d4c050',skin:'#8fb888',skinShade:'#6f9868',eye:'#ff3030'},'crown','none',{stiff:1})},
 b_master:{boss:1,n:'Mechanism Master 机关宗师',hp:2100,dmg:33,spd:3.8,exp:700,ai:'melee',r:1.1,range:3.2,aggro:20,wind:.6,sc:2,spec:H({robe:'#7a5a2a',robeShade:'#5a4018',trim:'#4af0f0',skin:'#b89850',skinShade:'#987a30',eye:'#4af0f0'},'bald','spear',{cape:'#3a2a10'})}
};
const WEAPONS={
 sword:{n:'Iron Sword 铁剑',range:3.2,arc:2.3,mul:1,lock:.46,kb:5,desc:'Balanced arc slash.'},
 staff:{n:'Monk Staff 禅杖',range:3.2,arc:6.28,mul:.82,lock:.55,kb:8,desc:'360° sweep, strong knockback.',lv:2},
 spear:{n:'Ironwood Spear 铁木枪',range:5.2,arc:.75,mul:1.2,lock:.6,kb:3,desc:'Long narrow thrust.',lv:3},
 fan:{n:'Steel Fan 铁扇',range:2.7,arc:2.1,mul:.78,lock:.3,kb:3,desc:'Very fast, lighter hits.',lv:4}
};
const GAP=6,SIDE_V={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
const INT=(id,en,cn,npcs,kind)=>({interior:1,en,cn,w:24,h:18,lv:[0,0],sky:'#1b1410',fogN:300,fogF:600,amb:.9,sun:.35,dark:0,exits:{},spawn:{x:0,z:6},spawns:[],npcs,build:()=>roomBuild(kind)});
const ZONES={
 town:{en:'Open Street',cn:'青石镇',w:80,h:80,lv:[1,2],gt:'grassA',sky:'#cfd9a8',fogN:60,fogF:180,amb:.85,sun:.55,dark:0,exits:{E:'jungle',N:'mountain',W:'bamboo'},spawn:{x:0,z:12},
   spawns:[['bandit',5],['thug',4],['dartman',2]],boss:['b_bandit',-24,-26],npcs:[['villager',-8,12],['elder',9,6]],build:()=>buildTown()},
 bamboo:{en:'Bamboo Grove',cn:'翠竹林',w:84,h:84,lv:[2,4],gt:'grassB',sky:'#b8d8a0',fogN:45,fogF:140,amb:.8,sun:.5,dark:0,exits:{E:'town'},spawn:{x:0,z:0},
   spawns:[['swordsman',4],['dartman',3],['viper',4]],boss:['b_bamboo',-26,-8],npcs:[],build:()=>buildBamboo()},
 jungle:{en:'Dense Jungle',cn:'莽荒丛林',w:92,h:92,lv:[3,6],gt:'grassC',sky:'#7a9f78',fogN:35,fogF:110,amb:.66,sun:.45,dark:.3,exits:{W:'town',N:'secret'},spawn:{x:0,z:12},
   spawns:[['wolf',5],['snake',4],['boar',3]],boss:['b_tiger',24,12],npcs:[],build:()=>buildJungle()},
 mountain:{en:'Deep Mountains',cn:'苍茫深山',w:92,h:92,lv:[5,8],gt:'dirtM',sky:'#b0c0d0',fogN:50,fogF:150,amb:.8,sun:.6,dark:0,exits:{S:'town',N:'dungeon'},spawn:{x:0,z:30},
   spawns:[['disciple',4],['monk',3],['ape',3],['assassin',2]],boss:['b_leader',20,-20],npcs:[],build:()=>buildMountain()},
 dungeon:{en:'Forgotten Dungeon',cn:'幽冥地宫',w:76,h:76,lv:[7,10],gt:'tileD',sky:'#07060a',fogN:6,fogF:32,amb:.5,sun:.1,dark:1,exits:{S:'mountain',E:'secret'},spawn:{x:0,z:30},
   spawns:[['jiangshi',5],['skeleton',4],['ghost',3],['cavespider',3]],boss:['b_corpse',-20,-20],npcs:[['gravekeeper',-6,26]],build:()=>buildDungeon()},
 secret:{en:'Secret Passage',cn:'机关密道',w:28,h:112,lv:[9,12],gt:'tileS',sky:'#050a0c',fogN:6,fogF:32,amb:.5,sun:.1,dark:1,exits:{N:'dungeon',S:'jungle'},spawn:{x:0,z:40},
   spawns:[['guardian',4],['assassin',4],['dartman',3],['cavespider',2]],boss:['b_master',0,-36],npcs:[],build:()=>buildSecret()},
 in_inn:INT('in_inn',"Wanderer's Rest Inn",'悦来客栈',[['mei',6,-5.5],['drunk',-6,1]],'inn'),
 in_smith:INT('in_smith','Old Tie’s Forge','老铁铁匠铺',[['tie',3,-4.5]],'smith'),
 in_herb:INT('in_herb','Hua’s Herb Shop','回春堂',[['hua',4,-5]],'herb'),
 in_hut:INT('in_hut','Hermit’s Bamboo Hut','竹隐小筑',[['zhu',0,-3.5]],'hut'),
 in_hunter:INT('in_hunter',"Hunter Wu's Lodge",'猎户木屋',[['wu',-3,-3.5]],'hunter'),
 in_temple:INT('in_temple','Cloud-Rest Temple','云栖寺',[['huiming',5,-3]],'temple')
};
const SIDE_LOCK={'mountain.N':()=>P.flags.dungeonOpen,'dungeon.E':()=>P.flags.passageOpen,'jungle.N':()=>P.flags.passageOpen};
const SIDE_HINT={'mountain.N':'The old sect gate is sealed. 封印 — Abbot Huiming may know how to break it.','dungeon.E':'A bronze seal blocks the passage. The Gravekeeper knows its secret.','jungle.N':'The hidden passage is sealed. 封印'};

/* ---------- state ---------- */
let T=0,paused=true,started=false,menuOpen=false,editing=false,dlg=null;
let P=null,Z=null,Zid='',zg=null,shakeT=0,camX=0,camZ=0,switching=false;
let enemies=[],npcs=[],projs=[],traps=[],pickups=[],fxs=[],hazards=[],sway=[],mists=[],respawns=[],extraLights=[],waterMats=[];
const bossDown={};
const GLYPH={1:'拳',2:'兵',3:'内',4:'暗',5:'关',6:'轻',7:'滚'};
const GNAME={1:'Strike',2:'Weapon',3:'Qi',4:'Hidden',5:'Trap',6:'Leap',7:'Roll'};
const ATTR={str:['Strength 力','Raises fist & weapon damage.'],int:['Inner Power 内','Raises Qi pool, regen and Qi damage.'],agi:['Agility 敏','Move speed, critical chance, hidden-weapon damage.'],vit:['Vitality 体','Max HP and damage reduction.'],wis:['Insight 悟','Combo window, mechanism power, EXP gain.']};
const STYLES={fist:'Fist 外功·拳',weapon:'Weapon 兵器',qi:'Inner Qi 内功',hid:'Hidden Weapons 暗器',mech:'Mechanisms 机关'};
const expNeed=L=>Math.round(40*Math.pow(L,1.6));
function newPlayer(){const g=mkEntity(HERO('sword'),1.05);g.userData.spec=HERO('sword');scene.add(g);
  const aura=mesh(new THREE.RingGeometry(.7,1,24),BM('#6fdcff',{transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}),0,.06,0,g);aura.rotation.x=-Math.PI/2;
  return{m:g,aura,x:0,z:0,fx:0,fz:1,vx:0,vz:0,kx:0,kz:0,lv:1,exp:0,pts:3,a:{str:5,int:5,agi:5,vit:5,wis:5},mastery:{fist:0,weapon:0,qi:0,hid:0,mech:0},disc:{},weapons:['sword'],wp:'sword',
    hp:1,qi:1,lock:0,queue:0,queueT:0,buf:[],lastIn:-9,inv:0,shield:0,shieldT:0,dash:null,jump:null,air:0,mechCd:0,rollCd:0,jumpCd:0,ph:0,swing:-1,swingDur:.3,dead:false,frozen:false,combatT:99,meditating:false,d:null,kills:0,
    q:{},flags:{},ret:null,near:null,hopY:0,coins:0,pot:{h:1,q:1},own:{},eq:{armor:null,charm:null},ways:{}}}
function recalc(){const a=P.a,L=P.lv;P.d={maxSt:Math.round(90+a.vit*2+L*2),maxHp:Math.round(80+a.vit*12+L*6),maxQi:Math.round(40+a.int*6+L*2),speed:Math.min(9,5.6+a.agi*.08),crit:Math.min(.6,.04+a.agi*.006),def:Math.min(.5,a.vit*.004),win:1+a.wis*.012,qiRegen:1.6+a.int*.14,expMul:1+a.wis*.012};applyEq();P.hp=Math.min(P.hp,P.d.maxHp);P.qi=Math.min(P.qi,P.d.maxQi);P.st=Math.min(P.st==null?P.d.maxSt:P.st,P.d.maxSt)}
const mLv=k=>1+Math.floor(Math.sqrt(P.mastery[k]/4)),mMul=k=>1+(mLv(k)-1)*.06;
const fistD=()=>(9+P.a.str*1.4)*mMul('fist'),weapD=()=>(14+P.a.str*1.9)*WEAPONS[P.wp].mul*mMul('weapon'),qiD=()=>(12+P.a.int*2.4)*mMul('qi'),hidD=()=>(6+P.a.agi*.9+P.a.wis*.7)*mMul('hid'),mechD=()=>(22+P.a.wis*2.6+P.a.int*.6)*mMul('mech');

/* ---------- UI helpers ---------- */
function toast(t,cls,ms){const c=$('toasts'),d=document.createElement('div');d.className='toast '+(cls||'');d.textContent=t;c.appendChild(d);while(c.children.length>4)c.firstChild.remove();setTimeout(()=>d.remove(),(ms||3100))}
function banner(a,b){if(typeof AUD!=='undefined'&&/章/.test(a))AUD.gong(.1);const e=$('banner');e.querySelector('b').textContent=a;e.querySelector('span').textContent=b;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function dnum(x,y,z,txt,cls){const v=new THREE.Vector3(x,y,z).project(camera);const L=$('dn'),d=document.createElement('div');d.className='dn '+(cls||'');d.textContent=txt;d.style.left=((v.x*.5+.5)*innerWidth)+'px';d.style.top=((-v.y*.5+.5)*innerHeight)+'px';L.appendChild(d);if(L.children.length>36)L.firstChild.remove();setTimeout(()=>d.remove(),900)}
let comboHide=0;
function showCombo(){const c=$('combo');c.innerHTML=P.buf.map(b=>`<div class="chip c${b}">${GLYPH[b]}</div>`).join('');c.style.opacity=1;comboHide=T+P.d.win+.4}
