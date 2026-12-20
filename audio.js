'use strict';
/* ===== audio.js: 程序化配乐 / 环境音 / 角色配音（全部 WebAudio 合成，无外部文件）===== */
const AUD=(()=>{
  let MB=null,AB=null,VB=null,NBUF=null,TB=null,cur='',curDef=null,nextT=0,stepN=0,windG=null,voiceG=null,lastVoice='',fightLv=0,fightT=0,bossSeen=false;
  const PENT=[0,2,4,7,9],MINP=[0,3,5,7,10];
  const nf=(root,sc,deg)=>root*Math.pow(2,(sc[((deg%5)+5)%5]+12*Math.floor(deg/5))/12);
  function init(){const a=ac();if(!a)return false;if(MB)return true;
    const comp=a.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=5;comp.connect(a.destination);
    MB=a.createGain();MB.gain.value=.9;MB.connect(comp);AB=a.createGain();AB.gain.value=1;AB.connect(comp);VB=a.createGain();VB.gain.value=1.5;VB.connect(comp);
    NBUF=a.createBuffer(1,a.sampleRate*2,a.sampleRate);const d=NBUF.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    const ws=a.createBufferSource();ws.buffer=NBUF;ws.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=520;bp.Q.value=.6;windG=a.createGain();windG.gain.value=0;ws.connect(bp);bp.connect(windG);windG.connect(AB);ws.start();
    return true}
  /* ---- 乐器 ---- */
  const env=(a,g,t,at,dur,vol)=>{g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+dur)};
  function osc(type,f,t,dur,vol,at,dest,o){const a=AC,x=a.createOscillator(),g=a.createGain();x.type=type;x.frequency.setValueAtTime(f,t);if(o&&o.slide)x.frequency.exponentialRampToValueAtTime(o.slide,t+dur);
    env(a,g,t,at||.005,dur,vol);let n=x;if(o&&o.lp){const l=a.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;x.connect(l);n=l}n.connect(g);g.connect(dest||TB||MB);
    if(o&&o.vib){const v=a.createOscillator(),vg=a.createGain();v.frequency.value=o.vib;vg.gain.value=o.vd||10;v.connect(vg);vg.connect(x.detune);v.start(t);v.stop(t+dur+.1)}
    x.start(t);x.stop(t+dur+.1);return g}
  function nz(t,dur,vol,freq,q,type,dest,at){const a=AC,s=a.createBufferSource();s.buffer=NBUF;const f=a.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q||1;const g=a.createGain();env(a,g,t,at||.003,dur,vol);s.connect(f);f.connect(g);g.connect(dest||TB||MB);s.start(t,Math.random()*1.5);s.stop(t+dur+.05)}
  const I={
    pluck:(t,f,v,d)=>{osc('triangle',f,t,d||.6,v*1.1,.004,TB,{lp:3200});osc('sine',f*2,t,(d||.6)*.5,v*.3,.004)},
    flute:(t,f,d,v)=>{osc('sine',f,t,d,v,.09,TB,{vib:5.2,vd:14});osc('sine',f*2,t,d,v*.12,.09);nz(t,d*.8,v*.07,f*2,3,'bandpass',TB,.08)},
    erhu:(t,f,d,v)=>{osc('sawtooth',f,t,d,v*.55,.12,TB,{lp:1600,vib:5.6,vd:22,slide:f*1.002})},
    marimba:(t,f,v)=>{osc('sine',f,t,.35,v,.003);osc('sine',f*4,t,.08,v*.25,.002)},
    drum:(t,v,f)=>{osc('sine',f||150,t,.32,v,.003,TB,{slide:42})},
    wood:(t,v,f)=>{osc('triangle',f||820,t,.07,v,.002,TB,{slide:(f||820)*.7})},
    bell:(t,f,v,d)=>{osc('sine',f,t,d||1.6,v,.004);osc('sine',f*2.76,t,(d||1.6)*.5,v*.35,.004);osc('sine',f*5.4,t,(d||1.6)*.2,v*.15,.004)},
    gong:(t,f,v)=>{[1,1.5,2.04,2.86,3.5].forEach((m,i)=>osc('sine',f*m,t,3.2-i*.4,v/(1+i*.6),.01))},
    pad:(t,f,d,v)=>{osc('sawtooth',f,t,d,v*.5,d*.35,TB,{lp:520});osc('sawtooth',f*1.006,t,d,v*.5,d*.35,TB,{lp:520})},
    hat:(t,v)=>nz(t,.04,v,7000,1,'highpass'),
    clap:(t,v)=>nz(t,.12,v,1200,1.2)
  };
  const mk=(root,sc)=>d=>nf(root,sc,d);
  /* ---- 曲目：每步 = 八分音符 ---- */
  const TR={
    title:{bpm:60,step(n,t,d){const f=mk(146.8,PENT);if(n%8===0)I.pad(t,f(-5),d*8,.05);const m=[7,-1,-1,-1,9,-1,7,-1,5,-1,-1,-1,4,-1,5,-1];const k=m[n%16];if(k>=0)I.flute(t,f(k),d*3,.1);if(n%4===2)I.pluck(t,f([0,2,4,2][(n>>2)%4]),.07,.9);if(n%32===0)I.gong(t,110,.05)}},
    town:{bpm:100,step(n,t,d){const f=mk(293.66,PENT),m=[7,-1,9,-1,7,5,-1,4, 5,-1,7,-1,5,4,2,-1, 4,-1,5,7,-1,9,7,-1, 5,-1,4,2,0,-1,-1,-1][n%32];
      if(m>=0)I.flute(t,f(m),d*1.8,.085);if(n%8===0)I.pluck(t,f(-5),.12,.9);if(n%8===4)I.pluck(t,f(-3),.1,.9);if(n%2===1)I.pluck(t,f([0,2,4,2,5,4,2,0][(n>>1)%8]),.05,.5);if(n%4===0)I.wood(t,.05)}},
    bamboo:{bpm:68,step(n,t,d){const f=mk(220,PENT),m=[7,-1,-1,-1,9,-1,7,-1,5,-1,-1,-1,4,-1,-1,-1,5,-1,7,-1,9,-1,-1,-1,7,-1,5,-1,2,-1,-1,-1][n%32];
      if(m>=0)I.flute(t,f(m),d*3.4,.1);if(n%4===0)I.pluck(t,f([0,2,4,5,4,2,0,-1][(n>>2)%8]+0),.06,1.2);if(n%16===0)I.wood(t,.04,600)}},
    jungle:{bpm:86,step(n,t,d){const f=mk(164.8,MINP);const s=n%8;if(s===0||s===3||s===6)I.drum(t,s===0?.2:.12,s===0?120:170);if(n%2===1)I.marimba(t,f([0,2,3,2,4,3,2,1][(n>>1)%8]+5),.07);if(n%16===0)I.pad(t,f(-5),d*16,.05);if(n%8===4)I.wood(t,.04,500)}},
    mountain:{bpm:62,step(n,t,d){const f=mk(196,PENT),m=[9,-1,-1,-1,7,-1,-1,-1,5,-1,7,-1,4,-1,-1,-1,5,-1,-1,-1,7,-1,9,-1,10,-1,-1,-1,7,-1,-1,-1][n%32];
      if(m>=0)I.erhu(t,f(m),d*3.6,.11);if(n%16===0)I.gong(t,98,.06);if(n%8===0)I.pad(t,f(-5),d*8,.05);if(n%8===4)I.pluck(t,f(2),.05,1.4)}},
    dungeon:{bpm:54,step(n,t,d){const f=mk(110,MINP);if(n%16===0)I.pad(t,f(0),d*16,.07);if(n%8===0)I.drum(t,.16,90);if(n%8===1)I.drum(t,.09,80);
      if(n%8===4&&Math.random()<.55)I.bell(t,f(7+Math.floor(Math.random()*3))*(Math.random()<.4?1.414:1),.045,2.4);if(n%32===16)I.gong(t,73,.04)}},
    secret:{bpm:112,step(n,t,d){const f=mk(130.8,MINP);I.wood(t,n%4===0?.06:.025,n%2?1100:900);if(n%2===0)I.bell(t,f([0,3,5,3,4,2,1,3][(n>>1)%8]+5),.045,.7);if(n%8===0)I.pluck(t,f(-5),.12,.4);if(n%8===5)I.pluck(t,f(-3),.09,.4);if(n%16===0)I.pad(t,f(-5),d*16,.04)}},
    inn:{bpm:118,step(n,t,d){const f=mk(293.66,PENT),m=[9,7,9,10,9,7,5,-1,7,5,7,9,7,5,4,-1][n%16];if(m>=0)I.pluck(t,f(m),.12,.5);if(n%4===0)I.pluck(t,f(-5+(n%8?2:0)),.12,.7);if(n%2===0)I.wood(t,.04,n%4?700:950);if(n%8===6)I.flute(t,f(9),d*2,.05)}},
    temple:{bpm:48,step(n,t,d){const f=mk(130.8,PENT);if(n%16===0){I.bell(t,f(5),.06,3);I.pad(t,f(-5),d*16,.05)}if(n%16===8)I.bell(t,f(7),.04,3);if(n%4===0)I.wood(t,.035,520);if(n%32===0)I.gong(t,82,.05)}},
    smith:{bpm:96,step(n,t,d){const f=mk(110,MINP);if(n%4===0)I.bell(t,880+(n%8?120:0),.07,.35),nz(t,.06,.08,3000,1);if(n%8===2)I.drum(t,.14,100);if(n%8===5)I.wood(t,.05,1200);if(n%16===0)I.pluck(t,f(-5),.12,.8)}},
    calm:{bpm:64,step(n,t,d){const f=mk(246.9,PENT),m=[7,-1,5,-1,4,-1,5,7,-1,-1,9,-1,7,-1,-1,-1][n%16];if(m>=0)I.flute(t,f(m),d*2.4,.07);if(n%4===0)I.pluck(t,f([0,2,4,2][(n>>2)%4]),.07,1)}},
    end1:{bpm:58,step(n,t,d){const f=mk(293.66,PENT),m=[7,-1,9,-1,7,-1,5,-1,4,-1,5,-1,2,-1,-1,-1][n%16];if(m>=0)I.flute(t,f(m),d*3,.09);if(n%4===0)I.pluck(t,f([0,2,4,5][(n>>2)%4]),.08,1.2);if(n%16===0)I.pad(t,f(-5),d*16,.05)}},
    end2:{bpm:50,step(n,t,d){const f=mk(110,MINP);if(n%16===0)I.pad(t,f(0),d*16,.08);if(n%4===0)I.bell(t,f(7+((n>>2)%3))*(n%8===0?1.414:1),.045,2.5);if(n%32===0)I.gong(t,65,.06)}},
    end3:{bpm:128,step(n,t,d){const f=mk(293.66,PENT),m=[9,10,9,7,9,-1,7,5,7,9,10,12,9,-1,-1,-1][n%16];if(m>=0)I.pluck(t,f(m),.14,.5);if(n%8===0)I.flute(t,f(12),d*6,.07);if(n%4===0)I.pluck(t,f(-5+(n%8?2:0)),.12,.7);if(n%2===0)I.wood(t,.045,n%4?700:950);if(n%4===2)I.hat(t,.03)}}
  };
  /* 战斗层 */
  function fightLayer(n,t,d,lv){
    if(n%4===0)I.drum(t,lv>1?.26:.18,130);if(n%8===6)I.drum(t,.14,170);if(lv>1){if(n%2===1)I.drum(t,.1,200);if(n%8===3)I.erhu(t,196*(n%16<8?1:1.189),d*2,.09);if(n%16===0)I.gong(t,98,.05)}
    I.hat(t,lv>1?.05:.03)}
  /* ---- 环境 ---- */
  const AMB={town:{w:.03,bird:.5},bamboo:{w:.07,bird:.4,leaf:.5},jungle:{w:.04,bird:.25,bug:.8},mountain:{w:.11,bird:.08,eagle:.07},dungeon:{w:.025,drip:.4},secret:{w:.012,drip:.15},in_inn:{w:0,fire:.8,murmur:1},in_smith:{w:0,fire:.9},in_temple:{w:.008},in_herb:{w:0,fire:.3},in_hut:{w:.025,leaf:.3},in_hunter:{w:.01,fire:.7}};
  function amb(t,A){if(!A)return;const r=Math.random;
    if(A.bird&&r()<A.bird*.07){const f=2200+r()*1800;osc('sine',f,t,.14,.04,.01,AB,{slide:f*(r()<.5?1.3:.75)});if(r()<.6)osc('sine',f*1.1,t+.17,.1,.03,.01,AB,{slide:f*1.4})}
    if(A.bug&&r()<A.bug*.12){for(let i=0;i<4;i++)nz(t+i*.045,.025,.035,5200,6,'bandpass',AB)}
    if(A.drip&&r()<A.drip*.09){const f=900+r()*700;osc('sine',f,t,.18,.05,.003,AB,{slide:f*.45})}
    if(A.fire&&r()<A.fire*.4){nz(t+r()*.08,.025,.03+r()*.03,2500+r()*2000,2,'bandpass',AB)}
    if(A.leaf&&r()<A.leaf*.08){nz(t,.35,.02,3500,1.4,'bandpass',AB,.12)}
    if(A.eagle&&r()<A.eagle*.04){const f=1400+r()*300;osc('sine',f,t,.9,.03,.1,AB,{slide:f*.6,vib:9,vd:40})}}
  /* ---- 主调度 ---- */
  const trackFor=()=>{const eo=document.getElementById('endOv');if(eo&&P&&P.flags.ending)return'end'+P.flags.ending;if(!started||!P)return'title';
    if(Z&&Z.interior){return({in_inn:'inn',in_smith:'smith',in_temple:'temple'}[Zid])||'calm'}return TR[Zid]?Zid:'town'};
  function sw(name){const a=AC,t=a.currentTime;if(TB){const o=TB;o.gain.cancelScheduledValues(t);o.gain.setTargetAtTime(0,t,.25);setTimeout(()=>{try{o.disconnect()}catch(e){}},2200)}
    TB=name?a.createGain():null;if(TB){TB.gain.setValueAtTime(0,t);TB.gain.setTargetAtTime(1,t+.1,.5);TB.connect(MB)}cur=name;curDef=name?TR[name]:null;nextT=t+.15;stepN=0}
  function fightCheck(){fightLv=0;let boss=null;if(!started||!P||P.dead||(Z&&Z.interior))return;
    for(const e of enemies){if(!e.alert)continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>20)continue;if(e.boss){boss=e;break}fightLv=1}
    if(boss){fightLv=2;if(!bossSeen){bossSeen=true;gong(.1);setTimeout(()=>boom(),400)}}else if(!enemies.some(e=>e.boss&&e.alert))bossSeen=false}
  function sched(until){const a=AC;let guard=0;while(nextT<until&&guard++<400){const bpm=curDef.bpm*(fightLv>1?1.12:1)*((fightLv>1&&enemies.some(e=>e.t==='b_yun3'&&e.alert))?1.12:1),d=60/bpm/2;
      curDef.step(stepN,nextT,d);if(fightLv&&!(cur.startsWith('end')||cur==='title'))fightLayer(stepN,nextT,d,fightLv);stepN++;nextT+=d}
    amb(until-.3,AMB[cur==='inn'||cur==='temple'||cur==='smith'||cur==='calm'?Zid:cur])}
  function tick(){const a=AC;if(!a||!init())return;if(a.state==='suspended'){a.resume&&a.resume();return}
    if(!SET.music||!SET.sound){if(TB&&cur){sw('')}if(windG)windG.gain.setTargetAtTime(0,a.currentTime,.3);return}
    const want=trackFor();if(want!==cur||!TB)sw(want);
    if(++fightT>=3){fightT=0;fightCheck()}
    MB.gain.setTargetAtTime(.9*(dlg?.5:1)*(menuOpen?.7:1),a.currentTime,.25);
    const A=AMB[Zid];windG.gain.setTargetAtTime(A&&started&&!(document.getElementById('endOv'))?A.w:0,a.currentTime,.6);
    sched(a.currentTime+.35)}
  /* ---- 效果 ---- */
  const ok=()=>SET.sound&&AC&&init();
  function gong(v){if(!ok())return;I.gong(AC.currentTime,110,v||.09)}
  function boom(){if(!ok())return;const t=AC.currentTime;osc('sine',90,t,.7,.3,.004,VB,{slide:30});nz(t,.5,.1,300,.8,'lowpass',VB)}
  function roar(){if(!ok())return;const t=AC.currentTime;const o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(95,t);o.frequency.linearRampToValueAtTime(190,t+.25);o.frequency.exponentialRampToValueAtTime(70,t+1.1);l.type='lowpass';l.frequency.value=1200;
    g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.35,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+1.2);o.connect(l);l.connect(g);g.connect(VB);o.start(t);o.stop(t+1.3);nz(t,1,.22,900,.7,'bandpass',VB,.05)}
  /* ---- 角色配音 ---- */
  const VOICES=[
   [/梅姨|Mei/,{f:520,w:'triangle',len:.05,gap:.058,vib:1,range:1.3}],[/老铁|Tie/,{f:105,w:'square',len:.075,gap:.085,lp:600,range:.5}],
   [/竹隐|Zhu/,{f:330,w:'sine',len:.12,gap:.11,range:.8}],[/老吴|Wu/,{f:175,w:'sawtooth',len:.07,gap:.075,lp:900,range:.7}],
   [/慧明|Huiming/,{f:700,w:'triangle',len:.05,gap:.16,wood:1,range:.3}],[/醉客|Tipsy|林沧海/,{f:210,w:'triangle',len:.09,gap:.075,wob:1,range:1}],
   [/守墓人|Gravekeeper/,{f:88,w:'sawtooth',len:.11,gap:.12,lp:420,range:.3}],[/云无涯|Yun|村长|Elder/,{f:250,w:'sawtooth',len:.06,gap:.065,lp:1400,range:.9}],
   [/沈寒|夜鸦|Shen|Crow/,{f:140,w:'square',len:.05,gap:.08,lp:700,range:.4}],[/John|约翰/,{f:340,w:'triangle',len:.07,gap:.07,range:1,q:1}],
   [/Marco|马可/,{f:262,w:'sine',len:.14,gap:.12,fifth:1,range:.4}],[/阿福|Afu/,{f:440,w:'square',len:.04,gap:.05,lp:2200,range:1.2}],
   [/华大夫|Hua/,{f:280,w:'sine',len:.09,gap:.09,range:.6}],[/村民|Villager/,{f:300,w:'triangle',len:.06,gap:.07,range:.8}],
   [/机关声|神秘声音/,{g:'m',l:'cmn',p:.5,r:.8}],[/纸扎人|Puppet/,{f:820,w:'square',len:.03,gap:.05,lp:1800,range:1.1}],[/旁白|Narrator|信/,{narr:1}]];
  function blips(name,text){if(!SET.sound||!ac()||!init())return;const key=name+'|'+text;if(key===lastVoice)return;lastVoice=key;
    if(voiceG){try{voiceG.gain.cancelScheduledValues(0);voiceG.gain.value=0;voiceG.disconnect()}catch(e){}}
    const a=AC,t0=a.currentTime+.02;voiceG=a.createGain();voiceG.gain.value=1;voiceG.connect(VB);
    let V=null;for(const [re,v] of VOICES)if(re.test(name)){V=v;break}V=V||{f:260,w:'triangle',len:.07,gap:.07,range:.8};
    if(V.narr){const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=392;env(a,g,t0,.01,.9,.05);o.connect(g);g.connect(voiceG);o.start(t0);o.stop(t0+1);return}
    const chars=[...text].filter(c=>!/[\s，。、！？!?,.…（）()「」“”"'：:；;—-]/.test(c));const n=Math.max(3,Math.min(20,Math.round(chars.length*(/[\u4e00-\u9fa5]/.test(text)?.85:.38))));
    const q=/[?？]/.test(text.slice(-3)),ex=/[!！]/.test(text.slice(-3));let w=1;
    for(let i=0;i<n;i++){const code=(chars[i%chars.length]||'a').charCodeAt(0),k=PENT[code%5],t=t0+i*V.gap;let f=V.f*Math.pow(2,(k*V.range+(code%3)*.2)/12*(V.range>1?1:1));
      if(V.wob)f*=1+Math.sin(i*1.7)*.18+(Math.random()-.5)*.12;if(q&&i>n-4)f*=1+(i-(n-4)+1)*.09;if(V.vib)f*=1+Math.sin(i)*.02;
      const o=a.createOscillator(),g=a.createGain();o.type=V.w;o.frequency.setValueAtTime(f,t);if(V.wob)o.frequency.exponentialRampToValueAtTime(f*.85,t+V.len);
      const vol=(V.wood?.12:.075)*(ex&&i>n-3?1.5:1);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+V.len);
      let nd=o;if(V.lp){const l=a.createBiquadFilter();l.type='lowpass';l.frequency.value=V.lp;o.connect(l);nd=l}nd.connect(g);g.connect(voiceG);o.start(t);o.stop(t+V.len+.02);
      if(V.fifth){const o2=a.createOscillator(),g2=a.createGain();o2.type='sine';o2.frequency.setValueAtTime(f*1.5,t);g2.gain.setValueAtTime(.0001,t);g2.gain.linearRampToValueAtTime(vol*.6,t+.02);g2.gain.exponentialRampToValueAtTime(.0001,t+V.len);o2.connect(g2);g2.connect(voiceG);o2.start(t);o2.stop(t+V.len+.02)}
      if(V.wood&&i%2===0){const o3=a.createOscillator(),g3=a.createGain();o3.type='triangle';o3.frequency.setValueAtTime(f*.5,t);g3.gain.setValueAtTime(.0001,t);g3.gain.linearRampToValueAtTime(.05,t+.01);g3.gain.exponentialRampToValueAtTime(.0001,t+.12);o3.connect(g3);g3.connect(voiceG);o3.start(t);o3.stop(t+.14)}}
    if(V.wob&&/嗝|hic/i.test(text)){const t=t0+n*V.gap+.05;osc('sine',900,t,.09,.08,.004,voiceG,{slide:1600})}}

  /* ---- 真人语音（浏览器 SpeechSynthesis：粤语 / 普通话 / 英语）---- */
  const SS=window.speechSynthesis,KEEP=[];let VOX=[],warned=false;
  const loadVox=()=>{try{VOX=SS?SS.getVoices():[]}catch(e){VOX=[]}};
  if(SS){loadVox();SS.onvoiceschanged=loadVox}
  const isYue=v=>/zh[-_]HK|yue|cantonese|粤|粵|廣東|广东/i.test(v.lang+' '+v.name),isCmn=v=>/zh[-_](CN|TW|SG)|^zh$|cmn|mandarin|普通话|國語|国语/i.test(v.lang+' '+v.name)||/^zh/i.test(v.lang),isEn=v=>/^en/i.test(v.lang);
  const FEM=/female|woman|tracy|hiu ?(gaai|maan)|huihui|yaoyao|xiaoxiao|xiaoyi|xiaobei|ting-?ting|sin-?ji|mei-?jia|zira|samantha|karen|susan|aria|jenny|hazel|catherine|zhiyu|google.*(粤|粵|廣|广)|女/i,MALE=/\bmale\b|danny|wanlung|kangkang|yunyang|yunxi|yunjian|zhiwei|david|mark|george|guy|ryan|daniel|男/i;
  const pick=(pred,gender,seed)=>{let L=VOX.filter(pred);if(!L.length)return null;const g=gender==='f'?L.filter(v=>FEM.test(v.name)):gender==='m'?L.filter(v=>MALE.test(v.name)&&!FEM.test(v.name)):[];if(g.length)L=g;L=L.filter(v=>v.localService!==false).concat(L.filter(v=>v.localService===false));return L[seed%Math.max(1,Math.min(L.length,2))]};
  /* 角色：性别 / 默认语言 / 音高 / 语速 */
  const CH=[[/梅姨|Mei/,{g:'f',l:'yue',p:1.45,r:1.12}],[/华大夫|Hua/,{g:'f',l:'cmn',p:1.1,r:.95}],[/老铁|Tie/,{g:'m',l:'cmn',p:.55,r:.92}],[/竹隐|Zhu/,{g:'m',l:'cmn',p:.85,r:.82}],
   [/老吴|Wu/,{g:'m',l:'yue',p:.7,r:.95}],[/慧明|Huiming/,{g:'m',l:'cmn',p:.8,r:.8}],[/醉客|Tipsy|林沧海/,{g:'m',l:'yue',p:.9,r:.72,wob:1}],[/守墓人|Gravekeeper/,{g:'m',l:'yue',p:.45,r:.75}],
   [/云无涯|Yun/,{g:'m',l:'cmn',p:1.15,r:1.05}],[/村长|Elder/,{g:'m',l:'yue',p:.7,r:.82}],[/沈寒|夜鸦|Shen|Crow/,{g:'m',l:'cmn',p:.8,r:.95}],[/John|约翰/,{g:'m',l:'en',p:1,r:1,seed:1}],
   [/Marco|马可/,{g:'m',l:'en',p:.85,r:.9,seed:0}],[/阿福|Afu/,{g:'m',l:'yue',p:1.35,r:1.3}],[/村民|Villager/,{g:'m',l:'yue',p:1,r:1,seed:1}],[/纸扎人|Puppet/,{g:'f',l:'cmn',p:1.9,r:1.3}],[/你|You/,{g:'m',l:'cmn',p:1,r:1.05,seed:1}],[/信|Letter/,{g:'m',l:'cmn',p:.8,r:.9}]];
  const YUE=/[嘅唔喺咗啲冇佢哋咩嘢係噉嚟睇㗎喇咁呢嗰俾揾畀乜傾嘥咪啱諗讲咗]/;
  const clean=t=>t.replace(/[（(][^）)]*[）)]/g,' ').replace(/\*[^*]*\*/g,' ').replace(/嗝[！!，,]?/g,'呃！').replace(/[「」“”"『』]/g,' ').replace(/……|…/g,'，').replace(/—+|—/g,'，').replace(/[~～]/g,'').replace(/\s+/g,' ').trim();
  const fnv=str=>{let h=2166136261;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16).padStart(8,'0')};
  function plan(name,text){let C={g:'m',l:/^\s*[\x00-\x7f]+$/.test(text)?'en':'cmn',p:.95,r:.97,k:'default'};for(const [re,c] of CH)if(re.test(name)){C=Object.assign({k:re.source},c);break}
    const t=clean(text);const lineLang=YUE.test(t)?'yue':(C.l==='yue'&&!/^[A-Za-z]/.test(t)?'yue':'cmn');
    return{C,t,lineLang,id:fnv(name+'|'+text),key:C.k,say:t,lang:/^[\x00-\x7f\s]*$/.test(t)?'en':lineLang,g:C.g,p:C.p,r:C.r}}
  /* ---- 语音包 voicepack.bin（预先生成的真人风格录音）---- */
  const PACK={items:null,buf:null};let curAud=null;
  function loadPack(){if(PACK.tried)return;PACK.tried=true;try{Promise.all([fetch('voicepack.json').then(r=>r.ok?r.json():Promise.reject()),fetch('voicepack.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject())]).then(([j,buf])=>{PACK.buf=buf;PACK.items=j.items}).catch(()=>{})}catch(e){}}
  function playPack(id){if(!PACK.items||!PACK.items[id])return false;const [o,l]=PACK.items[id];if(l<500)return false;try{const url=URL.createObjectURL(new Blob([PACK.buf.slice(o,o+l)],{type:'audio/mpeg'}));const au=new Audio(url);au.volume=1;au.onended=()=>URL.revokeObjectURL(url);curAud=au;const pr=au.play();if(pr&&pr.catch)pr.catch(()=>{});return true}catch(e){return false}}
  function speak(name,text){if(!SET.sound||SET.voice===false)return false;loadPack();const pl=plan(name,text);if(playPack(pl.id)){try{SS&&SS.cancel()}catch(e){}return true}
    if(!SS)return false;if(!VOX.length)loadVox();if(!VOX.length)return false;
    const C=pl.C,t=pl.t,lineLang=pl.lineLang;
    if(!t)return true;try{SS.cancel()}catch(e){}KEEP.length=0;
    const segs=t.split(/([A-Za-z][A-Za-z0-9'’,.!?\- ]*[A-Za-z!?.])/).filter(x=>x&&x.trim());
    const hasYue=VOX.some(isYue);let used=0;
    for(const sg of segs){const en=/^[A-Za-z]/.test(sg.trim());if(!en&&!/[\u4e00-\u9fff]/.test(sg))continue;
      const kind=en?'en':lineLang;let v=null;
      if(kind==='yue')v=pick(isYue,C.g,C.seed||0)||pick(x=>isCmn(x)&&!isYue(x),C.g,C.seed||0);else if(kind==='cmn')v=pick(x=>isCmn(x)&&!isYue(x),C.g,C.seed||0)||pick(isYue,C.g,0);else v=pick(isEn,C.g,C.seed||0);
      if(!v&&kind==='en'&&!en)continue;
      const u=new SpeechSynthesisUtterance(sg);if(v){u.voice=v;u.lang=v.lang}else u.lang=kind==='yue'?'zh-HK':kind==='cmn'?'zh-CN':'en-US';
      u.pitch=Math.max(.1,Math.min(2,C.p*(C.wob?(.85+Math.random()*.3):1)));u.rate=Math.max(.5,Math.min(2,C.r));u.volume=1;KEEP.push(u);try{SS.speak(u);used++}catch(e){}}
    if(kind0(lineLang,hasYue)&&!warned&&used){warned=true;toast('未检测到粤语语音，粤语对白会用普通话朗读。','',6000)}
    return used>0}
  const kind0=(l,h)=>l==='yue'&&!h;
  function voice(name,text){const key=name+'|'+text;if(key===lastVoice)return;lastVoice=key;try{if(curAud)curAud.pause()}catch(e){}if(voiceG){try{voiceG.gain.value=0}catch(e){}}
    if(speak(name,text))return;if(SET.voice===false)return;if(PACK.items||VOX.length)return;lastVoice='';blips(name,text)}
  function stopVoice(){try{SS&&SS.cancel()}catch(e){}try{if(curAud){curAud.pause();curAud=null}}catch(e){}lastVoice=''}
  function status(){loadVox();loadPack();return{pack:!!PACK.items,yue:VOX.some(isYue),cmn:VOX.some(x=>isCmn(x)&&!isYue(x)),en:VOX.some(isEn),n:VOX.length}}
  /* 测试 / 调用接口 */
  function run(name,secs,lv){init();AC.currentTime;sw(name);fightLv=lv||0;sched(secs)}
  return{tick,voice,stopVoice,status,speak,plan,loadPack,get pack(){return PACK},roar,gong,boom,run,init,get cur(){return cur}}
})();
setInterval(()=>{try{AUD.tick()}catch(e){}},110);
['pointerdown','keydown'].forEach(ev=>window.addEventListener(ev,()=>{const a=ac();if(a&&a.state==='suspended')a.resume()},{passive:true}));
/* 更丰富的音效（覆盖原先的简单合成）*/
(()=>{const ok=()=>SET.sound&&ac();const nzb=()=>{const a=AC,b=a.createBuffer(1,a.sampleRate*.4,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b};let NB=null;
  const whoosh=(f0,f1,dur,vol)=>{if(!ok())return;const a=AC;NB=NB||nzb();const s=a.createBufferSource();s.buffer=NB;const f=a.createBiquadFilter();f.type='bandpass';f.Q.value=1.4;const g=a.createGain(),t=a.currentTime;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+dur*.25);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur+.02)};
  SFX.swing=()=>{whoosh(900,2600,.16,.07);tone(420,160,.06,'sawtooth',.012)};SFX.leap=()=>{whoosh(500,1800,.22,.05)};
  SFX.hit=()=>{tone(200,55,.12,'square',.045);whoosh(1800,500,.08,.06)};SFX.talk=()=>{};
})();
