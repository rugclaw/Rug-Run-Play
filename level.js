/* Hand-authored geometry. x is lateral and positive z leads toward the sea. */
(function(out){
'use strict';
const zones=[{name:'ORPHAN COAST',z:-9},{name:'THE LANTERN GROTTO',z:110},{name:'THE CLOCKWORK MINT',z:229},{name:'RUN FOR THE TIDE',z:377}];
const floors=[],crates=[],relics=[],enemies=[],pads=[],geysers=[],checkpoints=[],gates=[],signs=[],trails=[];
const zoneOf=z=>z>=zones[3].z?3:z>=zones[2].z?2:z>=zones[1].z?1:0;
function floor(x,a,b,w,kind='stone',y=0,motion=null){floors.push({x,z:(a+b)/2,y,w,d:b-a,zone:zoneOf(a),kind,motion});}
function checkpoint(x,z,y=0){checkpoints.push({x,z,y});}
function crate(x,z,kind='mint',y=0){crates.push({x,z,y,kind});}
function relic(x,z,kind,id,y=.65){relics.push({x,z,y,kind,id});}
function line(a,b,n,kind='chip',y=.55){for(let i=0;i<n;i++){const t=i/(n-1||1);relic(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,kind,relics.length,y);}}
function foe(x,z,kind='clerk',range=4){enemies.push({x,z,y:0,kind,range});}
function sign(x,z,text,y=1.6){signs.push({x,z,y,text});}
function gate(x,z,w,key,label){gates.push({x,z,y:0,w,key,label});}
function geyser(x,z,phase,r=1.35){geysers.push({x,z,phase,r});}
function mover(x,a,b,w,dir,range,period,phase=0){floor(x,a,b,w,'mover',0,{dir,range,period,phase});}

// 1. Coast: teach one action at a time; a high ledge and side route reward curiosity.
floor(0,-11,15,12);floor(0,18,36,13);floor(-2,39,55,13);floor(-2,55,62,4,'bridge');
floor(-4,62,83,15);floor(-4,86,109,15);floor(-4,109,113,6,'bridge');
floor(8,19,32,5,'secret',.7);floor(10,32,40,5,'secret',1.25);
floor(-14,69,82,5,'secret',.6);floor(-17,82,89,6,'secret',1.1);
checkpoint(0,-3);checkpoint(-2,48);checkpoint(-4,104);
sign(0,8,'JUMP THE BREAK IN THE CAUSEWAY');sign(5,22,'STAFF ONLY. PROBABLY.');sign(-2,51,'SPIN TO BREAK CRATES');
sign(-4,97,'FIND 3 MINT SEALS');
line([0,5],[0,12],4);line([0,19],[0,28],4);line([-2,42],[-2,51],5);line([-4,65],[-4,79],7);line([-4,88],[-4,102],6);
relic(-3,25,'seal',0);relic(-9,69,'seal',1);relic(1,93,'seal',2);
relic(11,37,'secret',0,1.9);line([8,24],[9,31],4,'chip',1.3);
relic(-18,86,'secret',1,1.75);line([-13,70],[-15,79],4,'chip',1.1);
for(const [x,z,k] of [[2,5],[-3,11,'rug'],[3.5,23],[-4,27,'rug'],[-5,43],[2,50,'rug'],[-10,72],[-1,80,'rug'],[1,95],[-9,100,'rug']])crate(x,z,k);
foe(0,32,'clerk',2.4);foe(-1,46,'clerk',3);foe(-5,77,'clerk',4.2);foe(-5,99,'clerk',3);
gate(-4,108,15,'seals','3 MINT SEALS');

// 2. Grotto: lateral raft, piston crossing, pulsing vents and a flooded side cache.
floor(-4,113,128,12);mover(-4,130,135,6,'x',2.1,4.7);floor(-1,138,151,12);
mover(-1,154,158.5,6,'x',2.6,4.3,.25);floor(2,161,178,14);floor(2,181,199,14);
floor(-5,181,195,5,'secret',.9);floor(-10,188,198,5,'secret',1.25);
mover(2,202,206.5,6,'z',1.1,4.1);floor(2,209,231,13);
checkpoint(-4,119);checkpoint(2,165);checkpoint(2,215);
sign(-4,122,'RIDE THE MINT LIFTS');sign(0,172,'WATCH THE STEAM');sign(-6,188,'WHEN ONE DOOR SHUTS...');
line([-4,117],[-4,126],4);line([-1,139],[0,147],4);line([2,163],[2,176],5);line([4.3,184],[4.3,197],6);
line([2,211],[2,224],6);line([-5,184],[-5,193],4,'chip',1.4);
relic(-10.5,194,'secret',2,1.9);relic(6,173,'chip',90);relic(6.6,176,'chip',91);
foe(1,145,'drone',4.0);foe(1,193,'drone',4.1);foe(1,221,'clerk',4.2);
for(const [x,z,k] of [[-8,120],[-1,124,'rug'],[3,146],[-2,169,'rug'],[6,178],[5,192,'rug'],[-1,214],[7,222,'rug']])crate(x,z,k);
geyser(1,168,.2);geyser(4,173,1.9);geyser(0,187,1.1);geyser(-1.5,195,2.4);geyser(4.5,218,.5);

// 3. Clockwork. Three separate breaker bays; the vault is guarded by the Auditor.
floor(2,231,246,15);floor(2,246,271,20);floor(-11,249,263,7);floor(15,255,269,7);
floor(2,271,281,7,'bridge');floor(2,281,306,20);floor(-11,290,300,8,'secret',.8);
floor(2,309,332,20);floor(2,332,371,22);floor(2,371,382,9,'bridge');
checkpoint(2,236);checkpoint(2,283);checkpoint(2,325);checkpoint(2,370);
sign(2,239,'SPIN TO FLIP 3 BREAKERS');sign(-11,251,'DEFINITELY NOT A SIDE QUEST');sign(2,316,'DODGE THE BEAM. HIT WHEN GREEN.');
pads.push({x:-12,z:256,y:0,id:0},{x:15,z:261,y:0,id:1},{x:2,z:295,y:0,id:2});
gate(2,305,20,'breakers','3 BREAKERS');gate(2,362,22,'auditor','THE AUDITOR');
line([2,233],[2,245],5);line([-8,252],[-12,256],4);line([10,256],[15,261],4);
line([2,273],[2,280],4);line([2,287],[2,293],4);line([2,312],[2,322],5);
relic(-14,297,'secret',3,1.4);
for(const [x,z,k] of [[-1,240],[5,242,'rug'],[-6,253],[-10,259,'rug'],[12,259],[4,268,'rug'],[-5,286],[8,294,'rug'],[7,320],[-3,321]])crate(x,z,k);
foe(-7,251,'clerk',3);foe(10,258,'drone',3.3);foe(2,267,'clerk',5);foe(-4,290,'drone',4.1);foe(6.7,298,'clerk',3);
geyser(-5,261,1.4);geyser(6,264,.7);geyser(-4,294,2.8);
const boss={x:2,z:346,y:0};

// 4. Escape: a silver line guides a quick path; there is time to grab the last stash if you dare.
floor(2,382,394,13);floor(3,398,413,12);floor(1,417,433,11);floor(-1,437,453,12);floor(-1,456,469,14);floor(-1,472,493,17,'raft');
floor(8,420,430,4,'secret',.65);
checkpoint(2,384);
sign(2,388,'THE MINT IS FLOODING!');sign(-1,480,'EXIT LIQUIDITY');
relic(8.7,428,'secret',4,1.2);
line([2,387],[2,393],4);line([3,400],[3,412],6);line([1,420],[1,431],6);line([-1,441],[-1,452],6);line([-1,458],[-1,468],5);line([-1,475],[-1,482],4);
for(const [x,z,k] of [[-1,400],[6,405,'rug'],[-2,424],[3,427,'rug'],[-4,449,'rug'],[2,461]])crate(x,z,k);
geyser(-2,426,2.1);geyser(2,448,.3);geyser(-3,463,1.4);
foe(3,408,'clerk',2.2);foe(-2,444,'drone',2.5);
/* Expanded editions add three independent set-pieces without disturbing the hand-tuned original segments. */
const remap=z=>z+(z>=109?126:0)+(z>=209?155:0)+(z>=309?139:0);
for(const list of [zones,floors,crates,relics,enemies,pads,geysers,checkpoints,gates,signs])for(const obj of list)obj.z=remap(obj.z);
boss.z=remap(boss.z);
for(const f of floors)f.zone=zoneOf(f.z);

// Bramble Span: rotten ledges break beneath the player, with lookout platforms and giant roots.
floor(-4,109,124,13);floor(-4,124,129,5.6,'crumble');floor(-3,132,139,5.8,'crumble');floor(-.6,142,148,5.7,'crumble');floor(1,151,165,11);
floor(4,168,177,7,'crumble');floor(5,180,191,7);floor(3,194,205,6,'crumble');floor(-1,208,220,10);floor(-4,223,235,12);
checkpoint(-4,117);checkpoint(1,157);checkpoint(-4,229);
sign(-4,119,'BRAMBLE SPAN · KEEP MOVING');
line([-4,124.5],[-4,128],3);line([-3,133],[-2,138],3);line([-.6,142.8],[-.6,146.8],3);
line([1,153],[1,162],4);line([4,169],[4,175],4);line([5,182],[5,189],4);line([3,195],[3,204],5);
line([-1,211],[-1,219],4);line([-4,225],[-4,233],4);
for(const [x,z,k] of [[-7,116],[-1,155],[4,164,'rug'],[7,185],[1,189,'rug'],[-4,213],[2,217,'rug'],[-5,227]])crate(x,z,k);
foe(4.5,184,'clerk',1.8);foe(-1,216,'drone',2.4);
geyser(1,159,1.98,.93);geyser(-1,211,2.4,1.02);

// Lantern Gallery: a vertical lift, a second short rise and a side chamber with prize routes.
floor(2,335,353,13);floor(2,356,363,6,'mover',.30,{dir:'y',range:.84,period:4.7,phase:.10});
floor(3,366,383,12,'stone',.70);floor(5,386,391,6,'mover',.42,{dir:'y',range:.61,period:4.1,phase:.35});
floor(5,394,409,12,'stone',.30);floor(1,412,430,10);floor(1,433,439,6,'bridge');floor(0,442,448,8);
floor(-2,451,467,12);floor(0,470,476,7,'bridge');floor(2,479,490,12);
floor(12,397,407,4,'secret',.95);floor(-10,450,460,5,'secret',.8);
checkpoint(2,342);checkpoint(5,399,.30);checkpoint(-2,457);
sign(2,345,'LANTERN GALLERY · RIDE THE LIFT');
line([2,341],[2,351],4);line([3,367],[3,380],5,'chip',1.3);line([5,395],[5,405],4,'chip',.9);
line([1,413],[1,426],6);line([1,433.7],[1,438.4],4);line([0,443],[0,447],3);
line([-2,453],[-2,465],5);line([0,471],[0,475],4);line([2,482],[2,489],4);
line([12,398],[12,406],5,'chip',1.53);line([-10,452],[-10,458],4,'chip',1.47);
for(const [x,z,k,y] of [[-1,347],[5.3,375,'rug',.70],[1,379,'mint',.70],[8,402,'rug',.30],[3,418],[0,446,'rug'],[-5,454],[-10,456,'mint',.8],[5,483]])crate(x,z,k,y);
foe(2,420,'drone',2.2);foe(-3,461,'clerk',2.1);
geyser(2,425,1.4);geyser(-1,444,2.7,.95);geyser(-2,464,.7);

// Smelter: conveyor drift and steam tell the player to use the whole width of the run.
floor(2,590,607,14);floor(2,607,630,10,'belt');floors.at(-1).belt=1.8;
floor(3,633,642,8,'belt');floors.at(-1).belt=-1.8;
floor(4,645,658,13);floor(1,661,685,10,'belt');floors.at(-1).belt=-1.9;
floor(-1,688,701,13);floor(0,704,711,8,'belt');floors.at(-1).belt=1.8;
floor(2,714,729,14);
checkpoint(2,598);checkpoint(4,650);checkpoint(-1,692);
sign(2,600,'SMELTER · COUNTER THE CONVEYORS');
line([2,594],[2,605],5);line([2,609],[3,628],6);line([3,634],[3,641],4);
line([4,646],[4,655],5);line([1,663],[1,681],7);line([-1,689],[-1,700],6);line([0,705],[0,710],4);line([2,716],[2,727],5);
for(const [x,z,k] of [[-1,596],[5.5,610,'rug'],[-2,623],[5,637,'rug'],[7,650],[-1,664,'rug'],[3.5,678],[-4,690],[2,697,'rug'],[5,718]])crate(x,z,k);
foe(4.2,651,'drone',2.8);foe(-1,693,'clerk',2.4);foe(2,720,'drone',3);
geyser(3.2,617,1.1);geyser(-.8,629,2.2);geyser(0,672,1.55);geyser(3,683,2.8);geyser(-1,696,.6);
checkpoints.sort((a,b)=>a.z-b.z);
const level={zones,floors,crates,relics,enemies,pads,geysers,checkpoints,gates,signs,trails,boss,zoneOf,remap,finish:remap(483),escapeStart:remap(386)};
if(typeof module!=='undefined')module.exports=level;else out.MintLevel=level;
})(typeof window==='undefined'?null:window);
