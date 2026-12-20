'use strict';
/* ===== part 3: NPCs, quests, story, dialogue, interaction ===== */
const done=q=>P.q[q]&&P.q[q].s==='done';
const NPCS={
 mei:{n:'Innkeeper Mei 梅姨',spec:H({robe:'#b8403a',robeShade:'#8f2e2a',trim:'#e8c050',hair:'#3a3030',skin:'#f0cfae'}),
  idle:()=>P.flags.scripture?['The Wuji Scripture is whole again… and you carried it. Lin would be proud.','Go where you like, wanderer. The jianghu is yours.']:done('q_street')?['Old Tie at the smithy is the one to ask about the Chief. Go on — the sign says 老铁.']:['Rooms upstairs, wine in the barrels, and no trouble in my house.']},
 drunk:{n:'Tipsy Guest 醉客',spec:H({robe:'#6a7a8a',trim:'#a33',hair:'#5a4a3a'},'none','none'),idle:()=>['*hic* Four pieces, they say… Lin’s scripture. Torn four ways.','One in a bandit chief’s sash, one in a bamboo swordsman’s grip… the rest? Mountains, graves, and a trapped passage. *hic*','Roll under their swings! Leap over the spikes! Space, Ctrl — hic — that’s all the wisdom I have.']},
 tie:{shop:'smith',n:'Blacksmith Tie 老铁',spec:H({robe:'#5a4636',robeShade:'#3a2a1e',trim:'#222',pants:'#3a2a1e',skin:'#d8a878',hair:'#3a3030',eye:'#2a1a10'},'bald','none'),sc:1.1,
  idle:()=>done('q_chief')?['The staff serves you well? Good steel is only half the art — combos are the rest.','Try mixing Roll (Ctrl) with your strikes. Lin used to say: “the fist that follows the roll is the one that lands.”']:['Hot forge, cold temper. Come back when you’re ready for the Chief.']},
 hua:{shop:'herb',n:'Herbalist Hua 华大夫',spec:H({robe:'#4a8a5a',robeShade:'#386a46',trim:'#e8e0c0',hair:'#8a8a96',hairHi:'#c8c8d0'},'none','none'),idle:()=>['Rest brings back Qi — stand still and breathe. The old schools call it 打坐.','Herbs heal, pills restore the Qi. Keep a few.']},
 zhu:{n:'Hermit Zhu 竹隐',spec:H({robe:'#7aa860',robeShade:'#5a8040',trim:'#f0f0d0',hair:'#c8c8c0',hairHi:'#fff'},'none','none'),
  idle:()=>done('q_bamboo')?['Fragment two is yours. Huiming at the mountain temple will know where the third lies.']:['The bamboo listens. So should you.']},
 wu:{n:'Hunter Wu 猎户老吴',spec:H({robe:'#8a6a3a',robeShade:'#6a4a22',trim:'#c8c0b0',hair:'#4a3a2a'},'none','none'),idle:()=>['Tracks everywhere. Wolves hunt in the open, snakes by the river. Cross water slowly — or leap it.']},
 huiming:{n:'Abbot Huiming 慧明方丈',spec:H({robe:'#c8782a',robeShade:'#a05a1a',trim:'#7a1a1a',skin:'#e0b080'},'bald','none'),
  idle:()=>done('q_sect')?['The third fragment is no longer in the world’s hands but yours. Walk gently, child.']:['Amitabha. The mountain remembers every footstep.']},
 gravekeeper:{n:'Old Gravekeeper 守墓人',spec:H({robe:'#6a6a72',robeShade:'#4a4a52',trim:'#222',hair:'#8a8a90'},'straw','none'),idle:()=>['The dead are restless. Mind the spikes — they rise in rhythm. Roll through, or leap.']},
 villager:{n:'Villager 村民',spec:H({robe:'#8aa0b8',trim:'#fff',hair:'#2a2a2a'},'none','none'),idle:()=>['They say a young swordsman is asking about Old Lin…','The inn, the smithy, the herb shop — doors with a red 入 sign can be entered. Press E.']},
 elder:{n:'Town Elder 老村长',spec:H({robe:'#a8a0c0',robeShade:'#8880a0',trim:'#d4a93a',hair:'#d8d8d8',hairHi:'#fff'},'none','none'),idle:()=>['Qingshi Town has stood for four hundred years. Bandits come and go.','The gates at the edges lead to the grove, the jungle and the mountains. Some paths are sealed… for now.']}
};
const QUESTS={
 q_street:{t:'Quiet the Street 肃清街头',giver:'mei',turn:'mei',req:()=>true,
  steps:[{k:'kill',m:['bandit','thug','dartman'],n:5,z:'town',txt:'Defeat bandits on the streets of Qingshi Town'}],
  offer:['You’re Old Lin’s disciple, aren’t you? You have his eyes… and his trouble.','Black Wind bandits have been shaking down the street since the night he died. I don’t believe in coincidences.','Thin out five of them, and I’ll tell you what I know.'],
  doing:['Five of them, child. Out on the street — and mind the dart-throwers.'],
  done:['Hm. Lin taught you well.','The Black Wind Chief carries a jade-ringed token — and, I’d wager, a torn page of Lin’s scripture. Old Tie at the smithy once repaired the Chief’s blade. Ask him.'],reward:{exp:90,pts:1}},
 q_herb:{t:'Tonic Shortage 药材告急',giver:'hua',turn:'hua',req:()=>true,
  steps:[{k:'herb',n:3,txt:'Collect 3 healing herbs (dropped by enemies)'}],
  offer:['A tonic for wounds, a tonic for fevers — and my shelves are bare.','Enemies sometimes carry herbs. Bring me three, and I’ll pay in knowledge.'],doing:['Three healing herbs. They glow green when dropped.'],
  done:['Splendid! Here — a note on breath control. Qi flows best when still.'],reward:{exp:110,pts:1}},
 q_chief:{t:'The Chief’s Token 寨主信物',giver:'tie',turn:'tie',req:()=>done('q_street'),
  steps:[{k:'kill',m:['b_bandit'],n:1,txt:'Defeat the Black Wind Chief (north-west of town)'}],
  offer:['So Mei sent you. Aye, I knew Lin — we trained under the same sword-sharpener’s roof.','The Chief’s blade… I forged its edge, damn me. He camps behind the northern houses, north-west of the plaza.','Bring me what he carries. I’ll give you a weapon worth the carrying.'],
  doing:['The Chief hides behind the north-west houses. Take herbs with you.'],
  done:['A page of the Wuji Scripture… Lin’s own brushwork. Fragment one of four.','Take this monk’s staff — it sweeps wide. And the next piece? Hermit Zhu, in the bamboo grove to the west, studied under Lin’s master.'],reward:{exp:220,weapon:'staff',flag:'frag1',ch:['第一章','Chapter I — The Black Wind']}},
 q_bamboo:{t:'Bamboo Trials 竹林试炼',giver:'zhu',turn:'zhu',req:()=>done('q_chief'),
  steps:[{k:'kill',m:['swordsman','dartman','viper'],n:6,z:'bamboo',txt:'Defeat wanderers of the Bamboo Grove'},{k:'kill',m:['b_bamboo'],n:1,txt:'Defeat the Bamboo Sword Saint'}],
  offer:['Lin’s disciple… I felt the scripture stir three nights ago.','The Bamboo Sword Saint took the second fragment and bends the grove to his will.','Thin the grove’s wanderers first — six of them — then face him. Roll under his blade; do not trade blows.'],
  doing:['Six wanderers, then the Saint. The grove is wide; listen for steel.'],
  done:['You carry the second fragment. The grove breathes again.','Take my spear. And go to the mountain temple — Abbot Huiming has watched the Tianluo Sect for years.'],reward:{exp:420,pts:2,weapon:'spear',flag:'frag2',ch:['第二章','Chapter II — The Whispering Grove']}},
 q_wolves:{t:'Pests of the Jungle 丛林害兽',giver:'wu',turn:'wu',req:()=>true,
  steps:[{k:'kill',m:['wolf'],n:5,z:'jungle',txt:'Hunt 5 grey wolves'},{k:'kill',m:['boar'],n:3,z:'jungle',txt:'Hunt 3 wild boars'}],
  offer:['Wolves dragging off my traps, boars tearing up the roots.','Five wolves and three boars, and I’ll make it worth your while.'],doing:['Wolves first, then boars. East of the river, mostly.'],
  done:['Fine work. Take this steel fan — a performer left it here years ago.'],reward:{exp:260,pts:1,weapon:'fan'}},
 q_tiger:{t:'The Mountain Tyrant 山君',giver:'wu',turn:'wu',req:()=>done('q_wolves'),
  steps:[{k:'kill',m:['b_tiger'],n:1,txt:'Slay the Mountain Tyrant Tiger (jungle, north-east)'}],
  offer:['The Tyrant stalks the north-east trail. Nobody’s returned from it.','Kill it and the jungle breathes again.'],doing:['North-east trail. Be quick; it charges.'],done:['That pelt will warm this lodge for ten winters. You have my thanks.'],reward:{exp:520,pts:2}},
 q_sect:{t:'The Heretic Sect 邪派天罗',giver:'huiming',turn:'huiming',req:()=>done('q_bamboo'),
  steps:[{k:'kill',m:['disciple','monk'],n:5,z:'mountain',txt:'Defeat Tianluo disciples and rogue monks'},{k:'kill',m:['b_leader'],n:1,txt:'Defeat the Tianluo Sect Leader'}],
  offer:['Amitabha. The Tianluo Sect has taken the heights — their leader carries a fragment of Lin’s scripture.','Cull five of his disciples or rogue monks, then challenge him. When he falls, the sect’s old gate to the Forgotten Dungeon will open.'],
  doing:['Five disciples, then their leader. He waits east of my temple.'],
  done:['The third fragment. The sect’s seal over the dungeon gate has broken with their leader’s fall.','Beyond it sleeps the Corpse King. The Gravekeeper at its mouth will guide you.'],reward:{exp:900,pts:3,flag:'frag3',flag2:'dungeonOpen',ch:['第三章','Chapter III — Cloud and Sect']}},
 q_grave:{t:'Rest for the Dead 安息亡灵',giver:'gravekeeper',turn:'gravekeeper',req:()=>done('q_sect'),
  steps:[{k:'kill',m:['jiangshi','skeleton','ghost','cavespider'],n:8,z:'dungeon',txt:'Put down 8 restless dead'},{k:'kill',m:['b_corpse'],n:1,txt:'Destroy the Corpse King'}],
  offer:['I keep the dead here… but the Corpse King has made them restless.','Put down eight of the walking dead, then the King himself — and I’ll show you the secret passage beneath.'],
  doing:['Eight of the dead, then the King. The spikes rise in rhythm — roll through, or leap.'],
  done:['The King is ash. The bronze seal on the east wall will break.','The passage is open — its twin gate lies in the north of the jungle.'],reward:{exp:1200,pts:3,flag2:'passageOpen',ch:['第四章','Chapter IV — The Corpse King']}},
 q_master:{t:'The Last Fragment 最后残卷',giver:'gravekeeper',turn:'gravekeeper',req:()=>done('q_grave'),
  steps:[{k:'kill',m:['b_master'],n:1,txt:'Defeat the Mechanism Master in the Secret Passage'}],
  offer:['The Mechanism Master — Lin’s apprentice turned traitor — guards the last fragment at the passage’s heart.','Beware the spike plates. They cycle; time your roll, or leap them with the Qinggong.'],doing:['The passage is east of here — and from the jungle’s north.'],
  done:['Lin’s last page. Four fragments…','Take them to Mei. She was Lin’s oldest friend. She’ll know how to make them whole.'],reward:{exp:2000,pts:4,flag:'frag4',ch:['第五章','Chapter V — The Traitor’s Vault']}},
 q_finale:{t:'The Wuji Scripture 无极心经',giver:'mei',turn:'mei',auto:1,req:()=>done('q_master'),
  steps:[],offer:['You have all four?! …Show me.','*She lays the fragments together; the ink flows between them like water.*','The Wuji Scripture — oneness of all arts. Lin never taught it to anyone. Now it chose you.','Wuji Ultimate: Weapon, Hidden blade, Qi, Fist, Mechanism — strung together in that order. Go well, wanderer.'],
  doing:[],done:[],reward:{exp:1500,pts:3,flag:'scripture',ch:['终章','Finale — Wuji Returns to One']}}
};
function qActive(id){const s=P.q[id];return s&&s.s==='active'}
function curStep(id){const q=QUESTS[id],s=P.q[id];return q.steps[s.step]}
function acceptQuest(id){const q=QUESTS[id];P.q[id]={s:'active',step:0,p:q.steps.map(()=>0)};toast('Quest accepted: '+q.t,'gold',3500);if(!q.steps.length)P.q[id].s='ready';refreshHud();saveGame()}
function completeQuest(id){setTimeout(()=>{if(typeof storyDone==='function')storyDone(id)},0);const q=QUESTS[id],r=q.reward;P.q[id].s='done';let msg=[];const cn=r.coins!=null?r.coins:Math.round((r.exp||0)/3);if(cn){P.coins+=cn;msg.push('+'+cn+' coins')}
  if(r.exp){gainExp(r.exp);msg.push('+'+r.exp+' EXP')}if(r.pts){P.pts+=r.pts;msg.push('+'+r.pts+' attribute pts')}
  if(r.weapon&&!P.weapons.includes(r.weapon)){P.weapons.push(r.weapon);msg.push('New weapon: '+WEAPONS[r.weapon].n)}
  if(r.flag){P.flags[r.flag]=1;if(/^frag/.test(r.flag))msg.push('Wuji fragment '+r.flag.slice(4)+'/4')}if(r.flag2)P.flags[r.flag2]=1;
  toast('Quest complete: '+q.t+(msg.length?'  ('+msg.join(' · ')+')':''),'gold',5500);SFX.lvl();if(r.ch)setTimeout(()=>banner(r.ch[0],r.ch[1]),600);
  if(P.flags.scripture&&!P.disc.wuji)toast('You may now perform the Wuji Ultimate 无极归一!','gold',6000);
  refreshSeals();refreshHud();saveGame()}
function questEvent(kind,data){let ch=false;
  for(const id in P.q){if(!qActive(id))continue;const st=curStep(id);if(!st)continue;const s=P.q[id];let hit=false;
    if(kind==='kill'&&st.k==='kill'&&st.m.includes(data)&&(!st.z||st.z===Zid))hit=true;else if(kind==='herb'&&st.k==='herb')hit=true;else if(kind==='zone'&&st.k==='go'&&st.z===data)hit=true;
    if(!hit)continue;s.p[s.step]++;ch=true;
    if(s.p[s.step]>=(st.n||1)){s.step++;if(s.step>=QUESTS[id].steps.length){s.s='ready';toast('Quest ready: return to turn in “'+QUESTS[id].t+'”','good',4000)}else toast('New objective: '+QUESTS[id].steps[s.step].txt,'good',3500)}
    else toast(st.txt.split(' (')[0]+'  '+s.p[s.step]+'/'+st.n,'',1400)}
  if(ch)refreshHud()}
function npcFlag(npc){let best=null;for(const id in QUESTS){const q=QUESTS[id],s=P.q[id];
  if(q.turn===npc.id&&s&&s.s==='ready')return'ready';if(!s&&q.giver===npc.id&&q.req())best='new';else if(s&&s.s==='active'&&(q.giver===npc.id||q.turn===npc.id)&&!best)best='doing'}return best}
function refreshMarkers(){}
function refreshHud(){const el=$('quest');if(!P){el.style.display='none';return}let html='',n=0;
  for(const id in P.q){const s=P.q[id],q=QUESTS[id];if(s.s==='done'||n>=2)continue;n++;
    if(s.s==='ready')html+=`<div><b>${q.t}</b><div class="rd">✔ Return to ${NPCS[q.turn].n.split(' ')[0]}…</div></div>`;
    else{const st=q.steps[s.step];html+=`<div><b>${q.t}</b><div class="st">• ${st.txt}${st.n>1?' ('+s.p[s.step]+'/'+st.n+')':''}</div></div>`}}
  el.innerHTML=html;el.style.display=n?'block':'none'}

/* NPC entities */
function addNPC(id,x,z){const d=NPCS[id],m=mkEntity(d.spec,d.sc||1);m.position.set(x,0,z);zg.add(m);
  const e={id,def:d,n:d.n,x,z,m,ph:Math.random()*6,swing:-1,swingDur:.3};npcs.push(e);Z.cols.push({x,z,r:.6,h:3,pass:1});
  Z.inter.push({x,z:z+.4,r:3,label:'Talk to '+d.n.split(' ')[0],npc:e,fn:()=>talk(e)});animSpr(e,0,false)}
function npcScript(npc){const id=npc.id;
  for(const qid in QUESTS){const q=QUESTS[qid],s=P.q[qid];if(q.turn===id&&s&&s.s==='ready')return{lines:q.done,after:()=>completeQuest(qid)}}
  for(const qid in QUESTS){const q=QUESTS[qid],s=P.q[qid];if(s&&s.s==='active'&&(q.giver===id||q.turn===id))return{lines:q.doing}}
  for(const qid in QUESTS){const q=QUESTS[qid],s=P.q[qid];if(!s&&q.giver===id&&q.req()){
    if(q.auto)return{lines:q.offer,after:()=>{acceptQuest(qid);completeQuest(qid)}};
    return{lines:q.offer,choices:[{t:'Accept 接受',fn:()=>acceptQuest(qid)},{t:'Not now',fn:null}]}}}
  return{lines:npc.def.idle()}}
function talk(npc){SFX.talk();const s=npcScript(npc),d=npc.def;if(!s.after){const tr={t:'Trade 买卖',fn:()=>openShop(d.shop)};
  if(d.shop){s.choices=s.choices?s.choices.concat([tr]):[tr,{t:'Leave',fn:null}]}else if(npc.id==='mei'&&!s.choices)s.choices=[{t:'Rest 休息 · 10 coins',fn:innRest},{t:'Leave',fn:null}]}if(d.extra&&!s.after){const ex=d.extra();if(ex&&ex.length)s.choices=(s.choices||[{t:'Leave 离开',fn:null}]).concat(ex)}openDlg(npc.n,s)}
function openDlg(name,script){dlg={name,lines:script.lines.length?script.lines:['…'],i:0,choices:script.choices||null,after:script.after||null};paused=true;showDlg()}
function showDlg(){const d=$('dlg');d.style.display='block';d.querySelector('.nm').textContent=dlg.name;const last=dlg.i>=dlg.lines.length-1;d.querySelector('.tx').textContent=dlg.lines[dlg.i];
  let ln=dlg.lines[dlg.i],nm=dlg.name;const bi=ln.indexOf('|');if(bi>0&&bi<22){nm=ln.slice(0,bi);ln=ln.slice(bi+1)}d.querySelector('.nm').textContent=nm;d.querySelector('.tx').textContent=ln;if(typeof AUD!=='undefined')AUD.voice(nm,ln);
  const ch=d.querySelector('.ch');ch.innerHTML='';d.querySelector('.hint').style.display=(last&&dlg.choices)?'none':'block';
  if(last&&dlg.choices)dlg.choices.forEach(c=>{const b=document.createElement('button');b.className='btn pri';b.textContent=c.t;b.onclick=ev=>{ev.stopPropagation();const f=c.fn;closeDlg(false);if(f)f()};ch.appendChild(b)})}
function advDlg(){if(!dlg)return;SFX.talk();if(dlg.i<dlg.lines.length-1){dlg.i++;showDlg()}else if(!dlg.choices)closeDlg(true)}
function closeDlg(fin){if(typeof AUD!=='undefined')AUD.stopVoice();const d=dlg;dlg=null;$('dlg').style.display='none';if(!menuOpen)paused=false;if(fin&&d.after)d.after()}
$('dlg').addEventListener('pointerdown',e=>{if(e.target.tagName==='BUTTON')return;e.preventDefault();advDlg()});

/* interaction */
function updateNear(){let best=null,bd=1e9;if(!dlg&&!P.dead&&!P.frozen&&!P.jump)for(const it of Z.inter){const d=Math.hypot(it.x-P.x,it.z-P.z);if(d<it.r&&d<bd){bd=d;best=it}}
  P.near=best;const pr=$('prompt'),ta=$('t_act');
  if(best){const v=new THREE.Vector3(best.x,best.npc?4.2:3.6,best.z).project(camera);pr.style.display='block';pr.style.left=((v.x*.5+.5)*innerWidth)+'px';pr.style.top=((-v.y*.5+.5)*innerHeight)+'px';
    const kn=showTouch()?'TAP':keyName(SET.keys.act);const html=`<kbd>${kn}</kbd>${best.label}`;if(pr._h!==html){pr.innerHTML=html;pr._h=html}}
  else pr.style.display='none';
  if(ta)ta.style.display=(showTouch()&&started&&(best||editing))?'flex':'none'}
function interact(){if(dlg){advDlg();return}if(!started||paused||!P||P.dead||P.frozen||!P.near)return;P.near.fn()}
$('prompt').addEventListener('pointerdown',e=>{e.preventDefault();interact()});
const keyName=c=>({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'Space',ShiftLeft:'L-Shift',ShiftRight:'R-Shift',ControlLeft:'L-Ctrl',ControlRight:'R-Ctrl',Enter:'Enter',AltLeft:'L-Alt'}[c]||c.replace(/^Key|^Digit|^Numpad/,''));
