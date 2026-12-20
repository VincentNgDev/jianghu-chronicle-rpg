'use strict';
/* ===== story2.js: 过场、对手、终极 Boss、三个结局 ===== */
function say(lines,after,name){openDlg(name||'旁白',{lines,after})}
function ask(lines,choices,name){openDlg(name||'旁白',{lines,choices})}
const later=(f,ms)=>setTimeout(()=>{if(started&&P)f()},ms||700);
const STORY={intro:()=>['旁白|青石镇，三月春。「沧海剑」林沧海横尸自家庭院，噩耗传遍江湖。','旁白|佢毕生心血《无极心经》，一夜之间被撕成四块，散落江湖。有人话佢系被山贼杀嘅，有人话佢系食饱撑死嘅。','旁白|你系佢最后一个徒弟，背住一把断剑，一块木牌，同埋一个冇乜用嘅钱包。','旁白|先去悦来客栈揾梅姨——行到有红色「入」字嘅门口，按 '+(showTouch()?'互动键':keyName(SET.keys.act))+' 入去。','旁白|（提示：拔剑要时间，打拳唔使。个剑唔用，会收返背后。）']};

/* ---- 额外敌人 / 终极 boss 三阶段 ---- */
Object.assign(ET,{
 puppet:{n:'Paper Puppet 纸扎人',hp:55,dmg:10,spd:4.2,exp:6,ai:'melee',r:.5,range:1.8,aggro:14,wind:.5,sc:.95,spec:H({robe:'#e8e0c0',robeShade:'#c8c0a0',trim:'#c33',skin:'#f4ecd8',skinShade:'#d8d0b8',eye:'#c33',pants:'#d8d0b0'},'bald','none',{stiff:1})},
 b_crow:{boss:1,n:'Night Crow 夜鸦 沈寒',hp:300,dmg:12,spd:5.4,exp:120,ai:'melee',r:.6,range:2.5,aggro:18,wind:.42,sc:1.25,spec:H({robe:'#16161e',robeShade:'#0e0e14',trim:'#8a1a1a',hair:'#222',skin:'#e8cbb0',eye:'#ff3030'},'none','blade',{cape:'#0a0a10'})},
 b_golem:{boss:1,n:'Wuji Colossus 无极神像',hp:1200,dmg:26,spd:2.6,exp:400,ai:'melee',r:1.5,range:3.6,aggro:22,wind:.85,sc:3,rage:.9,summon:1,spec:H({robe:'#8a6a2a',robeShade:'#5a4010',trim:'#4af0f0',skin:'#b89850',skinShade:'#987a30',eye:'#4af0f0',pants:'#6a4a1a'},'crown','spear',{cape:'#3a2a10',stiff:1})},
 b_yun:{boss:1,n:'Yun Wuya 云无涯',hp:1000,dmg:24,spd:4.8,exp:500,ai:'melee',r:.8,range:3,aggro:22,wind:.5,sc:1.6,rage:1.3,volley:1,summon:1,spec:H({robe:'#6a3a8a',robeShade:'#4a2060',trim:'#f0d060',hair:'#1a1a22',hairHi:'#555',eye:'#f0d060',skin:'#f4d8c0'},'none','fan',{cape:'#2a1040'})},
 b_yun3:{boss:1,n:'Yun Wuya · Wuji Unleashed 无极暴走',hp:1200,dmg:28,spd:5.6,exp:900,ai:'melee',r:.9,range:3.3,aggro:24,wind:.42,sc:2.1,rage:1.8,volley:1,summon:1,spec:H({robe:'#e8f0ff',robeShade:'#98b0e0',trim:'#4af0f0',hair:'#e8f0ff',hairHi:'#fff',eye:'#4af0f0',skin:'#f4d8c0'},'none','sword',{cape:'#4a6ac0'})}
});
ZONES.secret.boss[0]='b_golem';

/* ---- NPC 同步（动态出现）---- */
function syncStoryNPCs(){if(!P)return;const F=P.flags;
  const add=(z,id,x,zz)=>{const a=ZONES[z].npcs;if(!a.some(n=>n[0]===id))a.push([id,x,zz])},del=(z,id)=>{ZONES[z].npcs=ZONES[z].npcs.filter(n=>n[0]!==id)};
  add('town','john',-12,22);add('town','afu',10,14);add('mountain','marco',-6,24);
  if((F.crowMet||0)>=1.5)add('in_inn','crow',-8,-4);else del('in_inn','crow');
  if(F.elderGone)del('town','elder');else add('town','elder',9,6)}

/* ---- 夜鸦 沈寒 ---- */
function crowScene1(){say(['旁白|屋顶上一道黑影掠过，瓦片……“咔嚓”碎咗一块。','夜鸦 沈寒|（落地，整理头发）……呢个出场，我练咗三日。','夜鸦 沈寒|你系林沧海最后收嘅关门弟子？嗰页残卷，唔系你嘅。','你|你边位？','夜鸦 沈寒|沈寒。江湖人叫我夜鸦。我同你一样，都系师父嘅徒弟。','夜鸦 沈寒|唔同嘅系——我先入门。你，系佢捡返嚟嘅。','夜鸦 沈寒|拔剑！（顿一顿）……你个剑喺背后，等你拔。'],()=>{
  const e=spawnEnemy('b_crow',P.x+5,P.z-3,Math.max(3,P.lv+1));F_().crowMet=1;if(e){e.alert=true}},'夜鸦 沈寒')}
function crowScene2(){const F=F_();F.crowMet=1.5;
  ask(['旁白|地宫出口，一个黑衣人倚住石柱，似乎等咗好耐。','夜鸦 沈寒|你拎晒三块残卷。师父偏心，将最好嘅嘢，留畀一个捡返嚟嘅。','夜鸦 沈寒|我练剑二十年，你呢？三年。点解啊？','旁白|你袋住守墓人畀嘅信，信封上写住：「寒儿亲启」。（信封好似早就拆过。）'],
   [{t:'把遗书给他看 Show him the letter',fn:()=>showLetter(true)},{t:'拔剑 Draw sword',fn:()=>{say(['夜鸦 沈寒|好。嗰就用剑讲。'],()=>{const e=spawnEnemy('b_crow',P.x+5,P.z,Math.max(6,P.lv+1));if(e){e.alert=true;e.hp*=1.6;e.maxHp*=1.6}F.crowDuel2=1},'夜鸦 沈寒')}}],'旁白')}
function showLetter(fromScene){const F=F_();
  say(['旁白|你将信递过去。夜鸦展开信纸，手指微微震。','信|「寒儿：为师知你怨我偏心。其实最难教嘅，系你。因为你太似我。」','信|「无涯心深，慎防机关之祸。你性烈，要以静制之。」','信|「若你见此信，莫怨为师。……如果你仲未食饭，先去食。」','夜鸦 沈寒|……（沉默很久）……佢真系咁写？','夜鸦 沈寒|（用袖抹眼睛）今日风沙大。你唔好睇。','夜鸦 沈寒|……好。我信你一次。幕后嗰个人……系云师叔。我睇到佢嘅机关印，喺黑风寨嘅信上面。','夜鸦 沈寒|去客栈等我。我会再同你讲。'],()=>{F.crowAlly=1;F.crowMet=2;syncStoryNPCs();toast('夜鸦 沈寒 成为同伴！','gold',4000)},'夜鸦 沈寒')}

/* ---- 终章：进入密道 ---- */
function storyZone(id){const F=F_();
  if(id==='secret'&&P.q.q_master&&!F.finalIntro&&!F.ending){F.finalIntro=1;F.fphase=F.fphase||1;
    later(()=>say(['旁白|密道尽头，巨大嘅石像缓缓起身，眼里冒青光。','机关声|「欢迎光临，无极殿。入场费：四片残卷。」','你|（小声）……呢把声，好熟。','机关声|「闭嘴！我系天下第一机关宗师——」（石像嘅脚踩落你面前，地砖碎裂）','机关声|「——云……呃，我系说，「无名氏」！」'],null,'神秘声音'),700)}
  if(id==='secret'&&F.fphase>1&&!F.ending)F.finalIntro=1}
function finalPhase2(){const F=F_();F.fphase=2;delete bossDown.secret;
  say(['旁白|石像轰然倒塌，烟尘中，一个纸扎人从石像胸口滚出来。','纸扎人|（有气无力）喂喂喂——我系替身啊！本人今朝去咗饮茶，叫我睇场。','纸扎人|我嘅工作好简单：话「欢迎光临」，然后俾你打。我已经算超额完成。（倒地）','旁白|纸扎人倒下，一个熟悉嘅声音从阴影中传来……','村长|……后生仔，行得咁快做乜，都话你唔好咁勤力。','旁白|阴影里走出一个白胡子老人，拐杖「叮」一声。','村长|（扯下白胡子）……呼！三十年。我扮咗三十年村长，终于唔使再驼背！','云无涯|（挺直身体，抖抖衣袖）我系云无涯。林沧海嘅师弟，机关宗师，亦系——你哋青石镇，三十年嘅村长。',
   (F.suspectElder?'你|我早就觉得你有问题。':'你|（呆住）……你系村长？！'),'云无涯|（得意）冇错！我每日扮老嘢，驼背，咳嗽，仲要讲「后生仔」。我嘅腰啊……','云无涯|无极心经，由我嚟完成。林沧海太蠢，佢一生都唔明——天下，要靠机关管！','云无涯|（拔出折扇）今日，我送你上路。扇嘅价钱，比你嘅命贵。'],()=>{
    F.elderGone=1;const e=spawnEnemy('b_yun',Z.boss?Z.boss[1]:0,Z.boss?Z.boss[2]:-36,13);if(e)e.alert=true},'云无涯')}
function finalPhase3(){const F=F_();F.fphase=3;delete bossDown.secret;
  say(['云无涯|（吐血）……唔可能！我准备咗三十年……','云无涯|既然你逼我，我就用最后嘅办法——（掏出一本秘笈）','云无涯|呢本系我自己写嘅《无极心经·增强版》，第一页：「如果打输，就变身」。','旁白|云无涯翻开书页，周身泛起青光，头发飘起来，白袍一股劲鼓胀。','云无涯|（用粤语爆粗口版本）你哋啲后生仔，真系冇晒礼貌！呀————！','旁白|无极暴走！——小心他嘅扇阵同纸扎人！'],()=>{
    const e=spawnEnemy('b_yun3',Z.boss?Z.boss[1]:0,Z.boss?Z.boss[2]:-36,13);if(e){e.alert=true;shake(.8);SFX.boom()}},'云无涯')}

/* ---- 终局 ---- */
function endingSequence(){const F=F_();
  if(!P.q.q_master)P.q.q_master={s:'ready',step:1,p:[1]};
  F.scripture=1;P.q.q_finale={s:'done',step:0,p:[]};completeQuest('q_master');F.fphase=0;
  const surprise=(F.wine||0)>=3&&F.crowAlly;
  say(['旁白|云无涯跪倒，扇骨散落一地，机关齐齐停下。','云无涯|……我输咗。点解？我研究咗三十年机关……','你|因为你每次出招，都要先喊一次「我嚟喇」。','云无涯|……（想了想）……呢个习惯，我改。','旁白|四页残卷凌空飞起，在你面前合而为一。——最后一页，空白。','你|……无字？','云无涯|（微微一笑）我早就睇过。林沧海个衰人，写到最后一页，就醉咗。'],()=>{
    if(surprise)endSurprise();else ask(['旁白|空白嘅残卷悬在半空，只等你一句话。'],[
      {t:'焚经 Burn it (the scripture)',fn:()=>showEnding(1)},
      {t:'独自参悟 Study it alone',fn:()=>showEnding(2)}],'旁白')},'云无涯')}
function endSurprise(){
  say(['旁白|就喺你伸手之际，密道嘅石门「砰」一声被踢开。','梅姨|（拖鞋喺手）死老鬼！！！','旁白|梅姨拉住一个人嘅耳仔，将佢拖入嚟——系客栈嗰个醉客。','醉客|（嗝）我都话撞到边个扮老嘢，唔好惊……','你|……你？','醉客|（拍拍衣服）林沧海，在此。（抱拳，然后打咗个嗝）','夜鸦 沈寒|……（手上嘅剑「当」一声掉咗）','夜鸦 沈寒|……师——师父？！你仲未死？！','林沧海|我服咗「龟息丸」，华大夫嗰度买嘅——买一送一。我本来想食第二粒再起身，忘记咗。','华大夫|（隔空）林先生，退货期已过！','林沧海|我假死三个月，系想睇下边个徒弟会喊，边个会走，边个会揾我复仇。','林沧海|沈寒喊得最大声，夜晚喊到全客栈都唔使瞓。你个细个嘅，系三日后先发现我冇死。','你|……我睇咗你个醉相三次，都冇发现。','林沧海|因为我扮得好。（又打咗个嗝）','梅姨|（拖鞋拍落去）死咗三个月，仲要我供酒！','林沧海|哎哟哎哟！无极心经嘅最后一页，真系白纸——因为我每次写到呢度，都醉倒。','林沧海|所以我讲：无极，就系冇字。你哋练嘅，从来唔系字，系人。','旁白|一场闹剧，以一声狮吼同一杯酒收场。'],()=>showEnding(3),'林沧海')}

/* 结局画面 */
const ENDINGS={
 1:{t:'结局一 · 无字',s:'Normal Ending — The Blank Page',txt:['你将四页残卷投入炉火。纸页卷曲，墨字消失，只剩一片空白嘅火光。','梅姨轻声话：「佢一早话过，无极，就系冇字。」','青石镇恢复平静。老铁打咗把新刀，慧明寺里多咗个爱偷食嘅小沙弥，竹隐个酒葫芦再也揾唔到——因为被你饮咗。','江湖上有人话：沧海剑嘅传人，系个讲嘢粤普英混埋嘅傻仔。','但每个酒客都知道——嗰个傻仔，行得好稳。','（醉客嘅位置，一个酒杯静静放喺窗边，杯里嘅酒未饮完。）']},
 2:{t:'结局二 · 独孤',s:'Bad Ending — The Lonely Master',txt:['你冇将经书交俾任何人，一个人躲入密道，读咗三日三夜。','白纸上慢慢浮出字，每一个字，都系「冇」。你悟咗。你好严重咁悟咗。','你冇朋友，冇酒，冇钱，只有冇。江湖人惊你，青石镇嘅人叫你——新村长。','你驼背，拄杖，白胡子，坐喺镇口，睇住路过嘅少年：「后生仔……有冇兴趣学无极心经？」','（远处传来熟悉嘅声音：「又一个。」）','——坏结局。读取返旧档，或者喺结局画面选「重打终章」，再揾一次人生。']},
 3:{t:'结局三 · 醉里乾坤',s:'Surprise Ending — The Drunken Master',txt:['林沧海未死嘅消息，一夜传遍江湖。梅姨照收酒钱；老铁收咗三个徒弟，名叫「大锤」「小锤」「唔该锤」。','沈寒终于摘下面具——其实佢只系化咗个浓妆，擦完之后，仲系好靓仔。','云无涯被罚喺悦来客栈洗碗三十年，佢话：「呢个机关，我未试过。」','你同师父、师兄坐喺客栈门口，饮酒睇星。师父又打咗个嗝：「记住，无极，就系…」','你同沈寒异口同声：「冇字。」','——惊喜好结局。无极心经，从此冇人需要。因为每个人，都学识咗点样好好饮一杯。']}
};
function showEnding(k){const F=F_();F.ending=k;paused=true;saveGame();const E=ENDINGS[k];
  let o=document.getElementById('endOv');if(o)o.remove();o=document.createElement('div');o.id='endOv';
  o.style.cssText='position:fixed;inset:0;z-index:90;background:#000;color:#f0e4c0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:6vw;overflow:auto;font-family:"Noto Serif SC",serif;text-align:center';
  o.innerHTML=`<div style="font-family:'Ma Shan Zheng','Noto Serif SC',serif;font-size:min(10vw,56px);color:#ffeab0;letter-spacing:.15em;text-shadow:0 0 30px #c0392b99">${E.t}</div><div style="letter-spacing:.3em;font-size:12px;text-transform:uppercase;margin:4px 0 22px;opacity:.7">${E.s}</div><div id="endTx" style="max-width:640px;line-height:2"></div><div id="endBt" style="margin-top:26px;display:none;gap:10px;flex-wrap:wrap;justify-content:center"></div>`;
  document.body.appendChild(o);const tx=o.querySelector('#endTx');let i=0;
  const step=()=>{if(i>=E.txt.length){o.querySelector('#endBt').style.display='flex';return}const p=document.createElement('p');p.textContent=E.txt[i++];p.style.cssText='opacity:0;transition:opacity 1.2s;margin:8px 0';tx.appendChild(p);requestAnimationFrame(()=>{p.style.opacity=1});setTimeout(step,1800)};step();
  const bt=o.querySelector('#endBt'),mk=(t,f)=>{const b=document.createElement('button');b.className='btn pri';b.textContent=t;b.onclick=f;bt.appendChild(b)};
  mk('继续游玩 Keep playing',()=>{o.remove();paused=false;loadZone('town',null,{x:0,z:12})});
  mk('↺ 重打终章（保留好感）Retry finale',()=>{o.remove();replayFinale(false)});
  mk('↺ 重打终章（清除好感，试其他结局）',()=>{o.remove();replayFinale(true)})}
function replayFinale(clear){const F=F_();delete F.ending;delete F.scripture;delete F.frag4;delete F.finalIntro;F.fphase=1;F.elderGone=0;if(clear){F.wine=0;F.crowAlly=0;F.crowMet=Math.max(F.crowMet||0,2)}
  P.q.q_master={s:'active',step:0,p:[0]};delete P.q.q_finale;delete bossDown.secret;paused=false;P.hp=P.d.maxHp;P.qi=P.d.maxQi;syncStoryNPCs();refreshHud();loadZone('secret',null,{x:0,z:40})}

function prepareEnding(){const F=F_();if(!P||!P.q.q_master&&!F.ending){toast('Finish the story first 先完成主线','bad');return false}
  delete F.ending;delete F.scripture;delete F.frag4;delete F.finalIntro;F.fphase=1;F.elderGone=0;F.wine=0;F.crowAlly=0;F.crowMet=Math.max(F.crowMet||0,2);
  P.q.q_master={s:'active',step:0,p:[0]};delete P.q.q_finale;delete bossDown.secret;P.hp=P.d.maxHp;P.qi=P.d.maxQi;syncStoryNPCs();refreshHud();saveGame();loadZone('town',null,{x:0,z:12});
  toast('终章已重置：见沈寒、请醉客饮三杯，再入密道 Finale reset','gold',5000);return true}

/* ---- Hooks ---- */
function storyDone(id){const F=F_();
  if(id==='q_chief')later(crowScene1,1500);
  if(id==='q_grave')later(crowScene2,2200)}
function storyKill(e){const F=F_(),t=e.t;
  if(t==='b_crow'){delete bossDown[Zid];
    if(!F.crow1){F.crow1=1;later(()=>say(['夜鸦 沈寒|（单膝跪地）……你，比我想象中强。','夜鸦 沈寒|残卷我今日不拿。但系——（扔出烟雾弹）','旁白|烟雾弹太大，夜鸦自己咳到眼泪都出嚟。','夜鸦 沈寒|（咳）……再会！（撞咗一下墙，消失）'],null,'夜鸦 沈寒'),900)}
    else if(F.crowDuel2){F.crowDuel2=0;F.crowMet=2;syncStoryNPCs();later(()=>say(['夜鸦 沈寒|……你赢咗。点解你唔杀我？','你|我哋系同门。','夜鸦 沈寒|……（扭头）我嘅事，你唔使理。（离去）','旁白|守墓人信封里嘅信，仍然喺你袋里。你可以去客栈揾佢。'],null,'夜鸦 沈寒'),900)}}
  if(t==='b_golem'){delete bossDown[Zid];later(finalPhase2,1100)}
  if(t==='b_yun'){delete bossDown[Zid];later(finalPhase3,1100)}
  if(t==='b_yun3'){later(endingSequence,1600)}}
