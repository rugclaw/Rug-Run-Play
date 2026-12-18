(()=>{
'use strict';
const q=(x)=>document.querySelector(x), G=window.MintGame, L=window.MintLevel;
const wrap=q('.wrap'),cv=q('canvas'),g=cv.getContext('2d',{alpha:false}),world=window.MintWorld(g),audio=window.RugAudio;
const note=q('#notice'),stick=q('#stick'),full=q('#full'),sound=q('#audio'),start=q('#start'),win=q('#win');
const controls=[...document.querySelectorAll('[data-control]')],keys=new Set(),pending=new Set();
const frame={w:960,h:600,x:0,y:0,z:-3,t:0};
const sheet=new Image();sheet.src='./orphan-plus.png';
const legacy=new Image();legacy.src='./orphan.png';
let s=G.make(),playing=false,drag=null,thumb=G.inputStick(0,0,1),stamp,acc=0,display=0,ending=0,noticeTill=0,lastHUD='';
let drawW=0,drawH=0,paused=false,layoutQueued=false,layoutOrientation='';
const touch=matchMedia('(pointer:coarse)');
function fitViewport(){
 layoutQueued=false;
 const fitted=touch.matches||(navigator.maxTouchPoints>0&&matchMedia('(hover:none)').matches);
 document.documentElement.classList.toggle('touch-arcade',fitted);
 if(fitted){
  const v=window.visualViewport,w=v?.width||window.innerWidth,h=v?.height||window.innerHeight;
  const scale=Math.max(1,v?.scale||1),s=1/scale,isWide=w>h;
  const mode=isWide?'fit-wide':'fit-tall';
  if(layoutOrientation&&layoutOrientation!==mode)clear();
  layoutOrientation=mode;
  wrap.classList.toggle('fit-wide',isWide);wrap.classList.toggle('fit-tall',!isWide);
  const px=(value)=>Math.round(value*100)/100+'px';
  const pad=11*s,tool=44*s;
  const ctl=Math.min(135*s,w*.25,isWide?h*.32:h*.22);
  const action=Math.min(84*s,w*.22,isWide?h*.23:h*.16);
  const header=58*s;
  const stage=Math.max(90*s,Math.min(w*.82,h-header-Math.max(ctl,action)-pad*3));
  const size={x:v?.offsetLeft||0,y:v?.offsetTop||0,w,h,pad,half:pad*.58,tool,'tool-text':20*s,brand:27*s,text:12*s,copy:15*s,
   gap:12*s,stick:ctl,action,header,stage,title:Math.min(96*s,w*.145,(isWide?h:stage)*.29)};
  for(const [name,value] of Object.entries(size))wrap.style.setProperty('--fit-'+name,px(value));
 }
 resize();
}
function requestFit(){
 if(layoutQueued)return;layoutQueued=true;requestAnimationFrame(fitViewport);
}

const keyMap={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'jump',KeyX:'spin'};
function resize(){
 const r=cv.getBoundingClientRect();if(!r.width||!r.height)return;
 frame.h=r.width/r.height<1.38?Math.ceil(820*r.height/r.width):600;
 frame.w=Math.round(frame.h*r.width/r.height);
 const factor=Math.min(window.devicePixelRatio||1,2,1700/r.width,1020/r.height);
 const w=Math.max(1,Math.round(r.width*factor)),h=Math.max(1,Math.round(r.height*factor));
 if(w!==drawW||h!==drawH){cv.width=drawW=w;cv.height=drawH=h}
}
function moveThumb(m){thumb=m;stick.style.setProperty('--dx',m.dx+'px');stick.style.setProperty('--dy',m.dy+'px')}
function endStick(){drag=null;moveThumb(G.inputStick(0,0,1));stick.classList.remove('moving')}
function clear(){endStick();keys.clear();pending.clear();for(const b of controls)b.classList.remove('pressed')}
function notice(msg,style='plain',hold=2.15){
 note.className=style;note.textContent=msg;note.hidden=false;noticeTill=display+hold
}
function syncSound(){
 const muted=audio?.muted??false;sound.textContent=muted?'♪̸':'♪';sound.title=muted?'Unmute audio':'Mute audio';
 sound.setAttribute('aria-label',sound.title);sound.setAttribute('aria-pressed',String(muted))
}
function run(){
 audio?.start();audio?.setZone(0);syncSound();clear();
 s=G.make();Object.assign(frame,{x:0,z:-3,y:0});
 start.hidden=true;win.hidden=true;wrap.classList.remove('is-start','is-win');
 note.hidden=true;ending=0;lastHUD='';playing=true;acc=0;stamp=undefined;
 notice('ORPHAN COAST','zone',2.2);updateHUD();
}
q('#play').onclick=run;q('#again').onclick=run;
q('#reset').onclick=()=>{if(playing||s.won)run()};
sound.onclick=()=>{audio?.start();audio?.toggle();syncSound()};
full.hidden=!(document.fullscreenEnabled&&wrap.requestFullscreen);
full.onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen()}else{await wrap.requestFullscreen()}}catch{notice('Full screen isn’t available in this browser.')}};
document.addEventListener('fullscreenchange',()=>{clear();full.title=document.fullscreenElement?'Exit full screen':'Full screen';full.setAttribute('aria-label',full.title);requestFit()});
addEventListener('keydown',e=>{
 if(e.code==='KeyR'&&playing){if(!e.repeat)run();return}
 if(e.code==='Space'&&!playing&&document.activeElement?.tagName==='BUTTON')return;
 if(keyMap[e.code]&&playing){e.preventDefault();if(!keys.has(e.code)&&['spin','jump'].includes(keyMap[e.code]))pending.add(keyMap[e.code]);keys.add(e.code)}
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clear);
document.addEventListener('visibilitychange',()=>{paused=document.hidden;clear();stamp=undefined;acc=0});
function setStick(e){if(e.pointerId===drag?.id)moveThumb(G.inputStick(e.clientX-drag.x,e.clientY-drag.y,drag.radius))}
stick.addEventListener('pointerdown',e=>{
 if(drag||e.button!==0||!playing||s.won)return;
 e.preventDefault();const r=stick.getBoundingClientRect();
 drag={id:e.pointerId,x:r.left+r.width/2,y:r.top+r.height/2,radius:r.width*.30};
 stick.setPointerCapture(e.pointerId);stick.classList.add('moving');setStick(e)
});
stick.addEventListener('pointermove',setStick);
for(const name of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(name,e=>{if(e.pointerId===drag?.id)endStick()});
if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(cv);
addEventListener('resize',requestFit);
window.visualViewport?.addEventListener('resize',requestFit);
window.visualViewport?.addEventListener('scroll',requestFit);
touch.addEventListener?.('change',requestFit);
for(const b of controls){
 let id=null;
 b.addEventListener('pointerdown',e=>{if(e.button!==0||!playing||s.won)return;e.preventDefault();id=e.pointerId;b.setPointerCapture(id);pending.add(b.dataset.control);b.classList.add('pressed')});
 for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,e=>{if(e.pointerId===id){id=null;b.classList.remove('pressed')}});
 b.addEventListener('click',e=>{if(e.detail===0&&playing)pending.add(b.dataset.control)})
}
function clock(n){return Math.floor(n/60)+':'+String(Math.floor(n)%60).padStart(2,'0')}
function nextGoal(){
 if(s.escape)return '🌊  Raft ahead · '+Math.ceil(s.escape.left)+'s';
 if(s.zone===0&&s.seals.size<3){
  const next=L.relics.find(p=>p.kind==='seal'&&!s.seals.has(p.id));
  const direction=next?(next.z<s.z-5?'↓':next.z>s.z+12?'↑':next.x<s.x-2?'←':next.x>s.x+2?'→':'↑'):'';
  return 'Mint seals '+s.seals.size+'/3 '+direction;
 }
 if(s.zone===2&&s.breakers.size<3)return 'Breakers '+s.breakers.size+'/3 · Spin to flip';
 if(s.z>=L.boss.z-30&&s.boss.hp>0)return 'Jump the rings. Spin when green.';
 return ''
}
function updateHUD(){
 const obj=nextGoal(),key=[s.hp,s.chips,s.secrets.size,obj,s.boss.active,s.boss.hp].join('|');
 if(key===lastHUD)return;lastHUD=key;
 q('#hearts').innerHTML='♥ '.repeat(Math.max(0,s.hp))+'<span class="empty">'+'♥ '.repeat(3-Math.max(0,s.hp))+'</span>';q('#hearts').setAttribute('aria-label',s.hp+' hearts');
 q('#counter').textContent='◆ '+String(s.chips).padStart(2,'0');q('#secrets').textContent='✦ '+s.secrets.size+'/5';
 q('#objective').textContent=obj;q('#objective').hidden=!obj;
 q('#boss-meter').hidden=!(s.boss.active&&s.boss.hp>0&&s.z>L.boss.z-26);
 q('#boss-shields').textContent='◆ '.repeat(s.boss.hp)+'◇ '.repeat(3-s.boss.hp);
}
function reportWin(){
 if(!win.hidden)return;
 q('#result').textContent=clock(s.elapsed)+' · '+s.chips+' shards · '+s.secrets.size+'/5 secrets · '+s.deaths+' '+(s.deaths===1?'wipeout':'wipeouts');
 let better=false;try{
  const old=+localStorage.getItem('rr-flooded-best')||Infinity;
  better=s.elapsed<old;if(better)localStorage.setItem('rr-flooded-best',s.elapsed);
  q('#best').textContent=better?'New fastest escape!':'Fastest escape: '+clock(old);
 }catch{q('#best').textContent=''}
 win.hidden=false;wrap.classList.add('is-win');q('#again').focus({preventScroll:true})
}
const dim=(x)=>Math.abs(x-frame.z)<70;
function shape(c,pts){world.poly(pts,c)}
function drawCrate(c){
 if(c.state===2)return;
 const {x,z,y}=c,mint=c.kind==='mint',timer=c.state===1;
 const trim=mint?'#355c45':'#853c28',wood=mint?'#6c9e69':'#b96b44',accent=mint?'#d9f9a2':'#ffce94';
 world.box(x,z,y+.83,.90,.86,.84,wood,trim,mint?'#427653':'#99583b');
 for(const dy of [.11,.72])world.box(x,z,y+dy,.95,.90,.10,wood,trim,trim);
 world.box(x,z-.454,y+.29,.86,.016,.27,trim,trim,trim);
 world.label(x,y+.43,z-.47,mint?'MINT':'RUG',accent,25);
 if(timer){
  const p=world.point(x,y+.88,z);
  if(p){const [a,b,k]=p,flash=(Math.sin(frame.t*(c.timer>.35?24:48))+.95)/2;world.oval(a,b,k*.38,k*.1,'rgba(255,111,58,'+flash*.62+')');world.label(x,y+1.24,z,'!', '#ffa06c',44)}
 }
}
function drawRelic(r){
 const {x,z}=r,y=r.y+Math.sin(frame.t*4+r.id)*.10;
 const p=world.point(x,y,z),floor=world.point(x,Math.max(0,r.y-.65)+.03,z);
 if(!p)return;
 const [a,b,k]=p;
 const mint=r.kind==='seal',secret=r.kind==='secret',mine=mint?'#ffe174':secret?'#ec92ff':'#83f5c2',base=secret?.29:mint?.28:.12;
 const w=(.47+.53*Math.abs(Math.cos(frame.t*3+r.id)))*base*k,h=k*base*1.52;
 if(floor)world.oval(floor[0],floor[1],h*.82,h*.26,secret?'#bc78da38':'#a6ffd835');
 world.oval(a,b,h*1.22,h*1.22,secret?'#dc89f825':mint?'#ffe07833':'#98f8b91c');
 shape(mine,[[a,b-h],[a+w,b],[a,b+h],[a-w,b]]);
 shape('#f6ffe9b8',[[a,b-h],[a,b+h],[a-w,b]]);
 if(mint||secret){const p=world.point(x,y+.36,z);if(p)world.oval(p[0],p[1],h*.12,h*.12,'#fff6b8')}
}
function drawEnemy(e){
 if(e.dead>.62)return;const {x,z}=e,b=e.kind==='drone', y=e.y+(e.dead?Math.sin(e.dead/.62*Math.PI)*1.5:0),shrink=e.dead?1-e.dead/.64:1;
 if(e.dead){
  world.box(x,y===0?z:z,y+.44,shrink*.78,shrink*.69,shrink*.56,'#ffb96a','#7f5041','#66433d');world.label(x,y+.9,z,'404', '#ffe399',21);return
 }
 const foot=world.point(x,.025,z);
 if(foot){const [sx,sy,k]=foot;world.oval(sx,sy,k*.43,k*.14,'#101d18a3')}
 if(b){
  world.box(x,z,y+.55,.82,.62,.44,'#c7afed','#5f5a95','#33264a');
  world.box(x,z-.35,y+.38,.43,.09,.19,'#9b95c1','#191d37','#2a2652');
  world.box(x,z-.42,y+.32,.31,.05,.10,'#f3aac5','#f197be','#c370c0');
  for(const a of [-1,1]){world.box(x+a*.54,z,y+.5,.25,.49,.32,'#958abe','#4b4d80','#27273e');
   world.box(x+a*.54,z,y+.16,.12,.17,.12,'#c4f4ff','#7adbee','#4fa3bd')}
 }else{
  const step=Math.sin(frame.t*13+e.salt)*.12;
  for(const a of [-1,1])world.box(x+a*.24,z+a*step,.22,.21,.38,.22,'#946246','#674039','#49342c');
  world.box(x,z,.83,.76,.62,.64,'#c58a60','#946040','#714535');
  world.box(x,z,.99,.84,.71,.24,'#edc28a','#ac734d','#915a3e');
  world.box(x,z-.37,.68,.53,.11,.24,'#ffe0a1','#2c352e','#3d3228');
  for(const a of [-1,1])world.box(x+a*.135,z-.448,.63,.105,.05,.09,'#f4fc68','#e6c342','#cfae48');
  world.box(x,z-.32,.38,.27,.12,.10,'#e4bc6e','#6b4430','#68482c');
 }
}
function drawPad(p){
 const on=s.breakers.has(p.id),color=on?'#76fbb7':'#ffc065',y=p.y;
 world.box(p.x,p.z,y+.18,1.52,1.2,.19,'#776f54','#36392b','#52442c');
 world.box(p.x,p.z,y+.92,.92,.75,.73,'#ad8b59','#514735','#5e502f');
 world.box(p.x,p.z-.39,y+.71,.62,.10,.46,color,'#233c32','#415041');
 world.label(p.x,y+1.36,p.z,on?'ON':'SPIN',color,29);
 const a=world.point(p.x,y+1.0,p.z);if(a)world.oval(a[0],a[1],a[2]*.23,a[2]*.20,on?'#71faad4a':'#ffa35038')
}
function drawVent(v){
 const phase=G.currentVents(s,v),color=phase===2?'#ffdbb0':phase===1?'#ffc751':'#948773';
 world.box(v.x,v.z,.07,v.r*1.44,v.r*1.35,.10,'#676b57','#32372d','#4d594a');
 const p=world.point(v.x,.1,v.z);if(!p)return;
 const [x,y,k]=p;world.oval(x,y,k*v.r*.58,k*v.r*.25,phase?'#fa964868':'#222c24');
 if(phase===1){world.oval(x,y,k*.64,k*.20,'#ffc25288');world.label(v.x,.72,v.z,'!',color,27)}
 if(phase===2){
  for(let i=0;i<5;i++){
   const h=.12+(i*.45+frame.t*2.7)%2.42,a=world.point(v.x+Math.sin(i*8+frame.t*2)*.24,h,v.z);
   if(a)world.oval(a[0],a[1],a[2]*(.19+h*.12),a[2]*(.14+h*.065),i%2?'#ffefcc96':'#fbab6e8f');
  }
 }
}
function ring(x,z,y,r,c,width=.10){
 const pts=[];for(let i=0;i<=26;i++){const a=i/26*6.283;pts.push(world.point(x+Math.cos(a)*r,y,z+Math.sin(a)*r))}
 const p=world.point(x,y,z);
 g.beginPath();let fresh=true;for(const pt of pts){if(!pt){fresh=true;continue}if(fresh)g.moveTo(pt[0],pt[1]);else g.lineTo(pt[0],pt[1]);fresh=false}
 g.strokeStyle=c;g.lineWidth=Math.max(2,Math.min(14,(p?.[2]||28)*width));g.stroke()
}
function drawBoss(){
 const b=s.boss;if(!dim(b.z))return;
 for(const v of b.waves)for(let i=0;i<36;i++){
  const a=i/36*6.283,beta=(i+1.05)/36*6.283;
  const x=b.x+Math.cos(a)*v.r,z=b.z+Math.sin(a)*v.r,xx=b.x+Math.cos(beta)*v.r,zz=b.z+Math.sin(beta)*v.r;
  world.at((z+zz)/2-1.6,()=>{
   const p=world.point(x,.095,z),q=world.point(xx,.095,zz);if(!p||!q)return;
   g.strokeStyle='#ff9b59e3';g.lineWidth=Math.max(2,Math.min(11,p[2]*.105));
   g.beginPath();g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);g.stroke();
  })
 }
 world.at(b.z,()=>{
  const ready=b.open&&b.hp, moving=b.active&&b.hp, y=moving?.09*Math.sin(frame.t*8):0;
  if(!b.hp){world.box(b.x,b.z,.47,2.2,1.6,.47,'#646949','#3a3629','#474533');world.label(b.x,.87,b.z,'OUT OF OFFICE','#ffd487',26);return}
  world.box(b.x,b.z,y+.31,2,1.58,.33,'#917058','#615044','#4a3839');
  world.box(b.x,b.z,y+1.75,2.25,1.48,1.5,'#c79e65','#856149','#583d37');
  world.box(b.x,b.z-.77,y+1.71,1.57,.14,.76,'#e3b97f','#122c26','#2d4033');
  world.box(b.x,b.z-.86,y+1.45,1.29,.08,.2,ready?'#a1ffd1':'#ef9b6b',ready?'#63ffac':'#f28551','#985053');
  world.box(b.x,b.z,y+2.10,1.75,1.36,.40,'#e5bf7d','#a57652','#785541');
  for(const a of [-1,1]){
   const w=.12*Math.sin(frame.t*6+a),xx=b.x+a*(1.46+w);
   world.box(xx,b.z,y+1.45,.49,.68,.70,'#dbac6f','#9f785c','#563e42');
   world.box(xx,b.z-.03,y+.82,.52,.86,.4,'#a68167','#705b4e','#4b4343')
  }
  if(b.charge)ring(b.x,b.z,.06,.75+.34*Math.sin(20*frame.t),'#ffdf79aa',.10);
  world.label(b.x,y+2.37,b.z,ready?'SPIN NOW!':b.charge?'▲ JUMP':b.active?'NO REFUNDS':'THE AUDITOR',ready?'#98ffd0':b.charge?'#fff08c':'#ffcb94',23)
 });
}
function drawAvatar(){
 if(s.dying>.16)return;
 const restX=s.won?-.9:s.x,restZ=s.won?s.z+ending*2.15:s.z,restY=s.won?.82+Math.sin(ending*4)*.09:s.y;
 world.at(restZ,()=>{
  const p=world.point(restX,restY,restZ),shadow=world.point(s.x,Math.max(.02,s.ground?s.y+.014:.04),s.z);if(!p)return;
  if(shadow&&!s.won)world.oval(shadow[0],shadow[1],shadow[2]*.37/(1+Math.max(0,s.y)*.4),shadow[2]*.13,'#0c1a1588');
  const [x,y,k]=p;
  if(s.spin)ring(s.x,s.z,s.y+.48,.75+.08*Math.sin(frame.t*21),'#aaffcaf2',.05);
  g.save();g.translate(x,y);g.scale(k,k);
  if(s.inv&&Math.floor(frame.t*15)%2)g.globalAlpha=.54;
  const dir=s.won?0:(Math.round((Math.PI-s.yaw)/(Math.PI/4))+8000)%8,move=Math.hypot(s.vx,s.vz)>.8;
  const row=s.won?(Math.sin(ending*10)>.1?6:7):s.stagger?5:s.spin?4:!s.ground?3:move?(Math.sin(frame.t*15)>0?1:2):0;
  const size=2.18;
  if(sheet.complete&&sheet.naturalWidth)g.drawImage(sheet,128*dir,128*row,128,128,-size/2,-size*110/128,size,size);
  else if(legacy.complete&&legacy.naturalWidth)g.drawImage(legacy,112*dir,112*Math.min(3,row),112,112,-1.035,-1.74,2.07,2.07);
  else{g.fillStyle='#be3f42';g.fillRect(-.24,-1.12,.48,.8)}
  g.restore()
 })
}
function drawRaft(){
 if(s.zone!==3||s.z<L.finish-35)return;
 const x=-1,z=s.won?s.z+ending*2.15:L.finish+1.6,y=s.won?.54+Math.sin(ending*4)*.09:.30;
 world.at(z-.2,()=>{
  for(let i=0;i<8;i++){
   const off=i*.44-1.54;
   world.box(x+off,z,y+.28,.42,4.0,.29,i%2?'#a57a49':'#c39756','#795033','#694935');
  }
  for(const a of [-1,1])world.box(x,z+a*1.35,y+.34,3.54,.20,.17,'#d9b776','#95794b','#775b3c');
  world.box(x-1.28,z+.04,y+2.03,.12,.20,1.76,'#b59262','#9d7849','#6c5034');
  const flag=world.point(x-1.2,y+2,z),tail=world.point(x-.07,y+1.74,z+Math.sin(frame.t*6)*.23),low=world.point(x-1.2,y+1.48,z);
  if(flag&&tail&&low)shape('#ecab67',[flag,tail,low]);
  if(s.won){for(let i=0;i<10;i++){const p=world.point(x+(i%2?.1:-.1)*(3+i*.4),y-.02,z-2.15-i*.42);if(p)world.oval(p[0],p[1],p[2]*.16,p[2]*.08,'#d6eece88')}}
  else world.label(x,y+2.34,z,'EXIT RAFT','#ffecad',24)
 })
}
function drawDev(){
 if(!s.won||ending<.35)return;
 const x=5.8+ending*1.7,z=s.z+4.4+ending*1.15,y=-.2+Math.sin(ending*6)*.16;
 world.at(z,()=>{
  world.box(x,z,y+.29,1.65,2.4,.31,'#fa9e62','#9a5142','#813b39');
  world.box(x,z+.20,y+.72,.65,.6,.51,'#f9d488','#c98756','#945246');
  world.box(x,z+.20,y+1,.49,.5,.38,'#5d576a','#342a43','#3c3653');
  world.label(x,y+1.38,z,'BRB…','#ffe2a6',21);
 })
}
function drawFireworks(){
 if(!s.won)return;
 for(let i=0;i<7;i++){
  const t=ending-i*.29;if(t<.05||t>1.24)continue;
  const x=frame.w*(.14+((i*37)%70)/100),y=frame.h*(.16+(i*19)%28/100);
  if(t<.22){world.oval(x,y+(1-t/.22)*frame.h*.28,3,7,'#fff7b4');continue}
  for(let j=0;j<20;j++){
   const a=j*6.283/20+i,r=12+(t-.22)*(66+i*8),sx=x+Math.sin(a)*r,sy=y+Math.cos(a)*r+(t-.22)**2*27;
   world.oval(sx,sy,2.4,2.4,['#ffce73','#aaffc5','#f8b0fb'][i%3]);
  }
 }
 if(ending<.43){g.fillStyle='rgba(255,241,191,'+Math.max(0,.27-ending*.56)+')';g.fillRect(0,0,frame.w,frame.h)}
}
function draw(){
 if(!drawW||!drawH)return;g.setTransform(drawW/frame.w,0,0,drawH/frame.h,0,0);g.imageSmoothingEnabled=false;
 const gates=L.gates.map(a=>({...a,active:!G.goal(s,a.key)}));
 world.begin(frame,s,{floors:s.floors,gates,checkpoints:L.checkpoints,zones:L.zones,signs:L.signs,remap:L.remap});
 for(const c of s.crates)if(dim(c.z)&&c.state!==2)world.at(c.z,()=>drawCrate(c));
 for(let i=0;i<L.relics.length;i++){const r=L.relics[i];if(dim(r.z)&&!s.collected.has(i))world.at(r.z,()=>drawRelic(r))}
 for(const e of s.enemies)if(dim(e.z)&&e.dead<.62)world.at(e.z,()=>drawEnemy(e));
 for(const p of L.pads)if(dim(p.z))world.at(p.z,()=>drawPad(p));
 for(const v of L.geysers)if(dim(v.z))world.at(v.z,()=>drawVent(v));
 drawBoss();drawDev();drawRaft();drawAvatar();
 for(const p of s.fx)world.at(p.z,()=>{const v=world.point(p.x,p.y,p.z);if(!v)return;const a=1-p.age/p.life;g.globalAlpha=a;g.fillStyle=p.color;const r=Math.max(1,v[2]*p.size);g.fillRect(v[0]-r/2,v[1]-r/2,r,r);g.globalAlpha=1});
 world.finish();drawFireworks()
}
function loop(ms){
 const dt=stamp===undefined?0:Math.min(.045,(ms-stamp)/1000);stamp=ms;display+=dt;frame.t=display;
 if(playing&&!paused){
  acc+=dt;
  const k={stickX:thumb.x,stickZ:thumb.z};for(const code of keys)k[keyMap[code]]=true;
  while(acc>=G.TICK){G.tick(s,{...k,jumpTap:pending.has('jump'),spinTap:pending.has('spin')});pending.clear();acc-=G.TICK}
  for(const e of s.events){
   if(e.cue==='zone')audio?.setZone(s.zone);else audio?.cue(e.cue);
   if(e.text)notice(e.text,e.tone,e.tone==='zone'?2.4:2.1);

  }
  s.events.length=0;updateHUD();
  if(s.won){clear();ending+=dt;if(ending>4.0){playing=false;reportWin()}}
 }
 if(!note.hidden&&display>noticeTill)note.hidden=true;
 const blend=(a,b,k)=>a+(b-a)*Math.min(1,dt*k), targetX=s.won?(.6+Math.min(4,ending)*.54):s.x*.90, targetZ=s.won?s.z+ending*1.93:s.z+.23,targetY=s.won?1.28:s.y*.72;
 frame.x=blend(frame.x,targetX,6);frame.z=blend(frame.z,targetZ,6);
 // A jump should move the Orphan, not the horizon. Follow deck height only on solid ground.
 if(s.won||(s.ground&&!s.dying))frame.y=blend(frame.y,targetY,2.1);
 draw();requestAnimationFrame(loop)
}
syncSound();fitViewport();requestAnimationFrame(loop);
})();
