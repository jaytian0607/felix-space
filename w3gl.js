/* Felix space 3D: a small WebGL2 engine written for this game (no library).
   Sculpts smooth models from distance fields, skins them to bones, and draws a round planet
   with shadows, fog, sky and one batch of glowing sprites. Sizes are tuned for iPad Safari. */
(()=>{'use strict';
const TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
/* ---------- vectors ---------- */
const V={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],sc:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len:a=>Math.hypot(a[0],a[1],a[2]),
 norm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t],
 dist:(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),
 flat:(v,u)=>{const d=v[0]*u[0]+v[1]*u[1]+v[2]*u[2];return V.norm([v[0]-u[0]*d,v[1]-u[1]*d,v[2]-u[2]*d])}, /* v made level with the ground */
 any:u=>V.norm(V.cross(Math.abs(u[1])<.9?[0,1,0]:[1,0,0],u)),
 rot:(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),d=V.dot(v,k)*(1-c),x=V.cross(k,v);return[v[0]*c+x[0]*s+k[0]*d,v[1]*c+x[1]*s+k[1]*d,v[2]*c+x[2]*s+k[2]*d]}};
/* ---------- 4x4 matrices, column major ---------- */
const M={id:()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),
 mul:(a,b,o=new Float32Array(16))=>{for(let c=0;c<4;c++){const x=b[c*4],y=b[c*4+1],z=b[c*4+2],w=b[c*4+3];for(let r=0;r<4;r++)o[c*4+r]=a[r]*x+a[4+r]*y+a[8+r]*z+a[12+r]*w}return o},
 persp:(f,a,n,z)=>{const t=1/Math.tan(f/2);return new Float32Array([t/a,0,0,0,0,t,0,0,0,0,(z+n)/(n-z),-1,0,0,2*z*n/(n-z),0])},
 ortho:(s,n,z)=>new Float32Array([1/s,0,0,0,0,1/s,0,0,0,0,-2/(z-n),0,0,0,-(z+n)/(z-n),1]),
 view:(p,f,u)=>{const r=V.norm(V.cross(f,u)),w=V.cross(r,f);return new Float32Array([r[0],w[0],-f[0],0,r[1],w[1],-f[1],0,r[2],w[2],-f[2],0,-V.dot(r,p),-V.dot(w,p),V.dot(f,p),1])},
 basis:(p,f,u,s=1)=>{const r=V.cross(u,f);return new Float32Array([r[0]*s,r[1]*s,r[2]*s,0,u[0]*s,u[1]*s,u[2]*s,0,f[0]*s,f[1]*s,f[2]*s,0,p[0],p[1],p[2],1])},
 /* place, turn (x then y then z order: Y*X*Z) and scale */
 trs:(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,o=new Float32Array(16))=>{const a=Math.cos(rx),b=Math.sin(rx),c=Math.cos(ry),d=Math.sin(ry),e=Math.cos(rz),f=Math.sin(rz);
  o[0]=(c*e+d*b*f)*sx;o[1]=a*f*sx;o[2]=(-d*e+c*b*f)*sx;o[3]=0;o[4]=(-c*f+d*b*e)*sy;o[5]=a*e*sy;o[6]=(d*f+c*b*e)*sy;o[7]=0;o[8]=d*a*sz;o[9]=-b*sz;o[10]=c*a*sz;o[11]=0;o[12]=x;o[13]=y;o[14]=z;o[15]=1;return o},
 pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
 dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]]};
/* ---------- random numbers and noise ---------- */
const rng=s=>{s=(s>>>0)||1;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
function noise3(seed){const R=rng(seed),p=new Uint8Array(512),q=[...Array(256).keys()];for(let i=255;i>0;i--){const j=R()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}for(let i=0;i<512;i++)p[i]=q[i&255];
 const G=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:h===12||h===14?x:z;return((h&1)?-u:u)+((h&2)?-v:v)};
 const n=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);x-=X;y-=Y;z-=Z;const a=X&255,b=Y&255,c=Z&255,u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10),
  A=p[a]+b,AA=p[A&255]+c,AB=p[(A+1)&255]+c,B=p[(a+1)&255]+b,BA=p[B&255]+c,BB=p[(B+1)&255]+c;
  const l0=mix(mix(G(p[AA],x,y,z),G(p[BA],x-1,y,z),u),mix(G(p[AB],x,y-1,z),G(p[BB],x-1,y-1,z),u),v),l1=mix(mix(G(p[AA+1],x,y,z-1),G(p[BA+1],x-1,y,z-1),u),mix(G(p[AB+1],x,y-1,z-1),G(p[BB+1],x-1,y-1,z-1),u),v);return mix(l0,l1,w)};
 n.fbm=(x,y,z,o)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*n(x,y,z);a*=.5;x=x*2.03+11.1;y=y*2.03+5.7;z=z*2.03+7.3}return s};
 n.ridge=(x,y,z,o)=>{let s=0,a=.5,w=1;for(let i=0;i<o;i++){let v=1-Math.abs(n(x,y,z));v*=v*w;w=clamp(v*1.6,0,1);s+=a*v;a*=.5;x=x*2.07+3.1;y=y*2.07+9.2;z=z*2.07+1.7}return s};
 return n}
/* ---------- mesh builder: 32 bytes a vertex ---------- */
/* pos 3f | normal 4i8 | colour+glow 4u8 | rough,metal,shade,extra 4u8 | bone index 4u8 | bone weight 4u8 */
const hex=h=>typeof h==='string'?[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]:h;
class MB{
 constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.b=[];this.w=[];this.i=[];this.st={c:[1,1,1],g:0,r:.7,k:0,x:0,b:0};this.T=null}
 set(o){Object.assign(this.st,o);if(o.c)this.st.c=hex(o.c);return this}
 at(...a){this.T=a.length===1?a[0]:a.length?M.trs(...a):null;return this}
 get count(){return this.p.length/3}
 v(p,n,o){const T=this.T,s=this.st;if(T){p=M.pt(T,p);const a=[T[0],T[1],T[2]],b=[T[4],T[5],T[6]],c=[T[8],T[9],T[10]];const la=V.dot(a,a),lb=V.dot(b,b),lc=V.dot(c,c);n=V.norm([a[0]*n[0]/la+b[0]*n[1]/lb+c[0]*n[2]/lc,a[1]*n[0]/la+b[1]*n[1]/lb+c[1]*n[2]/lc,a[2]*n[0]/la+b[2]*n[1]/lb+c[2]*n[2]/lc])}
  const c=o&&o.c||s.c;this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(c[0],c[1],c[2],o&&o.g!=null?o.g:s.g);this.m.push(o&&o.r!=null?o.r:s.r,o&&o.k!=null?o.k:s.k,o&&o.ao!=null?o.ao:1,o&&o.x!=null?o.x:s.x);this.b.push(s.b,0,0,0);this.w.push(1,0,0,0);return this.count-1}
 tri(a,b,c){this.i.push(a,b,c);return this}
 quad(a,b,c,d){this.i.push(a,b,c,a,c,d);return this}
 grid(nu,nv,f,flip){const s=this.count;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=f(i/nu,j/nv);this.v(q[0],q[1],q[2])}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=s+j*(nu+1)+i,b=a+1,c=a+nu+2,d=a+nu+1;flip?this.quad(a,d,c,b):this.quad(a,b,c,d)}return this}
 ball(r=1,nu=16,nv=10,t0=0,t1=Math.PI,col){if(this.q){nu=Math.max(6,Math.round(nu*this.q));nv=Math.max(4,Math.round(nv*this.q))}return this.grid(nu,nv,(u,v)=>{const a=u*TAU,t=mix(t0,t1,v),s=Math.sin(t),n=[Math.cos(a)*s,Math.cos(t),-Math.sin(a)*s];return[V.sc(n,r),n,col&&col(n)]},true)}
 /* spin an outline [[radius,y],...] around the y axis */
 lathe(pts,nu=18,col){const nv=pts.length-1;return this.grid(nu,nv,(u,v)=>{const j=Math.round(v*nv),a=u*TAU,p=pts[j],q0=pts[Math.max(0,j-1)],q1=pts[Math.min(nv,j+1)];let nx=q1[1]-q0[1],ny=-(q1[0]-q0[0]);const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;return[[Math.cos(a)*p[0],p[1],-Math.sin(a)*p[0]],[Math.cos(a)*nx,ny,-Math.sin(a)*nx],col&&col(j)]})}
 cyl(r0,r1,h,nu=14){const e=Math.min(r0,r1,h)*.12;return this.lathe([[0,0],[Math.max(0,r0-e),0],[Math.max(0,r0-e),0],[r0,e],[r1,h-e],[Math.max(0,r1-e),h],[Math.max(0,r1-e),h],[0,h]],nu)}
 cone(r,h,nu=10,bend=0){const s=this.count,nv=5;this.grid(nu,nv,(u,v)=>{const a=u*TAU,q=r*(1-v)*(1+.25*Math.sin(v*3)),y=h*v,z=bend*v*v;return[[Math.cos(a)*q,y,-Math.sin(a)*q+z],V.norm([Math.cos(a),r/h,-Math.sin(a)])]});return this}
 ring(R,r,nu=20,nv=8){return this.grid(nu,nv,(u,v)=>{const a=u*TAU,b=v*TAU,n=[Math.cos(a)*Math.cos(b),Math.sin(b),-Math.sin(a)*Math.cos(b)];return[[Math.cos(a)*R+n[0]*r,n[1]*r,-Math.sin(a)*R+n[2]*r],n]})}
 /* box with soft edges */
 box(x,y,z,e=.08){const E=Math.min(e,x/2,y/2,z/2),h=[x/2-E,y/2-E,z/2-E];const F=[[0,1,2],[1,2,0],[2,0,1]];for(const[a,b,c]of F)for(const s of[1,-1])this.grid(3,3,(u,v)=>{const k=[-1,-1,1,1],o=[0,1,0,1],iu=Math.round(u*3),iv=Math.round(v*3),p=[0,0,0],n=[0,0,0];const du=iu===0?-1:iu===3?1:0,dv=iv===0?-1:iv===3?1:0;n[a]=du*.7;n[b]=dv*.7;n[c]=s;const N=V.norm(n);
   p[a]=k[iu]*h[a]+(du?du*E*.7:0);p[b]=k[iv]*h[b]+(dv?dv*E*.7:0);p[c]=s*(h[c]+E*((du||dv)?.7:1));return[p,(du||dv)?N:(q=>{q[c]=s;return q})([0,0,0])]},s<0);return this}
 /* a flat shape with thickness: points in x,y going round anticlockwise */
 plate(pts,t,e=.3){const n=pts.length,cx=pts.reduce((a,p)=>a+p[0],0)/n,cy=pts.reduce((a,p)=>a+p[1],0)/n;for(const s of[1,-1]){const m=this.v([cx,cy,s*t/2],[0,0,s]),o=this.count;for(const p of pts)this.v([mix(p[0],cx,e*.35),mix(p[1],cy,e*.35),s*t/2],[0,0,s]);for(let i=0;i<n;i++)s>0?this.tri(m,o+i,o+(i+1)%n):this.tri(m,o+(i+1)%n,o+i);
   const q=this.count;for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[(i+1)%n];let N=V.norm([b[1]-a[1],-(b[0]-a[0]),s*.6]);this.v([mix(pts[i][0],cx,e*.35),mix(pts[i][1],cy,e*.35),s*t/2],V.norm([N[0]*.5,N[1]*.5,s]));this.v([pts[i][0],pts[i][1],0],V.norm([N[0],N[1],0]))}for(let i=0;i<n;i++){const j=(i+1)%n,a=q+i*2,b=q+j*2;s>0?this.quad(a,a+1,b+1,b):this.quad(a,b,b+1,a+1)}}return this}
 /* tube through points, radius per point */
 tube(P,R,nu=8){const n=P.length-1;let ref=null;return this.grid(nu,n,(u,v)=>{const j=Math.round(v*n),t=V.norm(V.sub(P[Math.min(n,j+1)],P[Math.max(0,j-1)]));let a=ref=ref&&u>0?ref:V.flat(ref||V.any(t),t);const b=V.cross(t,a),q=u*TAU,N=V.add(V.sc(a,Math.cos(q)),V.sc(b,Math.sin(q)));return[V.mad(P[j],N,R[j]!=null?R[j]:R[0]),N]})}
 /* lumpy stone */
 rock(r,seed,o={}){const N=noise3(seed),f=o.f||1.1,a=o.a||.45,q=o.q||3,s=this.count,h=t=>{let d=1+a*N.fbm(t[0]*f+5,t[1]*f,t[2]*f,3)*1.6;if(o.cut)for(const k of o.cut)d=Math.min(d,k[3]/Math.max(.2,V.dot(t,k)));return d};
  for(let F=0;F<6;F++)this.grid(q*4,q*4,(u,v)=>{const t=face(F,u*2-1,v*2-1),e=.03,A=V.any(t),B=V.cross(t,A),p=t0=>V.sc(t0,h(t0)*r),p0=p(t),p1=p(V.norm(V.mad(t,A,e))),p2=p(V.norm(V.mad(t,B,e))),n=V.norm(V.cross(V.sub(p1,p0),V.sub(p2,p0))),sh=h(t);const y=o.sy||1;return[[p0[0],p0[1]*y,p0[2]],V.norm([n[0],n[1]/y,n[2]]),{ao:clamp(.45+(sh-.75)*1.3,.4,1)*(t[1]<-.2?.7:1),c:o.col?o.col(t,sh):null}]});return this}
 /* six sided crystal pointing up */
 gem(r,h,o={}){const n=o.n||6,b=o.base||0,t=o.tip||.28,s=this.st;for(let i=0;i<n;i++){const a=i/n*TAU,c=(i+1)/n*TAU,m=(a+c)/2,N=[Math.cos(m),.05,Math.sin(m)],w=(i%2?1:.86),P=(q,R,y)=>[Math.cos(q)*R,y,Math.sin(q)*R],C={c:V.sc(s.c,w)},k=this.count;
   this.v(P(a,r*.82,b),N,{c:V.sc(s.c,w*.75)});this.v(P(c,r*.82,b),N,{c:V.sc(s.c,w*.75)});this.v(P(c,r,h*(1-t)),N,C);this.v(P(a,r,h*(1-t)),N,C);this.quad(k,k+3,k+2,k+1);const N2=V.norm([Math.cos(m),r/(h*t)*.9,Math.sin(m)]),D={c:V.sc(s.c,Math.min(1.25,w*1.2)).map(v=>Math.min(1,v))};this.v(P(a,r,h*(1-t)),N2,D);this.v(P(c,r,h*(1-t)),N2,D);this.v([0,h,0],N2,D);this.tri(k+4,k+6,k+5)}return this}
 add(o){const s=this.count;for(let i=0;i<o.count;i++){const T=this.T;let p=[o.p[i*3],o.p[i*3+1],o.p[i*3+2]],n=[o.n[i*3],o.n[i*3+1],o.n[i*3+2]];if(T){p=M.pt(T,p);n=V.norm(M.dir(T,n))}this.p.push(...p);this.n.push(...n);for(let k=0;k<4;k++){this.c.push(o.c[i*4+k]);this.m.push(o.m[i*4+k]);this.b.push(o.b[i*4+k]);this.w.push(o.w[i*4+k])}}for(const q of o.i)this.i.push(q+s);return this}
 pack(){const n=this.count,buf=new ArrayBuffer(n*32),f=new Float32Array(buf),i8=new Int8Array(buf),u8=new Uint8Array(buf);let rad=0;for(let i=0;i<n;i++){const o=i*32;for(let k=0;k<3;k++){f[i*8+k]=this.p[i*3+k];i8[o+12+k]=Math.round(clamp(this.n[i*3+k],-1,1)*127)}rad=Math.max(rad,Math.hypot(this.p[i*3],this.p[i*3+1],this.p[i*3+2]));
   for(let k=0;k<4;k++){u8[o+16+k]=clamp(this.c[i*4+k],0,1)*255;u8[o+20+k]=clamp(this.m[i*4+k],0,1)*255;u8[o+24+k]=this.b[i*4+k];u8[o+28+k]=Math.round(this.w[i*4+k]*255)}}
  return{buf,idx:n>65535?new Uint32Array(this.i):new Uint16Array(this.i),rad,n}}}
/* a point on one of the six faces of a cube pushed out to a ball, nearly even spacing */
const Q4=Math.PI/4;
function face(F,u,v){const a=Math.tan(u*Q4),b=Math.tan(v*Q4),l=1/Math.sqrt(1+a*a+b*b);switch(F){case 0:return[l,b*l,-a*l];case 1:return[-l,b*l,a*l];case 2:return[a*l,l,-b*l];case 3:return[a*l,-l,b*l];case 4:return[a*l,b*l,l];default:return[-a*l,b*l,-l]}}
function unface(d){const x=Math.abs(d[0]),y=Math.abs(d[1]),z=Math.abs(d[2]);let F,a,b;if(x>=y&&x>=z){if(d[0]>0){F=0;a=-d[2]/x;b=d[1]/x}else{F=1;a=d[2]/x;b=d[1]/x}}else if(y>=z){if(d[1]>0){F=2;a=d[0]/y;b=-d[2]/y}else{F=3;a=d[0]/y;b=d[2]/y}}else if(d[2]>0){F=4;a=d[0]/z;b=d[1]/z}else{F=5;a=-d[0]/z;b=d[1]/z}return[F,Math.atan(a)/Q4,Math.atan(b)/Q4]}
/* ---------- sculpting: soft shapes melted together, then turned into a skinned mesh ---------- */
/* shape: {t:'c' capsule a,b,r,q | 'e' ellipsoid a,r[3] | 'b' box a,r[3],e, k softness, b bone, c colour, cut:1 carve} ; m:1 mirrors to -x with bone mb */
function sculpt(mb,shapes,o){const s=o.cell,P=[];for(const q of shapes){const z={k:.08,b:0,c:[1,1,1],ro:.7,me:0,g:0,...q,c:hex(q.c||[1,1,1]),sk:q.c&&q.c.sk?1:0};if(z.t==='e'&&typeof z.r==='number')z.r=[z.r,z.r,z.r];P.push(z);if(q.m)P.push({...z,a:[-z.a[0],z.a[1],z.a[2]],z:z.z?[-z.z[0],z.z[1],z.z[2]]:0,b:q.mb!=null?q.mb:z.b,rx:z.rx,rz:z.rz?-z.rz:0})}
 for(const p of P){if(p.t==='c'){p.ba=V.sub(p.z,p.a);p.bb=V.dot(p.ba,p.ba)||1e-6;if(p.q==null)p.q=p.r}if(p.rx||p.rz){p.cx=Math.cos(p.rx||0);p.sx=Math.sin(p.rx||0);p.cz=Math.cos(p.rz||0);p.sz=Math.sin(p.rz||0)}}
 const one=(p,x,y,z)=>{if(p.t==='c'){const A=p.a,B=p.ba,X=x-A[0],Y=y-A[1],Z=z-A[2],h=clamp((X*B[0]+Y*B[1]+Z*B[2])/p.bb,0,1),e=X-B[0]*h,f=Y-B[1]*h,g=Z-B[2]*h;return Math.sqrt(e*e+f*f+g*g)-(p.r+(p.q-p.r)*h)}
  let X=x-p.a[0],Y=y-p.a[1],Z=z-p.a[2];if(p.cx!=null){const X1=X*p.cz+Y*p.sz,Y1=-X*p.sz+Y*p.cz;X=X1;Y=Y1*p.cx+Z*p.sx;Z=-Y1*p.sx+Z*p.cx}
  if(p.t==='e'){const r=p.r,a=X/r[0],b=Y/r[1],c=Z/r[2],k0=Math.sqrt(a*a+b*b+c*c),d=a/r[0],e=b/r[1],f=c/r[2],k1=Math.sqrt(d*d+e*e+f*f);return k1>1e-6?k0*(k0-1)/k1:-Math.min(r[0],r[1],r[2])}
  const e=p.e||.05,qx=Math.abs(X)-p.r[0]+e,qy=Math.abs(Y)-p.r[1]+e,qz=Math.abs(Z)-p.r[2]+e;return Math.hypot(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-e};
 const disp=o.disp;
 const D=(x,y,z)=>{let d=1e3;for(let i=0;i<P.length;i++){const p=P[i],e=one(p,x,y,z),k=p.k;if(p.cut){const h=Math.max(k-Math.abs(-e-d),0)/k;d=Math.max(d,-e)+h*h*k*.25}else{const h=k>0?Math.max(k-Math.abs(e-d),0)/k:0;d=Math.min(d,e)-h*h*k*.25}}return disp?d+disp(x,y,z):d};
 const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of P)if(!p.cut)for(const e of p.t==='c'?[[p.a,p.r],[p.z,p.q]]:[[p.a,Math.max(...p.r)]])for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],e[0][i]-e[1]);hi[i]=Math.max(hi[i],e[0][i]+e[1])}
 const pad=s*2.2;for(let i=0;i<3;i++){lo[i]-=pad;hi[i]+=pad}const n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/s)+1),[nx,ny,nz]=n,fl=new Float32Array(nx*ny*nz),B=5,id=(i,j,k)=>i+nx*(j+ny*k);
 for(let k=0;k<nz;k+=B)for(let j=0;j<ny;j+=B)for(let i=0;i<nx;i+=B){const h=(B-1)/2,c=D(lo[0]+(i+h)*s,lo[1]+(j+h)*s,lo[2]+(k+h)*s),far=Math.abs(c)>s*(B*.9+1.5)*1.25,I=Math.min(nx,i+B),J=Math.min(ny,j+B),K=Math.min(nz,k+B);for(let c3=k;c3<K;c3++)for(let b=j;b<J;b++)for(let a=i;a<I;a++)fl[id(a,b,c3)]=far?c:D(lo[0]+a*s,lo[1]+b*s,lo[2]+c3*s)}
 const map=new Int32Array(nx*ny*nz).fill(-1),pos=[];const C=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],Ed=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],g=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){g[c]=fl[id(i+C[c][0],j+C[c][1],k+C[c][2])];if(g[c]<0)m|=1<<c}if(m===0||m===255)continue;let x=0,y=0,z=0,q=0;for(const[a,b]of Ed)if((g[a]<0)!==(g[b]<0)){const t=g[a]/(g[a]-g[b]);x+=mix(C[a][0],C[b][0],t);y+=mix(C[a][1],C[b][1],t);z+=mix(C[a][2],C[b][2],t);q++}map[id(i,j,k)]=pos.length;pos.push([lo[0]+(i+x/q)*s,lo[1]+(j+y/q)*s,lo[2]+(k+z/q)*s])}
 const base=mb.count,e=s*.35,bones=o.bones||1,kb=o.kb||.09,ds=new Float32Array(P.length),bw=new Float32Array(bones);
 const grad=(x,y,z)=>{const a=D(x+e,y-e,z-e),b=D(x-e,y-e,z+e),c=D(x-e,y+e,z-e),d=D(x+e,y+e,z+e);return V.norm([a-b-c+d,-a-b+c+d,-a+b-c+d])};
 for(const p of pos){let N=grad(...p);const d0=D(...p);for(let i=0;i<3;i++)p[i]-=N[i]*clamp(d0,-s,s);N=grad(...p);
  let dm=1e9;for(let i=0;i<P.length;i++){ds[i]=P[i].cut?1e3:one(P[i],p[0],p[1],p[2]);if(ds[i]<dm)dm=ds[i]}
  bw.fill(0);let cr=0,cg=0,cb=0,cw=0,ro=0,me=0,gl=0,sk=0;for(let i=0;i<P.length;i++){const q=P[i];if(q.cut)continue;const r=ds[i]-dm,w=Math.exp(-r/kb*2.2);bw[q.b]+=w;const c=Math.exp(-r/((q.k||.02)*.12+.004));if(!q.sk){cr+=q.c[0]*c;cg+=q.c[1]*c;cb+=q.c[2]*c}ro+=q.ro*c;me+=q.me*c;gl+=q.g*c;cw+=c;if(q.sk)sk+=c}
  const sw=Math.max(1e-6,cw-sk),col=sk>0?[cr/sw,cg/sw,cb/sw]:[cr/cw,cg/cw,cb/cw],o2={sk:sk/cw,r:ro/cw,k:me/cw,g:gl/cw,x:0};const A=o.ao||.12;let ao=clamp(D(p[0]+N[0]*A,p[1]+N[1]*A,p[2]+N[2]*A)/A,0,1)*.55+clamp(D(p[0]+N[0]*A*2.6,p[1]+N[1]*A*2.6,p[2]+N[2]*A*2.6)/(A*2.6),0,1)*.45;
  let top=[];for(let i=0;i<bones;i++)if(bw[i]>.004)top.push([bw[i],i]);top.sort((a,b)=>b[0]-a[0]);top=top.slice(0,4);const ts=top.reduce((a,t)=>a+t[0],0)||1;
  if(o.paint)o.paint(p,N,col,o2,top[0]?top[0][1]:0);
  mb.p.push(p[0],p[1],p[2]);mb.n.push(N[0],N[1],N[2]);mb.c.push(col[0],col[1],col[2],o2.g);mb.m.push(o2.r,o2.k,mix(.35,1,ao),o2.x);let left=255;for(let i=0;i<4;i++){mb.b.push(top[i]?top[i][1]:0);const w=i===3||!top[i+1]?(top[i]?left:0):Math.round(top[i][0]/ts*255);left-=w;mb.w.push(w/255)}}
 const Q=(a,b,c,d,f)=>{if(a<0||b<0||c<0||d<0)return;a+=base;b+=base;c+=base;d+=base;f?mb.i.push(a,b,c,a,c,d):mb.i.push(a,c,b,a,d,c)};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const a=fl[id(i,j,k)]<0;if(a!==(fl[id(i+1,j,k)]<0))Q(map[id(i,j-1,k-1)],map[id(i,j,k-1)],map[id(i,j,k)],map[id(i,j-1,k)],a);if(a!==(fl[id(i,j+1,k)]<0))Q(map[id(i-1,j,k-1)],map[id(i-1,j,k)],map[id(i,j,k)],map[id(i,j,k-1)],a);if(a!==(fl[id(i,j,k+1)]<0))Q(map[id(i-1,j-1,k)],map[id(i,j-1,k)],map[id(i,j,k)],map[id(i-1,j,k)],a)}
 return mb}
/* ---------- bones ---------- */
class Rig{constructor(b){this.b=b;this.n=b.length;this.p=b.map(q=>q.p?b.findIndex(z=>z.n===q.p):-1);this.ix={};b.forEach((q,i)=>this.ix[q.n]=i);this.out=new Float32Array(this.n*16);this.w=b.map(()=>new Float32Array(16));this.reset()}
 reset(){this.r=this.b.map(()=>[0,0,0]);this.t=this.b.map(()=>[0,0,0]);this.s=this.b.map(()=>1)}
 zero(){for(let i=0;i<this.n;i++){const r=this.r[i],t=this.t[i];r[0]=r[1]=r[2]=t[0]=t[1]=t[2]=0}}
 rot(n,x,y=0,z=0){const i=this.ix[n];if(i==null)return;const r=this.r[i];r[0]+=x;r[1]+=y;r[2]+=z}
 mov(n,x,y,z){const i=this.ix[n];if(i==null)return;const r=this.t[i];r[0]+=x;r[1]+=y;r[2]+=z}
 solve(m){const l=Rig.t;for(let i=0;i<this.n;i++){const b=this.b[i],p=this.p[i],q=p<0?[0,0,0]:this.b[p].at,r=this.r[i],t=this.t[i];M.trs(b.at[0]-q[0]+t[0],b.at[1]-q[1]+t[1],b.at[2]-q[2]+t[2],r[0],r[1],r[2],this.s[i],this.s[i],this.s[i],l);M.mul(p<0?m:this.w[p],l,this.w[i])}
  for(let i=0;i<this.n;i++){const w=this.w[i],a=this.b[i].at,o=i*16;for(let k=0;k<12;k++)this.out[o+k]=w[k];for(let k=0;k<3;k++)this.out[o+12+k]=w[12+k]-w[k]*a[0]-w[4+k]*a[1]-w[8+k]*a[2];this.out[o+15]=1}return this.out}
 /* where a rest-pose point is now */
 at(n,p){const i=this.ix[n],b=this.b[i].at;return M.pt(this.w[i],[p[0]-b[0],p[1]-b[1],p[2]-b[2]])}
 mat(n,p){const i=this.ix[n],b=this.b[i].at;return M.mul(this.w[i],M.trs(p[0]-b[0],p[1]-b[1],p[2]-b[2],p[3]||0,p[4]||0,p[5]||0,p[6]||1))}}
Rig.t=new Float32Array(16);
/* ---------- shaders ---------- */
const GLOB=`layout(std140) uniform G{mat4 VP;mat4 SM;vec4 cam;vec4 sun;vec4 sunC;vec4 skyC;vec4 gndC;vec4 fogC;vec4 misc;vec4 rimC;vec4 ptl;vec4 ptlC;};\n`;
/* cam.w time | sun.w sun size | sunC.w shadow strength | skyC.w up mode | fogC.w density | misc exposure,wind,gas,wet | rimC.w sparkle | ptl point light xyz + 1/radius | ptlC rgb */
const VS=`layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec4 aC;layout(location=3) in vec4 aM;layout(location=4) in vec4 aB;layout(location=5) in vec4 aW;layout(location=6) in vec4 i0;layout(location=7) in vec4 i1;layout(location=8) in vec4 i2;layout(location=9) in vec4 iT;
out vec3 vP;out vec3 vN;out vec4 vC;out vec4 vM;out vec4 vT;out vec3 vS;out vec3 vO;
#ifdef SKIN
uniform mat4 uB[26];uniform vec4 uT;
#endif
void main(){vec4 p=vec4(aP,1.);vec3 n=aN;vO=aP;
#ifdef SKIN
 ivec4 b=ivec4(aB+.5);mat4 m=uB[b.x]*aW.x+uB[b.y]*aW.y+uB[b.z]*aW.z+uB[b.w]*aW.w;p=m*p;p/=p.w;n=mat3(m)*n;vT=uT;
#endif
#ifdef INST
 mat4 m=transpose(mat4(i0,i1,i2,vec4(0,0,0,1)));p=m*p;n=mat3(m)*n;vT=iT;

#if !defined(BLK)&&!defined(GLASS)
 if(aM.a>.01){vec3 u=normalize(p.xyz);float s=sin(cam.w*1.7+dot(p.xyz,vec3(.31,.17,.23)))+.5*sin(cam.w*3.1+dot(p.xyz,vec3(.9,.7,.8)));vec3 w=normalize(cross(u,vec3(.3,.8,.5)));p.xyz+=w*s*aM.a*.16*misc.y;}
#endif
#endif
#ifdef LAND
 vT=vec4(0);
 if(misc.z>.5){vec3 u=normalize(p.xyz);p.xyz+=u*(sin(cam.w*.6+dot(p.xyz,vec3(.13,.21,.17)))*.18);}
#endif
 vP=p.xyz;vN=n;vC=aC;vM=aM;vec4 s=SM*p;vS=s.xyz*.5+.5;
#ifdef DEPTH
 gl_Position=s;
#else
 gl_Position=VP*p;
#endif
}`;
const LIGHT=`
vec3 tone(vec3 c){c*=misc.x;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);float lu=dot(c,vec3(.25,.65,.1));c=max(mix(vec3(lu),c,mix(1.28,1.,smoothstep(.7,.97,lu))),0.);return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 fogIt(vec3 c,vec3 P){vec3 d=P-cam.xyz;float l=length(d);d/=l;float f=1.-exp(-pow(l*fogC.w,1.35));vec3 fc=fogC.rgb+sunC.rgb*.22*pow(max(dot(d,sun.xyz),0.),6.)*step(.0001,fogC.w);return mix(c,fc,f);}
`;
const FS=`precision highp float;precision highp sampler2D;in vec3 vP;in vec3 vN;in vec4 vC;in vec4 vM;in vec4 vT;in vec3 vS;in vec3 vO;out vec4 o;uniform sampler2D uS;uniform sampler2D uN;
#ifdef TEX
uniform sampler2D uF;
#endif
uniform float uA;
${LIGHT}
float shade(vec3 s,float nl){if(sunC.w<.01)return 1.;vec2 e=abs(s.xy-.5);float edge=smoothstep(.5,.42,max(e.x,e.y));if(edge<=0.||s.z>1.)return 1.;float z=s.z-.0012-.003*(1.-nl);/* compared by hand: hardware compare is not there on every iPad */vec2 q=s.xy*1024.-.5;ivec2 i=ivec2(floor(q+.5));vec2 f=q+.5-floor(q+.5);vec3 wx=vec3(1.-f.x,1.,f.x),wy=vec3(1.-f.y,1.,f.y);float a=0.;for(int y=0;y<3;y++)for(int x=0;x<3;x++)a+=wx[x]*wy[y]*step(z,dot(texelFetch(uS,i+ivec2(x,y)-1,0).rgb,vec3(1.,1./255.,1./65025.)));return mix(1.,a*.25,edge*sunC.w);}
void main(){vec3 N=normalize(vN),U=mix(normalize(vP),vec3(0,1,0),skyC.w),E=normalize(cam.xyz-vP);vec3 al=vC.rgb*vC.rgb;float ro=clamp(vM.r,.08,1.),me=vM.g,ao=vM.b,gl=vC.a;
#ifdef LAND
 vec3 w=pow(abs(U),vec3(4.));w/=w.x+w.y+w.z;float dist=length(cam.xyz-vP);
 if(misc.z>.5){ /* cloud tops: streams that flow around the planet */
  float t=cam.w*.012;vec3 q=vP*.028;q.xz=mat2(cos(t),-sin(t),sin(t),cos(t))*q.xz;vec4 a=texture(uN,vec2(atan(q.x,q.z)*1.1+t*2.,q.y*1.4));
  vec4 b=texture(uN,vP.xz*.021+a.xy*.12+t),c=texture(uN,vP.zy*.027-a.yx*.1-t),d=texture(uN,vP.xy*.06+b.xy*.1);float k=mix(b.r,c.r,w.x),h=k*.65+d.r*.35;
  al*=mix(.62,1.32,smoothstep(.25,.75,h));al=mix(al,vec3(1.),smoothstep(.62,.9,h)*.28);N=normalize(N+(b.b-.5)*vec3(.7,.1,.3)+(c.a-.5)*vec3(.2,.1,.7));ro=1.;ao=mix(.7,1.,smoothstep(.2,.6,h));
 }else{
  float s1=.11,s2=.47;vec4 A=texture(uN,vP.zy*s1)*w.x+texture(uN,vP.xz*s1)*w.y+texture(uN,vP.xy*s1)*w.z;float nf=smoothstep(46.,8.,dist);vec4 B=vec4(.5);if(nf>0.)B=texture(uN,vP.zy*s2)*w.x+texture(uN,vP.xz*s2)*w.y+texture(uN,vP.xy*s2)*w.z;
  B=mix(vec4(.5),B,nf);float k=A.r*.6+B.r*.4;al*=mix(.62,1.38,k);vec3 T=normalize(cross(U,vec3(.31,.9,.29))),Y=cross(U,T);vec2 g=(A.ba-.5)*1.1+(B.ba-.5)*1.5*nf;
  if(vM.a>.02){float r=dot(vP,normalize(vec3(.6,.35,.72)))*2.6+A.r*5.;float q=sin(r);g+=vec2(q,cos(r)*.4)*.42*vM.a*nf;al*=1.+q*.07*vM.a*nf;}
  N=normalize(N-T*g.x*(1.-vM.g*.5)-Y*g.y*(1.-vM.g*.5));
  float sp=vM.g*rimC.w;if(sp>.02){vec3 z=floor(vP*9.);float h=fract(sin(dot(z,vec3(12.98,78.2,37.7)))*43758.5);float tw=step(.985,h)*pow(max(0.,sin(h*900.+dot(E,vec3(40.,30.,50.)))),8.);gl+=0.;al+=tw*sp*2.*nf;}
  me=0.;
 }
#endif
#ifdef BLK
 /* toy blocks: every material is a little pattern worked out here */
 vec3 ex=vec3(0.);{int id=int(vM.a*20.+.5);vec3 ln=abs(normalize(cross(dFdx(vO),dFdy(vO))));vec2 uv=ln.y>ln.x&&ln.y>ln.z?vO.xz:ln.x>ln.z?vO.zy:vO.xy;
  if(id>0){vec4 n=texture(uN,uv*.17),n2=texture(uN,uv*.55+.3);
   if(id==1){float g=texture(uN,vec2(uv.x*.07,uv.y*.8)).r,k=abs(fract(uv.y*2.)-.5);al*=.62+.72*g;al*=1.-.45*smoothstep(.44,.49,k);}
   else if(id==2){float y=uv.y*4.,w=floor(y);vec2 b=fract(vec2(uv.x*2.+.5*mod(w,2.),y));float h=fract(sin(dot(floor(vec2(uv.x*2.+.5*mod(w,2.),y)),vec2(12.9,78.2)))*43758.5);float e=min(min(b.x,1.-b.x)*2.,min(b.y,1.-b.y));al=mix(vec3(.62,.56,.5),al*(.75+.5*h),smoothstep(.05,.11,e));}
   else if(id==3){al*=.6+.75*(n.r*.55+n2.r*.45);al*=1.-.35*smoothstep(.09,.03,n.g);}
   else if(id==4){al=mix(al,vec3(.92,.98,1.),smoothstep(.48,.66,n.r)*.7);}
   else if(id==7){al*=.9+.2*n.r;}
   else if(id==8){al*=.45+1.05*smoothstep(.05,.3,n2.g);al=mix(al,al*vec3(1.35,1.15,.6),step(.6,n.r)*.6);}
   else if(id==9){float s=smoothstep(.46,.54,abs(fract((uv.x+uv.y))-.5)*2.);al=mix(al,vec3(1.,.97,.97),s);}
   else if(id==10){float s=abs(fract(uv.x*1.3+uv.y*.9+n.r)-.5);al*=.8+.7*s;ex=al*(.35+.5*smoothstep(.35,.5,s));}
   else if(id==11){float k=smoothstep(.055,.012,abs(n.r-.5));al=mix(al*(.6+.8*n2.r),vec3(1.,.2,.01),k);ex=vec3(2.6,.7,.08)*k;}
   else if(id==12){float h=smoothstep(.16,.24,n2.g);al*=mix(.5,1.,h);}}}
#endif
#ifdef TEX
 vec2 uv=vec2(vO.x/.5+.5,.5-vO.y/.5);vec2 q=vec2(vO.x/.235,vO.y/.25);vec4 f=texture(uF,uv);float k=smoothstep(1.,.86,length(q));al=mix(al,f.rgb*f.rgb,k);ro=.75;
#endif
 float nl=dot(N,sun.xyz),sh=nl>-.2?shade(vS,max(nl,0.)):1.;float df=clamp(nl*.92+.08,0.,1.)*sh;
#ifdef SOFT
 df=clamp(nl*.6+.4,0.,1.)*mix(sh,1.,.3);
#endif
 float ud=dot(N,U)*.5+.5;vec3 am=mix(gndC.rgb,skyC.rgb,ud)*ao;vec3 H=normalize(sun.xyz+E);float nh=max(dot(N,H),0.),nv=max(dot(N,E),0.),a2=ro*ro*ro*ro,dd=nh*nh*(a2-1.)+1.;float sp=a2/(3.14*dd*dd)*.25*max(nl,0.)*sh;vec3 F0=mix(vec3(.04),al,me);float fr=pow(1.-nv,5.);
 vec3 c=al*(1.-me*.8)*(df*sunC.rgb+am);c+=F0*min(sp,6.)*sunC.rgb*ao;vec3 R=reflect(-E,N);float ru=dot(R,U)*.5+.5;vec3 env=mix(gndC.rgb*.7,skyC.rgb*1.5,smoothstep(.35,.75,ru));c+=(F0+(1.-F0)*fr*(1.-ro))*env*mix(1.,.25,ro)*ao*(1.+me);
 if(ptl.w>0.){vec3 pl=ptl.xyz-vP;float pd=length(pl)*ptl.w;if(pd<1.){float k=(1.-pd);c+=al*ptlC.rgb*k*k*(max(dot(N,normalize(pl)),0.)*.8+.2);}}
#ifndef LAND
 c+=rimC.rgb*pow(1.-nv,3.)*(.35+.65*ud)*ao*(1.-min(1.,vM.a*7.));
#endif
 c+=vC.rgb*vC.rgb*gl*3.;
#ifdef BLK
 c+=ex;
#endif
 c=mix(c,vT.rgb,vT.a);
#ifdef GLASS
 float al2=clamp(.1+fr*.75+sp*.6,0.,1.)*uA;o=vec4(tone(fogIt(c*.35+env*fr+sunC.rgb*sp,vP)),al2);
#else
 c=fogIt(c,vP);o=vec4(tone(c),uA);
#endif
}`;
/* water, lava and other seas */
const FSEA=`precision highp float;in vec3 vP;in vec3 vN;in vec4 vC;in vec4 vM;in vec4 vT;in vec3 vS;in vec3 vO;out vec4 o;uniform sampler2D uN;uniform vec4 uC0;uniform vec4 uC1;uniform float uLava;
${LIGHT}
void main(){vec3 U=normalize(vP),E=normalize(cam.xyz-vP),w=pow(abs(U),vec3(4.));w/=w.x+w.y+w.z;float t=cam.w*.02;float dp=vC.a*4.; /* depth in units */
 vec4 A=texture(uN,vP.zy*.09+t)*w.x+texture(uN,vP.xz*.09+t)*w.y+texture(uN,vP.xy*.09-t)*w.z,B=texture(uN,vP.zy*.21-t*1.7)*w.x+texture(uN,vP.xz*.21-t*1.7)*w.y+texture(uN,vP.xy*.21+t*1.7)*w.z;
 if(uLava>.5){float k=smoothstep(.3,.72,A.r*.6+B.r*.4+.06*sin(cam.w*.8+A.g*9.));vec3 c=mix(uC1.rgb*3.4,uC0.rgb*.25,k);c+=uC1.rgb*2.*smoothstep(.5,0.,dp);o=vec4(tone(fogIt(c,vP)),1.);return;}
 vec3 T=normalize(cross(U,vec3(.3,.9,.3))),Y=cross(U,T);vec2 g=(A.ba-.5)*.5+(B.ba-.5)*.5;vec3 N=normalize(U-T*g.x-Y*g.y);float nv=max(dot(N,E),0.),fr=.03+.97*pow(1.-nv,5.);vec3 H=normalize(sun.xyz+E);float sp=pow(max(dot(N,H),0.),240.)*5.+pow(max(dot(N,H),0.),40.)*.25;
 vec3 c=mix(uC0.rgb,uC1.rgb,1.-exp(-dp*.9))*(sunC.rgb*(.35+.5*max(dot(U,sun.xyz),0.))+skyC.rgb*.6);c=mix(c,skyC.rgb*1.4,fr*.8);c+=sunC.rgb*sp;float fo=smoothstep(.55,.0,dp+(.5-B.r)*.5+.12*sin(cam.w*1.3+A.r*8.))*smoothstep(.0,.04,dp);c=mix(c,vec3(1.)*(.4+.6*max(dot(U,sun.xyz),0.)),fo*.75);
 o=vec4(tone(fogIt(c,vP)),clamp(1.-exp(-dp*1.6)+fr+fo,0.,.96));}`;
/* sky: colour, sun, stars, thin clouds and the other worlds you can really see from here */
const VQ=`out vec2 v;void main(){v=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(v,1.,1.);}`;
const FSKY=`precision highp float;in vec2 v;out vec4 o;uniform mat4 uI;uniform vec4 uTop;uniform vec4 uHor;uniform vec4 uCl;uniform vec4 uBd[4];uniform vec4 uBc[4];uniform sampler2D uN;uniform vec3 uUp;uniform float uSp;
${LIGHT}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec4 a=uI*vec4(v,1.,1.);vec3 d=normalize(a.xyz/a.w-cam.xyz);float y=dot(d,uUp);float hz=exp(-max(y,0.)*uHor.a);vec3 c=mix(uTop.rgb,uHor.rgb,hz);c=mix(c,vec3(.004,.005,.014),uSp);
 float dy=max(max(c.r,c.g),c.b);float sv=smoothstep(.35,.02,dy);
 if(sv>0.){vec3 q=d*90.,i=floor(q);vec3 f=fract(q)-.5;float h=h3(i);if(h>.968){vec3 off=(vec3(h3(i+1.),h3(i+2.),h3(i+3.))-.5)*.6;float r=length(f-off);c+=sv*smoothstep(.2*h3(i+4.)+.08,0.,r)*(.9+3.6*h3(i+5.)*h3(i+7.))*mix(vec3(.7,.8,1.),vec3(1.,.85,.7),h3(i+6.))*(.75+.25*sin(cam.w*2.+h*600.));}
  float mw=dot(d,normalize(vec3(.4,.6,-.7)));vec3 ma=abs(d);vec2 mq=ma.x>ma.y&&ma.x>ma.z?d.yz/ma.x:ma.y>ma.z?d.xz/ma.y:d.xy/ma.z;float me=smoothstep(1.,.8,max(abs(mq.x),abs(mq.y)));vec4 n=texture(uN,mq*.45);c+=sv*exp(-mw*mw*16.)*(.12+me*n.r*n.r)*vec3(.05,.045,.09);}
 for(int k=0;k<4;k++){vec4 b=uBd[k];if(b.w<=0.)continue;float cs=dot(d,b.xyz);float r=b.w,s=sqrt(max(0.,1.-cs*cs));if(cs<0.||s>r*1.25)continue;vec3 X=normalize(cross(b.xyz,vec3(.2,.9,.1))),Y=cross(X,b.xyz);vec2 p=vec2(dot(d,X),dot(d,Y))/r;float rr=dot(p,p);vec3 bc=uBc[k].rgb;float st=uBc[k].a;
  if(rr<1.){vec3 n=vec3(p,sqrt(1.-rr));vec3 W=X*n.x+Y*n.y-b.xyz*n.z;vec4 t=texture(uN,n.xy*.35+st*.37),t2=texture(uN,n.xy*1.1+st*.17);vec3 al=bc;if(st>2.5&&st<3.5){float l=smoothstep(.5,.56,t.r+.12*t2.r);al=mix(vec3(.05,.2,.55),vec3(.16,.36,.1),l);al=mix(al,vec3(.95),smoothstep(.52,.66,t2.g*.6+t.r*.4));}else if(st>1.5&&st<2.5){al*=.75+.5*texture(uN,vec2(n.x*.08,n.y*.9)).r;}else al*=.45+1.1*(t.r*.5+t2.r*.5);
   float l=clamp(dot(W,sun.xyz)*1.3+.12,0.,1.);float e=smoothstep(1.,.94,rr);vec3 bcx=al*(l*sunC.rgb*.8+.02)+bc*pow(1.-n.z,3.)*.35*l;c=mix(c,bcx+uHor.rgb*(1.-uSp)*.35*step(.2,dy),e*mix(1.,.72,smoothstep(.1,.6,dy)));}}
 float sd=max(dot(d,sun.xyz),0.);float r=sun.w;float ang=acos(min(sd,1.));c+=sunC.rgb*(smoothstep(r,r*.86,ang)*7.+.55*exp(-ang/r*.9)+.16*exp(-ang*3.)*(1.-uSp*.7));
 if(uCl.a>0.&&y>0.02){vec2 q=vec2(dot(d,normalize(cross(uUp,vec3(.3,.8,.5)))),dot(d,normalize(cross(uUp,cross(uUp,vec3(.3,.8,.5))))))/(y+.16);vec4 n=texture(uN,q*.05+cam.w*.0016),m=texture(uN,q*.17-cam.w*.002);float k=smoothstep(1.-uCl.a,1.25-uCl.a*.5,n.r*.75+m.r*.35)*smoothstep(.02,.25,y)*(1.-uSp);c=mix(c,uCl.rgb*(.5+.6*n.g+.35*pow(sd,8.)),k*.85);}
 o=vec4(tone(c),1.);}`;
/* every glow, spark, puff, laser and icon is one of these */
const VSP=`layout(location=0) in vec2 q;layout(location=1) in vec3 c;layout(location=2) in vec3 x;layout(location=3) in vec3 y;layout(location=4) in vec4 u;layout(location=5) in vec4 k;out vec2 vU;out vec4 vK;out vec3 vP;flat out float vA;void main(){vec3 p=c+x*q.x+y*q.y;vU=u.xy+(q*.5+.5)*vec2(1.,-1.)*.125+vec2(0.,.125);vK=k;vA=u.z;vP=p;gl_Position=VP*vec4(p,1.);gl_Position.z-=u.w*gl_Position.w;}`;
const FSP=`precision highp float;in vec2 vU;in vec4 vK;in vec3 vP;flat in float vA;out vec4 o;uniform sampler2D uK;void main(){vec4 t=texture(uK,vU);float f=exp(-pow(length(vP-cam.xyz)*fogC.w,1.35));vec3 c=t.rgb*vK.rgb;float a=t.a*vK.a;o=vec4(c*vK.a*mix(1.,f,.8),a*vA);}`;
/* rings and the thin shell of air seen from space */
const FRING=`precision highp float;in vec3 vP;in vec3 vN;in vec4 vC;in vec4 vM;in vec4 vT;in vec3 vS;in vec3 vO;out vec4 o;uniform sampler2D uN;uniform vec4 uC0;uniform vec4 uC1;uniform float uLava;
${LIGHT}
void main(){float r=vC.a;float b=texture(uN,vec2(r*3.1,.13)).r*.6+texture(uN,vec2(r*11.,.57)).r*.4;float a=smoothstep(.22,.62,b)*smoothstep(0.,.05,r)*smoothstep(1.,.93,r);a*=1.-.92*smoothstep(.02,.0,abs(r-.62)-.03);vec3 c=mix(uC0.rgb,uC1.rgb,b);
 vec3 p=vP;float t=dot(p,sun.xyz);float ds=length(p-sun.xyz*t);float sh=t<0.?smoothstep(uC1.a*.97,uC1.a*1.05,ds):1.;o=vec4(tone(c*sunC.rgb*(.12+.75*sh)),a*uC0.a);}`;
/* the thin shell of air, seen from space */
const VAIR=`layout(location=0) in vec3 aP;uniform vec4 uC1;out vec3 vP;void main(){vP=aP*uC1.w;gl_Position=VP*vec4(vP,1.);}`;
const FAIR=`precision highp float;in vec3 vP;out vec4 o;uniform vec4 uC0;uniform vec4 uC1;
${LIGHT}
void main(){vec3 E=normalize(cam.xyz-vP),N=normalize(vP);float c=max(dot(E,N),0.);float l=clamp(dot(N,sun.xyz)*1.2+.3,0.,1.);float a=pow(1.-c,uC1.x)*uC1.y*smoothstep(0.,.3,c);o=vec4(tone(uC0.rgb*1.5),a*l*uC0.a);}`;
/* depth is kept as a colour: a pure depth picture comes out black in some iPad Safaris */
const FDEP=`precision highp float;out vec4 o;void main(){float z=gl_FragCoord.z;z=min(z+.0004+1.5*max(abs(dFdx(z)),abs(dFdy(z))),.9999);vec3 e=fract(z*vec3(1.,255.,65025.));e-=e.yzz*vec3(1./255.,1./255.,0.);o=vec4(e,1.);}`;
/* ---------- the renderer ---------- */
class GL3{
 constructor(cv){const g=this.g=cv.getContext('webgl2',{antialias:true,alpha:false,depth:true,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!g)throw new Error('no webgl2');this.cv=cv;this.pg={};this.err=[];
  this.ub=g.createBuffer();g.bindBuffer(g.UNIFORM_BUFFER,this.ub);this.ud=new Float32Array(32+40);g.bufferData(g.UNIFORM_BUFFER,this.ud.byteLength,g.DYNAMIC_DRAW);g.bindBufferBase(g.UNIFORM_BUFFER,0,this.ub);
  this.im=new Float32Array(16*3000);this.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.bufferData(g.ARRAY_BUFFER,this.im.byteLength,g.DYNAMIC_DRAW);
  this.sd=new Float32Array(17*1800);this.sb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.sb);g.bufferData(g.ARRAY_BUFFER,this.sd.byteLength,g.DYNAMIC_DRAW);this.sn=0;
  this.sva=g.createVertexArray();g.bindVertexArray(this.sva);const q=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,this.sb);let o=0;[3,3,3,4,4].forEach((n,i)=>{g.enableVertexAttribArray(i+1);g.vertexAttribPointer(i+1,n,g.FLOAT,false,68,o);g.vertexAttribDivisor(i+1,1);o+=n*4});
  this.eva=g.createVertexArray();g.bindVertexArray(null);
  /* shadow map */
  this.st=g.createTexture();g.bindTexture(g.TEXTURE_2D,this.st);g.texStorage2D(g.TEXTURE_2D,1,g.RGBA8,1024,1024);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);
  this.sf=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.sf);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,this.st,0);{const d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,1024,1024);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d)}g.bindFramebuffer(g.FRAMEBUFFER,null);
  this.nt=this.noiseTex();this.q=new Map;this.sk=[];this.stats={d:0,t:0};g.enable(g.CULL_FACE);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL)}
 prog(name,defs,vs,fs){const g=this.g,mk=(t,s)=>{const h=g.createShader(t);g.shaderSource(h,`#version 300 es\nprecision highp float;\n${defs.map(d=>`#define ${d} 1\n`).join('')}${GLOB}${s}`);g.compileShader(h);return h};const p=g.createProgram(),a=mk(g.VERTEX_SHADER,vs),b=mk(g.FRAGMENT_SHADER,fs);g.attachShader(p,a);g.attachShader(p,b);g.linkProgram(p);
  if(!g.getProgramParameter(p,g.LINK_STATUS))this.err.push(name+': '+(g.getShaderInfoLog(a)||'')+(g.getShaderInfoLog(b)||'')+(g.getProgramInfoLog(p)||''));g.uniformBlockBinding(p,g.getUniformBlockIndex(p,'G'),0);const u={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS)||0;for(let i=0;i<n;i++){const f=g.getActiveUniform(p,i);if(!f)continue;const k=f.name.replace('[0]','');u[k]=g.getUniformLocation(p,f.name)}g.useProgram(p);const T={uS:0,uN:1,uF:2,uK:3};for(const k in T)if(u[k])g.uniform1i(u[k],T[k]);if(u.uA)g.uniform1f(u.uA,1);return this.pg[name]={p,u}}
 P(name){const T={land:[['LAND'],VS,FS],inst:[['INST'],VS,FS],blk:[['INST','BLK'],VS,FS],soft:[['INST','SOFT'],VS,FS],skin:[['SKIN'],VS,FS],tex:[['INST','TEX'],VS,FS],glass:[['INST','GLASS'],VS,FS],dinst:[['INST','DEPTH'],VS,FDEP],dskin:[['SKIN','DEPTH'],VS,FDEP],sea:[[],VS,FSEA],ring:[[],VS,FRING],air:[[],VAIR,FAIR],sky:[[],VQ,FSKY],spr:[[],VSP,FSP]};return this.pg[name]||this.prog(name,...T[name])}
 use(n){const p=this.P(n);if(this.cp!==p){this.g.useProgram(p.p);this.cp=p}return p.u}
 noiseTex(){const g=this.g,S=256,N=noise3(77),R=rng(5),h=new Float32Array(S*S),w=new Float32Array(S*S),pts=[...Array(40)].map(()=>[R()*S,R()*S]);
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=x/S*TAU,b=y/S*TAU,q=[Math.cos(a),Math.sin(a),Math.cos(b),Math.sin(b)];let s=0,A=.5,f=1.1;for(let o=0;o<5;o++){s+=A*(N(q[0]*f+3+o*7,q[1]*f+q[2]*f*1.31,q[3]*f+9)+N(q[1]*f+13,q[3]*f*1.1+q[0]*f,q[2]*f+o*5))*.75;A*=.55;f*=2}h[y*S+x]=s;let m=1e9;for(const p of pts){let dx=Math.abs(p[0]-x),dy=Math.abs(p[1]-y);dx=Math.min(dx,S-dx);dy=Math.min(dy,S-dy);m=Math.min(m,dx*dx+dy*dy)}w[y*S+x]=Math.sqrt(m)/38}
  let lo=1e9,hi=-1e9;for(const v of h){lo=Math.min(lo,v);hi=Math.max(hi,v)}const d=new Uint8Array(S*S*4);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const i=y*S+x,at=(X,Y)=>h[((Y+S)%S)*S+(X+S)%S];d[i*4]=(h[i]-lo)/(hi-lo)*255;d[i*4+1]=clamp(w[i],0,1)*255;d[i*4+2]=clamp(.5+(at(x+1,y)-at(x-1,y))*2.6,0,1)*255;d[i*4+3]=clamp(.5+(at(x,y+1)-at(x,y-1))*2.6,0,1)*255}
  const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,S,S,0,g.RGBA,g.UNSIGNED_BYTE,d);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);const e=g.getExtension('EXT_texture_filter_anisotropic');if(e)g.texParameterf(g.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
 tex(src,mip,pre){const g=this.g,t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!!pre);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,src);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);if(mip){g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)}else g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);return t}
 vao(vb,ib){const g=this.g,v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,vb);const A=[[3,g.FLOAT,false,0],[3,g.BYTE,true,12],[4,g.UNSIGNED_BYTE,true,16],[4,g.UNSIGNED_BYTE,true,20],[4,g.UNSIGNED_BYTE,false,24],[4,g.UNSIGNED_BYTE,true,28]];A.forEach(([n,t,nn,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,t,nn,32,o)});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bindBuffer(g.ARRAY_BUFFER,this.ib);for(let i=6;i<10;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,64,(i-6)*16);g.vertexAttribDivisor(i,1)}g.bindVertexArray(null);return v}
 geo(mb){const g=this.g,k=mb.pack?mb.pack():mb,vb=g.createBuffer(),ib=g.createBuffer();g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,vb);g.bufferData(g.ARRAY_BUFFER,k.buf,g.STATIC_DRAW);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bufferData(g.ELEMENT_ARRAY_BUFFER,k.idx,g.STATIC_DRAW);const plain=g.createVertexArray();
  const G={vb,ib,n:k.idx.length,ty:k.idx.BYTES_PER_ELEMENT===4?g.UNSIGNED_INT:g.UNSIGNED_SHORT,rad:k.rad};G.va=this.vao(vb,ib);g.deleteVertexArray(plain);return G}
 free(G){if(!G)return;const g=this.g;g.deleteVertexArray(G.va);g.deleteBuffer(G.vb);if(!G.shared)g.deleteBuffer(G.ib)}
 inst(o,buf=this.ib){const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,buf);for(let i=0;i<4;i++)g.vertexAttribPointer(6+i,4,g.FLOAT,false,64,o*64+i*16)}
 /* write one instance (3 rows + tint) */
 static row(a,o,m,t){a[o]=m[0];a[o+1]=m[4];a[o+2]=m[8];a[o+3]=m[12];a[o+4]=m[1];a[o+5]=m[5];a[o+6]=m[9];a[o+7]=m[13];a[o+8]=m[2];a[o+9]=m[6];a[o+10]=m[10];a[o+11]=m[14];if(t){a[o+12]=t[0];a[o+13]=t[1];a[o+14]=t[2];a[o+15]=t[3]}else a[o+12]=a[o+13]=a[o+14]=a[o+15]=0}
 /* queue a model for this frame; opt: p program, sh no shadow */
 put(G,m,t,p='inst',sh=1){if(!G)return;const k=p+(sh?1:0);let a=this.q.get(G);if(!a)this.q.set(G,a={});(a[k]||(a[k]={p,sh,l:[]})).l.push(m,t)}
 putSkin(G,b,n,t,sh=1){this.sk.push({G,b,n,t,sh})}
 spr(c,x,y,cell,col,a,add=1,bias=0){if(this.sn>=1800)return;const d=this.sd,o=this.sn++*17;d[o]=c[0];d[o+1]=c[1];d[o+2]=c[2];d[o+3]=x[0];d[o+4]=x[1];d[o+5]=x[2];d[o+6]=y[0];d[o+7]=y[1];d[o+8]=y[2];d[o+9]=(cell%8)*.125;d[o+10]=(cell>>3)*.125;d[o+11]=add?0:1;d[o+12]=bias;d[o+13]=col[0];d[o+14]=col[1];d[o+15]=col[2];d[o+16]=a}
 flush(){const g=this.g;let n=0;this.dl=[];for(const[G,a]of this.q)for(const k in a){const e=a[k];const s=n;for(let i=0;i<e.l.length&&n<3000;i+=2)GL3.row(this.im,n++*16,e.l[i],e.l[i+1]);if(n>s)this.dl.push({G,p:e.p,sh:e.sh,o:s,n:n-s})}this.q.clear();g.bindVertexArray(null);if(n){g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.bufferSubData(g.ARRAY_BUFFER,0,this.im,0,n*16)}}
 globals(o){const d=this.ud;d.set(o.VP,0);d.set(o.SM,16);const v=[[...o.cam,o.t],[...o.sun,o.sunR],[...o.sunC,o.shadow],[...o.sky,o.upm||0],[...o.gnd,0],[...o.fog,o.fogD],[o.exp,o.wind||0,o.gas||0,0],[...o.rim,o.spark||0],o.pl||[0,0,0,0],[...(o.plc||[0,0,0]),0]];v.forEach((q,i)=>d.set(q,32+i*4));const g=this.g;g.bindBuffer(g.UNIFORM_BUFFER,this.ub);g.bufferSubData(g.UNIFORM_BUFFER,0,d)}
 dr(n,ty,o,c){const g=this.g;this.stats.d++;this.stats.t+=n/3*(c||1);c==null?g.drawElements(g.TRIANGLES,n,ty,o):g.drawElementsInstanced(g.TRIANGLES,n,ty,o,c)}
 shadowPass(statics){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.sf);g.viewport(0,0,1024,1024);g.disable(g.BLEND);g.clearColor(1,1,1,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);this.use('dinst');for(const d of this.dl)if(d.sh){g.bindVertexArray(d.G.va);this.inst(d.o);this.dr(d.G.n,d.G.ty,0,d.n)}for(const s of statics||[]){g.bindVertexArray(s.G.va);this.inst(s.o,s.buf);this.dr(s.G.n,s.G.ty,0,s.n)}
  const u=this.use('dskin');for(const s of this.sk)if(s.sh){g.uniformMatrix4fv(u.uB,false,s.b,0,s.n*16);g.bindVertexArray(s.G.va);this.dr(s.G.n,s.G.ty,0)}g.bindFramebuffer(g.FRAMEBUFFER,null)}
 begin(fb,w,h){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,fb||null);g.viewport(0,0,w||this.cv.width,h||this.cv.height);g.disable(g.BLEND);g.depthMask(true);g.clearColor(0,0,0,fb?0:1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.st);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,this.nt);if(this.ft){g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,this.ft)}if(this.at){g.activeTexture(g.TEXTURE3);g.bindTexture(g.TEXTURE_2D,this.at)}g.activeTexture(g.TEXTURE4)}
 dynamic(){const g=this.g;for(const d of this.dl){if(d.p==='glass')continue;this.use(d.p);g.bindVertexArray(d.G.va);this.inst(d.o);this.dr(d.G.n,d.G.ty,0,d.n)}const u=this.use('skin');for(const s of this.sk){g.uniformMatrix4fv(u.uB,false,s.b,0,s.n*16);const t=s.t||[0,0,0,0];g.uniform4f(u.uT,t[0],t[1],t[2],t[3]);g.bindVertexArray(s.G.va);this.dr(s.G.n,s.G.ty,0)}}
 glass(){const g=this.g;for(const d of this.dl){if(d.p!=='glass')continue;const u=this.use('glass');g.enable(g.BLEND);g.blendFunc(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.uniform1f(u.uA,1);g.bindVertexArray(d.G.va);this.inst(d.o);this.dr(d.G.n,d.G.ty,0,d.n)}g.depthMask(true);g.disable(g.BLEND)}
 sprites(){const g=this.g;if(this.sn){this.use('spr');g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.disable(g.CULL_FACE);g.bindBuffer(g.ARRAY_BUFFER,this.sb);g.bufferSubData(g.ARRAY_BUFFER,0,this.sd,0,this.sn*17);g.bindVertexArray(this.sva);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.sn);this.stats.d++;g.enable(g.CULL_FACE);g.depthMask(true);g.disable(g.BLEND)}}
 clearQueues(){this.sk.length=0;this.sn=0;this.dl=[];this.q.clear()}
}
/* invert a view-projection matrix (general 4x4) */
function inv(m){const r=new Float32Array(16),a=[...m],s=[];for(let i=0;i<6;i++){const p=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]][i];s.push(p)}const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
 r[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;r[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;r[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;r[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;r[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;r[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;r[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;r[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;r[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;r[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;r[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;r[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;r[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;r[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;r[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;r[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return r}
window.G3={V,M,MB,Rig,GL3,rng,noise3,face,unface,sculpt,hex,inv,clamp,mix,sstep,TAU};
})();
