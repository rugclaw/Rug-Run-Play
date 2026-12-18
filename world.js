/* Original world art for RUG RUN: The Flooded Mint. No external assets. */
(function(host){
'use strict';
const themes=[
 {sky:['#174254','#3b8690','#f0c687'], mist:'#86ae9d', hills:['#81a696','#557f75','#305d59'], water:['#183f43','#246d68','#2c8175'], glint:'#b6f1c0', stone:['#a38c64','#b39b6c','#90835f','#afa384'], dark:['#5c5443','#484d41'], edge:'#d9af66', flora:['#2d5952','#447b5b','#689843','#9fb552'], glow:'#91ffb5'},
 {sky:['#090e31','#1c2952','#375371'], mist:'#374975', hills:['#303956','#202943','#101e35'], water:['#141b4a','#22396e','#314f92'], glint:'#8bbafb', stone:['#687c96','#7486a1','#687289','#8592a7'], dark:['#38445e','#263653'], edge:'#a8aada', flora:['#234c74','#326c8d','#688bcc','#9898dc'], glow:'#91ddff'},
 {sky:['#251f28','#715238','#bb895c'], mist:'#9c7353', hills:['#826249','#584636','#402e32'], water:['#353e2e','#516947','#7c8f49'], glint:'#dbffaa', stone:['#a48b63','#a39164','#8e765d','#b19769'], dark:['#544337','#44352c'], edge:'#dfbe76', flora:['#333824','#547242','#8e9f4d','#cbcc72'], glow:'#b4ff72'},
 {sky:['#244b78','#b77377','#ffdb95'], mist:'#d39891', hills:['#bd8e80','#996e78','#65566b'], water:['#3b4873','#537197','#6e91b0'], glint:'#f8d7b6', stone:['#b8a286','#cda886','#b3987a','#cfaf88'], dark:['#705a58','#5a514f'], edge:'#ffd491', flora:['#424c50','#5d7050','#889452','#c2ad60'], glow:'#fff1a7'},
];
const rgb={}, clamp=(x,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x));
function nums(c){return rgb[c]??(rgb[c]=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)])}
function blend(a,b,t){if(t<=.004)return a;if(t>=.996)return b;const m=nums(a),n=nums(b);return '#'+m.map((v,i)=>Math.round(v+(n[i]-v)*t).toString(16).padStart(2,'0')).join('')}
const rnd=(n)=>{n=(n|0)^0x6adb; n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
function MintWorld(g){
 let v,s,L,jobs=[],theme,paintFog=0,horizon,F,D,H,fogCache=new Map();
 function tint(c){if(paintFog<=.012||!c||c.length!==7||c[0]!=='#')return c;const step=Math.floor(paintFog*14),id=c+step;if(!fogCache.has(id))fogCache.set(id,blend(c,theme.mist,step/14));return fogCache.get(id)}
 function begin(view,state,level){
  v=view;s=state;L=level;theme=themes[Math.max(0,Math.min(3,typeof s.zone==='number'?s.zone:0))];jobs=[];paintFog=0;fogCache.clear();
  F=655*(v.h/600);D=6.8;H=3.65;horizon=v.h/2-.284*F;
  sky();sea(); queueBanks();landmarks();if(isExtended())setPieces();
  for(const f of L.floors||[])if(f.z+f.d/2>v.z-8&&f.z-f.d/2<v.z+76)floor(f);
  for(const q of L.gates||[])if(near(q.z,86))at(q.z,()=>gate(q));
  for(const q of L.checkpoints||[])if(near(q.z,60))at(q.z,()=>beacon(q));
  for(const q of L.signs||[])if(near(q.z,42))at(q.z,()=>sign(q));
 }
 function near(z,d=65){return z>v.z-7&&z<v.z+d}
 function at(z,fn){if(near(z,104))jobs.push([z,fn]);}
 function point(x,y,z){const dz=z-v.z+D,dy=y-v.y-H,depth=dz*.962-dy*.273;if(depth<.4)return null;return [v.w/2+(x-v.x)*F/depth,v.h/2-(dy*.962+dz*.273)*F/depth,F/depth]}
 function poly(p,c){if(!p.length||p.some(q=>!q))return;let minX=p[0][0],maxX=minX,minY=p[0][1],maxY=minY;for(let i=1;i<p.length;i++){minX=Math.min(minX,p[i][0]);maxX=Math.max(maxX,p[i][0]);minY=Math.min(minY,p[i][1]);maxY=Math.max(maxY,p[i][1])}if(minX>v.w||maxX<0||minY>v.h||maxY<0)return;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fillStyle=tint(c);g.fill()}
 function oval(x,y,rx,ry,c){if(rx<=0||ry<=0||x+rx<0||x-rx>v.w||y+ry<0||y-ry>v.h)return;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fillStyle=tint(c);g.fill()}
 function line(p,c,w=1){if(p.some(q=>!q))return;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.lineWidth=w;g.strokeStyle=tint(c);g.stroke()}
 function points(a){return a.map(([x,y,z])=>point(x,y,z))}
 function box(x,z,y,w,d,h,top,front,side){
  const u=x-w/2,b=x+w/2,p=z-d/2,q=z+d/2;
  const [A,B,C,E,a,b1,c,e]=points([[u,y,p],[b,y,p],[b,y,q],[u,y,q],[u,y-h,p],[b,y-h,p],[b,y-h,q],[u,y-h,q]]);
  if(v.x<x)poly([A,E,e,a],side);else poly([B,C,c,b1],side);
  poly([A,B,b1,a],front); poly([A,B,C,E],top);
 }
 function label(x,y,z,text,col,maxSize=22){const p=point(x,y,z);if(!p||p[2]<3.2||!text)return;let size=clamp(p[2]*.25,8,maxSize);g.font='900 '+size+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=Math.max(2,size*.19);g.strokeStyle='#142822';g.strokeText(text,p[0],p[1]);g.fillStyle=tint(col);g.fillText(text,p[0],p[1]);}
 function sky(){
  const {w,h,t}=v, style=g.createLinearGradient(0,0,0,h*.72);style.addColorStop(0,theme.sky[0]);style.addColorStop(.38,theme.sky[1]);style.addColorStop(.67,theme.sky[2]);style.addColorStop(1,theme.mist);g.fillStyle=style;g.fillRect(0,0,w,h);
  const lit=s.zone!==1, sunX=w*.25+Math.sin(v.z*.008)*w*.12, sunY=horizon+(lit?-h*.085:-h*.014);
  const sunR=h*(s.zone===3?.28:.23);
  const rad=g.createRadialGradient(sunX,sunY,2,sunX,sunY,sunR);
  rad.addColorStop(0,lit?'#fff5b9eb':'#9fcbff80');rad.addColorStop(.28,lit?'#ffe9b791':'#99bfff26');rad.addColorStop(1,'#ffffff00');
  g.fillStyle=rad;g.fillRect(sunX-sunR,sunY-sunR,sunR*2,sunR*2);
  if(lit){oval(sunX,sunY,h*.043,h*.043,s.zone===3?'#fff3bb':'#fff2c5')}
  for(let k=0;k<11;k++){
   let x=((k*193+v.w*2+t*(k%2?7:4)-v.x*19)% (w+360)) -150;
   let y=horizon-h*(.095+rnd(k*4+42)*.265),l=h*(.12+rnd(k+137)*.26);
   if(s.zone===1)oval(x,y,l*.72,h*.005,'#8bd5fa18');
   else poly([[x-l,y],[x-l*.51,y-7],[x-l*.32,y-17],[x-l*.12,y-11],[x+l*.07,y-19],[x+l*.4,y-8],[x+l*.75,y-4],[x+l,y+3]],k%3?'#fff2c75e':'#ffce9692');
  }
  for(let l=0;l<3;l++){
   let p=[[-1,horizon+h*.23]], span=w/18;
   for(let i=-1;i<=19;i++){
    let x=i*span;
    const a=clamp((s.zone===1?.26:.17)-l*.033);
    p.push([x,horizon+(l-1)*h*.04-h*a*(.12+rnd(i*77+l*127)*.7+Math.sin(i*.68-l)*.23)])
   }
   p.push([w+2,horizon+h*.23]);poly(p,theme.hills[l]);
  }
  if(s.zone===1){
   poly([[0,0],[w,0],[w,h*.20],[w*.92,h*.11],[w*.82,h*.19],[w*.68,h*.075],[w*.58,h*.17],[w*.47,h*.065],[w*.38,h*.125],[w*.28,h*.055],[w*.15,h*.19],[w*.08,h*.09],[0,h*.20]],'#0c1631');
   for(let j=0;j<20;j++){const x=w*rnd(j+99),y=h*.06+rnd(j*17+2)*h*.24;oval(x,y,1.6,1.6,'#a4e3ff80')}
  } else if(s.zone===2){
   for(let i=0;i<11;i++){const x=w*(.04+i*.089), y=horizon+h*.045, dy=h*(.055+rnd(i+92)*.135), ww=w*(.018+rnd(i+6)*.024);
    poly([[x,y],[x,y-dy*.72],[x+ww*.15,y-dy*.85],[x+ww*.15,y-dy],[x+ww*.72,y-dy],[x+ww*.72,y-dy*.77],[x+ww,y-dy*.71],[x+ww,y]],'#544636');
    const heat=(t*.33+i*.17)%1;oval(x+ww*.39+heat*14,y-dy-heat*38,4+heat*9,2+heat*5,'#c395614d');
   }
  } else if(s.zone===3){
   // A luminous distant falls beyond the ruined mint, animated without textures.
   for(let k=0;k<6;k++){const x=w*(.62+k*.041)+Math.sin(k*93)*h*.008, yy=horizon-h*.05-rnd(k*4+88)*h*.04;
    poly([[x,yy],[x+w*.018,yy],[x+w*.044,horizon+h*.155],[x-w*.008,horizon+h*.162]],k%2?'#a2d7df':'#8cb7d3');
    poly([[x-2,yy],[x+2,yy],[x+w*.02,horizon+h*.13],[x+w*.012,horizon+h*.14]],'#e4f9e3b0');
   }
   for(let i=0;i<20;i++){const q=(t*.37+rnd(i+19))%1;oval(w*(.62+rnd(i*7+4)*.26)+q*w*.036,horizon+h*(.12-q*.018),6+q*19,2+q*5,'#f1e4c643')}
  }
 }
 function sea(){
  let waterY=s.escape&&s.zone===3?-1.75+Math.sin(v.t*.52)*.09:-2.75;
  let fill=g.createLinearGradient(0,horizon,0,v.h);fill.addColorStop(0,theme.water[1]);fill.addColorStop(.38,theme.water[2]);fill.addColorStop(1,theme.water[0]);
  g.fillStyle=fill;g.fillRect(0,horizon+Math.max(14,v.h*.085),v.w,v.h);
  const base=Math.floor(v.z*.5)*2;
  for(let i=23;i>=-5;i--){
   const z=base+i*2, x=v.x;
   const band=points([[x-100,waterY,z],[x+100,waterY,z],[x+100,waterY,z+2],[x-100,waterY,z+2]]);
   if(i%3===0)poly(band,theme.water[2]+'33');else if(i%3===2)poly(band,theme.water[1]+'37');
   if(i>18)continue;
   for(let j=0;j<7;j++){
    const seed=Math.floor(z)*47+j*177,z2=z+.18+rnd(seed+5)*1.6,x2=x-39+j*13+rnd(seed+83)*6+Math.sin(v.t*.89+seed)*.38;
    const ww=.44+rnd(seed+69)*2.1,d=.04+rnd(seed+1)*.12,p=points([[x2,waterY+.011,z2],[x2+ww,waterY+.011,z2],[x2+ww*.86,waterY+.011,z2+d],[x2-ww*.1,waterY+.011,z2+d]]);
    poly(p,theme.glint+(i<6?'63':'38'));
   }
  }
 }
 function crumbleDeck(f,T){
  if(f.down)return;
  const {x,z,w,d}=f, crack=clamp(Number(f.crack)||0), warm=crack>.7, y=f.y-(crack>=.09?Math.sin(v.t*76+z)*.03*crack:0);
  const a=Math.max(2,Math.ceil(d/2)), b=Math.max(3,Math.ceil(w/1.32));
  for(let i=0;i<a;i++){
   const part=d/a, pz=z-d/2+part*(i+.5);
   at(pz,()=>{
    box(x,pz,y-.022,w,part+.012,.47,crack>.33?'#702f29':'#536454',T.dark[0],T.dark[1]);
    for(let j=0;j<b;j++){
     const px=x-w*.5+w/b*(j+.5), jolt=crack*.045*(rnd(i*17+j*731+z)-.5);
     const ww=w/b-.067, dd=part-.061,c=blend(T.stone[(i*3+j)%4],warm?'#e59253':'#69866c',warm?.49:.27);
     poly(points([[px-ww/2,y+jolt,pz-dd/2],[px+ww/2,y+jolt,pz-dd/2],[px+ww/2,y+jolt,pz+dd/2],[px-ww/2,y+jolt,pz+dd/2]]),c);
    }
    const a1=x-w*.49, a2=x+w*.49;
    line(points([[a1,y+.037,pz-.18],[a1+w*.18,y+.037,pz+.21],[a1+w*.37,y+.037,pz-.31],[a1+w*.56,y+.037,pz+.33],[a1+w*.83,y+.037,pz-.13],[a2,y+.037,pz+.07]]),warm?'#ffbf6f':crack>.36?'#914c39':'#476456',Math.max(1,(point(x,y,pz)?.[2]||0)*(.024+crack*.051)));
    for(const dir of [-1,1])box(x+dir*(w/2-.117),pz,y+.056,.15,part-.082,.087,warm?'#ffdd9b':'#b1ce88',T.dark[0],T.dark[1]);
   })
  }
 }
 function beltDeck(f,T){
  const {x,z,w,d,y}=f,n=Math.max(1,Math.ceil(d/1.0)),d0=d/n;
  const direction=Math.sign(f.belt)||1;
  for(let i=0;i<n;i++){
   const zz=z-d/2+d0*(i+.5);
   if(!near(zz,68))continue;
   at(zz,()=>{
    box(x,zz,y-.01,w,d0+.013,.57,'#413e34',T.dark[0],T.dark[1]);
    const [xa,xb]=[x-w*.5+.27,x+w*.5-.27],z1=zz-d0*.495,z2=zz+d0*.495;
    poly(points([[xa,y,z1],[xb,y,z1],[xb,y,z2],[xa,y,z2]]),i%2?'#555746':'#545344');
    for(const dir of [-1,1]){
     box(x+dir*(w/2-.115),zz,y+.057,.22,d0-.035,.13,i%2?'#dca95e':'#625643',T.dark[0],T.dark[1]);
    }
    if(i%2!==0||zz-v.z>39)return;
    const period=1.65, shift=((v.t*direction*(Math.abs(f.belt)||1.8))%period+period)%period;
    for(let j=Math.floor((xa-x)/period)-1;j<=Math.ceil((xb-x)/period);j++){
     const x0=x+j*period+shift;
     if(x0<xa+.53||x0>xb-.53)continue;
     poly(points([[x0-direction*.48,y+.036,zz-.315],[x0+direction*.10,y+.036,zz-.315],[x0+direction*.51,y+.036,zz],[x0+direction*.10,y+.036,zz+.315],[x0-direction*.48,y+.036,zz+.315],[x0-direction*.08,y+.036,zz]]),'#e2cb78');
    }
   })
  }
 }
 function floor(f){
  if(f.down)return;
  const themeF=themes[typeof f.zone==='number'?clamp(f.zone,0,3):clamp(s.zone||0,0,3)], {x,y,z,w,d}=f;
  if(f.kind==='crumble'){crumbleDeck(f,themeF);return}
  if(f.kind==='belt'){beltDeck(f,themeF);return}
  if(f.kind==='mover'||f.kind==='raft'||f.kind==='bridge'){shortDeck(f,themeF);return}
  const segs=Math.max(1,Math.ceil(d/2.5));const dz=d/segs;
  const tiles=Math.max(2,Math.ceil(w/1.35));
  for(let i=0;i<segs;i++){
   const zz=z-d/2+dz*(i+.5);if(!near(zz,77))continue;
   at(zz,()=>{
    const dist=zz-v.z,mid=dist>19;
    box(x,zz,y-.009,w,dz+.019,.86,themeF.dark[0],themeF.dark[0],themeF.dark[1]);
    if(dist>49){box(x,zz,y,w,dz+.013,.10,themeF.stone[i%4],themeF.dark[0],themeF.dark[1]);return}
    const cols=mid?Math.ceil(tiles*.6):tiles,cw=w/cols, lines=mid?1:Math.max(1,Math.round(dz/1.28));
    for(let n=0;n<lines;n++){
     let zz2=zz-dz/2+dz/lines*(n+.5), dd=dz/lines-.055;
     for(let c=0;c<cols;c++){
      const xx=x-w/2+cw*(c+.5),e=c===0||c===cols-1,seed=Math.round(z*10)+i*311+n*23+c*979;
      const stone=f.kind==='secret'?blend(themeF.stone[Math.floor(rnd(seed)*4)],themeF.glow,.16):themeF.stone[Math.floor(rnd(seed)*4)];
      const pad=(c+n*2+i)%4===0&&e&&s.zone!==2;
      const xl=xx-(cw-.071)*.5,xr=xx+(cw-.071)*.5,zl=zz2-dd*.5,zr=zz2+dd*.5;
      poly(points([[xl,y,zl],[xr,y,zl],[xr,y,zr],[xl,y,zr]]),pad?blend(stone,themeF.flora[2],.54):stone);
      if(dist<13&&rnd(seed+12)<.29){
       const ww=cw*.38,x0=xx-cw*.33,q0=zz2-dd*.35;
       poly(points([[x0,y+.014,q0],[x0+ww,y+.014,q0],[x0+ww*.75,y+.014,q0+.018],[x0+ww*.11,y+.014,q0+.038]]),blend(stone,'#ffffff',.24));
      }
      if(!mid&&rnd(seed+51)<.22){
       const ww=cw*.36,sss=zz2-.25;
       poly(points([[xx-ww,y+.008,sss],[xx-ww*.33,y+.008,sss+.08],[xx+ww*.52,y+.008,sss-.035],[xx+ww*.88,y+.008,sss+.005],[xx+ww*.54,y+.008,sss+.014],[xx-ww*.31,y+.008,sss+.13]]),themeF.dark[0]);
      }
     }
    }
    for(const dir of [-1,1]){
     const xx=x+dir*(w/2-.116);
     box(xx,zz,y+.043,.20,dz-.055,.054,themeF.edge,themeF.dark[0],themeF.dark[1]);
     if(!mid&&i%3===0){box(xx,zz+.12,y+.065,.12,.36,.055,themeF.glow,themeF.dark[0],themeF.dark[1])}
     if(!mid&&i%3===0&&dist>2&&s.zone!==2&&f.kind!=='secret')fern(xx-dir*.22,y+.07,zz+.22,.47,Math.round(zz*6)+dir,themeF);
    }
   })
  }
 }
 function shortDeck(f,T){
  const {x,y,z,w,d}=f, bridge=f.kind==='bridge';
  for(let j=0,n=Math.min(28,Math.max(2,Math.ceil(d/.48)));j<n;j++){
   const q=z-d/2+d/n*(j+.5);
   at(q,()=>{
    const mover=f.kind==='mover', fast=f.kind==='raft';
    const raw=bridge?['#a77b54','#b1895e','#947356']:mover?['#76866a','#929a70','#8d915e']:['#a98159','#c2966b','#bf9569'];
    box(x,q,y,w,d/n-.032,fast?.21:.28,raw[j%3],T.dark[0],T.dark[1]);
    for(const dir of [-1,1]){
     const xx=x+dir*(w/2-.14);
     box(xx,q,y+.045,.22,d/n-.072,.057,mover?T.edge:T.stone[0],T.dark[0],T.dark[1]);
     if(mover&&j%2===0)box(xx,q,y+.072,.125,.23,.043,T.glow,T.dark[0],T.dark[1]);
    }
   });
  }
  if(bridge)for(const dir of [-1,1]){
   const xx=x+dir*(w/2+.011), n=Math.ceil(d/1.8);
   for(let i=0;i<=n;i++){
    const zz=z-d/2+d*i/n;
    at(zz,()=>{box(xx,zz,y+.46,.11,.14,.56,T.edge,T.dark[0],T.dark[1]);if(i<n){
      const zz2=zz+d/n;line(points([[xx,y+.38,zz],[xx,y+.31,(zz+zz2)/2],[xx,y+.38,zz2]]),T.edge,2.1);
    }})
   }
  }
 }
 function rock(x,y,z,w,h,d,seed,T=theme){
  const ring=(yy,scale,shift)=>Array.from({length:6},(_,i)=>{const a=i*Math.PI/3+shift;return [x+Math.cos(a)*w*.5*scale*(.86+rnd(seed+i*13)*.23),yy+rnd(seed+i*7)*h*.10,z+Math.sin(a)*d*.5*scale]});
  const bot=ring(y-h,1,0), shoulder=ring(y-h*.37,1.13,0), top=ring(y,.58,0);const colors=T.stone.map(c=>blend(c,T.dark[1],.32));
  for(const j of [4,5,0,3,2,1]){const n=(j+1)%6;poly(points([bot[j],bot[n],shoulder[n],shoulder[j]]),T.dark[j%2]);poly(points([shoulder[j],shoulder[n],top[n],top[j]]),colors[j%4]);}
  poly(points(top),blend(T.stone[3],T.flora[2],.42));
 }
 function trunk(x,z,y,h,taper,seed,T=theme){
  let dx=(rnd(seed)-.44)*h*.34,dz=(rnd(seed+123)-.66)*h*.1;
  for(let k=0;k<3;k++){
   const a=k/3,b=(k+1)/3,ta=(1-a*.57)*taper,tb=(1-b*.57)*taper;
   const q=(p,sg,w)=>[x+dx*p*p+sg*w,y+h*p,z+dz*p];
   poly(points([q(a,-1,ta),q(a,1,ta),q(b,1,tb),q(b,-1,tb)]),T.dark[0]);
   poly(points([q(a,-1,ta),q(a,-.42,ta),q(b,-.42,tb),q(b,-1,tb)]),T.edge);
   if(k!==2)line(points([q(b,-.59,tb),q(b,.88,tb)]),T.dark[1],1.6);
  }
  return [x+dx,y+h,z+dz];
 }
 function frond(x,y,z,len,a,seed,T,spread=.32){
  let dx=Math.cos(a),dz=Math.sin(a);
  const p=(u,vv,dy)=>point(x+(dx*u-dz*vv)*len,y+dy*len,z+(dz*u+dx*vv)*len);
  let p0=p(0,0,0),p1=p(.43,spread,.23),p2=p(.76,spread*.38,.10),p3=p(1,0,-.17),p4=p(.69,-spread*.78,.086),p5=p(.31,-spread*.8,.18),mid=p(.47,0,.24);
  poly([p0,p1,p2,p3,mid],T.flora[seed%4]);poly([p0,mid,p3,p4,p5],T.flora[(seed+2)%4]);
  if(len>.75)line([p0,mid,p3],T.flora[1],1.1);
 }
 function fern(x,y,z,sz,seed,T=theme){const n=sz>.7?6:4;for(let i=0;i<n;i++)frond(x,y,z,sz*(.72+.35*rnd(seed+i)),i*Math.PI*2/n+rnd(seed)*.9,Math.abs(seed+i),T,.31)}
 function palm(x,y,z,h,seed,T=theme){
  const [xx,yy,zz]=trunk(x,z,y,h,.20+h*.026,seed,T);
  for(let j=0,n=h>4?8:6;j<n;j++){let a=j*Math.PI*2/n+rnd(seed+44)*.9;frond(xx,yy,zz,h*(.33+.14*rnd(seed+j*31)),a,Math.abs(seed+j),T)}
 }
 function gem(x,y,z,h,S,seed){
  const p=points([[x,y+h,z],[x+S*.43,y+.21*h,z],[x,y,z],[x-S*.52,y+.24*h,z],[x+S*.10,y+.47*h,z-.11]]);
  let C=theme.glow;
  poly([p[0],p[3],p[2],p[4]],blend(C,theme.flora[0],.34));poly([p[0],p[4],p[2],p[1]],C);
  poly([p[0],p[4],p[1]],blend(C,'#ffffff',.40));
  if(seed%3===0&&p[4]){const [sx,sy,k]=p[4];oval(sx,sy,k*S*.76,k*S*.42,C+'3d')}
 }
 function gear(x,y,z,r,seed,T=theme){
  const n=20,theta=v.t*(seed%2===0?.34:-.25);
  let p=[];
  for(let i=0;i<n*2;i++){let a=i*Math.PI/n+theta,k=i%2?r:r*.87;p.push(point(x+Math.cos(a)*k,y+Math.sin(a)*k,z))}
  poly(p,T.dark[1]);const q=point(x,y,z);if(!q)return;const [px,py,f]=q;
  oval(px,py,r*f*.56,r*f*.58,T.dark[0]);oval(px,py,r*f*.25,r*f*.25,T.edge);oval(px,py,r*f*.11,r*f*.11,T.glow);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+theta;line(points([[x+Math.cos(a)*r*.23,y+Math.sin(a)*r*.23,z-.012],[x+Math.cos(a)*r*.67,y+Math.sin(a)*r*.67,z-.012]]),T.edge,Math.max(1,f*.072))}
 }
 function queueBanks(){
  const start=Math.floor((v.z-6)/5.5),end=Math.ceil((v.z+86)/5.5);
  for(let i=start;i<=end;i++){
   const zz=5.5*i, T=theme;let a=0, b=null;
   for(const f of L.floors||[]){const distance=Math.max(0,Math.abs(zz-f.z)-f.d*.5);if(!b||distance+.05*Math.abs(f.x)<b[0])b=[distance+.05*Math.abs(f.x),f];}
   if(b)a=clamp(b[1].x,-9,9);
   for(const dir of [-1,1]){
    const seed=i*17+(dir<0?337:515);const x=a+dir*(9.6+rnd(seed)*3.1), alt=-.85+rnd(seed+5)*.51,z=zz+rnd(seed+3)*1.3;
    at(z,()=>{
     const d=z-v.z;
     if(!point(x,alt+3,z)&&d<2)return;
     if(d>42){rock(x+dir*4.2,alt+3.1,z,7.3,5.1,5.9,seed,T);return}
     rock(x+dir*1.1,alt-1.6,z,7.5,2.4,6.35,seed,T);
     rock(x-dir*.60,alt,z-.71,4.4,3.8,4.2,seed+7,T);
     if(s.zone===0||s.zone===3){
      const zz=z+.39,yy=alt-.32;
      palm(x+dir*.9,yy,zz,3.0+rnd(seed+19)*2.5,seed,T);
      if(d<23){palm(x+dir*3.1,alt-.18,z+1.6,3.3+rnd(seed+42)*2.4,seed+13,T);fern(x-dir*2,alt-.20,z-.54,1.3,seed,T);}
      if(seed%4===0)ruinStack(x+dir*.2,z+2,alt,seed,T);
      if(s.zone===3 && d<46 && (i+(dir===1?2:0))%5===0)spout(x-dir*1.6,-2.8,z-.62,seed);
     }else if(s.zone===1){
      for(let j=0;j<3;j++)gem(x-dir*j*.43,alt-.17,z-.75+j*.51,1.2+rnd(seed+j)*2.8,.66+rnd(seed+j*5)*.4,seed+j);
      if(seed%4===0)rock(x+dir*4,5.6,z,6,2.2,4,seed+7,T);
     }else{
      const px=x+dir*1.7, h=2.15+rnd(seed+14)*2.8;
      box(px,z,alt+h,2.3,2.1,h+.7,T.stone[1],T.dark[0],T.dark[1]);
      box(px,z-.17,alt+h*.91,1.85,2.18,.18,T.edge,T.dark[0],T.dark[1]);
      gear(px,alt+h*.65,z-1.16,.65+rnd(seed+98)*.4,seed,T);
      box(px+dir*1.3,z,alt+h+1.3,.54,.60,1.67,T.stone[0],T.dark[1],T.dark[0]);
      box(px+dir*1.3,z,alt+h+1.34,.68,.72,.16,T.edge,T.dark[1],T.dark[0]);
      if(d<24){
       const k=(v.t*.5+seed*.12)%1,p=point(px+dir*1.3+k*dir*.35,alt+h+1.4+k*1.6,z);if(p)oval(p[0],p[1],p[2]*(.15+.22*k),p[2]*(.08+.16*k),'#e7cb9377')
      }
     }
    });
   }
  }
 }
 function isExtended(){return (L.zones?.[3]?.z||0)>500||L.floors?.some(p=>p.z>=650);}
 function mapOld(z){if(typeof L.remap==='function')return L.remap(z);return isExtended()?z+(z>=109?126:0)+(z>=209?155:0)+(z>=309?139:0):z}
 function landmarks(){
  // Monument silhouettes break the repeating flank rhythm and orient the player.
  if(s.zone===0)for(const [x,z,dir] of [[-13,25,-1],[9,73,1],[9,104,-1]]) if(near(z,56))at(z,()=>{
   const T=theme,y=-1.25;
   rock(x,y+.27,z,6,2.1,5,199,T);
   box(x,z,y+.39,3.8,2.45,.32,T.edge,T.dark[0],T.dark[1]);
   box(x,z,y+3.99,2.47,1.82,3.61,T.stone[3],T.stone[0],T.dark[0]);
   for(const wing of [-1,1]){box(x+wing*1.1,z+.07,y+3.3,.51,1.12,2.38,T.stone[2],T.stone[1],T.dark[0]);}
   box(x,z-.95,y+2.99,1.98,.31,.52,T.stone[1],T.dark[1],T.dark[0]);
   for(const wing of [-1,1]){const xx=x+wing*.39;
    box(xx,z-1.11,y+2.81,.39,.09,.16,T.glow,T.dark[1],T.dark[0]);
    const p=point(xx,y+2.74,z-1.20);if(p)oval(p[0],p[1],p[2]*.34,p[2]*.18,T.glow+'42');
   }
   box(x,z-1.01,y+2.58,.44,.49,.79,T.stone[3],T.stone[1],T.dark[0]);
   box(x,z-1.01,y+1.62,1.42,.27,.39,T.stone[1],T.dark[1],T.dark[0]);
   box(x,z,y+4.18,2.7,2.05,.23,T.edge,T.stone[1],T.dark[0]);
   fern(x+dir*.8,y+4.20,z+.08,1.25,89,T);fern(x-dir*1.14,y+.38,z-.75,.7,86,T);
  });
  if(s.zone===1)for(const [x,z] of [[-12,158],[14,189],[-12,220]].map(([x,z])=>[x,mapOld(z)]))if(near(z,58))at(z,()=>{
   rock(x,-.57,z,6.0,2.71,5.1,512);
   for(let j=0;j<6;j++)gem(x+(rnd(j*36+60)-.5)*3.31,-.59,z+(rnd(j*71+19)-.5)*2.8,2.35+rnd(j*133)*4.35,.76+rnd(j*53)*.92,j);
   const p=point(x,2.25,z);if(p){const [px,py,k]=p, cc=g.createRadialGradient(px,py,0,px,py,Math.max(1,k*3.1));cc.addColorStop(0,'#a4def725');cc.addColorStop(1,'#a4def700');g.fillStyle=cc;g.fillRect(px-k*3.1,py-k*3.1,k*6.2,k*6.2);}
  });
  if(s.zone===2)for(const [x,z] of [[-10,278],[14,315],[-12,347],[16,351]].map(([x,z])=>[x,mapOld(z)]))if(near(z,60))at(z,()=>{
   const y=-1.1,T=theme;
   box(x,z,y+.36,6.15,3.55,.63,T.stone[1],T.dark[0],T.dark[1]);
   box(x,z,y+5.25,5.30,2.51,5.2,T.stone[0],T.dark[0],T.dark[1]);
   box(x,z,y+5.43,5.58,2.78,.27,T.edge,T.dark[1],T.dark[0]);
   gear(x,y+3.3,z-1.30,1.72,16+Math.round(x),T);gear(x-1.65,y+1.8,z-1.28,.81,99+Math.round(x),T);
   for(const dx of [-2.7,2.7]){box(x+dx,z,y+4.55,.34,.44,3.44,T.edge,T.dark[0],T.dark[1]);box(x+dx,z,y+4.7,.45,.67,.23,T.glow,T.dark[0],T.dark[1]);}
  });
  const ending=mapOld(484);if(s.zone===3&&near(ending,89))at(ending,()=>{
   // The portico frames daylight and a spray halo as the player makes the exit.
   const x=-1,z=ending,y=0,T=theme;
   for(const d of [-1,1]){
    for(let i=0;i<6;i++)box(x+d*5.1,z,y+(i+.73)*.83,1.71-i*.052,1.79,.753,T.stone[i%4],T.stone[0],T.dark[0]);
    for(let i=0;i<3;i++)box(x+d*(4.4-i*.62),z,y+4.7+i*.47,1.57,1.79,.57,T.stone[(i+1)%4],T.stone[i%4],T.dark[0]);
    box(x+d*5.1,z-.84,y+2.57,.25,.18,1.78,T.glow,T.dark[0],T.dark[1]);fern(x+d*5.2,y+5.02,z,.82,107,T);
   }
   for(let i=-3;i<=3;i++)box(x+i*1.02,z,6.11,1.0,1.84,.77,T.stone[(i+5)%4],T.stone[1],T.dark[0]);
   box(x,z-.88,5.95,2.61,.14,.53,T.edge,T.dark[1],T.dark[0]);label(x,5.69,z-.98,'OPEN OCEAN','#ffeab4',26);
   const p=point(x,1.6,z+.85);
   if(p){const [cx,cy,k]=p,gr=g.createRadialGradient(cx,cy,0,cx,cy,Math.max(1,5.5*k));gr.addColorStop(0,'#fff2bd55');gr.addColorStop(1,'#fff4d400');g.fillStyle=gr;g.fillRect(cx-5.5*k,cy-5.5*k,11*k,11*k);}
  });
 }
 function setPieces(){
  // The new spans get their own landmark language instead of another copy of the banks.
  const pathAt=(z)=>{
   let best=null, dist=Infinity;
   for(const f of L.floors||[]){if(f.kind==='secret')continue;const d=Math.abs(f.z-z)-Math.min(f.d*.5,6);
    if(d<dist){dist=d;best=f}
   }return best||{x:0,w:8,y:0};
  };
  if(s.zone===0)for(const [z,dir,scale] of [[120,-1,1.1],[138,1,.95],[159,-1,1.35],[180,1,1.2],[207,-1,1.0],[221,1,1.28]])if(near(z,56)){
   const f=pathAt(z), x=f.x+dir*(f.w*.5+3.1+scale);
   at(z,()=>{
    const dy=-2.49+.08*Math.sin(v.t*.7+z), w=scale*2.7;
    const pad=(rr,c,delta=0)=>{const a=[];for(let i=0;i<13;i++){const t=2*Math.PI*i/13,r=i===7?.49:1;a.push(point(x+Math.cos(t)*rr*r,dy+delta,z+.66*Math.sin(t)*rr*r));}poly(a,c);};
    pad(w,'#1c563e');pad(w*.91,'#5c954e',.035);
    for(let i=0;i<6;i++){const ang=i*1.04;line(points([[x,dy+.056,z],[x+Math.cos(ang)*w*.49,dy+.056,z+Math.sin(ang)*w*.32],[x+Math.cos(ang+.14)*w*.78,dy+.056,z+Math.sin(ang+.14)*w*.56]]),'#99b3659b',1.8);}
    const py=dy+scale*1.52;
    line(points([[x-.31,dy,z],[x-.58,dy+.93,z+.18],[x,py,z]]),'#9eb567',Math.max(1,(point(x,dy,z)?.[2]||0)*.10));
    for(let i=0;i<9;i++){
     const a=i*.698+rnd(z)*.5, dx=Math.cos(a),dz=Math.sin(a),l=scale*(.86+rnd(i*17+z)*.35);
     const pp=points([[x,py,z],[x+dx*l*.53-dz*l*.27,py+l*.36,z+dz*l*.53+dx*l*.27],[x+dx*l,py+l*.59,z+dz*l],[x+dx*l*.59+dz*l*.34,py+l*.37,z+dz*l*.59-dx*l*.34]]);
     poly(pp,['#f2b768','#f3d37e','#fff0ad','#eda278'][i%4]);
    }
    const p=point(x,py+.15,z);if(p)oval(p[0],p[1],p[2]*.31*scale,p[2]*.15*scale,'#ffd079');
   });
  }
  if(s.zone===1)for(const [z,dir,hue] of [[350,-1,0],[371,1,1],[395,-1,1],[422,1,0],[447,-1,0],[475,1,1]]) if(near(z,62)){
   const f=pathAt(z),x=f.x+dir*(f.w*.5+1.9), y=Math.max(2.5,f.y+2.80);
   at(z,()=>{
    const top=y+1.85,dark=hue?'#293254':'#254a62', bright=hue?'#e1a6ff':'#8de6fc', pale=hue?'#fce5ff':'#e7feff';
    box(x+dir*.56,z,top+1.01,1.45,1.43,top+2.3,dark,'#233047','#1a263e');
    box(x+dir*.56,z,top+.95,1.62,1.61,.14,theme.stone[3],dark,theme.dark[1]);
    box(x,z-.08,top+.58,1.57,.18,.22,theme.edge,dark,theme.dark[1]);
    line(points([[x,y+.86,z],[x,top+.63,z]]),theme.edge,Math.max(1,(point(x,y,z)?.[2]||0)*.07));
    const a=points([[x,y+1.0,z],[x-.72,y+.47,z],[x-.42,y-.27,z],[x,y-.68,z],[x+.42,y-.27,z],[x+.72,y+.47,z],[x,y+.12,z-.17]]);
    poly(a.slice(0,6),dark);poly([a[0],a[1],a[6],a[5]],pale);
    poly([a[5],a[6],a[3],a[4]],bright);poly([a[1],a[2],a[3],a[6]],blend(bright,dark,.31));
    line([a[0],a[6],a[3]],theme.edge,2.1);
    const p=point(x,y+.22,z);if(p){const [cx,cy,k]=p, R=Math.max(1,k*2.4),gr=g.createRadialGradient(cx,cy,0,cx,cy,R);gr.addColorStop(0,bright+'52');gr.addColorStop(1,bright+'00');g.fillStyle=gr;g.fillRect(cx-R,cy-R,R*2,R*2);}
    const tt=v.t+z*.5;
    for(let j=0;j<4;j++){const q=point(x+Math.cos(tt+j*1.7)*.98,y-.70+j*.31+Math.sin(tt+j)*.5,z-.27);
     if(q)oval(q[0],q[1],Math.max(1,q[2]*.023),Math.max(1,q[2]*.023),pale+'9c');
    }
   });
  }
  if(s.zone===2)for(const [z,dir] of [[607,-1],[630,1],[653,-1],[680,1],[704,-1],[722,1]])if(near(z,64)){
   const f=pathAt(z),T=theme,x=f.x+dir*(f.w*.5+2.65);
   at(z,()=>{
    const copper='#a77a57',shadow='#584334',lime='#b5e994',dark='#30382e',h=5.1+Math.sin(z)*.46,down=-2.62;
    box(x,z,down+.29,4.55,3.8,.59,T.stone[1],T.dark[0],T.dark[1]);
    box(x,z,h,.85,1.10,h-down,T.edge,copper,shadow);
    box(x,z,h-.48,.95,1.22,.25,T.edge,'#bf9361',shadow);
    box(x-dir*.78,z,h+.08,2.37,1.14,.83,copper,shadow,T.dark[0]);
    box(x-dir*1.90,z,h-.21,.42,1.30,1.10,T.edge,copper,shadow);
    box(x-dir*1.97,z,h-1.10,.32,1.09,.57,lime,'#547243',dark);
    const zz=z-.57;
    const p=point(x,h-1.50,zz);
    if(p){const [cx,cy,k]=p;oval(cx,cy,k*.39,k*.39,dark);oval(cx,cy,k*.30,k*.30,'#f3d79a');
     const rot=Math.sin(v.t*1.7+z)*1.32-.38;line([[cx,cy],[cx+Math.sin(rot)*k*.23,cy-Math.cos(rot)*k*.24]],'#a45142',Math.max(1.0,k*.041));
     for(let i=-2;i<=2;i++){const a=i*.54;line([[cx+Math.sin(a)*k*.20,cy-Math.cos(a)*k*.20],[cx+Math.sin(a)*k*.25,cy-Math.cos(a)*k*.25]],dark,1);}
    }
    const phase=v.t*.88+z*.5;
    for(let i=0;i<8;i++){const q=((phase+i*.136)%1+1)%1,j=rnd(i*41+z);
     const px=x-dir*(1.97+q*.48)+(j-.5)*.24, y=h-1.62-q*q*(h-down-1.18), p=point(px,y,z-.19+(j-.54)*.59);
     if(p)oval(p[0],p[1],p[2]*(.048+q*.102),p[2]*(.07+q*.11),i%2?'#c9ffba88':'#91dca682');
    }
   });
  }
 }
 function spout(x,y,z,seed){
  const cycle=(v.t*.67+rnd(seed))%1,h=2.7* Math.sin(Math.PI*cycle);
  for(let k=0;k<8;k++){let a=k*2.39,b=.35+rnd(seed+k*17)*.72;
   const p=points([[x-.12,y,z],[x+.23,y,z],[x+Math.cos(a)*b,y+h+rnd(seed+k)*.37,z+Math.sin(a)*b],[x+Math.cos(a)*b*.85,y+h*.81,z+Math.sin(a)*b]]);
   poly(p,k%2?'#96dff38d':'#d6f9edb7')
  }
 }
 function ruinStack(x,z,y,seed,T){
  for(let i=0;i<4;i++){const ww=1.35-i*.17, dx=(rnd(seed+i)-.5)*.28;
   box(x+dx,z+.073*i,y+.46*(i+1),ww,ww,.445,T.stone[i],T.dark[0],T.dark[1]);}
  box(x,z,y+1.93,1.13,1.02,.16,T.edge,T.dark[1],T.dark[0]);
  fern(x,y+1.93,z,.66,Math.abs(seed),T)
 }
 function gate(q){
  const x=q.x,z=q.z,y=q.y??0,w=q.w??6,T=theme, closed=q.active===true;
  const h=4.25+(w>9?.45:0);
  for(const d of [-1,1]){
   const xx=x+d*w/2;
   box(xx,z,y+.52,1.5,1.8,.59,T.stone[0],T.dark[0],T.dark[1]);
   for(let j=0;j<5;j++){
    const yy=y+.48+j*.70,ww=1.14-.045*j;
    box(xx+.058*d*(j%2),z,yy+.67,ww,1.24,.646,T.stone[j%4],blend(T.stone[j%4],T.dark[0],.30),T.dark[0])
   }
   box(xx,z,y+h-.23,1.55,1.62,.35,T.edge,T.stone[1],T.dark[1]);
   box(xx-d*.19,z-.65,y+2.55,.18,.28,1.08,closed?'#fc8c68':T.glow,T.dark[1],T.dark[0]);
   if(s.zone!==2)fern(xx,y+h-.12,z+.19,.55,Math.round(z)*d,T);
  }
  // Individually shaded lintel stones and name panel.
  const n=Math.max(5,Math.round(w+1));
  for(let j=0;j<n;j++){
   const xx=x-(w+1.64)*.5+(w+1.64)/n*(j+.5);
   box(xx,z,y+h+.43+(j%3)*.035,(w+1.64)/n-.025,1.44,.68,T.stone[j%4],blend(T.stone[j%4],T.dark[0],.31),T.dark[0])
  }
  const face=z-.754;
  poly(points([[x-w*.36,y+h+.12,face],[x+w*.36,y+h+.12,face],[x+w*.33,y+h-.17,face],[x-w*.33,y+h-.17,face]]),T.dark[1]);
  label(x,y+h-.03,face-.043,q.label||'THE FLOODED MINT',closed?'#ffe19d':'#def9d2',30);
  if(closed){
   const f=z-.25,m=(v.t*.6)%1;
   poly(points([[x-w*.5,y+.055,f],[x+w*.5,y+.055,f],[x+w*.5,y+h-.28,f],[x-w*.5,y+h-.28,f]]),'#e885445a');
   for(let i=0;i<7;i++){
    const yy=y+.15+(h-.52)*(i+m)/7;
    line(points([[x-w*.50,yy,f-.028],[x+w*.5,yy,f-.028]]),'#fbb76d9b',2.2);
   }
   for(let i=0;i<4;i++){
    const xx=x+w*(i/4-.37);
    line(points([[xx,y+.059,f],[xx,y+h-.28,f]]),'#f5c38269',1.8);
   }
   const P=point(x,y+1.42,f-.05);if(P){oval(P[0],P[1],P[2]*.74,P[2]*.39,'#492d27ef');label(x,y+1.42,f-.06,'LOCKED','#ffd992',25)}
  }
 }
 function beacon(q){
  const x=q.x,z=q.z,y=q.y||0,T=theme;
  let active=s.checkpoint&&(Array.isArray(s.checkpoint)?Math.abs(s.checkpoint[1]-z)<1:Math.abs((s.checkpoint.z??-100)-z)<1);
  box(x,z,y+.074,1.2,1.2,.115,T.edge,T.dark[1],T.dark[0]);
  box(x,z,y+.186,.86,.86,.105,active?T.glow:T.dark[0],T.dark[1],T.dark[0]);
  const p=point(x,y+.22,z);if(!p)return;
  oval(p[0],p[1],p[2]*.35,p[2]*.14,active?T.glow+'ab':T.edge+'99');
  const yy=y+.31+Math.sin(v.t*2.6+z)*.063;
  const arr=points([[x,yy+.36,z],[x+.21,yy+.17,z],[x,yy,z],[x-.21,yy+.17,z],[x,yy+.18,z-.06]]);
  poly([arr[0],arr[3],arr[2],arr[4]],T.glow);poly([arr[0],arr[4],arr[2],arr[1]],T.edge);
  if(Math.abs(z-v.z)<11)label(x,y+.75,z-.07,active?'CHECKPOINT SET':'CHECKPOINT','#eaffd0',14);
 }
 function sign(q){const z=q.z,y=(q.y??1.3)-1.4,T=theme, f=(L.floors||[]).find(p=>Math.abs(p.z-z)<p.d*.5&&Math.abs(q.x-p.x)<p.w*.5),x=f&&Math.abs(q.x-f.x)<1.2?q.x+Math.min(f.w*.28,3.3):q.x,w=clamp((q.text||'').length*.086,1.35,3.5);
  box(x,z,y+1.49,w,.185,.48,T.edge,T.dark[1],T.dark[0]);box(x-w*.35,z+.02,y+1.33,.092,.16,1.38,T.edge,T.dark[0],T.dark[1]);
  box(x+w*.35,z+.02,y+1.33,.092,.16,1.38,T.edge,T.dark[0],T.dark[1]);label(x,y+1.25,z-.11,q.text,'#fff6ce',15);
 }
 function finish(){
  jobs.sort((a,b)=>b[0]-a[0]);for(const [z,fn] of jobs){paintFog=clamp((z-v.z-13)/104,0,.68);fn();}
  paintFog=0;air();
  const r=g.createRadialGradient(v.w*.5,v.h*.47,v.h*.18,v.w*.5,v.h*.5,Math.max(v.w,v.h)*.65);
  r.addColorStop(0,'#00000000');r.addColorStop(.62,'#00000009');r.addColorStop(1,s.zone===1?'#07082199':'#10261a6a');g.fillStyle=r;g.fillRect(0,0,v.w,v.h);
 }
 function air(){
  const {w,h,t}=v;for(let i=0;i<17;i++){
   const x=(rnd(i*72+12)*w+t*(11+i*.32)+w*.03*Math.sin(i+t*.5))%w, y=(rnd(i*45+19)*h+Math.cos(i+.86*t)*h*.063+h)%h;
   const gl=(1+Math.cos(i*1.2+t*2.45))*.5,k=1+gl*1.5;
   if(s.zone===1){if(i%3===0)oval(x,y,5+gl*3,3+gl*2,'#9ccfff24');oval(x,y,k,k,'#d5f3ffc0')}
   else if(s.zone===2){if(i%2===0)line([[x,y],[x-3,y+8]],'#ffe59d8d',1.25);else oval(x,y,k*.7,k*.7,'#ffd978a8')}
   else if(s.zone===3&&s.escape){line([[x,y],[x+5,y+11]],'#def6facc',1.6)}
   else {if(gl>.58)oval(x,y,k+2,k+2,'#f1ff9d20');oval(x,y,k*.66,k*.57,'#fff7bba0')}
  }
 }
 return {begin,finish,at,point,poly,box,oval,label};
}
host.MintWorld=MintWorld;
if(typeof module!=='undefined')module.exports=MintWorld;
})(typeof window==='object'?window:globalThis);
