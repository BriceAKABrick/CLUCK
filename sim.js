// Rules and simulation. No drawing here.
const START_CASH=10000;
const PLOTS=[
 {n:'Dock Road',c:1500,d:'Cheap land by the port. Few customers, few police.',traffic:.6,police:.6,max:2},
 {n:'Eastside',c:3000,d:'Steady neighborhood trade. A fair place to start.',traffic:1,police:1,max:2},
 {n:'Main Street',c:5500,d:'Heavy foot traffic, but patrols pass all day. No room for a large building.',traffic:1.7,police:1.5,max:1}];
const SIZES=[{n:'Small unit',w:6,f:5,l:3,c:2000},{n:'Storefront',w:8,f:6,l:4,c:4500},{n:'Full restaurant',w:10,f:7,l:5,c:9000}];
// room: front, lab, any. use: side a worker stands on (1 front, -1 behind). cust: side a customer stands on.
const ITEMS={
 door_front:{n:'Front door',c:200,cat:'Doors',door:'front',d:'Lets customers in from the street'},
 door_lab:{n:'Back room door',c:200,cat:'Doors',door:'lab',d:'Joins the restaurant to the back room'},
 door_load:{n:'Loading door',c:300,cat:'Doors',door:'load',d:'Drivers carry product out to the yard'},
 register:{n:'Register',c:250,cat:'Restaurant',room:'front',use:-1,cust:1,role:'cashier',d:'Needs a cashier. Orders are paid here'},
 fryer:{n:'Fryer station',c:400,cat:'Restaurant',room:'front',use:1,role:'cook',d:'Needs a cook. Makes chicken'},
 prep:{n:'Prep counter',c:120,cat:'Restaurant',room:'front',use:1,d:'Holds 6 hot meals ready to sell'},
 table:{n:'Table',c:80,cat:'Restaurant',room:'front',d:'Seats go around it'},
 chair:{n:'Chair',c:30,cat:'Restaurant',room:'front',soft:1,d:'Must sit next to a table'},
 drinks:{n:'Drinks machine',c:350,cat:'Restaurant',room:'front',d:'Adds $6 to every order. One is enough'},
 plant:{n:'Plant',c:45,cat:'Restaurant',room:'front',d:'Customers wait a little longer'},
 tent:{n:'Grow tent',c:600,cat:'Back room',room:'lab',use:1,role:'tech',black:1,d:"Needs a tech. Grows Devil's Lettuce"},
 press:{n:'Pill press',c:2500,cat:'Back room',room:'lab',use:1,role:'tech',black:1,lock:30,d:'Needs a tech. Makes Angel Dust'},
 rack:{n:'Storage rack',c:200,cat:'Back room',room:'lab',use:1,black:1,d:'Holds 25 units of product'},
 couch:{n:'Break couch',c:250,cat:'Back room',room:'any',w:2,use:1,d:'Staff recover from stress here'}};
const ROLES={cook:{n:'Cook',c:150,w:16},cashier:{n:'Cashier',c:120,w:13},tech:{n:'Lab tech',c:300,w:26},driver:{n:'Driver',c:200,w:18}};
const VEH={bicycle:{n:'Bicycle',c:150,cap:3,v:.9,tier:0},moped:{n:'Moped',c:900,cap:8,v:1.4,tier:1},car:{n:'Sedan',c:4000,cap:22,v:1.9,tier:2},van:{n:'Panel van',c:14000,cap:60,v:1.7,tier:3},truck:{n:'Box truck',c:45000,cap:150,v:1.5,tier:4},semi:{n:'Semi truck',c:150000,cap:420,v:1.4,tier:5}};
const PROD={lettuce:{n:"Devil's Lettuce",v:42,t:13,y:2},dust:{n:'Angel Dust',v:115,t:17,y:2}};
const ROUTES=[
 {n:'Riverside Park',d:14,x:1,max:14,tier:0,risk:1},{n:'Club Velvet',d:26,x:1.35,max:36,tier:0,risk:1.5},
 {n:'Truck stop',d:42,x:1.2,max:110,tier:1,risk:.8},{n:'The harbor',d:75,x:1.5,max:320,tier:3,risk:1},{n:'Across state lines',d:140,x:1.9,max:900,tier:4,risk:1.2}];
const UPS={books:{n:'Second set of books',m:6,c:600,d:l=>`Each chicken order cleans up to $${washAt(l)}`},train:{n:'Staff training',m:5,c:700,d:l=>l?`Staff work ${l*12}% faster`:'Staff work faster and stress less'},ads:{n:'Local advertising',m:5,c:500,d:l=>l?`${l*18}% more customers`:'Brings in more customers'},filter:{n:'Carbon filters',m:5,c:900,d:l=>l?`Heat builds ${l*11}% slower`:'Hides the smell. Heat builds slower'}};
const washAt=l=>35+l*30,upCost=k=>Math.round(UPS[k].c*Math.pow(1.9,S.up[k])/50)*50;
const NAMES='Walt Rosa Hector Denise Omar Gale Lydia Marco Tess Ivan June Curtis Nadia Frank Paula Desmond Carla Victor Ruth Leon'.split(' ');
const R=Math.random,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),cash=v=>'$'+Math.floor(v).toLocaleString('en-US');

const fresh=()=>({v:2,clean:START_CASH,dirty:0,heat:0,time:40,plot:null,size:null,items:[],staff:[],veh:[],stock:{lettuce:0,dust:0},meals:0,sold:0,served:0,up:{books:0,train:0,ads:0,filter:0},dem:ROUTES.map(r=>r.max*.6),low:false,loan:0,id:1,rate:0,opened:false,ts:Date.now()});
let S=fresh(),cust=[],events=[],shellDirty=true,itemsDirty=true,raid=null;
const ev=(t,o)=>events.push({t,...o});
const sz=()=>SIZES[S.size],zp=()=>12-sz().f,z0=()=>12-sz().f-sz().l;
const pay=(c,black)=>{const have=S.clean+(black?S.dirty:0);if(have<c)return false;if(black){const d=Math.min(S.dirty,c);S.dirty-=d;c-=d}S.clean-=c;return true};
const can=(c,black)=>S.clean+(black?S.dirty:0)>=c;

/* ---- floor plan ---- */
const DIR=[[0,1],[1,0],[0,-1],[-1,0]];
const room=(x,z)=>S.size==null||x<0||x>=sz().w||z<z0()||z>11?null:z<zp()?'lab':'front';
const tilesOf=i=>ITEMS[i.k].door?[]:ITEMS[i.k].w===2?[[i.x,i.z],i.r%2?[i.x,i.z+1]:[i.x+1,i.z]]:[[i.x,i.z]];
const spot=(i,side)=>{const[a,b]=DIR[i.r];return[i.x+a*side,i.z+b*side]};
const useTiles=i=>{const K=ITEMS[i.k],o=[];if(K.use)o.push(spot(i,K.use));if(K.cust)o.push(spot(i,K.cust));if(K.w===2){const t=tilesOf(i)[1],[a,b]=DIR[i.r];o.push([t[0]+a,t[1]+b])}return o};
const doorTiles=d=>d.k==='door_front'?[[d.x,11]]:d.k==='door_load'?[[sz().w-1,d.z]]:[[d.x,zp()],[d.x,zp()-1]];
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],has=k=>S.items.filter(i=>i.k===k),atTile=(x,z)=>S.items.find(i=>tilesOf(i).some(t=>eq(t,[x,z])));
const nearTable=(x,z)=>DIR.map(([a,b],r)=>{const i=atTile(x+a,z+b);return i&&i.k==='table'?{i,r}:null}).find(Boolean);
function check(it,skip){const K=ITEMS[it.k],oth=S.items.filter(i=>i!==skip);
 if(K.door){const T=doorTiles(it);if(T.some(t=>!room(...t)))return'Doors go on a wall';if(oth.some(i=>i.k===it.k&&i.x===it.x&&i.z===it.z))return'There is already a door here';if(oth.some(i=>tilesOf(i).some(a=>T.some(t=>eq(a,t)))))return'Something blocks this doorway';return''}
 const T=tilesOf(it),rm=T.map(t=>room(...t));if(rm.some(r=>!r))return'Place it inside the building';if(new Set(rm).size>1)return'It has to fit in one room';
 if(K.room!=='any'&&rm[0]!==K.room)return K.room==='lab'?'This belongs in the back room':'This belongs in the restaurant';
 if(oth.some(i=>tilesOf(i).some(a=>T.some(t=>eq(a,t)))))return'That space is taken';if(oth.some(i=>ITEMS[i.k].door&&doorTiles(i).some(a=>T.some(t=>eq(a,t)))))return'Keep doorways clear';
 if(!K.soft&&oth.some(i=>useTiles(i).some(a=>T.some(t=>eq(a,t)))))return'Someone needs to stand there';if(K.soft&&oth.some(i=>useTiles(i).some(a=>T.some(t=>eq(a,t)))))return'Someone needs to stand there';
 for(const u of useTiles(it)){if(room(...u)!==rm[0])return'Turn it so staff can reach it';if(oth.some(i=>tilesOf(i).some(a=>eq(a,u))))return'Staff need room to stand'}
 if(it.k==='chair'&&!nearTable(it.x,it.z))return'Chairs go right beside a table';return''}
const autoFit=it=>{for(let i=0;i<4;i++){if(!check(it))return it;it.r=(it.r+1)%4}return it};

/* ---- path finding on a 40 x 14 grid covering the lot and sidewalk ---- */
const GX=14,GW=40,GH=14,gi=(x,z)=>(z)*GW+x+GX;
function route(from,to){if(S.size==null)return[to];const blk=new Uint8Array(GW*GH);for(const i of S.items)if(i.k!=='chair')for(const[x,z]of tilesOf(i))blk[gi(x,z)]=1;
 const F=new Set(has('door_front').map(d=>d.x)),L=new Set(has('door_lab').map(d=>d.x)),D=new Set(has('door_load').map(d=>d.z)),W=sz().w,P=zp();
 const ok=(ax,az,bx,bz)=>{if(bx<-GX||bx>=GW-GX||bz<0||bz>=GH)return false;const a=room(ax,az),b=room(bx,bz);if(!b&&bz<12&&bx<W)return false;if(a===b)return true;if(a&&b)return ax===bx&&L.has(ax);const ix=a?ax:bx,iz=a?az:bz;return ax===bx?iz===11&&F.has(ix):ix===W-1&&D.has(iz)};
 const f=[Math.floor(from[0]),clamp(Math.floor(from[1]),0,13)],t=[Math.floor(to[0]),clamp(Math.floor(to[1]),0,13)],dist=new Float32Array(GW*GH).fill(1e9),prev=new Int16Array(GW*GH).fill(-1),q=[[0,f[0],f[1]]];dist[gi(...f)]=0;const T=gi(...t);
 while(q.length){let bi=0;for(let i=1;i<q.length;i++)if(q[i][0]<q[bi][0])bi=i;const[d,x,z]=q.splice(bi,1)[0],g=gi(x,z);if(g===T)break;if(d>dist[g])continue;
  for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){if(!dx&&!dz)continue;const nx=x+dx,nz=z+dz;if(!ok(x,z,nx,nz))continue;const n=gi(nx,nz);if(blk[n]&&n!==T)continue;if(dx&&dz){if(!ok(x,z,nx,z)||!ok(x,z,x,nz)||!ok(nx,z,nx,nz)||!ok(x,nz,nx,nz)||blk[gi(nx,z)]||blk[gi(x,nz)])continue}const nd=d+(dx&&dz?1.42:1);if(nd<dist[n]-.001){dist[n]=nd;prev[n]=g;q.push([nd,nx,nz])}}}
 if(dist[T]>1e8)return null;const out=[];let c=T;while(c!==gi(...f)&&c>=0){out.unshift([c%GW-GX+.5,Math.floor(c/GW)+.5]);c=prev[c]}if(out.length)out[out.length-1]=to.slice();else out.push(to.slice());return out}
const go=(p,to)=>{const k=to.map(v=>v.toFixed(2)).join();if(p.dest===k)return;p.dest=k;p.path=route([p.x,p.z],to);p.lost=!p.path;if(!p.path)p.path=[to.slice()]};
const walk=(p,dt,v=1.7)=>{p.walk=false;while(p.path&&p.path.length&&dt>0){const[a,b]=p.path[0],dx=a-p.x,dz=b-p.z,d=Math.hypot(dx,dz);if(d<.02){p.path.shift();continue}const s=Math.min(d,v*dt);p.x+=dx/d*s;p.z+=dz/d*s;dt-=s/v;p.walk=true;turn(p,Math.atan2(dx,dz),.25)}return!(p.path&&p.path.length)};
const turn=(p,r,k=.2)=>{let d=(r-(p.r||0))%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;p.r=(p.r||0)+d*k};
const ctr=t=>[t[0]+.5,t[1]+.5];

/* ---- what is still missing ---- */
const seats=()=>has('chair').filter(c=>nearTable(c.x,c.z)),nRole=r=>S.staff.filter(s=>s.role===r).length;
const LEGAL=[['door_front','Place a front door','Doors',()=>has('door_front').length],['register','Place a register','Restaurant',()=>has('register').length],['fryer','Place a fryer station','Restaurant',()=>has('fryer').length],['prep','Place a prep counter','Restaurant',()=>has('prep').length],['table','Place a table','Restaurant',()=>has('table').length],['chair','Put 2 chairs beside a table','Restaurant',()=>seats().length>1],['@cook','Hire a cook','staff',()=>nRole('cook')],['@cashier','Hire a cashier','staff',()=>nRole('cashier')]];
const LAB=[['door_lab','Add a door to the back room','Doors',()=>has('door_lab').length],['door_load','Add a loading door to the yard','Doors',()=>has('door_load').length],['tent','Set up a grow tent','Back room',()=>has('tent').length+has('press').length],['rack','Place a storage rack','Back room',()=>has('rack').length],['@tech','Hire a lab tech','staff',()=>nRole('tech')],['@veh','Buy a vehicle','veh',()=>S.veh.length],['@driver','Hire a driver','staff',()=>nRole('driver')]];
const legalOpen=()=>S.size!=null&&LEGAL.every(l=>l[3]()),nextStep=()=>{if(S.plot==null)return null;const a=LEGAL.find(l=>!l[3]())||LAB.find(l=>!l[3]());if(a)return a;
 const lost=S.staff.find(s=>s.lost);if(lost)return['@','Someone can\u2019t reach their station. Clear a path','Restaurant'];if(!has('couch').length&&S.staff.some(s=>s.s>45))return['couch','Staff are stressed. Add a break couch','Back room'];
 if(S.dirty>400&&S.up.books<1)return['@off','Dirty cash is piling up. Improve the books','office'];if(S.sold>=30&&!has('press').length)return['press','Angel Dust is available. Buy a pill press','Back room'];
 const best=Math.max(-1,...S.veh.map(v=>VEH[v.k].tier)),nx=Object.entries(VEH).find(([k,v])=>v.tier===best+1);return nx?['@veh',`Next vehicle: ${nx[1].n}, ${cash(nx[1].c)}`,'veh']:null};
const cap=()=>has('rack').length*25,stockN=()=>S.stock.lettuce+S.stock.dust,mealCap=()=>has('prep').length*6;

/* ---- hiring, buying ---- */
const hire=role=>{const K=ROLES[role];if(!pay(K.c,role==='tech'||role==='driver'))return false;const used=S.staff.map(s=>s.n);S.staff.push({id:S.id++,role,n:NAMES.filter(n=>!used.includes(n)).sort(()=>R()-.5)[0]||'Sam',seed:Math.floor(R()*1000),s:5,x:-7+R(),z:13.2,r:1.57,st:null,state:'idle',t:0});return true};
const buyVeh=k=>{if(S.veh.length>=5||!pay(VEH[k].c,true))return false;S.veh.push({id:S.id++,k,route:0,prod:'lettuce',auto:true,state:'idle',t:0,load:0,drv:null});return true};
const slotX=i=>11.55+i*1.9;
const heatUp=v=>{S.heat=clamp(S.heat+v*(1-S.up.filter*.11)*(S.plot==null?1:PLOTS[S.plot].police),0,100)};
const speedOf=p=>(1+S.up.train*.12)*(1-.55*clamp((p.s-50)/50));

/* ---- staff ---- */
function claim(p){const all=S.items.filter(i=>ITEMS[i.k].role===p.role&&!S.staff.some(o=>o!==p&&o.st===i.id));all.sort((a,b)=>(b.k==='press')-(a.k==='press'));return all[0]}
function staffStep(p,dt){const st=S.items.find(i=>i.id===p.st);p.work=false;p.sit=false;p.lean=0;
 if(p.state==='away')return;
 const labOff=S.low&&(p.role==='tech'||p.role==='driver');
 if(p.state==='break'){p.carry=null;const cs=has('couch'),i=S.staff.filter(o=>o.state==='break'&&o.id<p.id).length,c=cs[Math.floor(i/2)];
  if(c){const t=tilesOf(c)[i%2],[a,b]=DIR[c.r];go(p,[t[0]+a+.5,t[1]+b+.5]);if(walk(p,dt)){p.sit=true;p.rest=1;turn(p,c.r*1.5708,1);p.off=[-a*.88,-b*.88];p.s-=dt*4.2}}
  else{const a=S.staff.indexOf(p);go(p,[sz().w+.7+(a%3)*.6,11.3-(a%4)*.7]);if(walk(p,dt)){p.smoke=true;turn(p,.8);p.s-=dt*1.6}}
  if(p.s<=6){p.s=6;p.state='idle';p.dest=null;p.smoke=false;p.rest=0}return}
 p.smoke=false;p.rest=0;
 const busy=dt*(1+S.heat/160)*(1-S.up.train*.05);
 if(p.s>=96){p.state='break';p.st=null;p.dest=null;ev('say',{m:p.n+' hit a wall and walked off for a break'});return}
 if(p.s>72&&has('couch').length*2>S.staff.filter(o=>o.state==='break').length&&!p.carry&&p.role!=='driver'){p.state='break';p.st=null;p.dest=null;return}
 if(p.role==='driver'){driverStep(p,dt);return}
 if(!st){const c=claim(p);if(c){p.st=c.id;p.t=0;p.state='idle'}else{go(p,[Math.min(sz().w-.5,1.5+S.staff.indexOf(p)*.7),12.6]);walk(p,dt);if(!p.walk)turn(p,.6);p.s=Math.max(4,p.s-dt);return}}
 const it=st||S.items.find(i=>i.id===p.st);if(!it)return;const face=(it.r*1.5708)+(ITEMS[it.k].use>0?3.1416:0),pos=ctr(spot(it,ITEMS[it.k].use));
 if(p.state==='carry'){const box=p.role==='tech',ds=has(box?'rack':'prep');if(!ds.length){p.carry=null;p.state='idle';return}ds.sort((a,b)=>Math.abs(a.x-p.x)+Math.abs(a.z-p.z)-Math.abs(b.x-p.x)-Math.abs(b.z-p.z));const d=ds[0];go(p,ctr(spot(d,1)));if(walk(p,dt)){turn(p,d.r*1.5708+3.1416);p.t+=dt;if(p.t>.5){p.t=0;if(box){S.stock[p.prod]+=Math.min(PROD[p.prod].y,Math.max(0,cap()-stockN()))}else S.meals=Math.min(mealCap(),S.meals+3);p.carry=null;p.state='idle';p.dest=null}}p.s+=busy*.5;return}
 go(p,pos);if(!walk(p,dt))return;turn(p,face);
 if(p.role==='cook'){if(S.meals>mealCap()-3&&p.t<=0||!mealCap()){it.on=false;p.s=Math.max(4,p.s-dt*.6);return}it.on=true;p.work=true;p.t+=dt*speedOf(p);it.p=p.t/8;p.s+=busy*.62;if(p.t>8){p.t=0;it.on=false;it.p=0;p.state='carry';p.carry='food'}}
 else if(p.role==='cashier'){it.on=true;p.s+=p.serving?busy*.6:-dt*.3;p.s=Math.max(4,p.s);p.work=!!p.serving;p.serving=false}
 else{if(labOff||stockN()>=cap()){it.on=false;p.s=Math.max(4,p.s-dt*.8);return}const pr=it.k==='press'?'dust':'lettuce';it.on=true;p.work=true;p.t+=dt*speedOf(p);it.p=p.t/PROD[pr].t;p.s+=busy*(pr==='dust'?.8:.6);if(p.t>PROD[pr].t){p.t=0;it.p=0;p.state='carry';p.carry='box';p.prod=pr;heatUp(.12)}}}

/* ---- drivers and vehicles ---- */
const wants=v=>{const r=ROUTES[v.route];return Math.floor(Math.min(VEH[v.k].cap,S.dem[v.route],S.stock[v.prod]))};
const ready=v=>v.state==='idle'&&!S.low&&!raid&&(v.go?wants(v)>=1:v.auto&&wants(v)>=Math.max(1,Math.min(Math.ceil(VEH[v.k].cap*.6),Math.floor(S.dem[v.route]))));
function driverStep(p,dt){const v=S.veh.find(v=>v.id===p.veh);
 if(!v){const c=S.veh.find(v=>!v.drv&&ready(v));if(c&&p.s<80&&has('rack').length){c.drv=p.id;p.veh=c.id;c.load=wants(c);S.stock[c.prod]-=c.load;c.go=false;c.state='load';p.state='fetch';p.dest=null;return}
  if(p.s>60){p.state='break';p.dest=null;return}const i=S.staff.filter(o=>o.role==='driver').indexOf(p);p.veh=null;p.carry=null;go(p,[sz().w+.75,5+i*.8+.3]);if(walk(p,dt))turn(p,1.2);p.s=Math.max(4,p.s-dt*.5);return}
 const sx=slotX(S.veh.indexOf(v));
 if(p.state==='fetch'){const k=has('rack')[0];if(!k)p.state='loadup';else{go(p,ctr(spot(k,1)));if(walk(p,dt)){p.t+=dt;turn(p,k.r*1.5708+3.1416);p.work=true;if(p.t>.8){p.t=0;p.state='loadup';p.dest=null}}}}
 else{p.carry='box';go(p,[sx-.75,5]);if(walk(p,dt)){p.carry=null;p.state='away';p.dest=null;v.state='out';v.t=0;v.legs=ROUTES[v.route].d/VEH[v.k].v}}}
function vehStep(v,dt){if(v.state==='idle'||v.state==='load')return;v.t+=dt;const p=S.staff.find(s=>s.id===v.drv);if(p)p.s=clamp(p.s+dt*.22,0,95);
 if(v.state==='out'&&v.t>=v.legs){v.state='sell';v.t=0}
 else if(v.state==='sell'&&v.t>=2.5){const r=ROUTES[v.route],n=v.load,g=Math.round(n*PROD[v.prod].v*r.x);S.dirty+=g;S.sold+=n;S.dem[v.route]=Math.max(0,S.dem[v.route]-n);heatUp(1.25*Math.sqrt(n)*r.risk*(v.prod==='dust'?1.35:1));v.load=0;v.earn=g;v.state='back';v.t=0;ev('sale',{m:`${VEH[v.k].n} sold ${n} at ${r.n} for ${cash(g)}`})}
 else if(v.state==='back'&&v.t>=v.legs){v.state='idle';v.t=0;v.drv=null;if(p){p.state='idle';p.veh=null;p.x=slotX(S.veh.indexOf(v))-.75;p.z=5;p.dest=null}ev('pop',{x:slotX(S.veh.indexOf(v)),z:5,m:'+'+cash(v.earn||0)+' dirty',c:'#e3bd62'})}}

/* ---- customers ---- */
let spawnT=2;
function custStep(dt){const open=legalOpen()&&!raid;if(open&&!S.opened){S.opened=true;ev('say',{m:'Open for business'})}
 const T=S.plot==null?1:PLOTS[S.plot].traffic*(1+S.up.ads*.18),day=.55+.45*Math.sin(((S.time%DAY)/DAY)*6.283),ns=seats().length;
 spawnT-=dt*T*(.6+day*.4)*(.55+Math.min(ns,24)*.11);if(spawnT<=0){spawnT=5+R()*3;if(open&&cust.filter(c=>c.st!=='out').length<ns+4){const s=R()<.5?-1:1;cust.push({id:R(),seed:Math.floor(R()*1000),x:s<0?-13:24,z:12.7+R()*.7,r:0,st:'in',w:0,lane:12.7+R()*.7})}}
 const regs=has('register'),q={};
 for(const c of cust){const reg=regs.find(r=>r.id===c.reg)||regs.slice().sort((a,b)=>(q[a.id]||0)-(q[b.id]||0))[0];c.sit=false;c.carry=c.food&&c.st==='seat'?'food':null;
  if(c.st==='in'||c.st==='queue'){if(!reg||!open&&!legalOpen()){leave(c);continue}c.reg=reg.id;const k=q[reg.id]=(q[reg.id]||0)+1,[a,b]=DIR[reg.r],t=ctr(spot(reg,1));let off=(k-1)*.62;
   // keep the line inside the room and away from furniture
   while(off>0){const x=Math.floor(t[0]+a*off),z=Math.floor(t[1]+b*off);if(room(x,z)==='front'&&!(atTile(x,z)))break;off-=.31}
   go(c,[t[0]+a*off+(k>4?.25:0),t[1]+b*off]);const at=walk(c,dt);c.w+=at?dt:0;if(at){c.st='queue';turn(c,reg.r*1.5708+3.1416)}
   if(at&&k===1){const cs=S.staff.find(s=>s.st===reg.id&&!s.walk&&s.state==='idle'&&reg.on);if(cs&&S.meals>0){cs.serving=true;c.o=(c.o||0)+dt*speedOf(cs);if(c.o>2.6){S.meals--;S.served++;const g=26+(has('drinks').length?6:0),w=Math.min(S.dirty,washAt(S.up.books));S.clean+=g+w;S.dirty-=w;S.heat=Math.max(0,S.heat-.35);S.rate=S.rate*.97+g*.03;ev('pop',{x:reg.x+.5,z:reg.z+.5,m:'+'+cash(g+w),c:w?'#a9d18e':'#efe8d8'});c.food=1;
      const free=seats().filter(s=>!cust.some(o=>o!==c&&o.seat===s.id));if(free.length){c.seat=free[Math.floor(R()*free.length)].id;c.st='seat'}else leave(c)}}}
   if(c.w>38+has('plant').length*5){leave(c);ev('pop',{x:c.x,z:c.z,m:'Too slow',c:'#d98a76'})}}
  else if(c.st==='seat'){const s=S.items.find(i=>i.id===c.seat);if(!s||!nearTable(s.x,s.z)){leave(c);continue}go(c,ctr([s.x,s.z]));if(walk(c,dt)){c.st='eat';c.t=0}}
  else if(c.st==='eat'){const s=S.items.find(i=>i.id===c.seat),n=s&&nearTable(s.x,s.z);if(!n){leave(c);continue}c.sit=true;c.r=n.r*1.5708;c.x=s.x+.5;c.z=s.z+.5;c.t+=dt;if(c.t>15){c.food=0;leave(c)}}
  else{if(walk(c,dt))c.gone=1}}
 cust=cust.filter(c=>!c.gone)}
const leave=c=>{c.st='out';c.seat=null;c.dest=null;go(c,[R()<.5?-13:24,c.lane||13])};

/* ---- the clock ---- */
const DAY=200;
function step(dt){if(S.plot==null||S.size==null)return;S.time+=dt;if(raid)return;
 S.staff.forEach(p=>staffStep(p,dt));S.veh.forEach(v=>vehStep(v,dt));custStep(dt);
 S.staff.forEach(p=>p.s=clamp(p.s,0,100));
 S.dem=S.dem.map((d,i)=>Math.min(ROUTES[i].max,d+dt*ROUTES[i].max/70));
 const wage=S.staff.reduce((a,s)=>a+ROLES[s.role].w,0)*(legalOpen()?1:.25)/60*dt;if(S.clean>=wage)S.clean-=wage;else{S.clean=0;S.staff.forEach(p=>p.s=Math.min(100,p.s+dt*.5))}
 S.heat=clamp(S.heat-dt*(S.low?1.6:.16)+(S.dirty>3000?dt*Math.min(.12,S.dirty/200000):0),0,100);
  if(S.heat>=99.5){raid={bribe:Math.round((400+S.dirty*.25+S.clean*.08)/50)*50};ev('raid')}}
function raidPick(k){const b=raid.bribe;raid=null;if(k==='bribe'){pay(b,true);S.heat=45;ev('say',{m:'He folded the envelope and left'})}
 else if(k==='dump'){S.stock.lettuce=0;S.stock.dust=0;S.heat=30;ev('say',{m:'They found an empty storage rack'})}
 else{if(R()<.45){S.heat=20;ev('say',{m:'They searched for an hour and found nothing'})}else{const f=Math.round(S.dirty*.7);S.dirty-=f;S.stock.lettuce=0;S.stock.dust=0;S.heat=15;ev('say',{m:`Raided. They took the stock and ${cash(f)}`})}}
 S.staff.forEach(p=>p.s=Math.min(95,p.s+15))}
function expand(){const n=S.size+1;if(n>PLOTS[S.plot].max)return'No room on this plot';const c=SIZES[n].c-SIZES[S.size].c+500;if(!pay(c))return'You need '+cash(c)+' in clean cash';const df=SIZES[n].f-SIZES[S.size].f,ow=sz().w;S.items.forEach(i=>{if(i.k==='door_lab'||i.k!=='door_front'&&i.z<zp())i.z-=df});S.size=n;S.items.forEach(i=>{if(i.k==='door_load')i.x=sz().w-1});S.staff.forEach(p=>{p.dest=null;if(p.state!=='away'&&p.z<zp()+df)p.z-=df});cust.forEach(c=>c.dest=null);return''}
function loadSave(d){if(!d||d.v!==2)return;S={...fresh(),...d,up:{...fresh().up,...d.up}};if(S.dem.length!==ROUTES.length)S.dem=ROUTES.map(r=>r.max*.6);
 S.veh.forEach(v=>{if(v.state!=='idle'){if(v.load)S.stock[v.prod]+=v.load;v.state='idle';v.load=0;v.t=0;v.drv=null}});S.staff.forEach((p,i)=>{Object.assign(p,{veh:null,path:null,dest:null,carry:null,t:0,st:null,sit:false});if(p.state!=='break')p.state='idle';if(p.role==='driver'&&S.size!=null){p.x=sz().w+.75;p.z=5+i*.5}else{p.x=1+i*.6;p.z=12.6}});
 const m=clamp((Date.now()-(S.ts||Date.now()))/6e4,0,180);if(m>3&&legalOpen()){const g=Math.floor(m*Math.min(26*seats().length*.5,260)*.5);S.clean+=g;S.heat*=.4;S.staff.forEach(p=>p.s*=.3);ev('say',{m:`The restaurant made ${cash(g)} while you were away`})}}
