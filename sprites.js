'use strict';
/* =====================================================================
   Pixel-art generators: textures, sprites (humans / beasts), props
   ===================================================================== */
const TAU=Math.PI*2,PX=.075;
function mulberry(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mkc(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]}
function toTex(c){const t=new THREE.CanvasTexture(c);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return t}
function hexRGB(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function shade(h,f){const[r,g,b]=hexRGB(h);const k=v=>Math.max(0,Math.min(255,Math.round(v*f)));return'#'+[k(r),k(g),k(b)].map(v=>v.toString(16).padStart(2,'0')).join('')}
function outline(c,g,col){const w=c.width,h=c.height,d=g.getImageData(0,0,w,h),s=d.data,o=new Uint8ClampedArray(s),[cr,cg,cb]=hexRGB(col);
  const A=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&s[(y*w+x)*4+3]>100;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;if(s[i+3]<=100&&(A(x-1,y)||A(x+1,y)||A(x,y-1)||A(x,y+1))){o[i]=cr;o[i+1]=cg;o[i+2]=cb;o[i+3]=255}}
  g.putImageData(new ImageData(o,w,h),0,0)}
function disc(g,cx,cy,rx,ry,col){g.fillStyle=col;for(let y=-ry;y<=ry;y++){const half=Math.floor(rx*Math.sqrt(Math.max(0,1-(y*y)/(ry*ry+.01))));g.fillRect(cx-half,cy+y,half*2+1,1)}}

/* ---------------- tileable textures ---------------- */
const grassD=(base,hi,lo)=>(g,w,h)=>{const r=mulberry(5);g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<280;i++){g.fillStyle=r()<.5?hi:lo;g.fillRect((r()*w)|0,(r()*h)|0,1+((r()*2)|0),1)}for(let i=0;i<34;i++){const x=(r()*w)|0,y=(r()*h)|0;g.fillStyle=hi;g.fillRect(x,y,1,2);g.fillRect(x+1,y+1,1,1)}};
const tileD=(base,line,hi,n)=>(g,w,h)=>{const r=mulberry(9);g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.fillStyle=r()<.5?hi:line;g.globalAlpha=.25;g.fillRect((r()*w)|0,(r()*h)|0,2,1)}g.globalAlpha=1;const s=w/n;
  for(let i=0;i<n;i++){g.fillStyle=line;g.fillRect(i*s,0,2,h);g.fillRect(0,i*s,w,2);g.fillStyle=hi;g.globalAlpha=.35;g.fillRect(i*s+2,2,1,h);g.fillRect(2,i*s+2,w,1);g.globalAlpha=1}
  g.fillStyle=line;for(let i=0;i<6;i++){const x=(r()*w)|0,y=(r()*h)|0;g.fillRect(x,y,3,1);g.fillRect(x+3,y+1,2,1)}};
const TXD={
 brick:[64,64,(g,w,h)=>{const r=mulberry(3);g.fillStyle='#6e6558';g.fillRect(0,0,w,h);const cols=['#a69c88','#9c927e','#aea592','#968c78'];for(let row=0;row<8;row++){const y=row*8,off=(row%2)*8;for(let b=-1;b<5;b++){const x=b*16+off;g.fillStyle=cols[(r()*4)|0];g.fillRect(x+1,y+1,15,7);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+1,y+1,15,1);g.fillStyle='rgba(0,0,0,.09)';g.fillRect(x+1,y+7,15,1)}}for(let i=0;i<50;i++){g.fillStyle='rgba(90,70,40,.16)';g.fillRect((r()*w)|0,(r()*h)|0,2,1)}}],
 grassA:[64,64,grassD('#69994a','#7fb554','#578540')],
 grassB:[64,64,grassD('#6fa04e','#8cbf5e','#5b8c3e')],
 grassC:[64,64,grassD('#3a6a32','#4c8040','#2a5226')],
 dirtM:[64,64,(g,w,h)=>{const r=mulberry(7);g.fillStyle='#7d7d6c';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){g.fillStyle=r()<.5?'#929280':'#686858';g.fillRect((r()*w)|0,(r()*h)|0,1+((r()*3)|0),1)}for(let i=0;i<14;i++){g.fillStyle='#6a8a58';g.fillRect((r()*w)|0,(r()*h)|0,2,1)}}],
 tileD:[64,64,tileD('#3b3b49','#22222c','#5a5a6c',2)],
 tileS:[64,64,tileD('#3a4452','#1c2430','#5a6a80',2)],
 wood:[64,64,(g,w,h)=>{const r=mulberry(4);g.fillStyle='#a8743c';g.fillRect(0,0,w,h);for(let row=0;row<8;row++){const y=row*8;g.fillStyle=['#b4803f','#a06c38','#ae7a40'][row%3];g.fillRect(0,y+1,w,7);g.fillStyle='#6a4524';g.fillRect(0,y,w,1);const jx=(row*21)%64;g.fillRect(jx,y,1,8);g.fillStyle='rgba(60,30,10,.25)';for(let i=0;i<5;i++)g.fillRect((r()*w)|0,y+2+((r()*4)|0),5+((r()*8)|0),1)}}],
 woodD:[64,64,(g,w,h)=>{const r=mulberry(6);g.fillStyle='#5a3a22';g.fillRect(0,0,w,h);for(let c=0;c<8;c++){g.fillStyle=['#664226','#563620','#6e482a'][c%3];g.fillRect(c*8+1,0,7,h);g.fillStyle='#3a2414';g.fillRect(c*8,0,1,h);g.fillStyle='rgba(0,0,0,.2)';for(let i=0;i<4;i++)g.fillRect(c*8+2+((r()*4)|0),(r()*h)|0,1,6)}}],
 roof:[64,64,(g,w,h)=>{g.fillStyle='#2c3848';g.fillRect(0,0,w,h);for(let row=0;row<8;row++){const y=row*8,off=(row%2)*4;for(let b=-1;b<9;b++){const x=b*8+off;g.fillStyle='#43556c';g.fillRect(x,y,8,6);g.fillStyle='#566c88';g.fillRect(x,y,8,1);g.fillRect(x,y,1,5);g.fillStyle='#22303e';g.fillRect(x,y+6,8,2);g.fillStyle='#34445a';g.fillRect(x+7,y,1,6)}}}],
 plaster:[64,64,(g,w,h)=>{const r=mulberry(8);g.fillStyle='#ece1c6';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){g.fillStyle=r()<.5?'#e0d3b4':'#f3eadb';g.fillRect((r()*w)|0,(r()*h)|0,2,1)}g.fillStyle='rgba(120,100,70,.18)';g.fillRect(0,h-6,w,6)}],
 stonewall:[64,64,(g,w,h)=>{const r=mulberry(12);g.fillStyle='#22222c';g.fillRect(0,0,w,h);for(let row=0;row<4;row++){const y=row*16,off=(row%2)*16;for(let b=-1;b<3;b++){const x=b*32+off;g.fillStyle=['#4a4a58','#42424f','#52525f'][(r()*3)|0];g.fillRect(x+1,y+1,31,15);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+1,y+1,31,2);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+1,y+14,31,2)}}}],
 water:[64,64,(g,w,h)=>{const r=mulberry(2);g.fillStyle='#3c82bc';g.fillRect(0,0,w,h);for(let i=0;i<36;i++){g.fillStyle=r()<.6?'#6cb0e0':'#2e6ea4';const x=(r()*w)|0,y=(r()*h)|0;g.fillRect(x,y,4+((r()*8)|0),1)}}],
 rug:[32,32,(g,w,h)=>{g.fillStyle='#8c2a22';g.fillRect(0,0,w,h);g.fillStyle='#d4a93a';g.fillRect(2,2,w-4,2);g.fillRect(2,h-4,w-4,2);g.fillRect(2,2,2,h-4);g.fillRect(w-4,2,2,h-4);g.fillStyle='#b4382c';for(let i=0;i<4;i++)g.fillRect(8+i*4,8+i*3,3,3)}],
 shelf:[32,32,(g,w,h)=>{g.fillStyle='#4a2f1a';g.fillRect(0,0,w,h);const cs=['#c0392b','#2a7a9a','#d49a2a','#4a8a3a','#8a4aa8','#e8e0c8'];const r=mulberry(14);for(let row=0;row<4;row++){g.fillStyle='#6a4524';g.fillRect(0,row*8+6,w,2);for(let i=0;i<5;i++){g.fillStyle=cs[(r()*6)|0];g.fillRect(2+i*6,row*8+1+((r()*2)|0),4,5)}}}]
};
const TXB={},TXR={},TMC={};
function TM(name,rx,ry,opts){const k=name+'|'+rx+'|'+ry+'|'+(opts?JSON.stringify(opts):'');if(TMC[k])return TMC[k];
  if(!TXB[name]){const d=TXD[name],[c,g]=mkc(d[0],d[1]);d[2](g,d[0],d[1]);TXB[name]=toTex(c)}
  const t=TXB[name].clone();t.needsUpdate=true;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);
  const m=new THREE.MeshLambertMaterial(Object.assign({map:t},opts||{}));m.userData.tex=t;return TMC[k]=m}

/* ---------------- human sprites ---------------- */
function wpn(g,type,x,y,dx,dy){
  const L=Math.hypot(dx,dy)||1;dx/=L;dy/=L;
  const P=(t,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x+dx*t)-(w>>1),Math.round(y+dy*t)-(h>>1),w,h)};
  const vert=Math.abs(dy)>Math.abs(dx),steel='#e4ecf6',steelD='#97a6b8',gold='#d4a93a',wood='#7a5230';
  if(type==='sword'){for(let t=-3;t<2;t++)P(t,2,2,wood);P(2,vert?6:2,vert?2:6,gold);for(let t=3;t<=19;t++)P(t,2,2,t>17?steelD:steel)}
  else if(type==='blade'){for(let t=-3;t<2;t++)P(t,2,2,wood);P(2,vert?5:2,vert?2:5,'#a8a8b0');for(let t=3;t<=17;t++)P(t,3,3,t%4?'#b8c4d4':'#8a96a6')}
  else if(type==='spear'){for(let t=-10;t<=26;t++)P(t,2,2,wood);for(let t=27;t<=32;t++)P(t,2,2,steel);P(25,4,4,'#b02a2a')}
  else if(type==='staff'){for(let t=-10;t<=24;t++)P(t,2,2,wood);P(-6,4,4,gold);P(18,4,4,gold)}
  else if(type==='club'){for(let t=0;t<=14;t++)P(t,2+(t>>2),2+(t>>2),wood)}
  else if(type==='fan'){P(4,8,8,'#b02a2a');P(4,6,6,'#d4483a');P(4,8,1,gold)}
  else if(type==='claw'){P(2,2,6,'#eee');P(5,2,6,'#eee')}}
const FR_DIRS=['down','up','side'],FR_ANS=['idle','walkA','walkB','atk','prep','atkD','atkU'];
function drawHuman(sp,dir,an){
  const[c,g]=mkc(64,60),p=sp.pal,R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};g.translate(12,12);
  const wk=an==='walkA'||an==='walkB',A=an==='walkA',atk=an==='atk'||an==='atkD'||an==='atkU'||an==='prep',ub=wk&&!A?-1:0,lo=wk&&A?2:0,ro=wk&&!A?2:0,hat=sp.hat||'none';
  const B=sp.back,backDraw=()=>{if(dir==='side')wpn(g,B,16,22,-.55,.83);else if(dir==='down')wpn(g,B,30,20,-.5,.85);else wpn(g,B,27,22,-.5,.85)};
  const sk=p.skin,sks=p.skinShade,hr=p.hair,hh=p.hairHi,side=dir==='side',hy=ub,pantsD=shade(p.pants,.7);
  // legs
  if(!side){R(14,37,5,7-lo,p.pants);R(21,37,5,7-ro,p.pants);R(14,42-lo,5,3,p.boot);R(21,42-ro,5,3,p.boot)}
  else{const f=wk?(A?3:-3):0;R(17-f,37,5,7,pantsD);R(17-f,42,6,3,shade(p.boot,.7));R(18+f,37,5,7,p.pants);R(18+f,42,6,3,p.boot)}
  // cape behind (side)
  if(sp.cape&&side)R(10,23+ub,5,15,sp.cape);
  if(B&&dir!=='up')backDraw();
  // torso
  if(!side){R(12,30+ub,16,8,p.robe);R(12,37+ub,16,2,p.trim);R(13,22+ub,14,9,p.robe);R(13,22+ub,2,9,p.robeShade);R(25,22+ub,2,9,p.robeShade);
    if(dir==='down'){R(18,22+ub,4,3,sk);R(17,22+ub,1,5,p.trim);R(22,22+ub,1,5,p.trim)}else R(13,22+ub,14,2,p.trim);
    R(13,29+ub,14,2,p.belt);if(dir==='down')R(19,29+ub,3,3,p.trim)}
  else{R(14,30+ub,13,8,p.robe);R(14,37+ub,13,2,p.trim);R(15,22+ub,11,9,p.robe);R(15,22+ub,2,9,p.robeShade);R(15,29+ub,11,2,p.belt);R(22,22+ub,1,6,p.trim)}
  if(sp.cape&&dir==='up'){R(12,22+ub,16,16,sp.cape);R(12,22+ub,16,2,p.trim);R(12,36+ub,16,2,shade(sp.cape,.7))}
  if(B&&dir==='up')backDraw();
  // arms
  if(!side){
    if(sp.stiff){R(9,18,4,8,p.robe);R(9,16,4,3,sk);R(27,18,4,8,p.robe);R(27,16,4,3,sk)}
    else{const la=wk?(A?1:-1):0,ra=-la;R(9,23+ub+la,4,8,p.robe);R(9,29+ub+la,4,2,p.trim);R(9,31+ub+la,4,3,sk);
      if(!atk){R(27,23+ub+ra,4,8,p.robe);R(27,29+ub+ra,4,2,p.trim);R(27,31+ub+ra,4,3,sk)}else{R(27,17+ub,4,8,p.robe);R(27,15+ub,4,3,sk)}}}
  else if(!sp.stiff){const sw=wk?(A?3:-3):0;if(!atk){R(19+sw,23+ub,4,8,p.robe);R(19+sw,29+ub,4,2,p.trim);R(19+sw,31+ub,4,3,sk)}else{R(21,24+ub,9,4,p.robe);R(30,24+ub,3,4,sk)}}
  else{R(22,22+ub,9,4,p.robe);R(31,22+ub,3,4,sk)}
  // head
  if(dir==='down'){
    R(12,9+hy,16,12,sk);R(12,19+hy,16,2,sks);[[12,9],[27,9],[12,20],[27,20]].forEach(q=>g.clearRect(q[0],q[1]+hy,1,1));
    if(hat==='none'){R(11,5+hy,18,6,hr);R(11,10+hy,3,9,hr);R(26,10+hy,3,9,hr);R(14,10+hy,5,2,hr);R(21,10+hy,5,2,hr);R(15,6+hy,7,1,hh);R(18,1+hy,4,5,hr);R(18,4+hy,4,1,p.ribbon||'#c0392b');R(19,2+hy,1,1,hh)}
    else if(hat==='bald'){R(12,6+hy,16,4,sk);R(14,6+hy,3,1,sks)}
    R(15,14+hy,2,3,p.eye);R(23,14+hy,2,3,p.eye);R(15,14+hy,1,1,'#fff');R(23,14+hy,1,1,'#fff');
    if(hat!=='jiangshi'){R(14,12+hy,3,1,hr);R(23,12+hy,3,1,hr);R(19,18+hy,2,1,sks);R(13,17+hy,2,1,'#f0a090');R(25,17+hy,2,1,'#f0a090')}}
  else if(dir==='up'){
    R(12,9+hy,16,12,hr);R(11,5+hy,18,16,hr);R(14,6+hy,8,1,hh);R(14,9+hy,3,5,hh);
    if(hat==='bald'){R(12,5+hy,16,15,sk);R(12,18+hy,16,2,sks)}else{R(18,1+hy,4,5,hr);R(18,4+hy,4,1,p.ribbon||'#c0392b');R(18,20+hy,4,10,hr);R(18,29+hy,4,1,p.ribbon||'#c0392b')}}
  else{
    R(13,9+hy,14,12,sk);R(13,19+hy,14,2,sks);g.clearRect(26,20+hy,1,1);g.clearRect(26,9+hy,1,1);
    if(hat==='none'){R(12,5+hy,15,6,hr);R(10,7+hy,6,14,hr);R(24,9+hy,3,2,hr);R(15,6+hy,6,1,hh);R(14,1+hy,4,5,hr);R(14,4+hy,4,1,p.ribbon||'#c0392b');const pt=wk?(A?1:-1):0;R(7+pt,16+hy,4,12,hr);R(7+pt,24+hy,4,1,p.ribbon||'#c0392b')}
    else if(hat==='bald'){R(13,6+hy,14,4,sk)}
    R(23,14+hy,2,3,p.eye);R(23,14+hy,1,1,'#fff');R(22,12+hy,4,1,hr);R(27,15+hy,1,2,sks);R(25,18+hy,2,1,sks)}
  // hats
  if(hat==='straw'){R(7,7+hy,26,2,'#d8b868');R(11,4+hy,18,3,'#d8b868');R(15,2+hy,10,2,'#c8a858');R(11,6+hy,18,1,'#8a6a30')}
  else if(hat==='jiangshi'){R(12,0+hy,16,9,'#1a1a22');R(11,8+hy,18,2,'#1a1a22');if(dir==='down'){R(18,10+hy,4,9,'#e8d36a');R(19,12+hy,2,1,'#b02a2a');R(19,14+hy,2,1,'#b02a2a')}}
  else if(hat==='crown'){R(12,3+hy,16,4,'#e0b43a');for(let i=0;i<4;i++)R(13+i*4,0+hy,2,4,'#e0b43a');R(19,4+hy,2,2,'#c0392b')}
  // weapon
  const W=sp.weapon||'none';
  if(W!=='none'){
    const prep=an==='prep',vy=an==='atkD'?.6:an==='atkU'?-.6:0;
    if(dir==='down'){prep?wpn(g,W,30,19+ub,.3,-1):atk?wpn(g,W,30,22+ub,1,.15):wpn(g,W,29,33+ub,.35,-.94)}
    else if(dir==='up'){prep?wpn(g,W,30,21+ub,.3,-1):atk?wpn(g,W,30,24+ub,1,-.3):wpn(g,W,27,26+ub,.5,-.85)}
    else{prep?wpn(g,W,31,22+ub,.2,-1):atk?wpn(g,W,33,25+ub+(vy>0?2:vy<0?-2:0),1,vy):wpn(g,W,27,29+ub,.7,-.7)}}
  g.setTransform(1,0,0,1,0,0);outline(c,g,'#1b1218');return toTex(c)}
const FRC={};
function drawRoll(sp){const[c,g]=mkc(36,36),p=sp.pal,R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  R(8,10,20,18,p.robe);R(6,13,24,12,p.robe);R(10,8,16,3,p.robe);R(10,27,16,3,p.robeShade);R(6,22,24,3,p.robeShade);R(8,19,20,2,p.belt);
  R(7,6,12,11,p.skin);R(7,6,12,5,p.hair);R(5,8,3,6,p.hair);R(9,11,2,2,p.eye);R(7,15,12,2,p.skinShade);R(11,2,4,4,p.hair);R(11,4,4,1,p.ribbon||'#c0392b');
  R(20,24,10,6,p.pants);R(22,28,9,4,p.boot);R(12,26,8,4,p.pants);R(13,29,7,3,p.boot);R(24,10,4,9,p.trim);
  outline(c,g,'#1b1218');return toTex(c)}
function humanFrames(sp){const k='h'+JSON.stringify(sp);if(FRC[k])return FRC[k];const d={};for(const dir of FR_DIRS){d[dir]={};for(const an of FR_ANS){if((an==='atkD'||an==='atkU')&&dir!=='side'){d[dir][an]=d[dir].atk;continue}d[dir][an]=drawHuman(sp,dir,an)}}return FRC[k]={dirs:true,w:64,h:60,d}}

/* ---------------- beasts / odd sprites (side view, facing right) ---------------- */
function drawBeast(sp,an){
  const[c,g]=mkc(56,38),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},wk=an==='walkA'||an==='walkB',A=an==='walkA',atk=an==='atk',b=wk&&!A?1:0,hx=atk?3:0;
  const col=sp.c,c2=sp.c2||shade(col,1.25),dk=sp.dark||shade(col,.55);
  const lift=(i)=>wk?((i%2===(A?0:1))?3:0):0;
  // far legs
  R(18,25,4,11-lift(1),dk);R(37,25,4,11-lift(0),dk);
  R(12,12+b,29,14,col);R(12,12+b,29,3,dk);R(14,22+b,25,4,c2);
  if(sp.stripes)for(let i=0;i<6;i++)R(16+i*4,12+b,2,9,dk);
  const tl=wk?(A?-1:1):0;R(5,9+b+tl,9,3,col);R(2,6+b+tl,5,4,sp.tailTip||col);
  R(39+hx,8+b,13,12,col);R(39+hx,8+b,13,2,dk);R(49+hx,12+b,7,7,c2);R(55,12+b,1,2,'#222');
  R(41+hx,4+b,3,5,col);R(47+hx,4+b,3,5,col);R(41+hx,5+b,1,3,'#d08080');
  R(46+hx,11+b,3,3,sp.eye||'#ff3b2b');R(47+hx,11+b,1,1,'#fff');
  if(atk){R(49+hx,18+b,7,2,'#a02030');R(50+hx,17+b,1,2,'#fff');R(54+hx,17+b,1,2,'#fff')}
  if(sp.tusk){R(52+hx,16+b,2,4,'#f0e8d0')}
  // near legs
  R(14,25,5,11-lift(0),col);R(15,34-lift(0),5,2,dk);R(34,25,5,11-lift(1),col);R(35,34-lift(1),5,2,dk);
  outline(c,g,'#1b1218');return toTex(c)}
function drawSnake(sp,an){
  const[c,g]=mkc(52,30),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},ph=an==='walkA'?0:an==='walkB'?2.2:1.1,atk=an==='atk';
  for(let i=0;i<12;i++){const x=4+i*3.2,y=18+Math.sin(i*.8+ph)*4,s=6-(i>8?(i-8):0)*1;R(Math.round(x),Math.round(y)-(s>>1),Math.max(2,s),Math.max(2,s),i%3===0?sp.dark:sp.c)}
  const hy=atk?8:14+Math.round(Math.sin(ph+9)*2);R(40,hy,10,8,sp.c);R(48,hy+2,3,4,sp.dark);R(44,hy+2,2,2,sp.eye||'#ff2020');R(38,hy+4,3,3,sp.c);
  if(atk){R(50,hy+5,2,4,'#e84040');R(48,hy+8,2,2,'#fff')}
  outline(c,g,'#1b1218');return toTex(c)}
function drawSpider(sp,an){
  const[c,g]=mkc(48,32),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},wk=an==='walkA'||an==='walkB',A=an==='walkA',atk=an==='atk',col=sp.c;
  for(let i=0;i<4;i++){const o=(wk&&((i%2===0)===A))?2:0;for(const s of[-1,1]){const x0=24+s*6;for(let k=0;k<9;k++){R(x0+s*k*1.5|0,12+i*2+(k<4?-k:k-8)+o,2,2,shade(col,.8))}R(24+s*(15+i)|0,20+i*2+o,2,8-i,shade(col,.8))}}
  disc(g,24,19,9,6,col);disc(g,24,13,6,5,shade(col,1.2));R(20,8,8,2,sp.mark||'#c02020');
  R(21,11,2,2,'#ff2a2a');R(26,11,2,2,'#ff2a2a');R(19,13,2,1,'#ff2a2a');R(28,13,2,1,'#ff2a2a');
  if(atk){R(21,16,2,5,'#e8e8e8');R(26,16,2,5,'#e8e8e8')}
  outline(c,g,'#1b1218');return toTex(c)}
function drawGhost(sp,an){
  const[c,g]=mkc(34,46),R=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},w=an==='walkA'?1:an==='walkB'?-1:0,atk=an==='atk';
  g.globalAlpha=.82;disc(g,17,13,9,9,'#e4efff');R(8,20,18,16,'#d4e4ff');for(let i=0;i<5;i++)R(8+i*4+w,36+(i%2)*3,4,4+(i%2)*2,'#d4e4ff');R(8,24,3,8,'#b8ccf0');
  R(3,atk?10:22,5,atk?5:9,'#d4e4ff');R(27,atk?10:22,5,atk?5:9,'#d4e4ff');g.globalAlpha=1;
  R(11,12,3,5,'#2a1a5a');R(20,12,3,5,'#2a1a5a');R(14,21,6,3+(atk?3:0),'#2a1a5a');
  outline(c,g,'#3a4a80');return toTex(c)}
function creatureFrames(sp){const k='c'+JSON.stringify(sp);if(FRC[k])return FRC[k];const f={beast:drawBeast,snake:drawSnake,spider:drawSpider,ghost:drawGhost}[sp.k],d={};for(const an of FR_ANS)d[an]=f(sp,an);
  const dim={beast:[56,38],snake:[52,30],spider:[48,32],ghost:[34,46]}[sp.k];return FRC[k]={dirs:false,w:dim[0],h:dim[1],d,float:sp.k==='ghost'}}
function getFrames(sp){return sp.k==='human'?humanFrames(sp):creatureFrames(sp)}

/* ---------------- props ---------------- */
const PTX={};
function propTex(key,w,h,draw){if(PTX[key])return PTX[key];const[c,g]=mkc(w,h);draw(g,w,h);outline(c,g,'#1a1410');return PTX[key]=toTex(c)}
const PROPS={
 tree:(v)=>[48,66,(g)=>{const r=mulberry(v.s||1);g.fillStyle='#6a4528';g.fillRect(21,38,7,26);g.fillStyle='#4a2e18';g.fillRect(21,38,2,26);g.fillRect(17,60,15,3);
   disc(g,24,24,22,18,v.d);disc(g,22,21,19,15,v.m);disc(g,18,15,11,8,v.h);for(let i=0;i<40;i++){g.fillStyle=r()<.5?v.h:v.d;g.fillRect(8+((r()*32)|0),6+((r()*28)|0),2,1)}}],
 pine:(v)=>[40,70,(g)=>{g.fillStyle='#5a3a22';g.fillRect(18,56,5,12);for(let i=0;i<5;i++){const y=4+i*11,hw=5+i*3;for(let k=0;k<12;k++){const w=Math.round(hw*(k+1)/12)*2;g.fillStyle=k<4?v.h:k<9?v.m:v.d;g.fillRect(20-(w>>1),y+k,w+1,1)}}}],
 bamboo:(v)=>[22,100,(g)=>{const r=mulberry(v.s||2);g.fillStyle=v.m;g.fillRect(9,0,4,99);g.fillStyle=v.h;g.fillRect(9,0,1,99);g.fillStyle=v.d;for(let i=1;i<7;i++)g.fillRect(8,i*14,6,2);
   for(let i=0;i<6;i++){const y=4+i*9+((r()*4)|0),s=i%2?1:-1;g.fillStyle=v.l;for(let k=0;k<8;k++)g.fillRect(11+s*(k+1)-(s<0?1:0),y+(k>>1),2,1);g.fillStyle=v.d;g.fillRect(11+s*8,y+4,2,1)}}],
 rock:(v)=>[48,34,(g)=>{const r=mulberry(v.s||3);disc(g,24,22,22,12,v.d);disc(g,22,19,19,10,v.m);disc(g,17,15,9,5,v.h);for(let i=0;i<14;i++){g.fillStyle=r()<.5?v.h:v.d;g.fillRect(5+((r()*38)|0),12+((r()*18)|0),2,1)}}],
 bush:(v)=>[34,26,(g)=>{disc(g,17,16,16,9,v.d);disc(g,16,13,13,8,v.m);disc(g,12,10,6,4,v.h);for(let i=0;i<8;i++){g.fillStyle=v.f||v.h;g.fillRect(6+i*3,8+((i*5)%9),2,2)}}],
 bonsai:()=>[34,44,(g)=>{g.fillStyle='#a8483a';g.fillRect(9,32,16,10);g.fillStyle='#8a362a';g.fillRect(9,32,16,2);g.fillRect(11,42,4,2);g.fillRect(19,42,4,2);g.fillStyle='#6a4a2a';g.fillRect(16,20,3,13);g.fillRect(13,24,4,2);
   disc(g,17,13,13,9,'#2f7a36');disc(g,16,11,11,7,'#3f9444');disc(g,12,8,5,3,'#5ab45a')}],
 slantern:()=>[20,44,(g)=>{g.fillStyle='#8c8c92';g.fillRect(6,36,8,6);g.fillRect(8,20,4,16);g.fillStyle='#a8a8ae';g.fillRect(4,12,12,8);g.fillStyle='#ffd88a';g.fillRect(7,14,6,4);g.fillStyle='#78787e';g.fillRect(2,8,16,5);g.fillRect(8,4,4,4)}],
 jar:(v)=>[22,24,(g)=>{disc(g,11,14,9,9,v.m);disc(g,11,12,7,6,v.h);g.fillStyle=v.d;g.fillRect(6,2,10,4);g.fillStyle=v.h;g.fillRect(5,5,12,2)}],
 barrel:()=>[22,26,(g)=>{g.fillStyle='#8a5a2a';g.fillRect(3,3,16,20);g.fillStyle='#a8743c';g.fillRect(5,3,4,20);g.fillStyle='#3a2a1a';g.fillRect(3,7,16,2);g.fillRect(3,17,16,2);g.fillRect(3,2,16,2);g.fillRect(3,22,16,2)}],
 crate:()=>[24,24,(g)=>{g.fillStyle='#a8743c';g.fillRect(2,4,20,18);g.fillStyle='#7a5128';g.fillRect(2,4,20,2);g.fillRect(2,20,20,2);g.fillRect(2,4,2,18);g.fillRect(20,4,2,18);g.fillRect(10,4,2,18);g.fillStyle='#c8964f';g.fillRect(4,8,5,3)}],
 banner:(v)=>[26,76,(g)=>{g.fillStyle='#4a2e1a';g.fillRect(3,0,3,74);g.fillStyle='#d4a93a';g.fillRect(2,0,5,3);g.fillStyle=v.m;g.fillRect(6,6,16,34);g.fillStyle=v.h;g.fillRect(6,6,16,2);g.fillRect(6,38,16,2);g.fillStyle='#fff';g.fillRect(11,14,6,2);g.fillRect(13,14,2,18);g.fillRect(10,22,8,2)}],
 torch:()=>[16,40,(g)=>{g.fillStyle='#4a2e1a';g.fillRect(6,16,4,22);g.fillStyle='#6a6a70';g.fillRect(4,14,8,4);g.fillStyle='#ff8a1a';g.fillRect(5,5,6,9);g.fillStyle='#ffd24a';g.fillRect(6,8,4,6);g.fillStyle='#fff3b0';g.fillRect(7,10,2,3)}],
 flower:(v)=>[16,14,(g)=>{g.fillStyle='#3a7a3a';g.fillRect(4,8,1,5);g.fillRect(10,6,1,7);g.fillStyle=v.m;g.fillRect(2,5,5,4);g.fillRect(8,3,5,4);g.fillStyle='#ffe88a';g.fillRect(4,6,1,1);g.fillRect(10,4,1,1)}],
 statue:()=>[34,50,(g)=>{g.fillStyle='#8c8c92';g.fillRect(4,40,26,8);g.fillStyle='#a8a8ae';g.fillRect(8,14,18,26);disc(g,17,9,7,7,'#b8b8be');g.fillStyle='#d4a93a';g.fillRect(10,24,14,3);g.fillStyle='#78787e';g.fillRect(8,14,3,26)}],
 skull:()=>[12,10,(g)=>{disc(g,6,5,4,4,'#e8e4d0');g.fillStyle='#222';g.fillRect(3,4,2,2);g.fillRect(7,4,2,2)}],
 lotus:()=>[26,16,(g)=>{disc(g,13,10,12,5,'#2f7a46');g.fillStyle='#f0a0c0';g.fillRect(10,4,6,6);g.fillStyle='#ffd0e0';g.fillRect(11,3,4,3)}]
};
const PV={
 treeA:{d:'#2c6a32',m:'#3a8a3e',h:'#62b45a',s:1},treeB:{d:'#285c2e',m:'#34783a',h:'#58a04e',s:2},treeJ:{d:'#1c4a24',m:'#285e2e',h:'#3c8040',s:3},
 pineM:{d:'#1e4a34',m:'#2a6446',h:'#468a60'},
 bamA:{m:'#7fb24a',h:'#a4d468',d:'#4a7a2a',l:'#5aa43a',s:2},bamB:{m:'#6aa040',h:'#92c85c',d:'#3e6a24',l:'#4c9434',s:5},
 rockG:{d:'#5a5c58',m:'#7c7f78',h:'#a8aaa0',s:3},rockM:{d:'#5c5e60',m:'#80848a',h:'#b0b4ba',s:4},rockD:{d:'#2c2c36',m:'#44444f',h:'#666678',s:5},
 bushA:{d:'#2c6a32',m:'#3f8f44',h:'#6ac060',f:'#f0a8c0'},bushJ:{d:'#1c4a24',m:'#2c6a30',h:'#4a9048',f:'#e8d050'},
 jarR:{m:'#b8423a',h:'#d86a5a',d:'#6a2418'},jarB:{m:'#5a7a9a',h:'#8aaaca',d:'#2a3a4a'},
 banR:{m:'#b8322a',h:'#d4a93a'},banB:{m:'#2a5a8a',h:'#d4a93a'},
 flP:{m:'#f08aa8'},flY:{m:'#ffd24a'}
};
const SMAT={};
function propSpec(kind,vk){const f=PROPS[kind](PV[vk]||{});return{key:kind+':'+(vk||''),w:f[0],h:f[1],draw:f[2]}}
