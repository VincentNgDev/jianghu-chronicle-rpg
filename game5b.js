'use strict';
/* ===== part 5b: coins, potions, equipment, shops, waystones ===== */
const ITEMS={
 vest:{slot:'armor',n:'Hemp Vest 麻衣',price:50,def:.04,desc:'Defence +4%'},
 jerkin:{slot:'armor',n:'Leather Jerkin 皮甲',price:160,def:.08,hp:20,desc:'Defence +8% · HP +20'},
 mail:{slot:'armor',n:'Iron-Scale Mail 铁鳞甲',price:420,def:.14,hp:40,spd:-.3,desc:'Defence +14% · HP +40 · slightly slower'},
 jade:{slot:'charm',n:'Jade Pendant 玉佩',price:120,qi:20,reg:.6,desc:'Qi +20 · Qi regen +0.6'},
 fang:{slot:'charm',n:'Tiger Fang Charm 虎牙坠',price:260,crit:.06,hp:10,desc:'Crit +6% · HP +10'},
 swift:{slot:'charm',n:'Swift Wind Charm 疾风符',price:200,st:30,spd:.3,desc:'Stamina +30 · speed +0.3'}
};
const SHOPS={herb:{pot:true,items:['jade','swift']},smith:{items:['vest','jerkin','mail','fang']}};
function applyEq(){if(!P||!P.eq)return;for(const sl of['armor','charm']){const it=ITEMS[P.eq[sl]];if(!it)continue;const d=P.d;d.def=Math.min(.6,d.def+(it.def||0));d.maxHp+=it.hp||0;d.maxQi+=it.qi||0;d.maxSt+=it.st||0;d.crit=Math.min(.7,d.crit+(it.crit||0));d.speed+=it.spd||0;d.qiRegen+=it.reg||0}}
function equipItem(id){const it=ITEMS[id];if(!it||!P.own[id])return;P.eq[it.slot]=id;recalc();toast('Equipped '+it.n)}
function eqHtml(){let h='<h2 style="margin-top:22px">Equipment 装备</h2>';for(const sl of['armor','charm']){h+=`<h3>${sl==='armor'?'Armor 护甲':'Charm 护符'}</h3>`;const own=Object.keys(ITEMS).filter(k=>ITEMS[k].slot===sl&&P.own[k]);
    if(!own.length)h+='<div class="row"><div class="grow"><small>Nothing yet — try the smithy or the herb shop.</small></div></div>';
    for(const k of own)h+=`<div class="row"><div class="grow"><b>${ITEMS[k].n}</b><small>${ITEMS[k].desc}</small></div><button class="btn sm ${P.eq[sl]===k?'pri':''}" data-eqi="${k}">${P.eq[sl]===k?'Equipped':'Equip'}</button></div>`}
  return h}
function usePotion(t){if(!P||P.dead||paused||P.pCd>T)return;const k=t==='h'?'h':'q';if(!P.pot[k]){toast('No '+(k==='h'?'healing tonics':'Qi pills')+' — buy more from the herbalist','bad',1800);return}
  if(k==='h'&&P.hp>=P.d.maxHp-1||k==='q'&&P.qi>=P.d.maxQi-1){toast('Already full','',900);return}
  P.pot[k]--;P.pCd=T+1;if(k==='h'){P.hp=Math.min(P.d.maxHp,P.hp+P.d.maxHp*.5);dnum(P.x,3,P.z,'+HP','heal')}else{P.qi=Math.min(P.d.maxQi,P.qi+P.d.maxQi*.6);dnum(P.x,3,P.z,'+Qi','exp')}SFX.pick();fxRing(P.x,P.z,2,k==='h'?'#6fe0a8':'#6fdcff',.35)}
let _hx='';function hudExtra(){const s=P.pot.h+'|'+P.pot.q+'|'+P.coins;if(s===_hx)return;_hx=s;$('potH').textContent='🍵 '+P.pot.h;$('potQ').textContent='💧 '+P.pot.q;$('coins').textContent='💰 '+P.coins}
$('potH').addEventListener('pointerdown',e=>{e.preventDefault();usePotion('h')});$('potQ').addEventListener('pointerdown',e=>{e.preventDefault();usePotion('q')});
function innRest(){if(P.coins<10){toast('You need 10 coins for a room','bad');return}P.coins-=10;P.hp=P.d.maxHp;P.qi=P.d.maxQi;P.st=P.d.maxSt;toast('You rest well. HP and Qi restored. 休息','good');SFX.lvl();saveGame()}

/* generic modal panel */
const PNL=document.createElement('div');PNL.id='pnl';PNL.className='ov';PNL.innerHTML='<div class="panel"><div class="tabs"><b id="pnlT" style="flex:1;font-size:18px;align-self:center"></b><button id="pnlX">✕ Close</button></div><div id="pnlB"></div></div>';document.body.appendChild(PNL);
let panelOpen=false,panelFn=null;
function openPanel(title,fn){panelOpen=true;panelFn=fn;paused=true;KEYS.clear();JOY.x=JOY.z=0;$('pnlT').textContent=title;PNL.classList.add('on');$('pnlB').innerHTML=fn()}
function closePanel(){panelOpen=false;PNL.classList.remove('on');paused=!!dlg||menuOpen;saveGame()}
const rePanel=()=>{if(panelOpen)$('pnlB').innerHTML=panelFn()};
$('pnlX').onclick=closePanel;

/* shop */
function openShop(kind){const S=SHOPS[kind];
  openPanel(kind==='herb'?'Hua’s Herb Shop 回春堂':'Old Tie’s Forge 老铁铁匠铺',()=>{
    let h=`<div class="card">💰 <b>${P.coins}</b> coins · 🍵 ${P.pot.h} · 💧 ${P.pot.q}</div>`;
    if(S.pot)h+=`<h3>Supplies</h3><div class="row"><div class="grow"><b>Healing Tonic 回春散</b><small>Restore 50% HP · hotkey ${keyName(SET.keys.pot1)} or tap 🍵</small></div><button class="btn sm" data-buy="potH">30 💰</button></div>
      <div class="row"><div class="grow"><b>Qi Pill 聚气丸</b><small>Restore 60% Qi · hotkey ${keyName(SET.keys.pot2)} or tap 💧</small></div><button class="btn sm" data-buy="potQ">30 💰</button></div>`;
    h+='<h3>Equipment</h3>';
    for(const k of S.items){const it=ITEMS[k],own=P.own[k];h+=`<div class="row"><div class="grow"><b>${it.n}</b><small>${it.desc}</small></div>${own?`<button class="btn sm ${P.eq[it.slot]===k?'pri':''}" data-eqi="${k}">${P.eq[it.slot]===k?'Equipped':'Equip'}</button>`:`<button class="btn sm" data-buy="${k}">${it.price} 💰</button>`}</div>`}
    return h})}
$('pnlB').addEventListener('click',e=>{const d=e.target.dataset;if(!d)return;
  if(d.buy){const id=d.buy;if(id==='potH'||id==='potQ'){const k=id==='potH'?'h':'q';if(P.coins<30){toast('Not enough coins','bad');return}if(P.pot[k]>=9){toast('You can’t carry more','bad');return}P.coins-=30;P.pot[k]++;SFX.pick()}
    else{const it=ITEMS[id];if(P.coins<it.price){toast('Not enough coins','bad');return}P.coins-=it.price;P.own[id]=1;equipItem(id);SFX.pick()}rePanel()}
  else if(d.eqi){equipItem(d.eqi);rePanel()}
  else if(d.go){const id=d.go;closePanel();if(id!==Zid){const sp=ZONES[id].spawn;switchZone(id,null,{x:sp.x+4,z:sp.z+1.5})}}});

/* waystones (fast travel) */
function addWaystone(){const sp=Z.spawn,x=sp.x+4,z=sp.z-1.5,g=new THREE.Group();
  cy(1.1,.35,M('#5a5e66'),0,.17,0,g);bx(1,2.6,1,M('#8a8e96'),0,1.6,0,g);bx(1.3,.3,1.3,M('#6a6e76'),0,3,0,g);
  for(const s of[-1,1])bx(.14,1.2,.04,BM('#7ae8ff'),s*.2,1.7,.52,g);
  const cr=mesh(new THREE.OctahedronGeometry(.5,0),BM('#7ae8ff'),0,3.9,0,g);g.position.set(x,0,z);zg.add(g);Z.cols.push({box:1,x,z,hw:.6,hd:.6,r:.9,h:3});sway.push({bob:cr,p:1,y0:3.9});
  Z.inter.push({x,z:z+1.3,r:3.2,label:'Waystone 传送石',fn:useWaystone})}
function useWaystone(){if(!P.ways[Zid]){P.ways[Zid]=1;toast('Waystone awakened: '+Z.cn,'gold',3000);SFX.disc();fxRing(P.x,P.z,5,'#7ae8ff',.6);saveGame()}
  openPanel('Waystone 传送石 — fast travel',()=>{let h='<div class="card">Travel to any waystone you have awakened. Heals nothing — but saves your legs.</div>';
    for(const id in ZONES){const Zd=ZONES[id];if(Zd.interior)continue;const ok=P.ways[id],here=id===Zid;h+=`<div class="row ${ok?'':'lock'}"><div class="grow"><b>${Zd.cn}</b><small>${Zd.en}${ok?'':' — not yet awakened'}</small></div>${here?'<span class="kbd">here</span>':ok?`<button class="btn sm pri" data-go="${id}">Travel</button>`:'🔒'}</div>`}return h})}
