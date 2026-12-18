/* The Flooded Mint — simulation is deliberately independent of rendering and input. */
(function(out){
'use strict';
const L=typeof module!=='undefined'?require('./level.js'):out.MintLevel;
const TICK=1/120,blend=(a,b,k)=>a+(b-a)*k, hypot=Math.hypot, cap=(x,a,b)=>Math.max(a,Math.min(b,x));
const ground=(f,x,z,margin=.21)=>Math.abs(x-f.x)<=f.w/2+margin&&Math.abs(z-f.z)<=f.d/2+margin;
const inReach=(s,obj,r,h=1.2)=>hypot(s.x-obj.x,s.z-obj.z)<r&&Math.abs(s.y-obj.y)<h;
const goal=(s,key)=>key==='seals'?s.seals.size===3:key==='breakers'?s.breakers.size===3:s.boss.hp===0;
const hash=(n)=>((Math.sin(n*197.27+74.1)*92317.31)%1+1)%1;
function make(seed=L){
 const cp=seed.checkpoints[0];
 return {level:seed,x:cp.x,y:cp.y,z:cp.z,vx:0,vy:0,vz:0,yaw:0,ground:true,support:-1,coyote:.12,queuedJump:0,
 hp:3,spin:0,spinLock:0,inv:0,stagger:0,dying:0,won:false,doneAt:0,elapsed:0,t:0,zone:0,cp:0,checkpoint:cp,
 deaths:0,chips:0,seals:new Set(),secrets:new Set(),breakers:new Set(),collected:new Set(),
 floors:seed.floors.map(a=>({...a,base:{x:a.x,y:a.y,z:a.z},dx:0,dy:0,dz:0,crack:0,down:false,recover:0})),crates:seed.crates.map(a=>({...a,state:0,timer:0})),
 enemies:seed.enemies.map((a,i)=>({...a,homeX:a.x,homeZ:a.z,salt:i,dead:0,hitCd:0,windup:0})),fx:[],events:[],
 boss:{...seed.boss,hp:3,active:false,t:0,pulse:0,open:false,hitCd:0,waves:[],lastHit:0},
 escape:null,jWas:false,sWas:false};
}
function signal(s,cue,text='',tone='plain'){s.events.push({cue,text,tone});}
function burst(s,x,y,z,color,n=12,power=1){
 for(let i=0;i<n;i++){
  const q=hash((s.t*72|0)*13+i),a=2*Math.PI*hash((s.t*170|0)+i*3),life=.38+q*.5;
  s.fx.push({x,y,z,vx:Math.cos(a)*(1.7+q*4)*power,vy:(1.3+q*5)*power,vz:Math.sin(a)*(1.6+q*3)*power,life,age:0,color,size:.05+q*.11});
 }
 if(s.fx.length>184)s.fx.splice(0,s.fx.length-184);
}
function hurt(s,x,z){
 if(s.inv||s.dying||s.won)return;
 s.hp--;s.inv=1.35;s.stagger=.18;
 const dx=s.x-x,dz=s.z-z,n=hypot(dx,dz)||1;
 s.vx=dx/n*5.2;s.vz=dz/n*5.2;s.vy=Math.max(s.vy,3.8);s.ground=false;s.support=-1;
 burst(s,s.x,s.y+.65,s.z,'#ff746d',9,.62);signal(s,'hit');
 if(s.hp<=0)die(s,'Good news: respawns are still free.');
}
function die(s,text){
 if(s.dying||s.won)return;s.dying=.68;s.deaths++;
 s.vx=0;s.vz=0;s.spin=0;s.queuedJump=0;
 signal(s,'drown',text,'warn');
}
function respawn(s){
 const p=s.checkpoint;
 Object.assign(s,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0,ground:true,support:-1,coyote:.12,hp:3,inv:1.55,stagger:0});
 if(p.z<s.level.escapeStart)s.escape=null;
 for(const f of s.floors)if(f.kind==='crumble'){f.crack=0;f.down=false;f.recover=0}
 if(p.z<s.level.boss.z-19&&s.boss.hp){s.boss.t=0;s.boss.pulse=0;s.boss.waves.length=0;s.boss.active=false;s.boss.open=false;s.boss.hp=3}
 signal(s,'checkpoint','Back at the last checkpoint.','good');
}
function inputStick(dx,dy,r){
 const n=hypot(dx,dy);if(!n||r<=0)return {x:0,z:0,dx:0,dy:0};
 const q=Math.min(n,r),m=Math.max(0,(q/r-.12)/.88);
 return {x:m*dx/n,z:-m*dy/n,dx:q*dx/n,dy:q*dy/n};
}
function currentVents(s,v){
 const phase=(s.t+v.phase)%3.45;
 return phase<1.38?0:phase<2.1?1:phase<2.95?2:0;
}
function tick(s,k,dt=TICK){
 s.t+=dt;
 for(const p of s.fx){p.age+=dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.vy-=10*dt;p.y+=p.vy*dt}
 s.fx=s.fx.filter(p=>p.age<p.life);
 if(s.won)return;
 s.elapsed+=dt;s.inv=Math.max(0,s.inv-dt);
 const tappedJump=(!!k.jump&&!s.jWas)||k.jumpTap, tappedSpin=(!!k.spin&&!s.sWas)||k.spinTap;
 s.jWas=!!k.jump;s.sWas=!!k.spin;
 if(s.dying>0){s.dying=Math.max(0,s.dying-dt);if(!s.dying)respawn(s);return}
 for(const f of s.floors){
  if(f.recover>0){f.recover=Math.max(0,f.recover-dt);if(!f.recover){f.crack=0;f.down=false}}
  if(!f.motion)continue;
  const a=f.motion,coord=a.dir,v=f.base[coord]+Math.sin((s.t/a.period+a.phase)*Math.PI*2)*a.range;
  f.dx=coord==='x'?v-f.x:0;f.dz=coord==='z'?v-f.z:0;f.dy=coord==='y'?v-f.y:0;f[coord]=v
 }
 const ride=s.floors[s.support];
 if(s.ground&&ride){
  s.x+=ride.dx+(ride.belt||0)*dt;s.z+=ride.dz;s.y+=ride.dy;
  if(ride.kind==='crumble'&&!ride.down){
   if(!ride.crack)signal(s,'land');
   ride.crack+=dt/.82;
   if(ride.crack>=1){ride.crack=1;ride.down=true;ride.recover=2.3;s.ground=false;burst(s,s.x,s.y+.08,s.z,'#c7ab7b',12,.7);signal(s,'rug')}
  }
 }
 const kx=Number(!!k.right)-Number(!!k.left),kz=Number(!!k.up)-Number(!!k.down);
 let dx=kx||kz?kx:(k.stickX||0),dz=kx||kz?kz:(k.stickZ||0),n=Math.max(1,hypot(dx,dz));
 dx/=n;dz/=n;
 s.stagger=Math.max(0,s.stagger-dt);s.spinLock=Math.max(0,s.spinLock-dt);s.spin=Math.max(0,s.spin-dt);
 if(tappedSpin&&!s.spinLock){s.spin=.47;s.spinLock=.65;signal(s,'spin')}
 s.queuedJump=tappedJump?.165:Math.max(0,s.queuedJump-dt);
 s.coyote=s.ground?.115:Math.max(0,s.coyote-dt);
 if(s.queuedJump&&s.coyote){s.queuedJump=0;s.coyote=0;s.ground=false;s.support=-1;s.vy=9.25;signal(s,'jump');burst(s,s.x,s.y+.03,s.z,'#e7d8ad',4,.3)}
 const boost=s.escape?1.13:1,max=7.05*boost;
 if(!s.stagger){const a=Math.min(1,dt*(s.ground?17:10));s.vx=blend(s.vx,dx*max,a);s.vz=blend(s.vz,dz*max,a)}
 if(Math.abs(dx)+Math.abs(dz)>.04&&!s.spin){const a=Math.atan2(dx,dz),d=Math.atan2(Math.sin(a-s.yaw),Math.cos(a-s.yaw));s.yaw+=d*Math.min(dt*16,1)}
 if(s.spin)s.yaw+=dt*23;
 s.x+=s.vx*dt;s.x=cap(s.x,-32,32);
 const oldZ=s.z;s.z=Math.max(-11,s.z+s.vz*dt);
 for(const gate of s.level.gates)if(!goal(s,gate.key)&&oldZ<gate.z-.25&&s.z>=gate.z-.25){s.z=gate.z-.26;s.vz=0}
 const oldY=s.y,wasGround=s.ground;const previousVy=s.vy;
 s.vy-=19.8*dt;s.y+=s.vy*dt;s.ground=false;s.support=-1;
 if(s.vy<=0){
  let high=-Infinity;
  for(let i=0;i<s.floors.length;i++){
   const f=s.floors[i];if(!f.down&&f.y>=high&&oldY>=f.y-.06&&s.y<=f.y&&ground(f,s.x,s.z)){high=f.y;s.support=i}
  }
  if(s.support!==-1){
   s.ground=true;s.y=high;s.vy=0;
   if(!wasGround&&previousVy<-3.7){signal(s,'land');burst(s,s.x,s.y+.03,s.z,'#e0ca9b',4,.30)}
  }
 }
 if(s.y<-4.8){die(s,'Local Orphan discovers liquidity.');return}
 for(let i=s.cp+1;i<s.level.checkpoints.length;i++){
  const p=s.level.checkpoints[i];
  if(inReach(s,p,2.9)&&s.ground){s.cp=i;s.checkpoint=p;s.hp=3;signal(s,'checkpoint','◆  Checkpoint reached','good');break}
 }
 const newZone=s.level.zoneOf(s.z);if(newZone!==s.zone){s.zone=newZone;signal(s,'zone',s.level.zones[s.zone].name,'zone')}
 for(let i=0;i<s.level.relics.length;i++){
  const p=s.level.relics[i];if(s.collected.has(i)||!inReach(s,p,p.kind==='chip'?.78:1.07,1.05))continue;
  s.collected.add(i);
  if(p.kind==='chip'){s.chips++;signal(s,'collect');burst(s,p.x,p.y,p.z,'#a9ffe0',3,.26)}
  if(p.kind==='seal'){s.seals.add(p.id);signal(s,'gate','Mint seal '+s.seals.size+' / 3','good');burst(s,p.x,p.y,p.z,'#ffdf78',18)}
  if(p.kind==='secret'){s.secrets.add(p.id);s.chips+=10;signal(s,'secret',['Secret: definitely insider trading.','Secret: the rug reserve.','Secret: off-chain and under water.','Secret: the developer’s lunch money.','Secret: one last terrible decision.'][p.id],'gold');burst(s,p.x,p.y,p.z,'#ffb8ff',27)}
 }
 for(const c of s.crates){
  if(c.state===2)continue;
  if(c.state===0&&s.spin&&inReach(s,c,1.52,1.2)){
   if(c.kind==='mint'){c.state=2;s.chips+=3;s.hp=Math.min(3,s.hp+1);burst(s,c.x,.5+c.y,c.z,'#92d888',12);signal(s,'mint')}
   else{c.state=1;c.timer=.86;signal(s,'rug','RUG! Get clear.','warn')}
  }
  if(c.state===1){c.timer-=dt;if(c.timer<=0){c.state=2;burst(s,c.x,c.y+.25,c.z,'#f77d51',24);signal(s,'rug');if(inReach(s,c,2.17,.82))hurt(s,c.x,c.z)}}
 }
 for(const p of s.level.pads)if(s.spin&&!s.breakers.has(p.id)&&inReach(s,p,1.65)){
  s.breakers.add(p.id);burst(s,p.x,p.y+.7,p.z,'#88ffc5',16);signal(s,'gate','Breaker '+s.breakers.size+' / 3','good')
 }
 for(const e of s.enemies){
  e.hitCd=Math.max(0,e.hitCd-dt);
  if(e.dead){e.dead+=dt;continue}
  if(Math.abs(e.homeZ-s.z)>34)continue;
  const phase=s.t*(e.kind==='drone'?1.47:1.15)+e.salt*.8;
  e.x=e.homeX+e.range*Math.sin(phase);
  e.z=e.homeZ+.6*Math.sin(phase*.67);
  e.y=e.kind==='drone'?.45+.24*Math.sin(s.t*6+e.salt):0;
  if(s.spin&&inReach(s,e,1.48,1.4)){e.dead=dt;s.chips+=2;burst(s,e.x,e.y+.45,e.z,'#ffce83',13);signal(s,'enemy');continue}
  if(inReach(s,e,e.kind==='drone'?1.12:.9,1.02))hurt(s,e.x,e.z)
 }
 if(!s.inv)for(const v of s.level.geysers)if(currentVents(s,v)===2&&inReach(s,{...v,y:0},v.r,1.43)){hurt(s,v.x,v.z);break}
 const b=s.boss;
 if(b.hp>0&&s.z>b.z-17&&s.z<b.z+18){
  if(!b.active){b.active=true;signal(s,'gate','THE AUDITOR · Jump the rings. Spin when it turns green.','warn')}
  b.t+=dt;b.hitCd=Math.max(0,b.hitCd-dt);
  const c=b.t%8.0, cycle=Math.floor(b.t/8),times=b.hp===3?[2.1]:b.hp===2?[1.65,2.75]:[1.4,2.45,3.4];
  for(let j=0;j<times.length;j++){const pulse=cycle*4+j+1;if(c>=times[j]&&c<times[j]+.40&&b.pulse<pulse){
   b.pulse=pulse;b.waves.push({r:0,old:0});signal(s,'enemy')
  }}
  b.open=c>=4.65;
  b.charge=!b.open&&times.some(a=>c>a-.56&&c<a);
  for(const w of b.waves){w.old=w.r;w.r+=7.3*dt;const d=hypot(s.x-b.x,s.z-b.z);if(s.y<.78&&d>=w.old-.35&&d<=w.r+.35)hurt(s,b.x,b.z)}
  b.waves=b.waves.filter(w=>w.r<26);
  if(b.open&&s.spin&&!b.hitCd&&inReach(s,b,2.3,1.5)){
   b.hp--;b.hitCd=2.7;b.lastHit=s.t;b.open=false;b.t=Math.ceil((b.t+.001)/8)*8;s.spin=0;
   burst(s,b.x,1,b.z,b.hp?'#fdba78':'#95ffb5',b.hp?24:60,1.25);
   signal(s,b.hp?'hit':'gate',b.hp?'AUDIT FAILED · '+b.hp+' shields left.':'AUDIT FAILED · The vault is open.','good')
  }
 }
 if(!s.escape&&s.z>=s.level.escapeStart&&b.hp===0){s.escape={left:35};signal(s,'escape','FLOOD INCOMING · Get to the raft!','warn')}
 if(s.escape){
  s.escape.left=Math.max(0,s.escape.left-dt);
  if(!s.escape.left){die(s,'The tide does not accept apologies.');return}
 }
 if(s.z>s.level.finish&&s.ground&&b.hp===0){s.won=true;s.doneAt=s.t;signal(s,'win');burst(s,-1,.4,s.z,'#ffdb84',24,1.2)}
}
const api={make,tick,TICK,inputStick,goal,currentVents};
if(typeof module!=='undefined')module.exports=api;else out.MintGame=api;
})(typeof window==='undefined'?null:window);
