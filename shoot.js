/* Felix space: Space Blaster, a vertical shooter with one level per world */
(()=>{
const F=window.FX;if(!F)return;
const {S,B,say,SFX,save,addStars,confetti,modal,L,tx,ic,img,esc,tone}=F;
const $=s=>document.querySelector(s);
const LV=['mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune','pluto'];
const TINT={mercury:'58,53,80',venus:'110,70,20',earth:'20,60,120',moon:'50,52,70',mars:'110,35,18',jupiter:'100,66,36',saturn:'96,80,36',uranus:'20,96,104',neptune:'22,40,130',pluto:'78,62,48'};
const ROCKS=['phobos','callisto','ganymede','charon','io','europa','triton','enceladus','titan','moon','mercury'];
const BIGS=['mercury','venus','earth','mars','jupiter','neptune','pluto','moon'];
const st=()=>S.shoot||(S.shoot={done:{},best:{},auto:false});

const css=document.createElement('style');css.textContent=`
#shoot{position:fixed;inset:0;z-index:19;background:#070620;touch-action:none;-webkit-user-select:none;user-select:none}
#shoot[hidden]{display:none}
#shC{position:absolute;inset:0;width:100%;height:100%}
#shMenu{position:absolute;inset:0;overflow:auto;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 24px max(16px,env(safe-area-inset-left));display:none}
#shoot.menu #shMenu{display:block}
#shoot.menu .shc{display:none}
#shMenu .in{max-width:1100px;margin:0 auto;padding-top:56px}
.shb{position:absolute;border-radius:50%;display:grid;place-items:center;background:rgba(43,39,104,.85);border:3px solid rgba(255,255,255,.25);color:#fff;touch-action:none}
.shb svg{width:52%;height:52%}
#shX{left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));width:58px;height:58px;z-index:2}
.shc{width:clamp(92px,11vw,124px);height:clamp(92px,11vw,124px);bottom:max(18px,env(safe-area-inset-bottom))}
#shL{left:max(16px,env(safe-area-inset-left))}
#shR{left:calc(max(16px,env(safe-area-inset-left)) + clamp(104px,12.4vw,140px))}
#shF{right:max(18px,env(safe-area-inset-right));width:clamp(110px,13vw,144px);height:clamp(110px,13vw,144px);background:#ff5a4e;box-shadow:0 7px 0 #a8322a;border-color:#ffd0c8}
.shb.on{background:#57e39b;color:#06301a}
#shF.on{background:#ff8a70;transform:translateY(4px);box-shadow:0 3px 0 #a8322a}
.shauto{display:flex;align-items:center;gap:10px;font-size:20px;margin:18px 0 4px;min-height:52px}
.shauto input{width:28px;height:28px}
.shstars{color:var(--sun);font-size:22px;letter-spacing:2px}
`;document.head.appendChild(css);

const ov=document.createElement('div');ov.id='shoot';ov.hidden=true;ov.className='menu';
const arrow=d=>`<svg viewBox="0 0 24 24"><path d="${d}" fill="currentColor"/></svg>`;
ov.innerHTML=`<canvas id="shC"></canvas><div id="shMenu"></div>
<button class="shb" id="shX" aria-label="close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<button class="shb shc" id="shL" aria-label="left">${arrow('M15.5 4L6.5 12l9 8z')}</button>
<button class="shb shc" id="shR" aria-label="right">${arrow('M8.5 4l9 8-9 8z')}</button>
<button class="shb shc" id="shF" aria-label="fire"><svg viewBox="0 0 24 24"><path d="M12 2c2 2 3 4.6 3 7.5V14H9V9.5C9 6.6 10 4 12 2z" fill="#fff"/><path d="M9 15h6l-1 3h-4z" fill="#ffd34d"/><path d="M10.5 19h3l-1.5 3z" fill="#ffd34d"/></svg></button>`;
document.body.appendChild(ov);
const cv=$('#shC'),c=cv.getContext('2d');

let W=0,H=0,dpr=1,FW=0,X0=0,u=40,shipY=0,shipS=60,portrait=false,raf=0,lt=0,mode='menu',G=null;
const keys={l:false,r:false,f:false},hold={l:false,r:false,f:false};
let drag=null;
function layout(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);c.setTransform(dpr,0,0,dpr,0,0);
 portrait=W<H*0.95;FW=portrait?W:Math.min(W*0.56,H*0.78);X0=(W-FW)/2;u=FW/10;shipS=Math.min(u*(portrait?1.45:1.65),118);
 const btn=Math.min(144,Math.max(110,W*0.13));shipY=portrait?H-btn-40-shipS*0.6:H-shipS*0.75-24}

/* stars in the background */
const STARS=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),z:Math.random()}));
const IMG={};
function pic(id,px){px=Math.max(16,Math.round(px/8)*8);const k=id+'@'+px;if(!IMG[k]){const im=new Image();im.src=img(id,px);IMG[k]=im}return IMG[k]}
let face=null;
function loadFace(){const src=S.photo||(S.cartoon?'':'img/face-smile.jpg');if(!src){face=null;return}if(face&&face._src===src)return;face=new Image();face._src=src;face.src=src}

/* ---------- drawing ---------- */
function drawBg(dt){const tint=G?TINT[G.id]:'40,40,90';
 c.fillStyle='#070620';c.fillRect(0,0,W,H);
 const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`rgba(${tint},.75)`);g.addColorStop(1,'rgba(7,6,32,0)');c.fillStyle=g;c.fillRect(X0,0,FW,H);
 const sp=(G&&mode==='play'?1:0.35)*u;
 for(const s of STARS){s.y+=dt*(0.6+s.z*2.6)*sp/H*3;if(s.y>1){s.y-=1;s.x=Math.random()}c.fillStyle=`rgba(255,255,255,${0.35+s.z*0.6})`;const r=0.6+s.z*1.6;c.fillRect(s.x*W,s.y*H,r,r*(1+s.z*2))}
 if(!portrait){c.fillStyle='rgba(4,3,18,.55)';c.fillRect(0,0,X0,H);c.fillRect(X0+FW,0,W-X0-FW,H);
  if(G&&X0>120){const pr=Math.min(X0*0.62,190),ti=pic(G.id,pr);if(ti.complete){const ar=ti.naturalWidth/ti.naturalHeight,hh=pr*(ar>1.3?0.7:1);c.drawImage(ti,X0/2-hh*ar/2,H*0.2,hh*ar,hh)}
   c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='800 26px "Baloo 2","ZCOOL KuaiLe",sans-serif';c.fillText(L('目标：'+B[G.id].zh,'To: '+B[G.id].en),X0/2,H*0.2+pr+24);
   c.font='600 18px "Baloo 2",sans-serif';c.fillStyle='rgba(201,198,242,.9)';c.fillText(L('第'+(G.i+1)+'关','Level '+(G.i+1)),X0/2,H*0.2-24)}c.strokeStyle='rgba(143,211,255,.25)';c.lineWidth=2;c.beginPath();c.moveTo(X0,0);c.lineTo(X0,H);c.moveTo(X0+FW,0);c.lineTo(X0+FW,H);c.stroke()}}
function drawShip(x,y,s,t,alpha){c.save();c.translate(x,y);c.globalAlpha=alpha;
 const fl=s*(0.32+0.1*Math.sin(t*38));const fg=c.createLinearGradient(0,s*0.32,0,s*0.32+fl);fg.addColorStop(0,'#fff7a0');fg.addColorStop(0.45,'#ff9a2a');fg.addColorStop(1,'rgba(255,80,20,0)');
 c.fillStyle=fg;c.beginPath();c.moveTo(-s*0.15,s*0.32);c.quadraticCurveTo(0,s*0.32+fl*1.5,s*0.15,s*0.32);c.fill();
 c.fillStyle='#ff5a4e';for(const k of[-1,1]){c.beginPath();c.moveTo(k*s*0.17,s*0.0);c.lineTo(k*s*0.44,s*0.34);c.lineTo(k*s*0.15,s*0.3);c.closePath();c.fill()}
 const body=new Path2D();body.moveTo(0,-s*0.5);body.bezierCurveTo(s*0.27,-s*0.3,s*0.25,s*0.18,s*0.17,s*0.36);body.lineTo(-s*0.17,s*0.36);body.bezierCurveTo(-s*0.25,s*0.18,-s*0.27,-s*0.3,0,-s*0.5);
 c.fillStyle='#f4f5fb';c.fill(body);c.save();c.clip(body);c.fillStyle='#ff5a4e';c.fillRect(-s,-s*0.6,s*2,s*0.2);c.fillStyle='#d5d7ea';c.fillRect(s*0.08,-s*0.5,s*0.2,s*0.9);c.fillStyle='#3d5afe';c.fillRect(-s,s*0.2,s*2,s*0.05);c.restore();
 const r=s*0.16,cy=-s*0.1;c.save();c.beginPath();c.arc(0,cy,r,0,Math.PI*2);c.fillStyle='#1b2457';c.fill();c.clip();
 if(face&&face.complete&&face.naturalWidth){const k=Math.max(2*r/face.naturalWidth,2*r/face.naturalHeight)*1.05;c.drawImage(face,-face.naturalWidth*k/2,cy-face.naturalHeight*k/2,face.naturalWidth*k,face.naturalHeight*k)}
 else{c.fillStyle='#ffd9b8';c.fillRect(-r,cy-r,2*r,2*r);c.fillStyle='#3a2410';c.beginPath();c.arc(-r*0.35,cy-r*0.1,r*0.12,0,7);c.arc(r*0.35,cy-r*0.1,r*0.12,0,7);c.fill();c.strokeStyle='#3a2410';c.lineWidth=r*0.1;c.beginPath();c.arc(0,cy+r*0.15,r*0.35,0.2,Math.PI-0.2);c.stroke()}
 c.restore();c.lineWidth=s*0.045;c.strokeStyle='#2b3a8f';c.beginPath();c.arc(0,cy,r,0,Math.PI*2);c.stroke();
 c.restore()}
function drawStar(x,y,r,rot){c.save();c.translate(x,y);c.scale(Math.cos(rot),1);c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*0.45:r;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}c.closePath();c.fillStyle='#ffd34d';c.shadowColor='#ffd34d';c.shadowBlur=12;c.fill();c.restore()}
function drawEnt(e,t){
 if(e.k==='rock'){const im=pic(e.id,e.r*2);if(im.complete)c.drawImage(im,e.x-e.r*1.06,e.y-e.r*1.06,e.r*2.12,e.r*2.12);if(e.flash>0){c.fillStyle=`rgba(255,255,255,${e.flash*2})`;c.beginPath();c.arc(e.x,e.y,e.r,0,7);c.fill()}if(e.hp>1){c.strokeStyle='rgba(255,211,77,.8)';c.lineWidth=3;c.beginPath();c.arc(e.x,e.y,e.r+4,0,7);c.stroke()}}
 else if(e.k==='met'){c.save();c.translate(e.x,e.y);const tg=c.createLinearGradient(0,0,0,-e.r*3.6);tg.addColorStop(0,'rgba(255,150,40,.9)');tg.addColorStop(1,'rgba(255,60,20,0)');c.fillStyle=tg;c.beginPath();c.moveTo(-e.r*0.85,-e.r*0.1);c.quadraticCurveTo(0,-e.r*4.2,e.r*0.85,-e.r*0.1);c.fill();
  c.rotate(e.a);c.fillStyle='#6b4a34';c.beginPath();e.pts.forEach(([a,k],i)=>{const px=Math.cos(a)*e.r*k,py=Math.sin(a)*e.r*k;i?c.lineTo(px,py):c.moveTo(px,py)});c.closePath();c.fill();c.fillStyle='#8a6448';c.beginPath();c.arc(-e.r*0.25,-e.r*0.2,e.r*0.28,0,7);c.arc(e.r*0.3,e.r*0.25,e.r*0.18,0,7);c.fill();c.restore()}
 else if(e.k==='big'){const im=pic(e.id,e.r*2);if(im.complete)c.drawImage(im,e.x-e.r*1.06,e.y-e.r*1.06,e.r*2.12,e.r*2.12)}
 else if(e.k==='coin')drawStar(e.x,e.y,e.r,t*4+e.x);
 else if(e.k==='pow'){c.save();c.translate(e.x,e.y);const p=1+0.08*Math.sin(t*6);c.scale(p,p);c.fillStyle=e.t==='shield'?'rgba(120,220,255,.35)':e.t==='heart'?'rgba(255,90,122,.25)':'rgba(255,211,77,.3)';c.strokeStyle=e.t==='shield'?'#8fe3ff':e.t==='heart'?'#ff5a7a':'#ffd34d';c.lineWidth=4;c.beginPath();c.arc(0,0,e.r,0,7);c.fill();c.stroke();
  if(e.t==='heart'){c.restore();heart(e.x-e.r*0.6,e.y-e.r*0.55,e.r*1.2,true);return}c.fillStyle='#fff';c.font=`800 ${e.r*0.9}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(e.t==='shield'?'S':'2X',0,2);c.restore()}}
function heart(x,y,s,on){c.save();c.translate(x,y);c.scale(s/24,s/24);c.beginPath();c.moveTo(12,21);c.bezierCurveTo(2,14,0,8,4,4.5);c.bezierCurveTo(7,2,10.5,3,12,6);c.bezierCurveTo(13.5,3,17,2,20,4.5);c.bezierCurveTo(24,8,22,14,12,21);c.fillStyle=on?'#ff5a7a':'rgba(255,255,255,.18)';c.fill();c.restore()}
function hud(){const g=G,top=Math.max(14,(portrait?78:16));
 const bw=Math.min(FW*0.62,420),bx=X0+(FW-bw)/2,by=portrait?24:18;c.fillStyle='rgba(255,255,255,.15)';rr(bx,by,bw,14,7);c.fill();c.fillStyle='#57e39b';rr(bx,by,Math.max(14,bw*Math.min(1,g.t/g.dur)),14,7);c.fill();
 const ti=pic(g.id,44);if(ti.complete)c.drawImage(ti,bx+bw+6,by-15,44,44);drawShip(bx+bw*Math.min(1,g.t/g.dur),by+7,26,g.t,1);
 for(let i=0;i<g.max;i++)heart(X0+14+i*34,top+(portrait?16:30),30,i<g.hearts);
 c.fillStyle='#fff';c.font='800 30px "Baloo 2",sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillText(String(g.score),X0+FW-16,top+(portrait?31:45));drawStar(X0+FW-30-c.measureText(String(g.score)).width,top+(portrait?31:45),14,0);
 if(g.shield>0){c.fillStyle='#8fe3ff';c.font='700 18px "Baloo 2",sans-serif';c.textAlign='left';c.fillText(L('护盾','Shield'),X0+16,top+(portrait?52:66))}
 if(g.dbl>0){c.fillStyle='#ffd34d';c.font='700 18px "Baloo 2",sans-serif';c.textAlign='left';c.fillText('2X '+Math.ceil(g.dbl),X0+16+(g.shield>0?70:0),top+(portrait?52:66))}
 if(g.msg&&g.msgT>0){c.globalAlpha=Math.min(1,g.msgT);c.fillStyle='#fff';c.font=`800 ${Math.min(46,FW/12)}px "Baloo 2","ZCOOL KuaiLe",sans-serif`;c.textAlign='center';c.fillText(g.msg,X0+FW/2,H*0.36);c.globalAlpha=1}}
function rr(x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}

/* ---------- game ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
function start(i){const id=LV[i];layout();loadFace();mode='play';ov.classList.remove('menu');
 G={i,id,t:0,dur:48+i*3,x:X0+FW/2,vx:0,ents:[],bul:[],parts:[],hearts:5,max:5,score:0,hits:0,inv:1.5,shield:0,dbl:0,cool:0,sp:{rock:0.6,met:2.2,big:i<1?999:6,coin:3,pow:9},arr:0,phase:'play',msg:L(`飞向${B[id].zh}！`,`Fly to ${B[id].en}!`),msgT:2.2,need:14+i*2};
 for(const k in hold)hold[k]=false;drag=null;
 const tip=!st().tips;say(`飞向${B[id].zh}！${tip?'左右按钮躲开陨石和大星球，红色按钮发射子弹，打掉小石头星！':''}`,`Fly to ${B[id].en2}! ${tip?'Use the arrows to dodge meteors and big planets. Press the red button to shoot the little rock-planets!':''}`);
 if(tip){st().tips=1;save()}
 lt=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function spawn(k){const g=G,i=g.i,sp=1+i*0.07;
 if(k==='rock'){const r=rnd(0.42,0.75)*u;g.ents.push({k,id:ROCKS[Math.floor(Math.random()*ROCKS.length)],r,x:rnd(X0+r,X0+FW-r),y:-r,vy:rnd(2.2,3.2)*u*sp,vx:rnd(-0.5,0.5)*u,hp:r>0.62*u?2:1,flash:0})}
 if(k==='met'){const r=rnd(0.55,0.8)*u,n=9;g.ents.push({k,r,x:rnd(X0+r,X0+FW-r),y:-r*2,vy:rnd(4.6,6)*u*(1+i*0.035),vx:rnd(-0.8,0.8)*u,a:0,va:rnd(-2,2),pts:Array.from({length:n},(_,j)=>[j/n*Math.PI*2,rnd(0.78,1.08)])})}
 if(k==='big'){const r=rnd(1.5,2.2)*u,ids=BIGS.filter(x=>x!==g.id);g.ents.push({k,id:ids[Math.floor(Math.random()*ids.length)],r,x:rnd(X0+r*0.6,X0+FW-r*0.6),y:-r,vy:1.5*u*(1+i*0.04),vx:0})}
 if(k==='coin'){const x=rnd(X0+u,X0+FW-u),n=3+Math.floor(Math.random()*3);for(let j=0;j<n;j++)g.ents.push({k,r:0.32*u,x,y:-u*0.6-j*u*0.9,vy:2.6*u,vx:0})}
 if(k==='pow'){g.ents.push({k,t:g.hearts<g.max&&Math.random()<0.45?'heart':Math.random()<0.5?'shield':'dbl',r:0.42*u,x:rnd(X0+u,X0+FW-u),y:-u,vy:2.2*u,vx:0})}}
function burst(x,y,col,n){for(let j=0;j<n;j++){const a=Math.random()*7,v=rnd(1,4)*u;G.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rnd(0.4,0.8),col})}}
function step(dt){const g=G,t=g.t,i=g.i;
 g.t+=dt;g.msgT-=dt;g.inv=Math.max(0,g.inv-dt);g.dbl=Math.max(0,g.dbl-dt);
 /* ship */
 const sx=X0+shipS*0.48,ex=X0+FW-shipS*0.48;
 if(g.phase==='play'){let dir=(hold.l||keys.l?-1:0)+(hold.r||keys.r?1:0);
  if(drag!=null){const d=drag-g.x;g.vx=Math.abs(d)<4?0:Math.sign(d)*Math.min(Math.abs(d)*10,13*u)}else{const tv=dir*8.5*u;g.vx+=(tv-g.vx)*Math.min(1,dt*14)}
  g.x=Math.max(sx,Math.min(ex,g.x+g.vx*dt));
  g.cool-=dt;const firing=st().auto||hold.f||keys.f||drag!=null;
  if(firing&&g.cool<=0){g.cool=0.2;const y=shipY-shipS*0.5;if(g.dbl>0){g.bul.push({x:g.x-shipS*0.2,y},{x:g.x+shipS*0.2,y})}else g.bul.push({x:g.x,y});tone(1100,0.05,'square',0,0.02)}
  for(const k in g.sp){g.sp[k]-=dt;if(g.sp[k]<=0&&g.t<g.dur-3){spawn(k);const base={rock:Math.max(0.55,1.05-i*0.04),met:Math.max(1.9,3.4-i*0.14),big:i<1?999:Math.max(5.5,10-i*0.45),coin:3.4,pow:12}[k];g.sp[k]=base*rnd(0.7,1.3)}}
  if(g.t>=g.dur){g.phase='arrive';g.arr=0;g.msg=L(`到达${B[g.id].zh}！`,`Arriving at ${B[g.id].en}!`);g.msgT=2.5;SFX.win()}}
 /* bullets */
 for(const b of g.bul)b.y-=15*u*dt;g.bul=g.bul.filter(b=>b.y>-20&&!b.dead);
 /* entities */
 for(const e of g.ents){e.y+=e.vy*dt;e.x+=e.vx*dt;if(e.k==='rock'||e.k==='met'){if(e.x<X0+e.r||e.x>X0+FW-e.r)e.vx*=-1}if(e.a!=null)e.a+=e.va*dt;if(e.flash)e.flash=Math.max(0,e.flash-dt)}
 for(const b of g.bul)for(const e of g.ents){if(b.dead||e.dead||e.k==='coin'||e.k==='pow')continue;if(Math.hypot(b.x-e.x,b.y-e.y)<e.r+0.12*u){b.dead=true;
   if(e.k==='rock'){e.hp--;e.flash=0.15;if(e.hp<=0){e.dead=true;g.score++;burst(e.x,e.y,'#ffd34d',14);tone(520,0.1,'triangle',0,0.12);tone(880,0.12,'triangle',0.05,0.1)}else tone(300,0.05,'square',0,0.04)}
   else burst(b.x,b.y,'#ffffff',4)}}
 const hr=shipS*0.27,hy=shipY-shipS*0.05;
 if(g.phase==='play')for(const e of g.ents){if(e.dead)continue;const d=Math.hypot(e.x-g.x,e.y-hy);
  if(e.k==='coin'&&d<e.r+hr+6){e.dead=true;g.score++;tone(1320,0.08,'sine',0,0.1);continue}
  if(e.k==='pow'&&d<e.r+hr+6){e.dead=true;if(e.t==='heart'){g.hearts=Math.min(g.max,g.hearts+1);say('加一颗心！','Extra heart!')}else if(e.t==='shield'){g.shield=1;say('护盾！','Shield!')}else{g.dbl=10;say('双发子弹！','Double shot!')}tone(660,0.1,'triangle');tone(990,0.15,'triangle',0.08);continue}
  if((e.k==='rock'||e.k==='met'||e.k==='big')&&d<e.r*(e.k==='big'?0.9:0.82)+hr&&g.inv<=0){
   if(e.k!=='big'){e.dead=true;burst(e.x,e.y,'#ff9a4a',16)}
   if(g.shield>0){g.shield=0;g.inv=1;tone(400,0.15,'triangle');burst(g.x,hy,'#8fe3ff',20)}
   else{g.hearts--;g.hits++;g.inv=2;SFX.no();g.shake=0.35;if(g.hearts<=0){lose();return}}}}
 g.ents=g.ents.filter(e=>!e.dead&&e.y<H+e.r*3);
 for(const p of g.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}g.parts=g.parts.filter(p=>p.life>0);
 g.shake=Math.max(0,(g.shake||0)-dt);
 if(g.phase==='arrive'){g.arr+=dt;for(const e of g.ents)if(e.k!=='coin')e.vy=Math.max(e.vy,7*u);const tx2=X0+FW/2;g.x+=(tx2-g.x)*Math.min(1,dt*2);if(g.arr>4.2&&!g.won){g.won=true;win()}}}
function render(t){const g=G;c.save();if(g.shake>0)c.translate(rnd(-6,6),rnd(-6,6));
 if(g.phase==='arrive'){const k=Math.min(1,g.arr/2.2),e=1-Math.pow(1-k,3),R=Math.min(FW*0.42,H*0.3)*(g.id==='saturn'?1:1),ti=pic(g.id,R*2);
  if(ti.complete){const ar=ti.naturalWidth/ti.naturalHeight,hh=R*2.12*(g.id==='saturn'?1.25:g.id==='uranus'?1.35:1),ww=hh*ar;c.drawImage(ti,X0+FW/2-ww/2,-hh+e*(H*0.34+hh/2)-hh/2+hh/2,ww,hh)}}
 for(const e of g.ents)drawEnt(e,t);
 for(const b of g.bul){const gr=c.createLinearGradient(b.x,b.y-18,b.x,b.y+10);gr.addColorStop(0,'#fff');gr.addColorStop(1,'rgba(255,211,77,.2)');c.fillStyle=gr;rr(b.x-4,b.y-18,8,28,4);c.fill()}
 for(const p of g.parts){c.globalAlpha=Math.max(0,p.life*1.5);c.fillStyle=p.col;c.fillRect(p.x-3,p.y-3,6,6)}c.globalAlpha=1;
 let sy=shipY,ss=shipS;if(g.phase==='arrive'&&g.arr>2){const k=Math.min(1,(g.arr-2)/2);sy=shipY+(H*0.34-shipY)*k*k;ss=shipS*(1-k*0.85)}
 const blink=g.inv>0&&g.phase==='play'?(Math.floor(t*12)%2?0.35:1):1;drawShip(g.x,sy,ss,t,blink);
 if(g.shield>0){c.strokeStyle='rgba(143,227,255,.9)';c.lineWidth=4;c.fillStyle='rgba(143,227,255,.15)';c.beginPath();c.arc(g.x,sy-ss*0.05,ss*0.62,0,7);c.fill();c.stroke()}
 c.restore();hud()}
function loop(ts){raf=requestAnimationFrame(loop);const t=ts/1000,dt=lt?Math.min(0.05,t-lt):0;lt=t;
 if(ov.hidden){cancelAnimationFrame(raf);return}
 drawBg(dt);if(mode==='play'&&G){if(!document.querySelector('#modal:not([hidden])'))step(dt);if(G)render(t)}}
function finish(){mode='done';for(const k in hold)hold[k]=false;drag=null;document.querySelectorAll('.shc.on').forEach(b=>b.classList.remove('on'))}
function win(){const g=G,id=g.id,sh=st(),first=!sh.done[id];finish();
 const rating=1+(g.score>=g.need?1:0)+(g.hits<=1?1:0);sh.done[id]=1;sh.best[id]=Math.max(sh.best[id]||0,rating);save();
 addStars(first?3:1);confetti();const f=B[id].facts[Math.floor(Math.random()*B[id].facts.length)],nx=LV[g.i+1];
 modal({art:`<img src="${img(id,180)}" alt="">`,title:L(`到达${B[id].zh}！`,`You reached ${B[id].en}!`)+`<br><span style="font-size:.8em">${'★'.repeat(rating)}${'☆'.repeat(3-rating)} · ${g.score}</span>`,
  pages:[[`{n}飞到了${B[id].zh}！一路上打掉了好多小石头星，真厉害！`,`{n} made it to ${B[id].en2}! You blasted lots of space rocks. Amazing!`],f],
  btns:[...(nx?[{zh:`飞去${B[nx].zh}`,en:`Fly to ${B[nx].en}`,fn:()=>start(g.i+1)}]:[]),{zh:'再玩一次',en:'Play again',fn:()=>start(g.i)},{zh:'选关卡',en:'Levels',fn:menu}]})}
function lose(){const g=G;finish();const retry=()=>modal({art:F.astro('','pout'),title:L('哎呀，撞到啦！','Oops, crash!'),zh:'别担心，宇航员都要多练习。再飞一次吧！',en:'Don’t worry, every astronaut needs practice. Let’s fly again!',speak:false,
  btns:[{zh:'再试一次',en:'Try again',fn:()=>start(g.i)},{zh:'选关卡',en:'Levels',fn:menu}]});
 if(window.KB)KB.gate(retry,['飞船撞坏了！','The ship crashed!']);else retry()}
function menu(){mode='menu';G=null;ov.classList.add('menu');const sh=st();
 $('#shMenu').innerHTML=`<div class="in"><h2 class="sec">${L('太空射击','Space Blaster')}</h2><p class="lead">${tx('开着飞船飞向每个星球！左右按钮躲开陨石和大星球，红色按钮发射子弹，打掉小石头星，吃到星星。','Fly your ship to every world! Use the arrows to dodge meteors and big planets, press the red button to shoot little rock-planets, and grab the stars.')}</p>
 <div class="grid">${LV.map((id,i)=>{const open=i===0||sh.done[LV[i-1]],b=sh.best[id]||0;return`<button class="tile ${sh.done[id]?'done':''}" data-lv="${i}" style="${open?'':'opacity:.4'}"><span class="art"><img src="${img(id,110)}" alt=""></span>${B[id].zh}<small>${B[id].en}</small><span class="shstars">${'★'.repeat(b)}${'☆'.repeat(3-b)}</span></button>`}).join('')}</div>
 <label class="shauto"><input type="checkbox" id="shAuto" ${sh.auto?'checked':''}> ${L('自动发射子弹（更简单）','Auto-fire (easier)')}</label></div>`;
 lt=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function open(){ov.hidden=false;layout();menu();say('太空射击！选一个星球飞过去吧。','Space Blaster! Pick a world to fly to.')}
function close(){ov.hidden=true;mode='menu';G=null;cancelAnimationFrame(raf);finish();F.hush()}

/* ---------- input ---------- */
$('#shX').addEventListener('click',()=>{SFX.tap();if(mode==='menu')close();else menu()});
$('#shMenu').addEventListener('click',e=>{const b=e.target.closest('[data-lv]');if(!b)return;const i=+b.dataset.lv,sh=st();F.ac();
 if(i>0&&!sh.done[LV[i-1]]){SFX.no();say(`先飞到${B[LV[i-1]].zh}吧！`,`Reach ${B[LV[i-1]].en2} first!`);return}SFX.tap();start(i)});
$('#shMenu').addEventListener('change',e=>{if(e.target.id==='shAuto'){st().auto=e.target.checked;save()}});
for(const[id,k]of[['shL','l'],['shR','r'],['shF','f']]){const b=$('#'+id);
 b.addEventListener('pointerdown',e=>{e.preventDefault();F.ac();hold[k]=true;b.classList.add('on');try{b.setPointerCapture(e.pointerId)}catch(_){}});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{hold[k]=false;b.classList.remove('on')})}
cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;F.ac();drag=e.clientX;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(drag!=null)drag=e.clientX});
for(const ev of['pointerup','pointercancel'])cv.addEventListener(ev,()=>{drag=null});
const KM={ArrowLeft:'l',ArrowRight:'r',' ':'f',a:'l',d:'r'};
addEventListener('keydown',e=>{if(ov.hidden)return;const k=KM[e.key];if(k){keys[k]=true;e.preventDefault()}if(e.key==='Escape'&&!document.querySelector('#modal:not([hidden])')){if(mode==='menu')close();else menu()}});
addEventListener('keyup',e=>{const k=KM[e.key];if(k)keys[k]=false});
addEventListener('resize',()=>{if(!ov.hidden){const old=X0,oldFW=FW;layout();if(G)G.x=X0+(G.x-old)/oldFW*FW}});

const a=$('#artShoot');if(a)a.innerHTML=`<svg viewBox="0 0 170 110"><rect width="170" height="110" rx="18" fill="#0b0a2a"/><circle cx="40" cy="26" r="13" fill="#8a7a6a"/><circle cx="128" cy="40" r="9" fill="#e2c341"/><path d="M84 20v40" stroke="#ffd34d" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 10"/><path d="M85 62c9 7 12 18 10 30H75c-2-12 1-23 10-30z" fill="#f4f5fb"/><circle cx="85" cy="78" r="5" fill="#8fd3ff"/><path d="M75 88l-8 10 9-2zM95 88l8 10-9-2z" fill="#ff5a4e"/></svg>`;
window.SHOOT={open,close,start,menu,_:()=>({G,mode,hold,keys,shipY,shipS,u,X0,FW,step})};
})();
