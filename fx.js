// Moving effects: smoke that drifts and curls, soft shadows from lamps, LED glow on the ground.
const dec=new Mesh(3000),smk=new Mesh(4000);let puffs=[];
const FXC={steam:[.92,.9,.86],haze:[.62,.6,.7],soot:[.32,.31,.31],exh:[.5,.5,.52],cig:[.8,.82,.86],chim:[.55,.54,.53]};
function puff(x,y,z,k,o={}){if(puffs.length>240)puffs.shift();puffs.push({x:x+(R()-.5)*(o.sp??.12),y,z:z+(R()-.5)*(o.sp??.12),vx:o.vx||0,vy:o.vy??.55,vz:o.vz||0,r:o.r??.10,g:o.g??.42,a:o.a??.35,l:(o.l??2.4)*(.75+R()*.5),t:0,c:FXC[k],s:R()*9,rot:R()*6.28,vr:(R()-.5)*1.1})}
function smokeStep(dt,E,srcs){for(const s of srcs)if(R()<dt*s.rate)puff(s.x,s.y,s.z,s.k,s);
 const F=RD.cam.F,wx=.16+Math.sin(A*.23)*.12,wz=-.05+Math.sin(A*.31+2)*.10;
 for(const p of puffs){p.t+=dt;const h=Math.min(1,p.t/p.l),n=p.s+A*.5;p.vx+=dt*((wx+Math.sin(p.y*2.3+n)*.42+Math.sin(p.y*5.1-n*1.7)*.2)*(.4+h)-p.vx*.9);p.vz+=dt*((wz+Math.cos(p.y*2.1+n*1.2)*.42+Math.cos(p.y*4.7+n)*.2)*(.4+h)-p.vz*.9);p.vy+=dt*(.22-p.vy*.42);p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.rot+=p.vr*dt}
 puffs=puffs.filter(p=>p.t<p.l);puffs.sort((a,b)=>(b.x*F[0]+b.y*F[1]+b.z*F[2])-(a.x*F[0]+a.y*F[1]+a.z*F[2]));smk.clear();
 const am=E.skyC.map((v,i)=>v*.62+E.sunC[i]*.22);
 for(const p of puffs){const q=p.t/p.l,r=p.r+p.g*Math.pow(q,.7),al=p.a*Math.min(1,q*7)*Math.pow(1-q,1.3),L=am.slice();for(const l of E.lights){const d=Math.hypot(l.p[0]-p.x,l.p[1]-p.y,l.p[2]-p.z),k=Math.max(0,1-d/l.r);for(let i=0;i<3;i++)L[i]+=l.c[i]*k*k*.75}const C=p.c.map((v,i)=>v*L[i]),c=Math.cos(p.rot),s=Math.sin(p.rot);
  for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])smk.raw(p.x,p.y,p.z,a*c-b*s,a*s+b*c,p.s,...C,r,al)}RD.up('smk',smk,true)}
// type 0 blob, 1 long shadow, 2 beam. dark: true for shadow
function decal(ty,x,z,dx,dz,l,w,y,c,a,dark){const l2=Math.hypot(dx,dz)||1;dx/=l2;dz/=l2;const nx=-dz,nz=dx,u0=ty?0:-1;for(const[u,v]of[[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){const q=ty?u*l:(u*2-1)*l;dec.raw(x+dx*q+nx*v*w,y,z+dz*q+nz*v*w,ty?u:u*2-1,v,ty,...c,a,dark?1:0)}}
const gy=(x,z)=>S.size!=null&&room(Math.floor(x),Math.floor(z))?.022:z>12&&z<14&&!(x>13&&x<19)?.008:z>=14&&z<19?-.052:x>10&&z<12?-.030:-.036,BLACK=[0,0,0];
function decals(E,walkers,rigs){dec.clear();const n=E.night,day=1-n;
 const cast=(x,z,h,w,str=1)=>{const y=gy(x,z),ins=y>.02;let done=0;const c=E.lights.filter(l=>l.lamp&&(ins?l.in:!l.in)).map(l=>[l,Math.hypot(l.p[0]-x,l.p[2]-z)]).filter(q=>q[1]<q[0].r).sort((a,b)=>a[1]-b[1]);for(const[l,d]of c){if(done++>1)break;const k=(1-d/l.r),a=Math.min(.7,(ins?.18+.55*n:.7*n)*k*1.6)*str,len=clamp(h*d/Math.max(.5,l.p[1]-h*.8),.16,2.1);if(a>.02&&d>.12)decal(1,x,z,x-l.p[0],z-l.p[2],len,w*(1+len*.25),y,BLACK,a,true)}};
 // everyone carries a contact shadow, plus one thrown by each nearby lamp
 for(const p of walkers){const y=gy(p.x,p.z);decal(0,p.x,p.z,Math.sin(p.r||0),Math.cos(p.r||0),p.sit?.34:.27,p.sit?.28:.23,y,BLACK,.5,true);cast(p.x,p.z,p.sit?1.1:1.6,.2)}
 for(const i of S.items){if(ITEMS[i.k].door||ghost&&ghost.move===i)continue;const T=tilesOf(i),x=T.reduce((a,t)=>a+t[0]+.5,0)/T.length,z=T.reduce((a,t)=>a+t[1]+.5,0)/T.length,r=i.k==='chair'?.36:i.k==='table'?.52:i.k==='plant'?.36:.78,l2=T.length>1;decal(0,x,z,l2&&i.r%2?0:1,l2&&i.r%2?1:0,l2?1.35:r,r,.018,BLACK,.55,true);if(['chair','table','plant'].includes(i.k))cast(x,z,.75,i.k==='table'?.34:.2,.75);
  const G={tent:[[.62,.2,1],i.on?.36:.05,.95],press:[[1,.25,.5],i.on?.26:.05,.7],fryer:[[1,.45,.12],i.on?.3:.04,.7],register:[[.25,.75,1],.26,.75],prep:[[1,.5,.2],.2,.7],drinks:[[1,.18,.12],.34,.85],rack:[[.2,1,.55],.12,.6]}[i.k];
  if(G){const[a,b]=DIR[i.r];decal(0,x+a*.72,z+b*.72,a,b,G[2]*.75,G[2],.020,G[0],G[1]*(.35+n*.9))}}
 for(const v of rigs){const y=gy(v.x,v.z),s=Math.sin(v.r),c=Math.cos(v.r);decal(0,v.x,v.z,s,c,v.l*.72,v.w*.95,y,BLACK,.55,true);if(n>.1&&v.lit){for(const q of[-1,1])decal(2,v.x+s*v.l*.46+c*q*v.w*.55,v.z+c*v.l*.46-s*q*v.w*.55,s,c,5.5,1.15,-.045,[1,.86,.6],.5*n);decal(0,v.x-s*v.l*.62,v.z-c*v.l*.62,s,c,.7,.9,-.045,[1,.08,.04],.32*n)}}
 if(n>.05)for(const x of[-14,-4.6,7.6,20.4,31]){decal(0,x,14.5,1,0,2.7,2.3,-.046,[1,.68,.36],.34*n);decal(0,x,13.1,1,0,2.1,1,.009,[1,.68,.36],.26*n)}
 if(S.size!=null){const s=sz(),k=.12+n*.4;decal(0,s.w+.9,13,1,0,2.4,1.1,.010,[1,.32,.16],k*.7);decal(0,.05,zp()+s.f/2,0,1,s.f*.62,1.1,.019,[1,.16,.09],k*.75);decal(0,s.w/2,z0()+.1,1,0,s.w*.6,1,.019,[.12,.75,.8],k*.6)}
 if(raid){const b=Math.sin(A*14)>0;for(const[x,s]of[[3,1],[6.4,-1]]){const c=b===(s>0)?[.12,.25,1]:[1,.12,.08];decal(0,x,14.6,1,0,3.4,2.6,-.045,c,.5);decal(0,x,13,1,0,3,1,.011,c,.45)}}
 RD.up('dec',dec,true)}
function smokeSources(E,rigs){const o=[],n=E.night;for(const i of S.items){const x=i.x+.5,z=i.z+.5,[a,b]=DIR[i.r];if(i.k==='fryer'&&i.on)o.push({x:x-a*.05,y:.98,z:z-b*.05,k:'steam',rate:12,sp:.4,r:.08,g:.50,a:.46,vy:.8,l:1.9});if(i.k==='prep'&&S.meals)o.push({x,y:1.1,z,k:'steam',rate:2.2,sp:.6,r:.035,g:.16,a:.2,vy:.3,l:1.5});if(i.k==='press'&&i.on)o.push({x:x-a*.1,y:2,z:z-b*.1,k:'haze',rate:8,sp:.08,r:.08,g:.46,a:.5,vy:.9,l:2.3});if(i.k==='tent'&&i.on)o.push({x:x+(i.r%2?-.0:.28)-a*.2,y:2.2,z:z-b*.2,k:'haze',rate:4,sp:.08,r:.07,g:.42,a:.34,vy:.6,l:2.4})}
 for(const p of S.staff)if(p.smoke&&!p.walk){const s=Math.sin(p.r||0),c=Math.cos(p.r||0);o.push({x:p.x+s*.28+c*.1,y:1.22,z:p.z+c*.28-s*.1,k:'cig',rate:5,sp:.02,r:.018,g:.18,a:.34,vy:.34,l:2.6});if(Math.sin(A*.9+p.seed+3.7)>.9)o.push({x:p.x+s*.2,y:1.52,z:p.z+c*.2,k:'cig',rate:14,sp:.02,r:.04,g:.3,a:.35,vx:s*.7,vz:c*.7,vy:.1,l:1.8})}
 for(const v of rigs)if(v.lit&&v.l>1.6)o.push({x:v.x-Math.sin(v.r)*v.l*.52+Math.cos(v.r)*.3,y:.12,z:v.z-Math.cos(v.r)*v.l*.52-Math.sin(v.r)*.3,k:'exh',rate:v.l>4?12:6,sp:.05,r:.05,g:v.l>4?.5:.3,a:.26,vy:.12,l:1.6});
 const h=[2.6,4.6,7][S.plot??1];o.push({x:-5.196,y:h+.6,z:8.28,k:'chim',rate:5,sp:.1,r:.14,g:.85,a:.30,vy:.75,l:4.5});o.push({x:2.4,y:-.03,z:17.4,k:'steam',rate:3.6+n*3,sp:.35,r:.12,g:.75,a:.13+n*.12,vy:.42,l:3.6});return o}
