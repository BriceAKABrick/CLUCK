// People. Smooth lofted body parts, drawn as GPU instances and posed every frame.
const FIT={cook:{top:'#dedbd2',leg:'#33363a',hat:'cook'},cashier:{top:'#7c2a22',leg:'#23262a',hat:'cap',hc:'#7c2a22'},tech:{top:'#b9962f',leg:'#b9962f',hat:'mask'},driver:{top:'#2c2622',leg:'#34404f',hat:'cap',hc:'#20262b'},cop:{top:'#26334a',leg:'#1c2433',hat:'cap',hc:'#1a2233'}};
const WEAR=['#5d6b73','#7b5a43','#474a3c','#8c8574','#3e4a5e','#6a3d38','#2f3133','#9b8a5f'],PANT=['#2f3a49','#2b2a28','#51483b','#3a3d40'],FEM='Rosa Denise Lydia Tess June Nadia Paula Carla Ruth'.split(' ');
// rows: height, half width, half depth, offset x, offset z
const TORSO=[[-.05,.140,.102],[-.01,.152,.112],[.03,.153,.112],[.12,.148,.106],[.22,.166,.115,0,.004],[.32,.180,.124,0,.008],[.40,.178,.121,0,.004],[.45,.162,.110],[.49,.132,.093],[.52,.098,.076],[.545,.07,.064],[.56,.056,.056]],
 TORSOF=[[-.05,.140,.102],[-.01,.150,.112],[.03,.143,.106],[.11,.128,.096],[.21,.142,.106,0,.006],[.30,.156,.126,0,.018],[.38,.152,.112,0,.008],[.44,.138,.099],[.485,.112,.083],[.52,.084,.067],[.545,.06,.056],[.56,.05,.05]],
 HEAD=[[-.13,.016,.018,0,.052],[-.122,.036,.04,0,.044],[-.1,.056,.066,0,.026],[-.065,.07,.084,0,.01],[-.02,.078,.094,0,.002],[.03,.083,.100,0,-.004],[.07,.079,.097,0,-.008],[.1,.064,.081,0,-.011],[.122,.040,.052,0,-.012],[.133,.012,.016,0,-.012]];
const COAT=[[-.10,.172,.130],[-.05,.168,.126],[.0,.160,.118],[.05,.155,.113],...TORSO.slice(4)];
const prof=(R,y)=>{for(let i=1;i<R.length;i++)if(y<=R[i][0]){const a=R[i-1],b=R[i],k=clampN((y-a[0])/(b[0]-a[0]),0,1);return[0,1,2,3,4].map(j=>(a[j]||0)+((b[j]||0)-(a[j]||0))*k)}return R[R.length-1].slice()};
// a layer that follows a body profile between two heights that vary with angle (0 = front)
const layer=(m,R,lo,hi,off,c,o={})=>{const n=o.n||22,h=o.h||7,G=[],a0=o.a0??-3.1416,a1=o.a1??3.1416,C=hex(c);for(let j=0;j<=h;j++){const row=[];for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n,y0=lo(t),y=y0+(hi(t)-y0)*j/h,p=prof(R,y),f=off(t,j/h,y),s=Math.sin(t),k=Math.cos(t),rx=p[1]+f,rz=p[2]+f,q=prof(R,y+.01),sl=clampN(-((q[1]+q[2])-(p[1]+p[2]))/.02,-4,4);let nx=s/rx,nz=k/rz;const l=Math.hypot(nx,nz),e=1/Math.hypot(1,sl);row.push([(p[3]||0)+s*rx,y+(o.up?f*o.up:0),(p[4]||0)+k*rz,nx/l*e,sl*e,nz/l*e,C])}G.push(row)}if(hi(0)>.13){const q=G[h][0],t=G[h].map(r=>[0,q[1]+.0035,-.012,0,1,0,C]);G[h]=G[h].map(r=>[r[0],r[1],r[2],r[3]*.4,.9,r[5]*.4,C]);G.push(t)}m.grid(G,o.mt||0)};
const W1='#ffffff',cosUp=t=>(1-Math.cos(t))/2; // 0 at the front of the head, 1 at the back

definePart('torso',m=>m.loft(TORSO,20,W1,0,0,{sq:.9}));definePart('torsoF',m=>m.loft(TORSOF,20,W1,0,0,{sq:.94}));
definePart('hips',m=>m.loft([[-.13,.06,.07],[-.11,.115,.1],[-.06,.150,.119],[0,.158,.121],[.045,.153,.115]],18,W1,0,0,{sq:.92}));
definePart('belt',m=>{m.loft([[.02,.158,.118],[.024,.161,.121],[.05,.160,.119],[.054,.155,.114]],18,W1);m.box(0,.018,.118,.04,.038,.012,'#b8a878',7)});
// Arms are one skin with the torso: the first piece blends from chest to upper arm, the second bends at the elbow.
// Both are modelled hanging down in torso space, for the right side; the left is mirrored.
const ELB=.165,WRI=-.065,ARMA=g=>[[.070,.418,1,.12,.066,.086,1],[.105,.424,1,.06,.069,.086,1],[.137,.422,1,-.22,.068,.083,.86],[.163,.408,1,-.75,.065,.078,.62],[.181,.383,.62,-1,.062,.073,.36],[.189,.350,.2,-1,.059,.068,.15],[.193,.312,.06,-1,.056,.063,.03],[.195,.275,0,-1,.053,.058,0]].map(r=>[r[0],r[1],r[2],r[3],r[4]+g,r[5]+g,r[6]]),
 ARMB=(g,cuff)=>[[.195,.290,0,-1,.0535,.059,1],[.195,.275,0,-1,.053,.058,1],[.195,.235,0,-1,.0485,.053,1],[.195,.205,0,-1,.0455,.050,.92],[.195,.182,0,-1,.0445,.049,.72],[.195,.163,0,-1,.0440,.049,.48],[.195,.144,0,-1,.0440,.048,.24],[.195,.120,0,-1,.0440,.0475,.07],[.195,.085,0,-1,.0425,.046,0],[.195,.030,0,-1,.0365,.039,0],[.195,-.025,0,-1,.0295,.0325,0],[.195,-.052,0,-1,cuff?.0315:.0265,cuff?.0345:.030,0],[.195,-.058,0,-1,.022,.026,0]].map(r=>[r[0],r[1],r[2],r[3],r[4]+g,r[5]+g,r[6]]);
const melt=g=>q=>{const p=prof(TORSO,q[1]),x=q[0]/(p[1]+g),z=(q[2]-p[4])/(p[2]+g),f=x*x+z*z,k=clampN((2.1-f)/1.0,0,1)*clampN(q[7]/.3,0,1);if(!k)return;const s=k*k*(3-2*k),y2=prof(TORSO,q[1]+.02),sl=clampN(-((y2[1]+y2[2])-(p[1]+p[2]))/.04,-2,2);let a=x/(p[1]+g),b=z/(p[2]+g);const l=Math.hypot(a,b)||1,e=1/Math.hypot(1,sl);[a/l*e,sl*e,b/l*e].forEach((v,i)=>q[3+i]=q[3+i]*(1-s)+v*s);const n=Math.hypot(q[3],q[4],q[5]);for(let i=3;i<6;i++)q[i]/=n};
for(const[k,g]of[['',0],['W',.009]]){definePart('armA'+k,m=>m.sweep(ARMA(g),20,W1,melt(g*1.5)));definePart('armB'+k,m=>m.sweep(ARMB(g,1),16,W1))}
definePart('armS',m=>m.sweep(ARMA(.007).concat([[.196,.240,0,-1,.064,.069,0],[.196,.222,0,-1,.066,.071,0],[.196,.219,0,-1,.057,.062,0]]),20,W1,melt(.004)));definePart('armBare',m=>m.sweep(ARMB(-.003,0),16,W1));
// legs work the same way, hanging from the hip at y 0
definePart('legA',m=>m.sweep([[.070,.055,0,-1,.074,.098,1],[.076,.025,0,-1,.081,.106,1],[.080,-.010,0,-1,.084,.107,.88],[.082,-.045,0,-1,.0845,.103,.62],[.083,-.080,0,-1,.083,.097,.34],[.083,-.115,0,-1,.0805,.091,.12],[.083,-.155,0,-1,.077,.085,0],[.083,-.200,0,-1,.0725,.079,0]],18,W1));
definePart('legB',m=>m.sweep([[.083,-.185,0,-1,.0738,.081,1],[.083,-.200,0,-1,.0725,.079,1],[.083,-.260,0,-1,.067,.072,1],[.083,-.310,0,-1,.0625,.067,.9],[.083,-.342,0,-1,.060,.065,.70],[.083,-.370,0,-1,.0595,.065,.48],[.083,-.398,0,-1,.0590,.064,.24],[.083,-.430,0,-1,.0585,.063,.07,-.003],[.083,-.490,0,-1,.0565,.063,0,-.009],[.083,-.570,0,-1,.0530,.057,0,-.007],[.083,-.660,0,-1,.0510,.0545,0,-.002],[.083,-.712,0,-1,.0525,.058,0],[.083,-.722,0,-1,.044,.050,0]],18,W1));
definePart('hand',m=>{m.loft([[.01,.018,.022],[-.02,.018,.030],[-.055,.018,.038],[-.08,.017,.038],[-.115,.014,.032,.004],[-.14,.011,.024,.010],[-.152,.005,.012,.013]],10,W1);m.tube([0,-.03,.028],[.008,-.085,.055],.0115,W1,0,6,.008);for(let i=0;i<3;i++)m.box(.012,-.135,-.018+i*.017,.012,.055,.003,'#b8b0a8')});
definePart('shoe',m=>{m.loft([[-.055,.044,.112,0,.045],[-.035,.045,.114,0,.045],[-.012,.041,.098,0,.036],[.015,.036,.064,0,.012],[.04,.034,.046,0,-.004]],14,W1);m.loft([[-.07,.046,.116,0,.046],[-.052,.047,.118,0,.046]],14,'#6b6b6b',0,0,{cap:1})});
definePart('neck',m=>m.loft([[-.04,.062,.060],[.0,.050,.051],[.06,.046,.049,0,.006],[.12,.046,.050,0,.012]],14,W1));
definePart('head',m=>{m.loft(HEAD,24,W1,0,0,{sq:.95,cm:(t,y)=>{const f=Math.max(0,Math.cos(t)),s=Math.abs(Math.sin(t)),eye=f>.6&&y>-.005&&y<.045?.78:1,ch=f>.3&&y<-.02&&y>-.075&&s>.4?[1.06,.93,.9]:[1,1,1];return ch.map(v=>v*eye)}});
 // nose, lips, ears
 m.loft([[-.036,.014,.012,0,.090],[-.028,.0175,.020,0,.096],[-.012,.012,.016,0,.094],[.02,.008,.009,0,.092],[.038,.007,.004,0,.092]],10,'#f6ebe6');m.sph(0,-.026,.110,.010,.009,.009,7,'#fff0ea');
 m.sph(0,-.062,.083,.026,.0055,.010,9,'#c98a80');m.sph(0,-.071,.081,.022,.0065,.010,9,'#d8988c');m.box(0,-.0675,.0885,.044,.0022,.004,'#5a2a26',0,0,{b:0});
 for(const s of[-1,1])m.push().tr(s*.083,-.005,-.008).ry(s*.35).sc3(.45,1,.8),m.sph(0,0,0,.020,.030,.022,8,'#f4e4dc'),m.sph(s*.012,-.002,.004,.014,.019,.013,6,'#c9a497'),m.pop()});
definePart('eyes',m=>{for(const s of[-1,1]){m.sph(s*.032,.016,.0835,.0145,.0090,.0095,9,'#e9e4da');m.sph(s*.0315,.0155,.0885,.0068,.0070,.0060,8,'#3b2a1e');m.sph(s*.0315,.0155,.0915,.0034,.0036,.0040,6,'#050505');m.box(s*.0325,.0225,.0895,.032,.0036,.010,'#2a1a16',0,0,{b:0})}});
definePart('brows',m=>{for(const s of[-1,1])m.push().tr(s*.033,.0365,.0895).rz(-s*.12),m.sph(0,0,0,.0185,.0042,.0065,8,W1),m.pop()});
const hl=(f,s,b)=>t=>{const k=cosUp(t);return k<.5?f+(s-f)*Math.pow(k*2,1.6):s+(b-s)*(k*2-1)};
definePart('hCrop',m=>layer(m,HEAD,hl(.078,.012,-.075),()=>.133,(t,k)=>.003+.013*Math.sqrt(k),W1,{up:.8}));
definePart('hSide',m=>{layer(m,HEAD,hl(.082,.004,-.082),()=>.133,(t,k)=>.004+(.024+.010*Math.sin(t-.7))*Math.sqrt(k),W1,{up:1});m.push().tr(.018,.112,.064).rz(-.3),m.sph(0,0,0,.062,.020,.034,10,W1),m.pop()});
definePart('hCurl',m=>{layer(m,HEAD,hl(.074,.006,-.078),()=>.133,(t,k)=>.012+.016*Math.sqrt(k),W1,{up:1});for(let i=0;i<46;i++){const t=i*2.4,y=.02+.115*((i*.618)%1),p=prof(HEAD,y);if(y<hl(.082,.02,-.05)(t))continue;m.sph(Math.sin(t)*(p[1]+.018),y+.012,(p[4]||0)+Math.cos(t)*(p[2]+.018),.020,.018,.020,5,i%3?W1:'#dcdcdc')}});
definePart('hLong',m=>{layer(m,HEAD,hl(.080,-.10,-.13),()=>.133,(t,k)=>.006+.018*Math.pow(k,.35),W1,{up:.8});m.loft([[-.25,.070,.018,0,-.064],[-.235,.082,.030,0,-.064],[-.15,.090,.046,0,-.058],[-.06,.090,.060,0,-.045],[.02,.080,.055,0,-.04]],14,W1)});
definePart('hBun',m=>{layer(m,HEAD,hl(.080,.0,-.085),()=>.133,(t,k)=>.003+.010*Math.sqrt(k),W1,{up:.8});m.sph(0,.095,-.108,.042,.040,.040,10,W1)});
definePart('hTail',m=>{layer(m,HEAD,hl(.080,.0,-.08),()=>.133,(t,k)=>.003+.012*Math.sqrt(k),W1,{up:.8});m.tube([0,.05,-.105],[0,.03,-.145],.022,W1,0,8,.030);m.tube([0,.03,-.145],[0,-.14,-.13],.030,W1,0,8,.010)});
definePart('hBuzz',m=>layer(m,HEAD,hl(.080,.018,-.06),()=>.133,()=>.0035,W1));
definePart('hRing',m=>layer(m,HEAD,hl(.0,-.005,-.075),t=>.045,(t,k)=>.010*Math.sin(Math.min(1,k*1.2)*2.6)+.003,W1,{a0:1.25,a1:5.03,n:16}));
definePart('beard',m=>layer(m,HEAD,t=>-.128,t=>-.072+.075*Math.pow(Math.abs(t)/1.55,1.6)-(Math.abs(t)<.36?.006:0),(t,k)=>.007-.004*k,W1,{a0:-1.5,a1:1.5,n:16}));
definePart('tache',m=>{for(const s of[-1,1])m.push().tr(s*.014,-.050,.094).rz(-s*.3),m.sph(0,0,0,.019,.0065,.008,8,W1),m.pop()});
definePart('cap',m=>{layer(m,HEAD,hl(.052,.040,.020),()=>.133,(t,k)=>.012+.010*Math.sin(k*2.4),W1,{up:1});m.push().tr(0,.050,.085).rx(.16);m.loft([[0,.074,.082,0,.030],[.005,.077,.086,0,.030],[.012,.072,.080,0,.028]],20,'#bdbdbd',0,0,{cap:1});m.pop();m.sph(0,.150,-.012,.008,.005,.008,6,'#d8d8d8')});
definePart('toque',m=>{layer(m,HEAD,hl(.054,.046,.036),()=>.098,()=>.013,W1);m.loft([[.085,.090,.108,0,-.008],[.13,.098,.114,0,-.010],[.17,.112,.124,0,-.012],[.205,.108,.118,0,-.014],[.225,.078,.086,0,-.014],[.232,.02,.02,0,-.014]],18,W1,0,0,{cm:t=>{const k=.9+.1*Math.cos(t*14);return[k,k,k]}})});
definePart('hood',m=>{layer(m,HEAD,t=>Math.abs(t)<1.05?.075:-.125,()=>.133,(t,k)=>.022,W1,{up:1,n:28});m.loft([[-.19,.092,.088,0,-.004],[-.13,.092,.090,0,-.002],[-.105,.086,.082,0,-.012]],16,W1)});
definePart('mask',m=>{m.loft([[-.128,.03,.030,0,.075],[-.10,.050,.038,0,.080],[-.06,.050,.034,0,.086],[-.028,.030,.022,0,.092]],14,'#2b2e30');m.cyl(0,-.095,.118,.020,.020,.022,10,'#1a1c1e');for(const s of[-1,1])m.push().tr(s*.054,-.078,.094).rx(1.4).rz(-s*.5),m.cyl(0,0,0,.029,.029,.028,12,'#8c3f2a',0,0,{top:'#c9c2b2'}),m.pop();m.loft([[-.004,.074,.016,0,.086],[.006,.078,.022,0,.087],[.034,.078,.022,0,.086],[.044,.072,.016,0,.084]],14,'#24383d',7);m.box(0,.013,.107,.10,.005,.004,'#a9d8dc',8,.35)});
definePart('collar',m=>m.loft([[.495,.092,.068],[.525,.092,.082],[.560,.078,.076,0,.003],[.564,.069,.067,0,.003]],22,W1,0,0,{a0:.32,a1:5.96}));
definePart('buttons',m=>{for(let i=0;i<5;i++){const y=.06+i*.085,p=prof(TORSO,y);m.sph(0,y,(p[4]||0)+p[2]+.002,.007,.007,.004,6,W1)}},{small:1});
definePart('apron',m=>{layer(m,COAT,()=>-.05,t=>.36-.10*Math.pow(Math.abs(t)/1.2,3),()=>.009,W1,{a0:-1.15,a1:1.15,n:14});m.loft([[-.30,.158,.150,0,.012],[-.18,.166,.146,0,.006],[-.05,.177,.135]],16,W1,0,0,{a0:-1.2,a1:1.2});m.tube([-.10,.34,.112],[-.055,.53,.04],.007,W1);m.tube([.10,.34,.112],[.055,.53,.04],.007,W1);m.box(0,-.12,.152,.12,.075,.006,'#d9d9d9',0,0,{b:0})});
definePart('jacket',m=>{m.push();layer(m,COAT,()=>-.09,()=>.515,(t,k)=>.014+.006*(1-k),W1,{a0:.24,a1:6.04,n:26,h:8});for(const s of[-1,1])m.tube([s*.045,-.08,.133],[s*.050,.40,.140],.010,'#d0d0d0');m.loft([[.49,.100,.076],[.525,.112,.096,0,-.002],[.562,.096,.090,0,-.004],[.566,.086,.080,0,-.004]],22,'#dedede',0,0,{a0:.42,a1:5.86});m.pop()});
definePart('hoodie',m=>{m.loft([[.46,.120,.075,0,-.05],[.50,.118,.085,0,-.055],[.545,.085,.06,0,-.055],[.555,.05,.03,0,-.06]],14,W1);m.tube([-.03,.5,.075],[-.034,.36,.132],.004,'#e8e8e8');m.tube([.03,.5,.075],[.034,.38,.132],.004,'#e8e8e8')});
definePart('tag',m=>{m.box(.085,.33,.118,.055,.018,.006,'#e9e2d2',0,0,{b:0})});
definePart('badge',m=>{m.sph(.085,.34,.120,.018,.022,.006,8,'#d8b25c',7);for(const s of[-1,1])m.box(s*.15,.455,.02,.055,.014,.05,'#141b28')});
definePart('meal',m=>{m.box(0,0,0,.24,.012,.2,'#7c2a22');m.cyl(-.04,.012,0,.036,.052,.095,14,'#e2dac8');for(const[x,y,z,r]of[[-.06,.112,.01,.032],[-.02,.115,-.012,.034],[-.035,.13,.018,.030]])m.sph(x,y,z,r,r*.8,r,7,'#b5762f');m.cyl(.065,.012,-.03,.024,.030,.085,12,'#a8332a',0,0,{top:'#e9e2d2'});m.tube([.065,.09,-.03],[.075,.14,-.04],.004,'#e9e2d2');m.box(.06,.012,.05,.07,.006,.05,'#efe9da')});
definePart('tray',m=>{m.box(0,0,0,.34,.014,.24,'#7c2a22');for(const x of[-.08,.08])m.cyl(x,.014,0,.045,.062,.115,12,x<0?'#d8d0bd':'#a8332a'),m.sph(x+.015,.135,0,.036,.028,.034,7,'#b97a35'),m.sph(x-.02,.137,.012,.032,.028,.03,7,'#a9672b')});
definePart('crate',m=>{m.box(0,0,0,.34,.24,.26,'#94714a');m.box(0,.232,0,.05,.012,.262,'#cbb894');m.box(0,.05,.131,.13,.06,.003,'#e0d6c0',0,0,{b:0})});
definePart('cig',m=>{m.tube([0,0,0],[0,0,.075],.0055,'#eee8dc',0,6)});definePart('ember',m=>m.sph(0,0,.078,.008,.008,.008,6,'#ff7a2a',8,1));
definePart('leaf',m=>m.sph(1,0,0,1,.09,.42,6,W1));definePart('bud',m=>m.sph(0,0,0,1,1.9,1,7,W1));

const POSE=new WeakMap();
function human(m,p,a,dt=0,key=p){const f=FIT[p.role],v=p.seed,fem=p.role&&p.n?FEM.includes(p.n):v%2===0,sk=SKIN[(v*7)%5],hr=HAIR[(v*3)%5],ti=(p.s||0)/100,top=f?f.top:WEAR[v%8],leg=f?f.leg:PANT[v%4],style=f?-1:(v>>1)%4;
 let q=POSE.get(key);if(!q){q={w:0,ph:v,s:p.sit?1:0,A:[[0,.09,-.2],[0,.09,-.2]],h:0,l:0};POSE.set(key,q)}
 const k=1-Math.exp(-dt*9),L=(x,y)=>x+(y-x)*k;q.w=L(q.w,p.walk?1:0);q.s=p.sit?1:L(q.s,0);q.ph+=dt*7.6*q.w*(p.pace||1);const w=q.w,ph=q.ph,I=(1-w),H=(.95+((v*13)%7)*.014)*(fem?.955:1),br=Math.sin(a*1.7+v);
 q.l=L(q.l,(p.lean||0)+ti*.15+w*.05);q.h=L(q.h,(p.work||p.carry?.05:Math.sin(a*.43+v)*Math.sin(a*.19+v*2)*.75)*I);
 m.push().tr(p.x,p.y||0,p.z).ry(p.r||0).sc(H);const sit=q.s>.5&&(p.sit||p.ride);
 if(p.sit&&!p.ride)m.tr(0,-.345,.02);else m.tr(Math.sin(a*.55+v)*.012*I,Math.cos(ph*2)*.016*w-.008*w,0);
 // legs: thigh, knee and foot follow a real step
 m.push().tr(0,.80,0).ry(Math.sin(ph)*.09*w);m.push().sc3(fem?1.02:1,1,1).part('hips',leg).pop();if(p.role!=='tech')m.part('belt','#2a2320');
 for(const s of[-1,1]){const g=ph+(s>0?0:3.1416);let th=-Math.sin(g)*.43*w,kn=.06+w*.82*Math.pow(Math.max(0,Math.cos(g+.35)),1.4);if(p.ride){const c=a*7+(s>0?0:3.1416);th=-1.02-.36*Math.sin(c);kn=1.25+.4*Math.sin(c+.9)}else if(p.sit){th=-1.5;kn=1.42+s*.08}else th+=-.03*s*I*Math.sin(v);
  const mir=()=>m.sc3(s,1,1);m.push();mir();const hipM=m.m.slice();m.pop();m.push().tr(s*.083,0,0).rz(s*(p.sit?.05:.022)).rx(th).tr(-s*.083,0,0);m.push();mir().part('legA',leg,0,hipM);const thM=m.m.slice();m.pop();m.tr(s*.083,-.370,0).rx(kn).tr(-s*.083,.370,0);m.push();mir().part('legB',leg,0,thM).pop();m.tr(s*.083,-.732,0).rx(-(th+kn)*(sit?.85:.62)).part('shoe',p.role==='tech'?'#2f3a34':v%3===1?'#4a3626':'#1e1b1a').pop()}m.pop();
 // torso
 m.push().tr(0,.80,0).ry(-Math.sin(ph)*.13*w).rx(q.l).sc3(1+br*.004,1,1+br*.010);const T=fem?'torsoF':'torso';
 const inner=style===2?['#cfc8b8','#8f8a80','#3a3c3e'][v%3]:p.role==='driver'?'#8c8574':top;m.push();if(p.role==='tech')m.sc3(1.09,1.01,1.12);m.part(T,inner).pop();
 if(p.role==='driver'||style===2)m.push().sc3(fem?.88:1,1,1).part('jacket',top).pop();if(style===3)m.part('hoodie',top);if(p.role==='cook')m.part('collar',top).part('buttons','#35302c').push().sc3(fem?.95:1,1,fem?1.13:1.02).part('apron','#efece2').pop();if(p.role==='cashier')m.part('collar','#8f352c');if(p.role==='cashier')m.push().sc3(fem?.95:1,1,fem?1.13:1.02).part('apron','#26282a').part('tag').pop();if(p.role==='cop')m.part('collar',top).part('badge').part('buttons','#c9b26a');if(style===1)m.part('collar',top).part('buttons','#d9d4c6');
 // arms: rounded shoulders sit inside the shirt, so there is no gap or edge
 const short=p.role==='cashier'||style===0,W=p.role==='driver'||p.role==='tech'||style===2?'W':'',bx=fem?.86:p.role==='tech'?1.07:1,bz=fem?.93:p.role==='tech'?1.08:1;
 for(const s of[-1,1]){const i=s>0?1:0,A=q.A[i],g=ph+(s>0?0:3.1416);let t=[Math.sin(g)*.46*w+.02,.085,-.22-.28*w];
  if(p.ride)t=[-.92,.05,-.35];else if(p.carry)t=[-.42,.03,-1.22];else if(p.work){const o=Math.sin(a*(p.role==='cashier'?7:4.6)+s*1.3+v);t=[-.72+o*.13,.05-.05*o*s,-.82+.2*Math.cos(a*3.7+s+v)]}else if(p.smoke&&s>0){const d=Math.pow(Math.max(0,Math.sin(a*.9+v)),.5);t=[-.35-.62*d,.12-.1*d,-.9-1.18*d]}else if(p.sit){const e=p.eat&&s>0?Math.pow(Math.max(0,Math.sin(a*1.1+v)),2):0;t=[-.62-.45*e,.06-.1*e,-.62-1.25*e]}else if(ti>.72&&p.role&&!p.walk&&s<0)t=[-1.15,.32,-1.95];
  for(let j=0;j<3;j++)A[j]=L(A[j],t[j]);
  const mir=()=>m.sc3(s*bx,1,bz),X=s*.178*bx,E=s*.195*bx;m.push();mir();const ch=m.m.slice();m.pop();m.push().tr(X,.400,0).rz(s*A[1]).rx(A[0]).tr(-X,-.400,0);m.push();mir().part(short?'armS':'armA'+W,top,0,ch);const ua=m.m.slice();m.pop();m.tr(E,ELB,0).rx(A[2]).tr(-E,-ELB,0);m.push();mir().part(short?'armBare':'armB'+W,short?sk:top,0,ua).pop();m.tr(E,WRI+.012,0).ry(s>0?3.1416:0);m.part('hand',p.role==='tech'?'#2f6f86':sk);if(p.smoke&&s>0){m.tr(0,-.12,-.03).ry(3.1416);m.part('cig').part('ember')}m.pop()}
 if(p.carry)m.push().tr(0,p.carry==='food'?.165:.07,.41).part(p.carry==='food'?'tray':'crate').pop();
 // head
 m.push().tr(0,.545,.002).part('neck',p.role==='tech'?top:sk).tr(0,.215,.012).ry(q.h).rx((p.work||p.carry?.16:0)+ti*.18-q.l*.7+Math.sin(a*.8+v)*.02);m.sc(fem?1.0:1.03);if(fem)m.sc3(.95,.985,.97);m.part('head',sk).part('eyes').part('brows',hr===HAIR[3]?'#5a5550':hr);
 const hat=f&&f.hat;if(hat==='mask')m.part('hood',top).part('mask');else{if(hat==='cap')m.part(fem?'hTail':'hBuzz',hr).part('cap',f.hc);else if(hat==='cook')m.part(fem?'hBun':'hBuzz',hr).part('toque','#e9e6dc');else m.part(fem?['hLong','hBun','hTail','hCurl','hLong'][v%5]:['hCrop','hSide','hRing','hCurl','hBuzz'][v%5],hr);if(!fem&&v%5===2)m.part('beard',hr);if(!fem&&v%4===1)m.part('tache',hr)}
 m.pop();m.pop();m.pop()}
