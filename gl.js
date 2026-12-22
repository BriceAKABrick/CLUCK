// Small WebGL2 renderer: merged meshes, one sun with a shadow map, point lights, procedural surfaces.
// Units: 1 = one floor tile. The camera is a fixed isometric view from +x +z.
const MAT={plain:0,tile:1,asphalt:2,brick:3,grass:4,wood:5,concrete:6,metal:7,glow:8,lamp:10,lab:12,facade:13,plaster:14};
const _c={},hex=h=>_c[h]||(_c[h]=[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2)));

class Mesh{
 constructor(n){this.a=new Float32Array(n*11);this.n=0;this.m=[1,0,0,0,1,0,0,0,1,0,0,0];this.st=[];this.tint=null}
 clear(){this.n=0;this.m=[1,0,0,0,1,0,0,0,1,0,0,0];this.st.length=0}
 push(){this.st.push(this.m.slice());return this}
 pop(){this.m=this.st.pop();return this}
 tr(x,y,z){const m=this.m;m[9]+=m[0]*x+m[3]*y+m[6]*z;m[10]+=m[1]*x+m[4]*y+m[7]*z;m[11]+=m[2]*x+m[5]*y+m[8]*z;return this}
 _r(i,j,a){const m=this.m,c=Math.cos(a),s=Math.sin(a);for(let k=0;k<3;k++){const p=m[i*3+k],q=m[j*3+k];m[i*3+k]=p*c+q*s;m[j*3+k]=q*c-p*s}return this}
 rx(a){return this._r(1,2,a)} ry(a){return this._r(2,0,a)} rz(a){return this._r(0,1,a)}
 sc(s){for(let i=0;i<9;i++)this.m[i]*=s;return this}
 v(x,y,z,a,b,c,col,mt,em,ao){if((this.n+1)*11>this.a.length){const t=new Float32Array(this.a.length*2);t.set(this.a);this.a=t}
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
 flat(x0,z0,x1,z1,y,c,mt=0,em=0){this.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[0,1,0],typeof c==='string'?hex(c):c,mt,em);return this}
}

const VS=`#version 300 es
in vec3 p;in vec3 n;in vec3 c;in vec2 m;uniform mat4 vp,sm;out vec3 wp,wn,col;out vec4 sp;flat out vec2 mt;
void main(){wp=p;wn=n;col=c;mt=m;sp=sm*vec4(p+normalize(n)*.035,1.);gl_Position=vp*vec4(p,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 wp,wn,col;in vec4 sp;flat in vec2 mt;out vec4 o;
uniform sampler2DShadow sh;uniform vec3 sun,sunC,skyC,gndC;uniform float night,grid,shOn;uniform vec3 lp[10];uniform vec4 lc[10];uniform int ln;uniform vec2 res;uniform vec4 bld;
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
 float s=1.;if(shOn>.5){vec3 q=sp.xyz/sp.w*.5+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&q.z<1.){s=0.;for(int i=0;i<9;i++)s+=texture(sh,vec3(q.xy+vec2(i%3-1,i/3-1)*.00055,q.z-.0012));s/=9.;}}
 vec3 V=normalize(vec3(1.,1.12,1.)),H=normalize(V+sun);float d=max(dot(N,sun),0.);
 vec3 L=mix(gndC,skyC,N.y*.5+.5)+sunC*d*s;vec3 S=sunC*s*pow(max(dot(N,H),0.),gl)*spec*step(.001,d);
 for(int i=0;i<ln;i++){vec3 D=lp[i]-wp;float r=length(D);D/=r;float a=max(0.,1.-r/lc[i].w);a*=a;L+=lc[i].rgb*a*(max(dot(N,D),0.)*.8+.2);S+=lc[i].rgb*a*spec*pow(max(dot(N,normalize(V+D)),0.),gl);}
 vec3 r=b*L+S;r=mix(r,b*1.7,clamp(em,0.,1.));
 if(grid>.5&&N.y>.8&&wp.y<.08&&wp.x>bld.x&&wp.x<bld.z&&wp.z>bld.y&&wp.z<bld.w)r=mix(r,vec3(.95),.33*max(ln2(wp.x,.012),ln2(wp.z,.012)));
 r=(r*(2.51*r+.03))/(r*(2.43*r+.59)+.14);float g=dot(r,vec3(.3,.59,.11));r=mix(vec3(g),r,.92);
 vec2 e=gl_FragCoord.xy/res-.5;r*=1.-.32*dot(e,e)*1.6;o=vec4(pow(clamp(r,0.,1.),vec3(1./2.2)),1.);}`;
const VD=`#version 300 es
in vec3 p;uniform mat4 vp;void main(){gl_Position=vp*vec4(p,1.);}`,FD=`#version 300 es
precision mediump float;void main(){}`;

function Renderer(cv){
 const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
 const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}
  ['p','n','c','m'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}return{p,u}};
 const A=prog(VS,FS),D=prog(VD,FD),bufs={},SZ=2048;
 const dt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,dt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SZ,SZ);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
 const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dt,0);gl.drawBuffers([gl.NONE]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 const up=(k,mesh,dyn)=>{let b=bufs[k];if(!b){b=bufs[k]={v:gl.createVertexArray(),b:gl.createBuffer(),cap:0};gl.bindVertexArray(b.v);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);[[0,3,0],[1,3,12],[2,3,24],[3,2,36]].forEach(([i,n,o])=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o)})}
  gl.bindVertexArray(b.v);gl.bindBuffer(gl.ARRAY_BUFFER,b.b);const len=mesh.n*11;if(len>b.cap||!dyn){b.cap=dyn?mesh.a.length:len;gl.bufferData(gl.ARRAY_BUFFER,dyn?mesh.a:mesh.a.subarray(0,len),dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW)}else gl.bufferSubData(gl.ARRAY_BUFFER,0,mesh.a,0,len);b.n=mesh.n};
 const view=(R,U,F,T,hw,hh,far,cy=0)=>{const d=a=>a[0]*T[0]+a[1]*T[1]+a[2]*T[2];return new Float32Array([R[0]/hw,U[0]/hh,F[0]/far,0,R[1]/hw,U[1]/hh,F[1]/far,0,R[2]/hw,U[2]/hh,F[2]/far,0,-d(R)/hw,-d(U)/hh+cy,-d(F)/far,1])};
 const nm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const F=nm([-1,-1.12,-1]),R=nm(cr(F,[0,1,0])),U=cr(R,F);
 const cam={t:[6,0,7],hh:9,cy:0,w:1,h:1,R,U,F};
 return{gl,up,cam,
  // world to css pixels, and css pixels back to the ground
  toScreen(x,y,z){const a=x-cam.t[0],b=y-cam.t[1],c=z-cam.t[2],k=cam.h/2/cam.hh;return[cam.w/2+(R[0]*a+R[2]*c)*k,cam.h/2-cam.cy*cam.h/2-(U[0]*a+U[1]*b+U[2]*c)*k,k]},
  toGround(px,py,y=0){const k=cam.h/2/cam.hh,a=(px-cam.w/2)/k,b=(cam.h/2-cam.cy*cam.h/2-py)/k,t=(y-U[1]*b)/F[1];return[cam.t[0]+R[0]*a+U[0]*b+F[0]*t,cam.t[2]+R[2]*a+U[2]*b+F[2]*t]},
  draw(keys,env,vp){const c=vp||cam,W=vp?vp.pw:cv.width,H=vp?vp.ph:cv.height,s=nm(env.sun),sr=nm(cr(s,[0,1,.01])),su=cr(sr,s),sf=s.map(v=>-v),r=vp?2.4:Math.min(24,c.hh*1.35+3),tx=2*r/SZ,ct=c.t.slice();
   // snap the shadow map to whole texels so shadows don't shimmer while panning
   for(const ax of[sr,su]){const d=ax[0]*ct[0]+ax[1]*ct[1]+ax[2]*ct[2],e=Math.round(d/tx)*tx-d;for(let i=0;i<3;i++)ct[i]+=ax[i]*e}
   const SM=view(sr,su,sf,ct,r,r,40);
   gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SZ,SZ);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(D.p);gl.uniformMatrix4fv(D.u.vp,false,SM);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
   for(const k of keys){const b=bufs[k];if(b&&b.n){gl.bindVertexArray(b.v);gl.drawArrays(gl.TRIANGLES,0,b.n)}}gl.disable(gl.POLYGON_OFFSET_FILL);
   gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);gl.clearColor(...env.bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(A.p);const u=A.u;
   gl.uniformMatrix4fv(u.vp,false,view(R,U,F,c.t,c.hh*W/H,c.hh,60,c.cy||0));gl.uniformMatrix4fv(u.sm,false,SM);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,dt);gl.uniform1i(u.sh,0);gl.uniform1f(u.shOn,1);
   gl.uniform3fv(u.sun,s);gl.uniform3fv(u.sunC,env.sunC);gl.uniform3fv(u.skyC,env.skyC);gl.uniform3fv(u.gndC,env.gndC);gl.uniform1f(u.night,env.night);gl.uniform1f(u.grid,env.grid?1:0);gl.uniform2f(u.res,W,H);gl.uniform4fv(u.bld,env.bld||[0,0,0,0]);
   const n=Math.min(10,env.lights.length);gl.uniform1i(u.ln,n);if(n){gl.uniform3fv(u.lp,env.lights.slice(0,n).flatMap(l=>l.p));gl.uniform4fv(u.lc,env.lights.slice(0,n).flatMap(l=>[...l.c,l.r]))}
   for(const k of keys){const b=bufs[k];if(b&&b.n){gl.bindVertexArray(b.v);gl.drawArrays(gl.TRIANGLES,0,b.n)}}}}
}
