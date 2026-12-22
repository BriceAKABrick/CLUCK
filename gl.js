// Small WebGL2 renderer: merged meshes, one sun with a shadow map, point lights, procedural surfaces.
// Units: 1 = one floor tile. The camera is a fixed isometric view from +x +z.
const MAT={plain:0,tile:1,asphalt:2,brick:3,grass:4,wood:5,concrete:6,metal:7,glow:8,lamp:10,lab:12,facade:13,plaster:14,leaf:16};
const _c={},hex=h=>_c[h]||(_c[h]=[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)));

const clampN=(v,a,b)=>Math.max(a,Math.min(b,v)),PARTS={};
const definePart=(k,f,o)=>{const m=new Mesh(600);f(m);PARTS[k]={a:m.a.slice(0,m.n*11),n:m.n,i:new Float32Array(28*24),k:0,w:m.ws?new Float32Array(m.ws):new Float32Array(m.n),small:o&&o.small}};
class Mesh{
 constructor(n){this.a=new Float32Array(n*11);this.n=0;this.m=[1,0,0,0,1,0,0,0,1,0,0,0];this.st=[];this.tint=null}
 clear(){this.n=0;this.m=[1,0,0,0,1,0,0,0,1,0,0,0];this.st.length=0}
 push(){this.st.push(this.m.slice());return this}
 pop(){this.m=this.st.pop();return this}
 tr(x,y,z){const m=this.m;m[9]+=m[0]*x+m[3]*y+m[6]*z;m[10]+=m[1]*x+m[4]*y+m[7]*z;m[11]+=m[2]*x+m[5]*y+m[8]*z;return this}
 _r(i,j,a){const m=this.m,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<3;k++){const p=m[i*3+k],q=m[j*3+k];m[i*3+k]=p*c+q*s;m[j*3+k]=q*c-p*s}return this}
 rx(a){return this._r(1,2,a)} ry(a){return this._r(2,0,a)} rz(a){return this._r(0,1,a)}
 sc(s){for(let i=0;i<9;i++)this.m[i]*=s;return this}
 v(x,y,z,a,b,c,col,mt,em,ao){if(this.ws)this.ws.push(this.cw);if((this.n+1)*11>this.a.length){const t=new Float32Array(this.a.length*2);t.set(this.a);this.a=t}
  const m=this.m,o=this.n++*11,A=this.a;A[o]=m[0]*x+m[3]*y+m[6]*z+m[9];A[o+1]=m[1]*x+m[4]*y+m[7]*z+m[10];A[o+2]=m[2]*x+m[5]*y+m[8]*z+m[11];
  A[o+3]=m[0]*a+m[3]*b+m[6]*c;A[o+4]=m[1]*a+m[4]*b+m[7]*c;A[o+5]=m[2]*a+m[5]*b+m[8]*c;
  const t=this.tint;for(let i=0;i<3;i++)A[o+6+i]=(t?col[i]*.35+t[i]*.65:col[i])*ao;A[o+9]=mt;A[o+10]=t?Math.max(em,.35):em}
 quad(p,q,r,s,n,col,mt=0,em=0,a0=1,a1=1){const f=(P,ao)=>this.v(P[0],P[1],P[2],n[0],n[1],n[2],col,mt,em,ao);f(p,a0);f(q,a0);f(r,a1);f(p,a0);f(r,a1);f(s,a1)}
 // box centred on x,z standing on y; small bevel on the top edge catches the light
 box(x,y,z,w,h,d,c,mt=0,em=0,o={}){const C=typeof c==='string'?hex(c):c,b=o.b??Math.min(.025,h*.3,w*.2,d*.2),t=o.t??1,k=o.k??1,X=w/2,Z=d/2,X1=X*t,Z1=Z*(o.tz??t),y1=y+h-b,y2=y+h,A=o.ao??.72,Xb=X1-b,Zb=Z1-b;
  const P=(sx,sz,lv)=>lv===0?[x+sx*X,y,z+sz*Z]:lv===1?[x+sx*X1,y1,z+sz*Z1]:[x+sx*Xb,y2,z+sz*Zb];
  for(const[a,e,n]of[[[-1,1],[1,1],[0,0,1]],[[1,1],[1,-1],[1,0,0]],[[1,-1],[-1,-1],[0,0,-1]],[[-1,-1],[-1,1],[-1,0,0]]]){
   this.quad(P(...a,0),P(...e,0),P(...e,1),P(...a,1),n,C,mt,em,A,1);const m=[n[0]*.7,.7,n[2]*.7];if(b>0)this.quad(P(...a,1),P(...e,1),P(...e,2),P(...a,2),m,C,mt,em,1.08,1.08)}
  this.quad(P(-1,1,2),P(1,1,2),P(1,-1,2),P(-1,-1,2),[0,1,0],o.top?hex(o.top):C,o.tm??mt,o.te??em);return this}
 cyl(x,y,z,r0,r1,h,n,c,mt=0,em=0,o={}){const C=typeof c==='string'?hex(c):c,e=o.e??1,A=o.ao??.8;for(let i=0;i<n;i++){const a=i/n*6.2832,b=(i+1)/n*6.2832,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
   const f=(c1,s1,r,Y,ao)=>this.v(x+c1*r,Y,z+s1*r*e,c1,(r0-r1)/h*.5,s1/e,C,mt,em,ao);f(ca,sa,r0,y,A);f(cb,sb,r0,y,A);f(cb,sb,r1,y+h,1);f(ca,sa,r0,y,A);f(cb,sb,r1,y+h,1);f(ca,sa,r1,y+h,1);
   if(o.cap!==0){const T=o.top?hex(o.top):C,te=o.te??em;this.v(x,y+h,z,0,1,0,T,mt,te,1);this.v(x+ca*r1,y+h,z+sa*r1*e,0,1,0,T,mt,te,1);this.v(x+cb*r1,y+h,z+sb*r1*e,0,1,0,T,mt,te,1)}}return this}
 sph(x,y,z,rx,ry,rz,n,c,mt=0,em=0,from=0){const C=typeof c==='string'?hex(c):c,R=Math.max(4,n>>1);for(let j=0;j<R;j++)for(let i=0;i<n;i++){const q=(i,j)=>{const u=i/n*6.2832,w=(from+(1-from)*j/R)*3.14159-1.5708,cw=Math.cos(w),a=Math.cos(u)*cw,b=Math.sin(w),d=Math.sin(u)*cw;this.v(x+a*rx,y+b*ry,z+d*rz,a,b,d,C,mt,em,.86+.14*(b+1)/2)};q(i,j);q(i+1,j);q(i+1,j+1);q(i,j);q(i+1,j+1);q(i,j+1)}return this}
 tube(a,b,r,c,mt=0,n=6,r1){const C=typeof c==='string'?hex(c):c;let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);d=d.map(v=>v/l);const u=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];let p=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];const pl=Math.hypot(...p);p=p.map(v=>v/pl);const q=[d[1]*p[2]-d[2]*p[1],d[2]*p[0]-d[0]*p[2],d[0]*p[1]-d[1]*p[0]];r1=r1??r;
  for(let i=0;i<n;i++){const f=(k,P,R)=>{const t=k/n*6.2832,cs=Math.cos(t),s=Math.sin(t),N=[0,1,2].map(j=>p[j]*cs+q[j]*s);this.v(P[0]+N[0]*R,P[1]+N[1]*R,P[2]+N[2]*R,...N,C,mt,0,1)};f(i,a,r);f(i+1,a,r);f(i+1,b,r1);f(i,a,r);f(i+1,b,r1);f(i,b,r1)}return this}
 // smooth lofted body: rows of [y, rx, rz, cx, cz]. Angle 0 faces +z. o.off grows it, o.a0..a1 makes an open shell
 loft(R,n,c,mt=0,em=0,o={}){const C=typeof c==='string'?hex(c):c,a0=o.a0??0,a1=o.a1??6.2832,sq=o.sq??1,G=[],off=o.off||0,L=R.length;
  for(let j=0;j<L;j++){const r=R[j],p=R[Math.max(0,j-1)],q=R[Math.min(L-1,j+1)],dy=q[0]-p[0]||.001,sl=clampN(-((q[1]+q[2])-(p[1]+p[2]))/2/dy,-5,5),row=[];
   for(let i=0;i<=n;i++){const t=a0+(a1-a0)*i/n,s=Math.sin(t),k=Math.cos(t),sx=Math.sign(s)*Math.pow(Math.abs(s),sq),kz=Math.sign(k)*Math.pow(Math.abs(k),sq),rx=r[1]+off,rz=r[2]+off;let nx=s/rx,nz=k/rz;const l=Math.hypot(nx,nz);nx/=l;nz/=l;const e=1/Math.hypot(1,sl),cm=o.cm?o.cm(t,r[0],j/(L-1)):null;row.push([(r[3]||0)+sx*rx,r[0],(r[4]||0)+kz*rz,nx*e,sl*e,nz*e,cm?[C[0]*cm[0],C[1]*cm[1],C[2]*cm[2]]:C])}G.push(row)}
  this.grid(G,mt,em);if(o.cap)for(const[j,d]of[[0,R[0][0]<R[L-1][0]?-1:1],[L-1,R[0][0]<R[L-1][0]?1:-1]]){const r=R[j];for(let i=0;i<n;i++){const A=G[j][i],B=G[j][i+1];this.v(r[3]||0,r[0],r[4]||0,0,d,0,A[6],mt,em,1);this.v(A[0],A[1],A[2],0,d,0,A[6],mt,em,1);this.v(B[0],B[1],B[2],0,d,0,B[6],mt,em,1)}}return this}
 grid(G,mt=0,em=0){const f=q=>this.v(q[0],q[1],q[2],q[3],q[4],q[5],q[6],mt,em,1);for(let j=0;j<G.length-1;j++)for(let i=0;i<G[j].length-1;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];f(a);f(b);f(c);f(a);f(c);f(d)}return this}
 // a shared part: instanced on the GPU in the live scene, baked in for thumbnails
 part(k,c='#ffffff',em=0,J=null){let C=typeof c==='string'?hex(c):c;if(this.live){const t=this.tint,m=this.m,P=PARTS[k];if(t){C=C.map((v,i)=>v*.35+t[i]*.65);em=Math.max(em,.12)}if((P.k+1)*28>P.i.length){const n=new Float32Array(P.i.length*2);n.set(P.i);P.i=n}
   const A=P.i,o=P.k++*28,j=J||m;A[o]=m[0];A[o+1]=m[3];A[o+2]=m[6];A[o+3]=m[9];A[o+4]=m[1];A[o+5]=m[4];A[o+6]=m[7];A[o+7]=m[10];A[o+8]=m[2];A[o+9]=m[5];A[o+10]=m[8];A[o+11]=m[11];A[o+12]=C[0];A[o+13]=C[1];A[o+14]=C[2];A[o+15]=em;A[o+16]=j[0];A[o+17]=j[3];A[o+18]=j[6];A[o+19]=j[9];A[o+20]=j[1];A[o+21]=j[4];A[o+22]=j[7];A[o+23]=j[10];A[o+24]=j[2];A[o+25]=j[5];A[o+26]=j[8];A[o+27]=j[11]}
  else{const a=PARTS[k].a;for(let i=0;i<a.length;i+=11)this.v(a[i],a[i+1],a[i+2],a[i+3],a[i+4],a[i+5],[a[i+6]*C[0],a[i+7]*C[1],a[i+8]*C[2]],a[i+9],Math.max(em,a[i+10]),1)}return this}
 // a limb: rings [x, y, tangentX, tangentY, radius, depth, weight, z]. weight 1 follows the parent bone, 0 the child
 sweep(R,n,c,fix){const C=hex(c);this.ws=this.ws||[];const G=R.map((r,j)=>{const l=Math.hypot(r[2],r[3]),tx=r[2]/l,ty=r[3]/l,ux=-ty,uy=tx,p=R[Math.max(0,j-1)],q=R[Math.min(R.length-1,j+1)],ds=Math.hypot(q[0]-p[0],q[1]-p[1])||.01,sl=clampN(-((q[4]+q[5])-(p[4]+p[5]))/2/ds,-3,3),e=1/Math.hypot(1,sl),row=[];for(let i=0;i<=n;i++){const t=i/n*6.2832,k=Math.cos(t),s=Math.sin(t);let a=k/r[4],b=s/r[5];const m=Math.hypot(a,b);a/=m;b/=m;row.push([r[0]+ux*k*r[4],r[1]+uy*k*r[4],(r[7]||0)+s*r[5],(ux*a+tx*sl)*e,(uy*a+ty*sl)*e,b*e,C,r[6]]);if(fix)fix(row[i])}return row});
  const f=q=>{this.cw=q[7];this.v(q[0],q[1],q[2],q[3],q[4],q[5],q[6],0,0,1)};for(let j=0;j<G.length-1;j++)for(let i=0;i<n;i++){const a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];f(a);f(b);f(c);f(a);f(c);f(d)}return this}
 sc3(x,y,z){const m=this.m;for(let i=0;i<3;i++){m[i]*=x;m[3+i]*=y;m[6+i]*=z}return this}
 raw(...f){if((this.n+1)*11>this.a.length){const t=new Float32Array(this.a.length*2);t.set(this.a);this.a=t}this.a.set(f,this.n++*11)}
 flat(x0,z0,x1,z1,y,c,mt=0,em=0){this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],typeof c==='string'?hex(c):c,mt,em);return this}
}

const VS=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in vec2 m;in vec4 i0,i1,i2,ic,j0,j1,j2;in float wt;uniform mat4 vp,sm;uniform float time;out vec3 wp,wn,col;out vec4 sp;flat out vec2 mt;
void main(){vec4 q=vec4(p,1.),a=mix(i0,j0,wt),b=mix(i1,j1,wt),d=mix(i2,j2,wt);wp=vec3(dot(a,q),dot(b,q),dot(d,q));wn=normalize(vec3(dot(a.xyz,n),dot(b.xyz,n),dot(d.xyz,n)));col=c*ic.rgb;mt=vec2(m.x,max(m.y,ic.a));
 if(m.x==16.){float k=smoothstep(.3,2.2,wp.y);wp.xz+=k*vec2(sin(time*1.3+wp.x*1.7+wp.y),cos(time*1.05+wp.z*1.9))*.055+k*.02*sin(time*4.1+wp.xz*7.);}
 sp=sm*vec4(wp+wn*.03,1.);gl_Position=vp*vec4(wp,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 wp,wn,col;in vec4 sp;flat in vec2 mt;out vec4 o;
uniform sampler2DShadow sh;uniform vec3 sun,sunC,skyC,gndC;uniform float night,grid,shOn;uniform vec3 lp[10];uniform vec4 lc[10];uniform int ln;uniform vec4 bld;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float ln2(float v,float w){float d=abs(fract(v-.5)-.5);return 1.-smoothstep(w,w+fwidth(v)*1.2,d);}
void main(){vec3 N=normalize(wn),b=col;float M=mt.x,em=mt.y,spec=.06,gl=12.;vec2 uv=abs(N.x)>.6?wp.zy:wp.xy;
 if(M==1.){vec2 q=wp.xz*2.;float k=mod(floor(q.x)+floor(q.y),2.);b*=mix(1.,.62,k)*(.93+.1*h2(floor(q)));b*=1.-.3*max(ln2(q.x,.018),ln2(q.y,.018));b*=.9+.16*ns(wp.xz*1.3);spec=.22;gl=40.;}
 else if(M==2.){b*=.8+.25*ns(wp.xz*9.)+.2*ns(wp.xz*.7);b*=1.-.25*smoothstep(.72,.8,ns(wp.xz*vec2(.5,.35)+7.));}
 else if(M==3.){vec2 q=uv*vec2(3.2,7.);q.x+=.5*mod(floor(q.y),2.);float g=max(ln2(q.x,.03),ln2(q.y,.06));b*=.75+.45*h2(floor(q));b=mix(b,b*.55+.04,g);b*=.85+.25*ns(uv*1.7);}
 else if(M==4.){b*=.7+.4*ns(wp.xz*6.)+.35*ns(wp.xz*.8);}
 else if(M==5.){vec2 q=abs(N.y)>.6?wp.xz:uv;q=q*vec2(5.,1.);b*=.78+.3*h2(vec2(floor(q.x),1.))+.12*ns(vec2(q.x*8.,q.y*2.));b*=1.-.4*ln2(q.x,.02);spec=.1;}
 else if(M==6.){b*=.82+.2*ns(wp.xz*5.)+.14*ns(wp.xz*.6);b*=1.-.28*max(ln2(wp.x*.5,.006),ln2(wp.z*.5,.006));}
 else if(M==12.){b*=.74+.18*ns(wp.xz*4.)+.32*ns(wp.xz*.9+3.);spec=.16;gl=30.;}
 else if(M==14.){b*=.88+.16*ns(uv*2.3);b*=.8+.2*smoothstep(0.,.5,wp.y);}
 else if(M==7.){spec=.55;gl=26.;b*=.9+.12*ns(vec2(uv.x*40.,uv.y*2.));}
 else if(M==13.&&abs(N.y)<.5){vec2 q=uv*vec2(1.05,.92)+vec2(0.,-.35),f=fract(q);vec2 id=floor(q)+floor(wp.xz*.13)*7.;float w=step(.2,f.x)*step(f.x,.8)*step(.2,f.y)*step(f.y,.82)*step(.6,uv.y);float r=h2(id+3.);vec2 bq=uv*vec2(3.2,7.);b*=.8+.3*h2(floor(bq+vec2(.5*mod(floor(bq.y),2.),0.)));
  float fr=max(step(f.x,.24),max(step(.76,f.x),max(step(f.y,.25),step(.78,f.y))));vec3 g=mix(vec3(.02,.03,.045),vec3(.12,.17,.22),f.y*.7);b=mix(b,mix(g,vec3(.12,.11,.1),fr*.8),w);if(w>.5&&fr<.5&&r>.62){b=mix(b,vec3(1.,.62,.28)*(.4+.6*r),night*.8);em=night*.85;}}
 if(M==10.)em*=night;
 if(N.y>.8&&wp.y<.06&&wp.x>bld.x&&wp.x<bld.z&&wp.z>bld.y&&wp.z<bld.w)b*=mix(.5,1.,smoothstep(0.,.75,wp.x-bld.x))*mix(.5,1.,smoothstep(0.,.75,wp.z-bld.y));
 if(M==16.)b*=.8+.35*N.y;
 float s=1.;if(shOn>.5){vec3 q=sp.xyz/sp.w*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){s=0.;for(int i=0;i<9;i++)s+=texture(sh,vec3(q.xy+vec2(i%3-1,i/3-1)*.00055,q.z-.0012));s/=9.;}}
 vec3 V=normalize(vec3(1.,1.12,1.)),H=normalize(V+sun);float d=max(dot(N,sun),0.);
 vec3 L=mix(gndC,skyC,N.y*.5+.5)+sunC*d*s;vec3 S=sunC*s*pow(max(dot(N,H),0.),gl)*spec*step(.001,d);
 for(int i=0;i<ln;i++){vec3 D=lp[i]-wp;float r=length(D);D/=r;float a=max(0.,1.-r/lc[i].w);a*=a;L+=lc[i].rgb*a*(max(dot(N,D),0.)*.8+.2);S+=lc[i].rgb*a*spec*pow(max(dot(N,normalize(V+D)),0.),gl);}
 vec3 r=b*L+S;r=mix(r,b*(1.25+2.1*em),clamp(em,0.,1.));
 if(grid>.5&&N.y>.8&&wp.y<.08&&wp.x>bld.x&&wp.x<bld.z&&wp.z>bld.y&&wp.z<bld.w)r=mix(r,vec3(.95),.33*max(ln2(wp.x,.012),ln2(wp.z,.012)));
 o=vec4(r,M==13.?em*.22:em);}`;
const VD=`#version 300 es
in vec3 p;in vec4 i0,i1,i2,j0,j1,j2;in float wt;uniform mat4 vp;void main(){vec4 q=vec4(p,1.);gl_Position=vp*vec4(dot(mix(i0,j0,wt),q),dot(mix(i1,j1,wt),q),dot(mix(i2,j2,wt),q),1.);}`,FD=`#version 300 es
precision mediump float;void main(){}`;

// Soft decals on the ground: contact shadows, lamp shadows, light pools, headlight beams
const VC=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in vec2 m;uniform mat4 vp;out vec3 u,col;out vec2 k;void main(){u=n;col=c;k=m;gl_Position=vp*vec4(p,1.);gl_Position.z-=.0004;}`,
FC=`#version 300 es
precision highp float;in vec3 u,col;in vec2 k;out vec4 o;void main(){float a=k.x;if(u.z<.5){float r=dot(u.xy,u.xy);a*=pow(max(0.,1.-r),1.6);}
 else if(u.z<1.5){float s=u.y/mix(.5,1.,u.x);a*=exp(-s*s*mix(7.,2.6,u.x))*pow(max(0.,1.-u.x),.8)*smoothstep(0.,.06,u.x);}
 else{float s=u.y/mix(.22,1.,u.x);a*=exp(-s*s*3.5)*pow(max(0.,1.-u.x),1.7)*smoothstep(0.,.03,u.x);}o=k.y>.5?vec4(col*a,a):vec4(col*a,0.);}`,
// Smoke: camera-facing puffs with moving noise inside
VP=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in vec2 m;uniform mat4 vp;uniform vec3 R,U;out vec2 q;out vec3 col;flat out vec2 k;void main(){q=n.xy;col=c;k=vec2(m.y,n.z);gl_Position=vp*vec4(p+(R*n.x+U*n.y)*m.x,1.);}`,
FP=`#version 300 es
precision highp float;in vec2 q;in vec3 col;flat in vec2 k;uniform float time;out vec4 o;
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float r=length(q),t=time*.35+k.y;vec2 w=q*1.7+k.y*7.;w+=.7*vec2(ns(w*1.1+t),ns(w*1.1-t+5.));float f=ns(w*1.5-vec2(0.,t))*.6+ns(w*3.3+t)*.28+ns(w*6.7)*.12;float d=smoothstep(1.,.15,r+(.5-f)*.75)*smoothstep(.12,.75,f+.18);float a=d*k.x;o=vec4(col*(.75+.5*f)*a,a);}`,
VQ=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`,
FB=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t;uniform vec2 d;uniform float first;out vec4 o;vec3 g(vec2 u){vec4 c=texture(t,u);return first>.5?min(c.rgb,vec3(4.))*clamp(c.a,0.,1.):c.rgb;}
void main(){if(first>.5){vec2 e=d;o=vec4((g(uv+e)+g(uv-e)+g(uv+vec2(e.x,-e.y))+g(uv+vec2(-e.x,e.y)))*.25,1.);return;}vec3 s=g(uv)*.227;float w[4]=float[4](.1946,.1216,.054,.0162);for(int i=1;i<5;i++)s+=(g(uv+d*float(i))+g(uv-d*float(i)))*w[i-1];o=vec4(s,1.);}`,
FF=`#version 300 es
precision highp float;in vec2 uv;uniform sampler2D t,b1,b2;uniform vec2 sc,px;uniform float str,time;out vec4 o;float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
void main(){vec2 u=uv*sc;vec3 r=texture(t,u).rgb+(texture(b1,u).rgb*.75+texture(b2,u).rgb*.95)*str;r=(r*(2.51*r+.03))/(r*(2.43*r+.59)+.14);float g=dot(r,vec3(.3,.59,.11));r=mix(vec3(g),r,.96);
 r=mix(r*vec3(.95,1.,1.05),r*vec3(1.03,1.,.96),smoothstep(.1,.7,g));vec2 e=uv-.5;r*=1.-.5*dot(e,e);r=pow(clamp(r,0.,1.),vec3(1./2.2));r+=(h(gl_FragCoord.xy+fract(time)*61.)-.5)*.016;o=vec4(r,1.);}`;

function Renderer(cv){
 const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const hdr=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');const FMT=hdr?gl.RGBA16F:gl.RGBA8;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  ['p','n','c','m','i0','i1','i2','ic','j0','j1','j2','wt'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}};
 const A=prog(VS,FS),D=prog(VD,FD),C=prog(VC,FC),P=prog(VP,FP),B=prog(VQ,FB),Z=prog(VQ,FF),bufs={},SZ=2048,none=gl.createVertexArray();
 const tex=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,FMT,w,h);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}};
 let T=null;const targets=()=>{const w=cv.width,h=cv.height;if(T&&T.w===w&&T.h===h)return;if(T){for(const x of[T.s,...T.b]){gl.deleteTexture(x.t);gl.deleteFramebuffer(x.f)}gl.deleteFramebuffer(T.f);gl.deleteRenderbuffer(T.c);gl.deleteRenderbuffer(T.d)}
  const sm=Math.min(4,(gl.getInternalformatParameter(gl.RENDERBUFFER,FMT,gl.SAMPLES)||[0])[0]||0);T={w,h,s:tex(w,h)};const q=k=>[Math.max(1,w/k|0),Math.max(1,h/k|0)];T.b=[tex(...q(4)),tex(...q(4)),tex(...q(12)),tex(...q(12))];
  T.f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);T.c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,T.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,FMT,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,T.c);T.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,T.d);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,T.d)};
 const dt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,dt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dt,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const lay=()=>[[0,3,0],[1,3,12],[2,3,24],[3,2,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)});
 const up=(k,mesh,dyn)=>{let b=bufs[k];if(!b){b=bufs[k]={v:gl.createVertexArray(),b:gl.createBuffer(),cap:0};gl.bindVertexArray(b.v);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);lay()}
  gl.bindVertexArray(b.v);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);const len=mesh.n*11;if(len>b.cap||!dyn){b.cap=dyn?mesh.a.length:len;gl.bufferData(gl.ARRAY_BUFFER,dyn?mesh.a:mesh.a.subarray(0,len),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)}else if(len)gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.a,0,len);b.n=mesh.n};
 // parts keep one mesh each and a list of where to draw it this frame
 const upParts=()=>{for(const k in PARTS){const q=PARTS[k];q.d=q.k;q.k=0;if(!q.d)continue;if(!q.v){q.v=gl.createVertexArray();gl.bindVertexArray(q.v);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q.a,gl.STATIC_DRAW);lay();gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,q.w,gl.STATIC_DRAW);gl.enableVertexAttribArray(11);gl.vertexAttribPointer(11,1,gl.FLOAT,false,4,0);q.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q.b);for(let i=0;i<7;i++){gl.enableVertexAttribArray(4+i);gl.vertexAttribPointer(4+i,4,gl.FLOAT,false,112,i*16);gl.vertexAttribDivisor(4+i,1)}}
   gl.bindBuffer(gl.ARRAY_BUFFER,q.b);gl.bufferData(gl.ARRAY_BUFFER,q.i.subarray(0,q.d*28),gl.DYNAMIC_DRAW)}};
 const solid=(keys,parts,shadow)=>{gl.vertexAttrib4f(4,1,0,0,0);gl.vertexAttrib4f(5,0,1,0,0);gl.vertexAttrib4f(6,0,0,1,0);gl.vertexAttrib4f(7,1,1,1,0);gl.vertexAttrib1f(11,0);for(const k of keys){const b=bufs[k];if(b&&b.n){gl.bindVertexArray(b.v);gl.drawArrays(gl.TRIANGLES,0,b.n)}}if(parts)for(const k in PARTS){const q=PARTS[k];if(q.d&&!(shadow&&q.small)){gl.bindVertexArray(q.v);gl.drawArraysInstanced(gl.TRIANGLES,0,q.n,q.d)}}};
 const view=(R,U,F,T,hw,hh,far,cy=0)=>{const d=a=>a[0]*T[0]+a[1]*T[1]+a[2]*T[2];return new Float32Array([R[0]/hw,U[0]/hh,F[0]/far,0,R[1]/hw,U[1]/hh,F[1]/far,0,R[2]/hw,U[2]/hh,F[2]/far,0,-d(R)/hw,-d(U)/hh+cy,-d(F)/far,1])};
 const nm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const F=nm([-1,-1.12,-1]),R=nm(cr(F,[0,1,0])),U=cr(R,F);
 const cam={t:[6,0,7],hh:9,cy:0,w:1,h:1,R,U,F};
 return{gl,up,upParts,cam,
  // world to css pixels, and css pixels back to the ground
  toScreen(x,y,z){const a=x-cam.t[0],b=y-cam.t[1],c=z-cam.t[2],k=cam.h/2/cam.hh;return[cam.w/2+(R[0]*a+R[2]*c)*k,cam.h/2-cam.cy*cam.h/2-(U[0]*a+U[1]*b+U[2]*c)*k,k]},
  toGround(px,py,y=0){const k=cam.h/2/cam.hh,a=(px-cam.w/2)/k,b=(cam.h/2-cam.cy*cam.h/2-py)/k,t=(y-U[1]*b)/F[1];return[cam.t[0]+R[0]*a+U[0]*b+F[0]*t,cam.t[2]+R[2]*a+U[2]*b+F[2]*t]},
  draw(keys,env,vp){targets();const c=vp||cam,W=vp?vp.pw:cv.width,H=vp?vp.ph:cv.height,s=nm(env.sun),sr=nm(cr(s,[0,1,.01])),su=cr(sr,s),sf=s.map(v=>-v),r=vp?Math.max(2.4,vp.hh*1.7):Math.min(24,c.hh*1.35+3),tx=2*r/SZ,ct=c.t.slice(),live=!vp;
   // snap the shadow map to whole texels so shadows don't shimmer while panning
   for(const ax of[sr,su]){const d=ax[0]*ct[0]+ax[1]*ct[1]+ax[2]*ct[2],e=Math.round(d/tx)*tx-d;for(let i=0;i<3;i++)ct[i]+=ax[i]*e}
   const SM=view(sr,su,sf,ct,r,r,40),VM=view(R,U,F,c.t,c.hh*W/H,c.hh,60,c.cy||0),time=env.time||0;
   gl.disable(gl.BLEND);gl.depthMask(true);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(D.p);gl.uniformMatrix4fv(D.u.vp,false,SM);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);solid(keys,live,true);gl.disable(gl.POLYGON_OFFSET_FILL);
   gl.bindFramebuffer(gl.FRAMEBUFFER,T.f);gl.viewport(0,0,W,H);gl.clearColor(...env.bg,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(A.p);const u=A.u;
   gl.uniformMatrix4fv(u.vp,false,VM);gl.uniformMatrix4fv(u.sm,false,SM);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,dt);gl.uniform1i(u.sh,0);gl.uniform1f(u.shOn,1);gl.uniform1f(u.time,time);
   gl.uniform3fv(u.sun,s);gl.uniform3fv(u.sunC,env.sunC);gl.uniform3fv(u.skyC,env.skyC);gl.uniform3fv(u.gndC,env.gndC);gl.uniform1f(u.night,env.night);gl.uniform1f(u.grid,env.grid?1:0);gl.uniform4fv(u.bld,env.bld||[0,0,0,0]);
   const n=Math.min(10,env.lights.length);gl.uniform1i(u.ln,n);if(n){gl.uniform3fv(u.lp,env.lights.slice(0,n).flatMap(l=>l.p));gl.uniform4fv(u.lc,env.lights.slice(0,n).flatMap(l=>[...l.c,l.r]))}
   solid(keys,live);
   if(live){gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);
    if(bufs.dec&&bufs.dec.n){gl.useProgram(C.p);gl.uniformMatrix4fv(C.u.vp,false,VM);gl.bindVertexArray(bufs.dec.v);gl.drawArrays(gl.TRIANGLES,0,bufs.dec.n)}
    if(bufs.smk&&bufs.smk.n){gl.useProgram(P.p);gl.uniformMatrix4fv(P.u.vp,false,VM);gl.uniform3fv(P.u.R,R);gl.uniform3fv(P.u.U,U);gl.uniform1f(P.u.time,time);gl.bindVertexArray(bufs.smk.v);gl.drawArrays(gl.TRIANGLES,0,bufs.smk.n)}gl.disable(gl.BLEND);gl.depthMask(true)}
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,T.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,T.s.f);gl.blitFramebuffer(0,0,T.w,T.h,0,0,T.w,T.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
   // bloom: only glowing surfaces feed it, so daylight walls stay crisp
   gl.disable(gl.DEPTH_TEST);gl.bindVertexArray(none);gl.useProgram(B.p);gl.uniform1i(B.u.t,0);const ps=(src,dst,dx,dy,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst.f);gl.viewport(0,0,dst.w,dst.h);gl.bindTexture(gl.TEXTURE_2D,src.t);gl.uniform2f(B.u.d,dx,dy);gl.uniform1f(B.u.first,f);gl.drawArrays(gl.TRIANGLES,0,3)};
   const[b0,b1,b2,b3]=T.b;ps(T.s,b0,1/T.w,1/T.h,1);ps(b0,b1,1/b0.w,0,0);ps(b1,b0,0,1/b0.h,0);ps(b0,b2,1.4/b2.w,0,0);ps(b2,b3,0,1.4/b2.h,0);ps(b3,b2,1.4/b2.w,0,0);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.useProgram(Z.p);[T.s,b0,b2].forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t.t)});gl.uniform1i(Z.u.t,0);gl.uniform1i(Z.u.b1,1);gl.uniform1i(Z.u.b2,2);gl.uniform2f(Z.u.sc,W/T.w,H/T.h);gl.uniform1f(Z.u.str,.42+env.night*.33);gl.uniform1f(Z.u.time,time);gl.drawArrays(gl.TRIANGLES,0,3);gl.activeTexture(gl.TEXTURE0);gl.enable(gl.DEPTH_TEST)}}
}
