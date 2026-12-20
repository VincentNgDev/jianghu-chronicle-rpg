'use strict';
/* ===== part 5: input, touch controls, menu ===== */
const KEYS=new Set(),JOY={x:0,z:0};let rebind=null,menuTab='status';
const showTouch=()=>SET.mode==='touch'||(SET.mode==='auto'&&isTouchDev);
function getMove(){const K=SET.keys;let x=(KEYS.has(K.right)?1:0)-(KEYS.has(K.left)?1:0)+(KEYS.has('ArrowRight')?1:0)-(KEYS.has('ArrowLeft')?1:0),z=(KEYS.has(K.down)?1:0)-(KEYS.has(K.up)?1:0)+(KEYS.has('ArrowDown')?1:0)-(KEYS.has('ArrowUp')?1:0);
  x+=JOY.x;z+=JOY.z;const L=Math.hypot(x,z);if(L<.05)return{x:0,z:0};const k=L>1?1/L:1;return{x:x*k,z:z*k}}
function applyMode(){$('touch').classList.toggle('on',(showTouch()&&started)||editing);layoutTouch()}
const BOUND=()=>{const K=SET.keys;return{[K.b1]:1,[K.b2]:2,[K.b3]:3,[K.b4]:4,[K.b5]:5,[K.jump]:6,[K.roll]:7}};
addEventListener('keydown',e=>{
  if(rebind){e.preventDefault();e.stopPropagation();if(e.code!=='Escape'){for(const k in SET.keys)if(SET.keys[k]===e.code&&k!==rebind)SET.keys[k]=SET.keys[rebind];SET.keys[rebind]=e.code;saveStore()}rebind=null;renderMenu();return}
  if(!started)return;
  if(e.code==='Escape'||e.code==='Tab'){e.preventDefault();if(editing)return;if(panelOpen){closePanel();return}if(dlg){if(dlg.choices&&dlg.i>=dlg.lines.length-1){const b=$('dlg').querySelectorAll('button')[1];if(b)b.click()}return}toggleMenu();return}
  if(dlg){if(e.code==='Space'||e.code==='Enter'||e.code===SET.keys.act){e.preventDefault();if(e.repeat)return;if(dlg.choices&&dlg.i>=dlg.lines.length-1){const b=$('dlg').querySelector('button');if(b)b.click()}else advDlg()}return}
  if(paused)return;const K=SET.keys;
  if(['Space','ControlLeft','ControlRight','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)||Object.values(K).includes(e.code))e.preventDefault();
  KEYS.add(e.code);if(e.repeat)return;
  const b=BOUND()[e.code];if(b)press(b);else if(e.code===K.act)interact();else if(e.code===K.pot1)usePotion('h');else if(e.code===K.pot2)usePotion('q')});
addEventListener('keyup',e=>KEYS.delete(e.code));addEventListener('blur',()=>KEYS.clear());

/* ---- touch ---- */
const TC=['joy','b1','b2','b3','b4','b5','b6','b7','act'];
function tsize(id){const base=clamp(Math.min(innerWidth,innerHeight)*.17,54,92)*SET.touch.scale;return id==='joy'?base*1.75:id==='act'?base*1.05:id==='b6'||id==='b7'?base*.82:id==='b1'?base*1.15:base}
function layoutTouch(){const t=$('touch');for(const id of TC){const el=$('t_'+id);if(!el)continue;const s=tsize(id),p=SET.touch.pos[id]||DEF.touch.pos[id];
  el.style.width=el.style.height=s+'px';el.style.setProperty('--s',s+'px');el.style.left=(p[0]*innerWidth-s/2)+'px';el.style.top=(p[1]*innerHeight-s/2)+'px';el.style.opacity=SET.touch.opacity;
  if((id==='b6'||id==='b7')&&!SET.touch.extra&&!editing)el.style.display='none';else if(id!=='act')el.style.display='flex'}}
function initTouch(){
  for(const el of document.querySelectorAll('#touch .tb')){const b=+el.dataset.b||0;
    el.addEventListener('pointerdown',e=>{e.preventDefault();if(editing)return;el.classList.add('down');if(el.id==='t_act')interact();else if(dlg)advDlg();else press(b)});
    const up=()=>el.classList.remove('down');el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('pointerleave',up)}
  const joy=$('t_joy'),st=$('stick');let jid=null;
  const jm=e=>{const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=r.width/2;let dx=e.clientX-cx,dz=e.clientY-cy;const L=Math.hypot(dx,dz);if(L>R){dx*=R/L;dz*=R/L}
    st.style.transform=`translate(${dx}px,${dz}px)`;const m=Math.hypot(dx,dz)/R;JOY.x=m<.12?0:dx/R*1.15;JOY.z=m<.12?0:dz/R*1.15};
  joy.addEventListener('pointerdown',e=>{if(editing)return;e.preventDefault();jid=e.pointerId;joy.setPointerCapture(jid);jm(e)});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===jid)jm(e)});
  const jend=e=>{if(e.pointerId!==jid)return;jid=null;JOY.x=JOY.z=0;st.style.transform=''};joy.addEventListener('pointerup',jend);joy.addEventListener('pointercancel',jend);
  /* edit-mode dragging */
  for(const id of TC){const el=$('t_'+id);let drag=null;
    el.addEventListener('pointerdown',e=>{if(!editing)return;e.preventDefault();e.stopPropagation();drag=e.pointerId;el.setPointerCapture(drag)},true);
    el.addEventListener('pointermove',e=>{if(!editing||e.pointerId!==drag)return;SET.touch.pos[id]=[clamp(e.clientX/innerWidth,.04,.96),clamp(e.clientY/innerHeight,.06,.94)];layoutTouch()});
    const end=e=>{if(e.pointerId===drag){drag=null;saveStore()}};el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end)}
  $('editDone').onclick=()=>{editing=false;$('touch').classList.remove('edit');$('editbar').classList.remove('on');paused=!!dlg;applyMode();$('t_act').style.display='none';saveStore()};
  $('editReset').onclick=()=>{SET.touch.pos=JSON.parse(JSON.stringify(DEF.touch.pos));layoutTouch();saveStore()}}
function startEdit(){closeMenu(true);editing=true;paused=true;$('touch').classList.add('on','edit');$('editbar').classList.add('on');for(const id of TC)$('t_'+id).style.display='flex';layoutTouch()}

/* ---- menu ---- */
function toggleMenu(){menuOpen?closeMenu():openMenu()}
function openMenu(){if(!started||P.dead)return;menuOpen=true;paused=true;$('menu').classList.add('on');KEYS.clear();JOY.x=JOY.z=0;renderMenu()}
function closeMenu(keep){menuOpen=false;$('menu').classList.remove('on');if(!keep)paused=!!dlg;rebind=null;$('menuBtn').classList.toggle('glow',P&&P.pts>0)}
$('menuBtn').onclick=()=>{if(started)toggleMenu()};$('closeMenu').onclick=()=>closeMenu();
$('tabs').addEventListener('click',e=>{const t=e.target.dataset&&e.target.dataset.t;if(t){menuTab=t;renderMenu()}});
const chips=seq=>`<div class="seq">${seq.map(b=>`<div class="chip c${b}">${GLYPH[b]}</div>`).join('')}</div>`;
const KLAB={up:'Move up',down:'Move down',left:'Move left',right:'Move right',b1:'拳 Strike',b2:'兵 Weapon',b3:'内 Qi',b4:'暗 Hidden',b5:'关 Trap',jump:'轻 Leap (Qinggong)',roll:'滚 Roll',act:'E Interact',pot1:'Q Healing tonic',pot2:'F Qi pill'};
function renderMenu(){for(const b of $('tabs').querySelectorAll('button[data-t]'))b.classList.toggle('on',b.dataset.t===menuTab);const B=$('mbody');let h='';
  if(menuTab==='status'){const d=P.d;h+=`<h2>${$('pname').textContent} — Lv ${P.lv}</h2><div class="card">HP ${Math.round(P.hp)}/${d.maxHp} · Qi ${Math.round(P.qi)}/${d.maxQi} · EXP ${P.exp}/${expNeed(P.lv)}<br>Speed ${d.speed.toFixed(1)} · Crit ${(d.crit*100).toFixed(0)}% · Defence ${(d.def*100).toFixed(0)}% · Combo window ${d.win.toFixed(2)}s · Defeated ${P.kills}</div>
    <h3>Attributes 属性 — ${P.pts} point${P.pts===1?'':'s'} to spend</h3>`;
    for(const k in ATTR)h+=`<div class="row"><div class="grow"><b>${ATTR[k][0]}</b> ${P.a[k]}<small>${ATTR[k][1]}</small></div><button class="btn sm" data-add="${k}" ${P.pts?'':'disabled'}>＋</button></div>`;
    h+=`<h3>Mastery 武学造诣</h3>`;for(const k in STYLES)h+=`<div class="row"><div class="grow">${STYLES[k]}</div>Lv ${mLv(k)} <small style="display:inline">(${P.mastery[k]} xp)</small></div>`}
  else if(menuTab==='journal'){h+=`<h2>Journal 日志</h2><div class="card"><b>Wuji Scripture 无极心经</b><br>${[1,2,3,4].map(i=>`<span class="frag ${P.flags['frag'+i]?'on':''}">${'一二三四'[i-1]}</span>`).join('')}<br><small>${P.flags.scripture?'The scripture is whole. The Wuji Ultimate is yours.':'Four torn fragments are scattered across the jianghu.'}</small></div>`;
    let any=0;for(const id in P.q){const s=P.q[id],q=QUESTS[id];if(s.s==='done')continue;any=1;const st=q.steps[s.step];h+=`<div class="card"><b>${q.t}</b><br>${s.s==='ready'?'<span style="color:#9fe8b0">✔ Return to '+NPCS[q.turn].n+'</span>':st.txt+(st.n>1?' ('+s.p[s.step]+'/'+st.n+')':'')}</div>`}
    if(!any)h+=`<div class="card">No active quests. Talk to townsfolk — look for doors with a red 入 sign.</div>`;
    const dn=Object.keys(P.q).filter(i=>P.q[i].s==='done');if(dn.length)h+=`<h3>Completed</h3>`+dn.map(i=>`<div class="row">✔ ${QUESTS[i].t}</div>`).join('')}
  else if(menuTab==='arts'){h+=`<h2>Secret Arts 武学</h2><div style="opacity:.75;font-size:13px">Chain inputs quickly to discover hidden arts. Qinggong (轻) and Roll (滚) can join any chain.</div>`;
    for(const c of COMBOS.slice().reverse()){const dsc=P.disc[c.id];h+=`<div class="card ${dsc?'':'lock'}"><b>${dsc?c.n:'？？？ Undiscovered'}</b>${dsc?chips(c.seq)+`<small>${c.desc}${c.cost?' · Qi '+c.cost:''}${c.lv?' · Lv '+c.lv:''}</small>`:`<br><small>${c.seq.length} inputs${c.flag&&!P.flags[c.flag]?' · Needs the Wuji Scripture':''}</small>`}</div>`}}
  else if(menuTab==='gear'){h+=`<h2>Weapons 兵器</h2>`;for(const k in WEAPONS){const w=WEAPONS[k],own=P.weapons.includes(k);h+=`<div class="row ${own?'':'lock'}"><div class="grow"><b>${w.n}</b><small>${own?w.desc:'Reward from the storyline or a hunter’s quest.'}</small></div>${own?`<button class="btn sm ${P.wp===k?'pri':''}" data-eq="${k}">${P.wp===k?'Equipped':'Equip'}</button>`:'🔒'}</div>`}h+=eqHtml()}
  else if(menuTab==='set'){const K=SET.keys;
    h+=`<h2>Settings 设置</h2><div class="row"><div class="grow">Controls</div><div class="seg">${['auto','keyboard','touch'].map(m=>`<button data-mode="${m}" class="${SET.mode===m?'on':''}">${m}</button>`).join('')}</div></div>
    <div class="row"><div class="grow">Sound effects</div><button class="btn sm" data-tg="sound">${SET.sound?'On':'Off'}</button></div><div class="row"><div class="grow">Music</div><button class="btn sm" data-tg="music">${SET.music?'On':'Off'}</button></div><div class="row"><div class="grow">Voice 真人配音 (speech)<br><small>${(()=>{const v=AUD.status();return (v.pack?'Recorded voices ✓ · ':'')+(v.n?'Cantonese '+(v.yue?'✓':'✗ (will use Mandarin)')+' · Mandarin '+(v.cmn?'✓':'✗')+' · English '+(v.en?'✓':'✗'):(v.pack?'':'No speech voices found on this device — falls back to simple sounds.'))})()}</small></div><button class="btn sm" data-tg="voice">${SET.voice!==false?'On':'Off'}</button></div>
    <h3>Keyboard 键位 — click, then press a key</h3>`+Object.keys(KLAB).map(k=>`<div class="row"><div class="grow">${KLAB[k]}</div><span class="kbd ${rebind===k?'wait':''}" data-rb="${k}">${rebind===k?'press a key…':keyName(K[k])}</span></div>`).join('')+
    `<div class="row"><div class="grow"></div><button class="btn sm" data-keyreset="1">Reset keys</button></div>
    <h3>Touch pad 触控</h3><div class="row"><div class="grow">Button size</div><input type="range" min=".7" max="1.5" step=".05" value="${SET.touch.scale}" data-rg="scale"></div>
    <div class="row"><div class="grow">Opacity</div><input type="range" min=".3" max="1" step=".05" value="${SET.touch.opacity}" data-rg="opacity"></div>
    <div class="row"><div class="grow">Show Leap / Roll buttons<small>Hide them if the screen feels crowded — the Strike/Weapon/Qi/Hidden/Trap buttons are always shown.</small></div><button class="btn sm" data-tg="extra">${SET.touch.extra?'Shown':'Hidden'}</button></div>
    <div class="row"><div class="grow">Move buttons<small>Drag every control to wherever suits your thumbs.</small></div><button class="btn pri sm" data-edit="1">Edit layout</button></div>
    <h3>Save</h3><div class="row"><div class="grow">Progress saves automatically when you change area. Resetting erases everything and starts a new game.</div><button class="btn sm" data-wipe="1">Reset progress 重置进度</button></div>
    <div class="row"><div class="grow">Replay the ending: resets the finale, wine count and Shen Han's trust (keeps level and items), then takes you to town so you can set up another ending. 重置结局，保留等级与道具，回到镇上准备其他结局。</div><button class="btn sm" data-endreset="1">Replay ending 重打终章</button></div>`}
  else{h+=`<h2>Help 帮助</h2><div class="card"><b>Story.</b> Old Master Lin is dead, and his Wuji Scripture is torn into four fragments. Talk to people, take quests, defeat the bosses who hold the fragments.</div>
    <div class="card"><b>Doors.</b> Walk up to a door with a red 入 sign and press ${keyName(SET.keys.act)} (or tap the prompt) to enter. Talk to NPCs the same way. ! = new quest · ? = ready to turn in.</div>
    <div class="card"><b>Moves.</b> Five actions (拳 兵 内 暗 关) plus <b>Leap 轻</b> (${keyName(SET.keys.jump)}) over low obstacles, traps and spikes, and <b>Roll 滚</b> (${keyName(SET.keys.roll)}) with brief invulnerability. Chain them quickly: e.g. Roll → Fist, Leap → Weapon, Leap → Leap.</div>
    <div class="card"><b>Tips.</b> Stand still to meditate and recover Qi. Herbs (green orbs) heal; blue pills restore Qi. Spike plates rise in rhythm — roll through or leap. Sealed gates open with the story.</div>`}
  B.innerHTML=h}
$('mbody').addEventListener('click',e=>{const t=e.target,d=t.dataset;if(!d)return;
  if(d.add&&P.pts>0){P.a[d.add]++;P.pts--;recalc();SFX.pick()}else if(d.eqi){equipItem(d.eqi)}else if(d.eq){P.wp=d.eq;P.m.userData.wpn=P.wp;setHeld(P,P.armed);toast('Equipped '+WEAPONS[d.eq].n)}
  else if(d.mode){SET.mode=d.mode;saveStore();applyMode()}else if(d.tg){if(d.tg==='extra')SET.touch.extra=!SET.touch.extra;else SET[d.tg]=!SET[d.tg];saveStore();layoutTouch()}
  else if(d.endreset){askConfirm('Reset the finale and go back to town?<br>重置终章并回到镇上？<br><small>Level and items are kept. 等级与道具保留。</small>',()=>{menuOpen=false;$('menu').classList.remove('on');paused=!!dlg;prepareEnding()});return}else if(d.wipe){askConfirm('Erase ALL progress and start a new game?<br>确定清除所有进度，重新开始？<br><small>This cannot be undone. 此操作无法撤销。</small>',()=>{SAVE=null;saveStore();menuOpen=false;$('menu').classList.remove('on');startGame(true)});return}else if(d.rb)rebind=d.rb;else if(d.keyreset){SET.keys=JSON.parse(JSON.stringify(DEF.keys));saveStore()}else if(d.edit){startEdit();return}
  else return;renderMenu()});
$('mbody').addEventListener('input',e=>{const r=e.target.dataset.rg;if(r){SET.touch[r]=+e.target.value;saveStore();layoutTouch()}});

function askConfirm(html,yes){const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:95;background:#000a;display:flex;align-items:center;justify-content:center';
  o.innerHTML='<div style="background:#1a1410;border:1px solid #d9b45a88;border-radius:10px;padding:22px 26px;max-width:420px;text-align:center;line-height:1.7;color:#f0e4c0">'+html+'<div style="margin-top:16px;display:flex;gap:10px;justify-content:center"><button class="btn" data-n="1">Cancel 取消</button><button class="btn pri" data-y="1">Confirm 确定</button></div></div>';
  o.addEventListener('click',e=>{e.stopPropagation();if(e.target.dataset.y){o.remove();yes()}else if(e.target.dataset.n||e.target===o)o.remove()});document.body.appendChild(o)}
