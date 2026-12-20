'use strict';
/* ===== part 2: world — props, buildings, interiors, zones ===== */
function col(x,z,r,h){Z.cols.push({x,z,r,h:h||99})}
function colBox(x,z,w,d,hh){Z.cols.push({box:1,x,z,hw:w/2,hd:d/2,r:Math.hypot(w,d)/2,h:hh||99})}
function laneBlocked(x,z){for(const s in Z.exits){const L=7;if(s==='E'&&x>0&&Math.abs(z)<L)return true;if(s==='W'&&x<0&&Math.abs(z)<L)return true;if(s==='N'&&z<0&&Math.abs(x)<L)return true;if(s==='S'&&z>0&&Math.abs(x)<L)return true}return false}
function okPos(x,z,m){m=m||3;if(Math.abs(x)>Z.w/2-m||Math.abs(z)>Z.h/2-m)return false;if(Math.hypot(x-Z.spawn.x,z-Z.spawn.z)<7)return false;if(laneBlocked(x,z))return false;if(Z.boss&&Math.hypot(x-Z.boss[1],z-Z.boss[2])<6)return false;
  for(const c of Z.cols)if(Math.hypot(x-c.x,z-c.z)<c.r+1.5)return false;return true}
function edgeRing(step,fn){const hw=Z.w/2,hh=Z.h/2;for(const s of['N','S','E','W']){const horiz=s==='N'||s==='S',len=horiz?Z.w:Z.h;for(let t=-len/2;t<=len/2;t+=step){if(Z.exits[s]&&Math.abs(t)<GAP+1.5)continue;fn(horiz?t:(s==='E'?hw:-hw),horiz?(s==='S'?hh:-hh):t,s,t)}}}
function scatter(n,fn,tries){let k=0,g=0;const R=Z.rng;while(k<n&&g++<(tries||n*14)){const x=(R()-.5)*(Z.w-6),z=(R()-.5)*(Z.h-6);if(!okPos(x,z))continue;fn(x,z,R);k++}}

/* sprite prop */
/* 3D low-poly instanced props (trees, rocks, bamboo, bushes) */
let INST={};
const IG={trunk:new THREE.CylinderGeometry(.16,.26,1.9,6),crown:new THREE.IcosahedronGeometry(1.25,0),cone:new THREE.ConeGeometry(1.15,2.2,7),stalk:new THREE.CylinderGeometry(.09,.11,7,5),leaf:new THREE.IcosahedronGeometry(.55,0),rock:new THREE.DodecahedronGeometry(1,0),bush:new THREE.IcosahedronGeometry(.8,0)};
for(const k in IG)IG[k].userData.keep=1;
const IMAT=new THREE.MeshLambertMaterial({color:0xffffff,flatShading:true});
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_p=new THREE.Vector3(),_s=new THREE.Vector3(),_c=new THREE.Color();
function ipush(g,col,x,y,z,sx,sy,sz,ry){(INST[g]=INST[g]||[]).push([col,x,y,z,sx,sy,sz,ry||0])}
function flushInst(){for(const g in INST){const L=INST[g],im=new THREE.InstancedMesh(IG[g],IMAT,L.length);im.frustumCulled=false;
  L.forEach((a,i)=>{_e.set(0,a[7],0);_q.setFromEuler(_e);_p.set(a[1],a[2],a[3]);_s.set(a[4],a[5],a[6]);_m4.compose(_p,_q,_s);im.setMatrixAt(i,_m4);_c.set(a[0]);im.setColorAt(i,_c)});
  im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;zg.add(im)}INST={}}
const shadeC=(h,k)=>{const c=new THREE.Color(h);c.multiplyScalar(k);return '#'+c.getHexString()};
function prop3(kind,vk,x,z,s,cr,ch){const R=Z.rng,v=PV[vk]||{},ry=R()*6.28,j=.9+R()*.25;
  if(kind==='tree'){const cc=shadeC(v.m||'#3a8a3e',j);ipush('trunk','#6a4a2a',x,.95*s,z,s,s,s);ipush('crown',cc,x,2.9*s,z,s*1.15,s*1.05,s*1.15,ry);ipush('crown',shadeC(v.h||'#62b45a',j),x+.2*s,3.5*s,z-.1*s,s*.7,s*.7,s*.7,ry)}
  else if(kind==='pine'){const cc=shadeC(v.m||'#2a6446',j);ipush('trunk','#5a3a22',x,.9*s,z,s*.8,s,s*.8);ipush('cone',cc,x,2.4*s,z,s*1.1,s*1.1,s*1.1,ry);ipush('cone',shadeC(v.h||'#468a60',j),x,3.7*s,z,s*.8,s*.9,s*.8,ry)}
  else if(kind==='bamboo'){const h=.8+R()*.4;ipush('stalk',shadeC(v.m||'#7fb24a',j),x,3.5*s*h,z,s*1.9,s*h,s*1.9);ipush('leaf',shadeC(v.l||'#5aa43a',j),x+.25,6.6*s*h,z,s*1.1,s*.6,s*1.1,ry);ipush('leaf',shadeC(v.h||'#a4d468',j),x-.2,5.4*s*h,z+.2,s*.9,s*.5,s*.9,ry)}
  else if(kind==='rock'){ipush('rock',shadeC(v.m||'#7c7f78',j),x,.45*s,z,s*.95,s*.6,s*.8,ry)}
  else if(kind==='bush'){ipush('bush',shadeC(v.m||'#3f8f44',j),x,.4*s,z,s*1.1,s*.8,s*1.1,ry);if(v.f)ipush('leaf',v.f,x+.3*s,.85*s,z,s*.25,s*.25,s*.25)}
  if(cr)col(x,z,cr*s,ch)}
const P3=['tree','pine','bamboo','rock','bush'];
function propS(kind,vk,x,z,s,cr,ch,y){if(P3.includes(kind)){prop3(kind,vk,x,z,s||1,cr,ch);return null}return propS2(kind,vk,x,z,s,cr,ch,y)}
function propS2(kind,vk,x,z,s,cr,ch,y){s=s||1;const sp0=propSpec(kind,vk),t=propTex(sp0.key,sp0.w,sp0.h,sp0.draw),k=sp0.key+tintBase();
  let m=SMAT[k];if(!m){m=new THREE.SpriteMaterial({map:t,transparent:true,alphaTest:.4});m.color.setHex(tintBase());SMAT[k]=m}
  const sp=new THREE.Sprite(m);sp.center.set(.5,.04);sp.scale.set(sp0.w*PX*s,sp0.h*PX*s,1);sp.position.set(x,y||0,z);zg.add(sp);
  if(cr)col(x,z,cr*s,ch);return sp}
function canvasTex(w,h,draw){const[c,g]=mkc(w,h);draw(g,w,h);return toTex(c)}
function textPlane(txt,w,h,fg,bg,x,y,z,parent,px){const t=canvasTex(px||64,Math.round((px||64)*h/w),(g,cw,ch)=>{g.fillStyle=bg;g.fillRect(0,0,cw,ch);g.fillStyle=fg;g.fillRect(0,0,cw,1);g.fillRect(0,ch-1,cw,1);g.font='bold '+(ch-4)+'px "Noto Serif SC","Songti SC",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,cw/2,ch/2+1)});
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));m.material.userData.u=1;m.position.set(x,y,z);parent.add(m);return m}
function label(text,sub,colr){const[c,g]=mkc(256,80);g.textAlign='center';g.font='bold 34px "Noto Serif SC","Songti SC",serif';g.lineWidth=5;g.strokeStyle='#000';g.strokeText(text,128,34);g.fillStyle=colr||'#ffe9a8';g.fillText(text,128,34);
  g.font='bold 15px sans-serif';g.lineWidth=4;g.strokeText(sub,128,62);g.fillStyle='#fff';g.fillText(sub,128,62);
  const m=new THREE.SpriteMaterial({map:toTex(c),transparent:true,depthTest:false});m.userData.u=1;const s=new THREE.Sprite(m);s.scale.set(9,2.8,1);s.renderOrder=10;return s}
function enterSign(x,z,txt){const t=canvasTex(28,34,(g)=>{g.fillStyle='#2a1208';g.fillRect(3,0,22,20);g.fillStyle='#b8322a';g.fillRect(4,1,20,18);g.fillStyle='#ffd36a';g.fillRect(4,1,20,1);g.fillRect(4,18,20,1);g.fillRect(4,1,1,18);g.fillRect(23,1,1,18);g.font='bold 15px "Noto Serif SC",serif';g.textAlign='center';g.fillText(txt||'入',14,16);g.fillStyle='#ffd36a';g.fillRect(10,22,8,2);g.fillRect(11,24,6,2);g.fillRect(12,26,4,2);g.fillRect(13,28,2,2)});
  const m=new THREE.SpriteMaterial({map:t,transparent:true,alphaTest:.3});m.userData.u=1;const s=new THREE.Sprite(m);s.center.set(.5,0);s.scale.set(28*PX*1.2,34*PX*1.2,1);s.position.set(x,3.3,z);zg.add(s);sway.push({bob:s,p:x,y0:3.3});return s}

/* buildings */
function roofSlabs(g,w,d,y,ov,tint){const ang=.5,half=d/2+ov,rise=half*Math.tan(ang),L=half/Math.cos(ang);
  for(const s of[1,-1]){const sl=bx(w+2.6,.4,L,TM('roof',(w+2.6)/4,L/4),0,y+rise/2+.15,s*half/2,g);sl.rotation.x=s*ang}
  bx(w+2.8,.5,.7,M('#232d3a'),0,y+rise+.35,0,g);for(const s of[-1,1]){bx(.6,.9,.6,M('#d4a93a'),s*(w/2+1.3),y+rise+.6,0,g)}
  bx(w+2.2,.35,.4,M('#3a2418'),0,y-.1,d/2+ov*.7,g);return rise}
function building(o){const g=new THREE.Group(),w=o.w,d=o.d,hh=o.hh||3.8,y0=.5,fz=d/2+.12,red=M('#a8322a');
  bx(w+.6,.5,d+.6,TM('stonewall',w/8,.5),0,.25,0,g);
  bx(w,hh,d,TM('plaster',w/5,hh/5),0,y0+hh/2,0,g);
  for(const x of[-w/2+.25,-2,2,w/2-.25])bx(.5,hh,.5,red,x,y0+hh/2,fz,g);
  bx(w,.45,.4,M('#3a2418'),0,y0+hh-.22,fz,g);bx(w,.3,.4,M('#3a2418'),0,y0+.15,fz,g);
  bx(3,2.7,.2,TM('woodD',1,1),0,y0+1.35,fz,g);bx(3.4,.35,.3,red,0,y0+2.85,fz+.02,g);bx(.14,2.7,.1,M('#d4a93a'),0,y0+1.35,fz+.14,g);
  for(const s of[-1,1]){const wx=s*(2+(w/2-2)/2),ww=Math.min(2.2,w/2-2.6);if(ww>.8){bx(ww,1.5,.15,M('#4a3020'),wx,y0+1.9,fz,g);bx(ww-.3,1.2,.17,M('#e8c878',{emissive:'#6a4a10'}),wx,y0+1.9,fz+.01,g);for(let i=-1;i<=1;i++)bx(.08,1.2,.19,M('#4a3020'),wx+i*ww/3.3,y0+1.9,fz+.02,g)}}
  for(const s of[-1,1])mesh(GSPH,M('#d82a2a',{emissive:'#b01010'}),s*2.6,y0+hh-1,fz+.5,g).scale.set(.32,.4,.32);
  if(o.cn)textPlane(o.cn,2.8,.62,'#ffd36a','#2a1208',0,y0+3.28,fz+.05,g,64);
  let rise=roofSlabs(g,w,d,y0+hh,1.3);
  if(o.tiers>1){const w2=w*.62,d2=d*.62,h2=hh*.7,y1=y0+hh+rise*.55;bx(w2,h2,d2,TM('plaster',w2/5,h2/5),0,y1+h2/2,0,g);for(const x of[-w2/2+.2,w2/2-.2])bx(.4,h2,.4,red,x,y1+h2/2,d2/2+.1,g);roofSlabs(g,w2,d2,y1+h2,1.1)}
  g.position.set(o.x,0,o.z);zg.add(g);colBox(o.x,o.z,w,d);
  if(o.enter){const sx=o.x,sz=o.z+d/2+1.6;enterSign(sx,sz,'入');Z.inter.push({x:sx,z:sz,r:2.8,label:'Enter '+o.cn,fn:()=>enterBuilding(o.enter,o.x,o.z+d/2+2.8)})}
  return g}
function shop(o){const g=new THREE.Group(),w=o.w,d=o.d,hh=3.4;
  bx(w,.3,d,TM('wood',w/8,d/8),0,.15,0,g);bx(w,hh,.5,TM('plaster',w/5,1),0,.3+hh/2,-d/2+.25,g);for(const s of[-1,1])bx(.5,hh,d,TM('plaster',1,1),s*(w/2-.25),.3+hh/2,0,g);
  bx(w-1,3,.2,TM('shelf',w/3,2),0,2,-d/2+.6,g);
  for(const s of[-1,1])bx(.45,hh+.2,.45,M('#a8322a'),s*(w/2-.1),.3+hh/2,d/2-.2,g);
  bx(w-.6,1,1.2,TM('woodD',w/4,1),0,.8,d/2-1.1,g);bx(w-.4,.2,1.4,M('#c8964f'),0,1.35,d/2-1.1,g);
  const aw=bx(w+.8,.18,2.6,M(o.c||'#2a7a9a'),0,.3+hh-.1,d/2+.5,g);aw.rotation.x=.45;bx(w+1.6,.5,d+.6,TM('roof',w/4,d/4),0,.3+hh+.35,0,g);
  g.position.set(o.x,0,o.z);zg.add(g);col(o.x,o.z+d/2-1.1,.9,1.5);colBox(o.x,o.z-d/2+1,w,1);
  for(let i=0;i<3;i++)propS('jar',i%2?'jarB':'jarR',o.x-w/2+1.4+i*(w-2.8)/2,o.z+d/2-1.1,.8,0,0,1.5)}
function enterBuilding(kind,x,z){P.ret={zone:Zid,x,z};switchZone('in_'+kind,null)}
function leaveBuilding(){const r=P.ret||{zone:'town',x:0,z:12};switchZone(r.zone,null,{x:r.x,z:r.z})}

/* interiors */
function table(x,z,w,d){const t=bx(w,.25,d,TM('wood',w/4,d/4),x,1,z,zg);for(const sx of[-1,1])for(const sz of[-1,1])bx(.25,1,.25,M('#4a2e1a'),x+sx*(w/2-.3),.5,z+sz*(d/2-.3),zg);colBox(x,z,w,d,1.3)}
function stool(x,z){cy(.45,.6,M('#8a5a2a'),x,.3,z,zg);col(x,z,.45,.7)}
function counter(x,z,w){bx(w,1.2,1.5,TM('woodD',w/4,1),x,.6,z,zg);bx(w+.3,.2,1.8,M('#c8964f'),x,1.3,z,zg);colBox(x,z,w,1.5,1.5)}
function shelfB(x,w,hgt){const z=-Z.h/2+.7;bx(w,hgt||4.2,.9,TM('shelf',w/3,(hgt||4.2)/3),x,(hgt||4.2)/2,z,zg);colBox(x,z,w,.9)}
function lampHang(x,z,y){const s=mesh(GSPH,M('#d82a2a',{emissive:'#c01010'}),x,y,z,zg);s.scale.set(.45,.6,.45);bx(.05,7-y,.05,M('#222'),x,y+(7-y)/2,z,zg)}
function warmLight(x,y,z,c,i){const l=new THREE.PointLight(c||0xffb060,i||1,18,1.5);l.position.set(x,y,z);zg.add(l)}
function roomBuild(kind){const w=Z.w,h=Z.h,hw=w/2,hh=h/2;
  const fl=mesh(new THREE.PlaneGeometry(w,h),TM('wood',w/8,h/8),0,0,0,zg);fl.rotation.x=-Math.PI/2;
  bx(w+1.6,7.5,.8,TM('plaster',w/6,1.3),0,3.75,-hh-.4,zg);bx(w+1.6,2.4,.9,TM('woodD',w/4,.6),0,1.2,-hh-.3,zg);
  bx(.8,7.54,h+1,TM('plaster',h/6,1.3),-hw-.4,3.77,0,zg);bx(.9,2.46,h+.8,TM('woodD',h/4,.6),-hw-.3,1.23,0,zg);
  bx(w+1.6,.7,1,M('#3a2418'),0,7.33,-hh,zg);bx(1,.7,h+1.2,M('#3a2418'),-hw,7.4,0,zg);
  for(let x=-hw+4;x<=hw;x+=8)bx(.7,7.2,.7,M('#a8322a'),x,3.6,-hh+.1,zg);for(let z=-hh+4;z<=hh;z+=8)bx(.7,7.2,.7,M('#a8322a'),-hw+.1,3.6,z,zg);
  const rg=mesh(new THREE.PlaneGeometry(6,3),TM('rug',3,1.5),0,.04,hh-3,zg);rg.rotation.x=-Math.PI/2;
  lampHang(-2.8,hh-1.5,5);lampHang(2.8,hh-1.5,5);warmLight(0,5,0,0xffb060,1.2);warmLight(0,5,hh-3,0xffc080,.7);
  textPlane(Z.cn,6,1.2,'#ffd36a','#4a1a10',0,5.6,-hh+.6,zg,96);
  if(kind==='inn'){counter(6,-3.8,9);shelfB(3,5);shelfB(9,5);for(let i=0;i<4;i++)propS('jar',i%2?'jarB':'jarR',2+i*2,-hh+1.3,.9,0,0,2.2);
    table(-6,-3,3.4,2);table(-6,3.5,3.4,2);table(3,4,3.4,2);for(const p of[[-6,-5],[-6,-1],[-8,3.5],[-4,3.5],[3,6],[1,4],[5,4]])stool(p[0],p[1]);
    for(let i=0;i<3;i++)propS('barrel','',-hw+1.5,-2+i*2,1,.7);bx(3,2,5,TM('woodD',2,2),-hw+1.8,1,-6,zg);colBox(-hw+1.8,-6,3,5)}
  else if(kind==='smith'){bx(3.4,1.8,2.6,TM('stonewall',2,1),-8,.9,-6.5,zg);bx(2,.15,1.6,BM('#ff7a1a'),-8,1.85,-6.5,zg);colBox(-8,-6.5,3.4,2.6);warmLight(-8,2.5,-5,0xff7a2a,1.6);
    bx(1.1,.9,1.8,M('#44444c'),-4,.45,-3.2,zg);bx(1.5,.25,2.2,M('#6a6a74'),-4,1,-3.2,zg);col(-4,-3.2,1.2);counter(5,-1,8);
    for(let i=0;i<5;i++){const x=-2+i*3;bx(.18,2.8,.12,M('#dfe8f2'),x,3,-hh+.7,zg);bx(.8,.14,.12,M('#d4a93a'),x,1.7,-hh+.7,zg)}bx(12,.2,.3,M('#3a2418'),3,4.6,-hh+.6,zg);propS('barrel','',-10,-1,1.2,.8);propS('crate','',-10,2,1,.7)}
  else if(kind==='herb'){shelfB(-6,6);shelfB(0,6);shelfB(6,6);counter(4,-2.6,9);for(let i=0;i<8;i++)propS('jar',i%2?'jarB':'jarR',-8+i*2.3,-hh+1.3,.8,0,0,2.4);
    for(let i=0;i<6;i++){const hb=mesh(GBOX,M(['#4a8a3a','#8aa83a','#c8a83a'][i%3]),-hw+1+i*3.6,6,-hh+.9,zg);hb.scale.set(.5,1.2,.3)}table(-6,2,3,2);stool(-8,2);stool(-4,2);propS('flower','flP',-8,5,1.4);propS('flower','flY',8,5,1.4);propS('bush','bushA',-hw+1.6,3,1.1)}
  else if(kind==='hut'){const tr=mesh(new THREE.PlaneGeometry(9,6),TM('rug',4,3),0,.05,-1,zg);tr.rotation.x=-Math.PI/2;bx(3.2,.7,1.8,M('#6a4a2a'),0,.4,-1,zg);colBox(0,-1,3.2,1.8);bx(1.6,.5,.7,M('#c8a050'),-6,.4,-3,zg);
    textPlane('竹',2.4,3.4,'#2a4a1a','#e8dcb0',-5,3.6,-hh+.5,zg,48);textPlane('静',2.4,3.4,'#2a4a1a','#e8dcb0',5,3.6,-hh+.5,zg,48);for(const p of[[-9,-5],[9,-5],[-9,3],[9,3]])propS('bamboo','bamA',p[0],p[1],.8,.3);propS('bonsai','',-6,4,1.2,.5)}
  else if(kind==='hunter'){for(let i=0;i<4;i++){const p=bx(2.2,2.6,.15,[M('#7a5a3a'),M('#8a8a8a'),M('#9a6a3a'),M('#c8c0b0')][i],-8+i*4.5,4,-hh+.6,zg)}
    table(4,-3,4,2);stool(2,-1);stool(6,-1);const fp=mesh(new THREE.CylinderGeometry(1.4,1.6,.4,10),M('#44444c'),-6,.2,3,zg);mesh(new THREE.ConeGeometry(.7,1.2,6),BM('#ff9a2a'),-6,1,3,zg);warmLight(-6,2,3,0xff8a2a,1.4);col(-6,3,1.6);
    bx(2.4,.4,3.4,M('#9a6a3a'),-8,.2,-5.5,zg);propS('barrel','',9,2,1,.7);propS('crate','',9,5,1,.7)}
  else if(kind==='temple'){bx(7,.8,5,TM('stonewall',3,1),0,.4,-hh+3.2,zg);bx(4,2.4,3,M('#e0b43a'),0,2,-hh+3.2,zg);bx(2.4,2.4,2,M('#e8c24a'),0,4.4,-hh+3.2,zg);sp0(1.3,0,6.4,-hh+3.2);colBox(0,-hh+3.2,7,5);warmLight(0,4,-hh+4,0xffc060,1.4);
    for(const s of[-1,1]){cy(.5,1.4,M('#a8322a'),s*4.5,.7,-hh+5.5,zg);mesh(GSPH,BM('#ffd24a'),s*4.5,1.6,-hh+5.5,zg).scale.set(.25,.4,.25)}
    cy(.9,1.4,M('#6a5a3a'),0,.7,-2,zg);col(0,-2,1);for(let i=0;i<3;i++)for(const s of[-1,1]){const r=mesh(new THREE.PlaneGeometry(2.4,1.6),TM('rug',1.2,.8),s*5,.05,-1+i*3.4,zg);r.rotation.x=-Math.PI/2}}
  function sp0(r,x,y,z){const m=mesh(GSPH,M('#f0cc50'),x,y,z,zg);m.scale.set(r,r,r)}
  /* exit */
  Z.inter.push({x:0,z:hh-1.6,r:3,label:'Leave '+Z.cn,fn:()=>leaveBuilding()})}

/* zone builders */
function brickPatch(cx,cz,w,d){const m=mesh(new THREE.PlaneGeometry(w,d),TM('brick',w/6,d/6),cx,.03,cz,zg);m.rotation.x=-Math.PI/2}
function buildTown(){const R=Z.rng;
  brickPatch(0,2,Z.w+40,9);brickPatch(0,25,Z.w+40,8);brickPatch(0,0,9,Z.h+40);
  const pl=mesh(new THREE.CircleGeometry(10,28),TM('brick',3.4,3.4),0,.05,2,zg);pl.rotation.x=-Math.PI/2;
  cy(2.8,1,M('#9a9aa2'),0,.5,2,zg);cy(2.3,.1,M('#4a8ac0'),0,1.02,2,zg);cy(.35,3.2,M('#8a8a92'),0,2.2,2,zg);mesh(GSPH,M('#d4a93a'),0,4,2,zg).scale.set(.6,.6,.6);col(0,2,3);
  building({x:-17,z:-11,w:11,d:8,hh:4.6,tiers:2,cn:'悦来客栈',enter:'inn'});building({x:17,z:-11,w:10,d:8,hh:4,cn:'老铁铁匠铺',enter:'smith'});
  building({x:-29,z:-11,w:8,d:7,hh:3.6});building({x:29,z:-11,w:8,d:7,hh:3.6});
  building({x:-28,z:15,w:9,d:8,hh:3.8,cn:'回春堂',enter:'herb'});building({x:-16,z:15,w:8,d:7,hh:3.6});building({x:16,z:15,w:8,d:7,hh:3.6});building({x:28,z:15,w:9,d:8,hh:4});
  shop({x:-9,z:-6.5,w:5.4,d:4,c:'#c0392b'});shop({x:9,z:-6.5,w:5.4,d:4,c:'#2a7a9a'});
  for(let x=-34;x<=34;x+=8){if(Math.abs(x)>7){propS('slantern','',x,-1.5,1,.3,2);propS('slantern','',x,6.2,1,.3,2)}}
  for(const p of[[-6,-2],[6,-2],[-6,7],[6,7],[-14,6.5],[14,6.5]])propS('bonsai','',p[0],p[1],1.1,.5);
  for(const p of[[-6,12],[6,12]])propS('banner',p[0]<0?'banR':'banB',p[0],p[1],1,.3);
  for(const p of[[-12,-5],[12,-5],[-22,19],[22,19],[-10,19],[10,19]]){propS('jar',R()<.5?'jarR':'jarB',p[0],p[1],1,.5);propS('barrel','',p[0]+1.4,p[1]+.5,1,.5)}
  scatter(30,(x,z)=>{if(Math.abs(z-2)<6||Math.abs(z-25)<5||Math.abs(x)<6)return;{if(R()<.5)propS('bush','bushA',x,z,1.1,0);else propS('flower',R()<.5?'flP':'flY',x,z,1.1,0)}});
  scatter(16,(x,z)=>{if(Math.abs(z-2)<6||Math.abs(z-25)<5||Math.abs(x)<6)return;propS('tree',R()<.5?'treeA':'treeB',x,z,1.1,.7,6)});
  edgeRing(3.4,(x,z,s)=>{const v=SIDE_V[s];propS('tree',R()<.5?'treeA':'treeB',x-v[0]*1.5,z-v[1]*1.5,1.5,0)})}
function buildBamboo(){const R=Z.rng;
  const wt=mesh(new THREE.PlaneGeometry(Z.w+40,6),TM('water',(Z.w+40)/6,1),0,.04,-13.5,zg);wt.rotation.x=-Math.PI/2;Z.water.push({x1:-Z.w,x2:Z.w,z1:-16.5,z2:-10.5});waterMats.push(wt.material.userData.tex);
  bx(5,.3,8,TM('wood',1,1.4),8,.3,-13.5,zg);for(const s of[-1,1])bx(.2,.9,8,M('#5a3a1a'),8+s*2.4,.8,-13.5,zg);
  building({x:-16,z:16,w:7.5,d:6,hh:3.3,cn:'竹隐小筑',enter:'hut'});
  scatter(95,(x,z)=>{if(z>-17&&z<-10)return;propS('bamboo',R()<.5?'bamA':'bamB',x,z,1.1+R()*.35,.3,12)});
  scatter(16,(x,z)=>{if(z>-17&&z<-10)return;propS('rock','rockG',x,z,.9+R()*.8,.8,1.2)});scatter(25,(x,z)=>{propS('flower',R()<.5?'flP':'flY',x,z,1.1)});
  edgeRing(1.7,(x,z,s)=>{const v=SIDE_V[s];propS('bamboo',R()<.5?'bamA':'bamB',x-v[0]*R()*2,z-v[1]*R()*2,1.4,0)});
  propS('slantern','',-10,12,1.1,.3,2);propS('slantern','',10,10,1.1,.3,2);propS('bonsai','',-9,19,1.1,.5)}
function buildJungle(){const R=Z.rng;
  const wt=mesh(new THREE.PlaneGeometry(Z.w+40,6),TM('water',(Z.w+40)/6,1),0,.04,-3,zg);wt.rotation.x=-Math.PI/2;Z.water.push({x1:-Z.w,x2:Z.w,z1:-6,z2:0});waterMats.push(wt.material.userData.tex);
  bx(5,.3,8,TM('wood',1,1.4),-14,.3,-3,zg);for(const s of[-1,1])bx(.2,.9,8,M('#4a3220'),-14+s*2.4,.8,-3,zg);
  building({x:-24,z:24,w:8,d:6.5,hh:3.4,cn:'猎户木屋',enter:'hunter'});
  scatter(70,(x,z)=>{if(z>-8&&z<2)return;propS('tree',R()<.5?'treeJ':'treeB',x,z,1.2+R()*.7,.7,6)});
  scatter(40,(x,z)=>{if(z>-8&&z<2)return;propS('bush','bushJ',x,z,1.1+R()*.8,0)});scatter(10,(x,z)=>{if(z>-8&&z<2)return;propS('rock','rockG',x,z,1+R()*1,.9,1.5)});
  for(let i=0;i<3;i++){const x=-30+i*9+R()*3,z=30+R()*4;if(okPos(x,z)){bx(1.3,5,1.3,TM('stonewall',.5,2),x,2.5,z,Z.cols&&zg);col(x,z,.9)}}
  edgeRing(2.2,(x,z,s)=>{const v=SIDE_V[s];propS('tree','treeJ',x-v[0]*R()*2,z-v[1]*R()*2,1.7,0)});
  for(let i=0;i<30;i++){const m=mesh(GSPH,BM('#d8ff80',{transparent:true}),(R()-.5)*Z.w,1+R()*2.5,(R()-.5)*Z.h,zg);m.scale.setScalar(.07);mists.push({m,p:R()*6,fire:1})}}
function buildMountain(){const R=Z.rng;
  building({x:-20,z:-12,w:14,d:10,hh:5,tiers:2,cn:'云栖寺',enter:'temple'});
  for(let i=0;i<5;i++)bx(6,.3,1.2,TM('stonewall',2,.3),-20,.15+i*.0,-5.2+i*1.1,zg);
  scatter(24,(x,z)=>propS('rock','rockM',x,z,1.4+R()*2.2,.9,2.5));scatter(40,(x,z)=>propS('pine','pineM',x,z,1.1+R()*.9,.6,6));
  for(const p of[[-26,-4],[-14,-4]])propS('slantern','',p[0],p[1],1.2,.3,2);propS('banner','banR',-20,-3,1.2,.3);
  edgeRing(3.5,(x,z,s)=>{const v=SIDE_V[s];propS('rock','rockM',x-v[0]*2,z-v[1]*2,3+R()*2.5,0)});
  for(let i=0;i<12;i++){const m=mesh(GSPH,BM('#ffffff',{transparent:true,opacity:.2,depthWrite:false}),(R()-.5)*Z.w,2+R()*3,(R()-.5)*Z.h,zg);m.scale.set(5+R()*5,.6,3);mists.push({m,p:R()*6,v:.6+R()*.6})}}
function spikes(x,z,ph){const g=new THREE.Group();cy(1.1,.12,M('#55555e'),0,.06,0,g);const sg=new THREE.Group();g.add(sg);
  for(let i=0;i<7;i++){const a=i*TAU/7,r=i?.6:0;mesh(new THREE.ConeGeometry(.12,1.2,5),M('#cfd4dc'),Math.cos(a)*r,.6,Math.sin(a)*r,sg)}
  const ring=mesh(new THREE.RingGeometry(1,1.15,16),BM('#ff3a2a',{transparent:true,opacity:.5,side:THREE.DoubleSide}),0,.14,0,g);ring.rotation.x=-Math.PI/2;
  g.position.set(x,0,z);zg.add(g);hazards.push({x,z,r:1.1,ph,sg,ring})}
function torchS(x,z){propS('torch','',x,z,1.1,.3,2);const f=zg.children[zg.children.length-1];sway.push({flick:1,g:f,p:Math.random()*6,sy:f.scale.y});if(extraLights.length<5){const l=new THREE.PointLight(0xff8a30,1.1,16,1.6);l.position.set(x,2.6,z+.5);zg.add(l);extraLights.push(l)}}
function buildDungeon(){const R=Z.rng;
  edgeRing(4,(x,z,s)=>{const horiz=s==='N'||s==='S',v=SIDE_V[s];bx(horiz?4.4:2.2,6,horiz?2.2:4.4,TM('stonewall',1,2),x-v[0]*.6,3,z-v[1]*.6,zg)});
  for(let gx=-24;gx<=24;gx+=12)for(let gz=-24;gz<=24;gz+=12){if(Math.abs(gx)<8&&Math.abs(gz)<8)continue;if(!okPos(gx,gz))continue;bx(1.5,6,1.5,TM('stonewall',.6,2),gx,3,gz,zg);col(gx,gz,.9,6);if(R()<.5)torchS(gx+1.1,gz+1)}
  scatter(8,(x,z)=>{bx(1.3,.8,2.5,TM('woodD',1,1),x,.4,z,zg);col(x,z,1.1,1)});scatter(24,(x,z)=>propS('skull','',x,z,1.2,0));
  for(const p of[[-10,-10],[10,10],[-12,12],[12,-12]])if(okPos(p[0],p[1]))spikes(p[0],p[1],R()*3);
  for(let i=0;i<3;i++)torchS(-6+i*6,-Z.h/2+2)}
function buildSecret(){const R=Z.rng,hw=Z.w/2,hh=Z.h/2;
  for(let z=-hh;z<=hh;z+=4)for(const s of[-1,1]){bx(3,6,4.2,TM('stonewall',1,2),s*(hw+.6),3,z,zg);if(Math.round(z/4)%3===0){bx(.3,2,1.2,M('#3a3f48'),s*(hw-.9),2.4,z,zg);mesh(GSPH,BM('#4af0f0'),s*(hw-1.1),3,z,zg).scale.setScalar(.22)}}
  for(let z=-hh+8;z<=hh-8;z+=14)for(const x of[-6,0,6]){if(Math.abs(z)<8||Math.abs(z-Z.spawn.z)<6)continue;spikes(x,z,(x/6+1)+z*.1)}
  for(let z=-hh+14;z<=hh-14;z+=22)for(const s of[-1,1]){const g=new THREE.Group();bx(1.6,3,1.2,M('#8a6a3a'),0,1.5,0,g);mesh(GSPH,M('#a88848'),0,3.4,0,g).scale.setScalar(.5);mesh(GSPH,BM('#4af0f0'),0,3.45,.5,g).scale.setScalar(.12);g.position.set(s*(hw-2.2),0,z);zg.add(g);col(s*(hw-2.2),z,.9)}
  for(let i=0;i<50;i++){const m=mesh(new THREE.RingGeometry(.4,.55,6),BM('#4af0f0',{transparent:true,opacity:.55,side:THREE.DoubleSide}),(R()-.5)*(Z.w-4),.06,(R()-.5)*(Z.h-6),zg);m.rotation.x=-Math.PI/2}
  for(const z of[-34,0,34]){const l=new THREE.PointLight(0x40e8f0,1,22,1.5);l.position.set(0,3,z);zg.add(l);extraLights.push(l)}}

/* gates & seals */
function gate(side,target){const T2=ZONES[target],g=new THREE.Group(),hw=Z.w/2,hh=Z.h/2,stone=Z.dark,pm=stone?M('#4a505a'):M('#b8321f'),bm=stone?M('#2a2e36'):M('#2a1a12');
  for(const s of[-1,1])cy(.38,5.2,pm,s*5.2,2.6,0,g);bx(12.4,.5,.7,pm,0,5,0,g);bx(13.8,.3,1,bm,0,5.45,0,g);bx(11,.35,.5,bm,0,4.3,0,g);
  const lb=label(T2.cn,T2.en);lb.position.set(0,7.4,0);g.add(lb);
  g.position.set(side==='E'?hw-1.5:side==='W'?-hw+1.5:0,0,side==='S'?hh-1.5:side==='N'?-hh+1.5:0);if(side==='E'||side==='W')g.rotation.y=Math.PI/2;zg.add(g);
  if(SIDE_LOCK[Zid+'.'+side]&&!SIDE_LOCK[Zid+'.'+side]()){const sl=mesh(new THREE.PlaneGeometry(10.4,4.6),BM('#ff2a2a',{transparent:true,opacity:.35,side:THREE.DoubleSide}),0,2.3,0,g);const t=label('封印','SEALED','#ff8a8a');t.position.set(0,3,.2);g.add(t);Z.seals[side]=g;g.userData.seal=[sl,t]}}
function refreshSeals(){for(const s in Z.seals){const f=SIDE_LOCK[Zid+'.'+s];if(f&&f()){const g=Z.seals[s];g.userData.seal.forEach(o=>g.remove(o));delete Z.seals[s];toast('A seal breaks! 封印已解','good')}}}

/* load a zone */
function loadZone(id,fromId,at){
  if(zg){scene.remove(zg);disposeTree(zg)}
  enemies=[];npcs=[];projs=[];traps=[];pickups=[];fxs=[];hazards=[];sway=[];mists=[];respawns=[];extraLights=[];waterMats=[];
  if(typeof syncStoryNPCs==='function')syncStoryNPCs();Zid=id;Z=ZONES[id];Z.cols=[];Z.water=[];Z.inter=[];Z.seals={};Z.rng=mulberry(id.length*977+id.charCodeAt(id.length-1)*31);
  zg=new THREE.Group();scene.add(zg);
  if(!Z.interior){const gr=mesh(new THREE.PlaneGeometry(Z.w+60,Z.h+60),TM(Z.gt,(Z.w+60)/6,(Z.h+60)/6),0,0,0,zg);gr.rotation.x=-Math.PI/2}
  scene.background=new THREE.Color(Z.sky);scene.fog=new THREE.Fog(Z.sky,49+Z.fogN,49+Z.fogF);
  amb.intensity=Z.amb;sun.intensity=Z.sun;plight.intensity=Z.dark?1.3:0;plight.visible=!!Z.dark;plight.color.set(id==='secret'?0x99ffff:0xffd9a0);
  if(!Z.interior)addWaystone();Z.build();flushInst();for(const s in Z.exits)gate(s,Z.exits[s]);
  let sx=Z.spawn.x,sz=Z.spawn.z;
  if(at){sx=at.x;sz=at.z}else if(fromId){for(const s in Z.exits)if(Z.exits[s]===fromId){const v=SIDE_V[s];sx=v[0]*(Z.w/2-4);sz=v[1]*(Z.h/2-4);break}}
  P.x=sx;P.z=sz;P.vx=P.vz=P.kx=P.kz=0;P.dash=null;P.jump=null;P.air=0;
  if(!Z.interior){const lo=Z.lv[0],hi=Z.lv[1];for(const sp2 of Z.spawns)for(let i=0;i<sp2[1];i++){const p=randSpawn();spawnEnemy(sp2[0],p.x,p.z,rint(lo,hi))}
    if(Z.boss&&!(bossDown[id]&&T-bossDown[id]<160)){if(!(id==='secret'&&P.flags.ending))spawnEnemy(id==='secret'?['b_golem','b_golem','b_yun','b_yun3'][P.flags.fphase||1]:Z.boss[0],Z.boss[1],Z.boss[2],hi+1)}}
  for(const n of Z.npcs||[])addNPC(n[0],n[1],n[2]);
  camX=P.x;camZ=P.z;refreshMarkers&&refreshMarkers();
  banner(Z.cn,Z.en);$('zoneName').textContent=Z.cn+' · '+Z.en+(Z.interior?'':'  (Lv '+Z.lv[0]+'–'+Z.lv[1]+')');
  if(typeof questEvent==='function')questEvent('zone',id);
  if(typeof storyZone==='function')storyZone(id);
  saveGame()}
function randSpawn(){for(let i=0;i<60;i++){const x=(Math.random()-.5)*(Z.w-8),z=(Math.random()-.5)*(Z.h-8);if(!okPos(x,z,4))continue;if(Math.hypot(x-P.x,z-P.z)<14)continue;return{x,z}}return{x:(Math.random()-.5)*20,z:-14}}
function switchZone(id,from,at){if(switching)return;switching=true;P.frozen=true;$('fade').classList.add('on');
  setTimeout(()=>{loadZone(id,from,at);setTimeout(()=>{$('fade').classList.remove('on');P.frozen=false;switching=false},120)},320)}
