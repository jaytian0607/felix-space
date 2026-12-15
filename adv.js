/* Space adventure: fly the rocket between worlds dodging meteors, then run one side-scrolling level on each world.
   Loaded after index.html's main script, which shares its helpers as window.FX. */
(()=>{
'use strict';
const X=window.FX;if(!X)return;
const {S,B,say,SFX,tone,save,addStars,confetti,modal,L,tx,ic,fart,FA,img,show,astro}=X;
const $=s=>document.querySelector(s);
const DPR=Math.min(2,window.devicePixelRatio||1);
const LV=['mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune','pluto'];
const AU={mercury:.387,venus:.723,earth:1,moon:1,mars:1.524,jupiter:5.203,saturn:9.537,uranus:19.19,neptune:30.07,pluto:39.48};
const ROWS=12,RUN=6;
/* h = jump height in tiles, g = gravity in tiles/s² (weak gravity = high, floaty jumps) */
const TH={
mercury:{h:5.2,g:30,dark:1,sky:['#05040c','#2a2024'],gnd:'#7d7770',top:'#aaa39b',dk:'#58534e',en:'#e08a3c',bg:'sun',crater:1,tag:['陨石坑','Craters'],
 zh:'水星上到处都是陨石坑。这里引力比地球小，能跳得更高！',en:'Mercury is covered in craters. Gravity is weaker here, so you can jump higher!'},
venus:{h:4.2,g:55,sky:['#c9741f','#f6d27a'],gnd:'#9a5a26',top:'#d4934a',dk:'#6e3d16',en:'#7bd04f',bg:'volcano',lava:1,tag:['小心岩浆','Hot lava'],
 zh:'金星是最热的行星！小心滚烫的岩浆！',en:'Venus is the hottest planet! Watch out for the hot lava!'},
earth:{h:4.2,g:60,sky:['#4fb2ee','#c9eeff'],gnd:'#8a5a33',top:'#56c25a',dk:'#6b4426',en:'#a46be0',bg:'earth',grass:1,tag:['我们的家','Our home'],
 zh:'这是我们的家，地球！有蓝天、草地和大海。',en:'This is our home, Earth! Blue sky, green grass and big oceans.'},
moon:{h:6.3,g:16,dark:1,sky:['#000004','#121226'],gnd:'#8e8e94',top:'#c9c9cd',dk:'#66666c',en:'#7fd6c2',bg:'moon',crater:1,tag:['飘飘跳','Floaty jumps'],
 zh:'月球上引力很小，跳起来飘飘的！看，地球在天上！',en:'The Moon has weak gravity, so you float when you jump! Look, Earth is in the sky!'},
mars:{h:5.2,g:30,sky:['#c47658','#f2c9a0'],gnd:'#a5442a',top:'#d0663d',dk:'#7a2e1b',en:'#e8c070',bg:'mars',dust:1,tag:['红色沙漠','Red desert'],
 zh:'火星红红的，引力比地球小，可以跳得更高！',en:'Mars is red, and its gravity is weaker, so you can jump higher!'},
jupiter:{h:3.2,g:90,gas:1,ps:'cloud',sky:['#c08552','#f3dcb5'],plat:'#fff6e6',pdk:'#e0c49d',en:'#d14b3a',bg:'bands',tag:['云朵上跳','Cloud hopping'],
 zh:'木星没有地面，我们在云朵上跳！木星引力好大，跳不高哦。',en:'Jupiter has no ground, so we hop on clouds! Its gravity is strong, so jumps are small.'},
saturn:{h:4.2,g:62,gas:1,ps:'rock',dark:1,sky:['#0d0a22','#3e3358'],plat:'#ece6d6',pdk:'#b3a78a',en:'#f0b84a',bg:'saturn',tag:['光环冰块','Ring rocks'],
 zh:'土星也没有地面。我们踩着光环里的冰块走！',en:'Saturn has no ground either. Let’s walk on the icy rocks in its rings!'},
uranus:{h:4.2,g:55,gas:1,ps:'ice',sky:['#4fb8c6','#c7f1f2'],plat:'#f4feff',pdk:'#93d3dc',en:'#5a7bd8',bg:'uranus',tag:['冰冰的','Icy'],
 zh:'天王星冰冰凉凉，是躺着转圈的星球！',en:'Uranus is icy cold, and it spins lying on its side!'},
neptune:{h:4.2,g:64,gas:1,ps:'ice',wind:1,sky:['#0b2470','#2f63c9'],plat:'#e3ecff',pdk:'#8aa4de',en:'#57e39b',bg:'neptune',tag:['大风！','Big winds!'],
 zh:'海王星的风是太阳系最大的！小心别被吹回去！',en:'Neptune has the strongest winds in the Solar System. Don’t get blown back!'},
pluto:{h:6.6,g:12,dark:1,sky:['#000003','#16131f'],gnd:'#bba78f',top:'#efe6da',dk:'#85725f',en:'#9b8cff',bg:'pluto',tag:['跳好高','Super jumps'],
 zh:'冥王星引力超级小，可以跳得好高好高！看，那里有一颗大爱心！',en:'Pluto’s gravity is super weak, so you can jump super high! Look, there’s a giant heart!'}
};
const A=()=>{if(!S.adv||typeof S.adv!=='object')S.adv={};const a=S.adv;a.at=a.at||'earth';a.done=a.done||{};a.best=a.best||{};return a};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.floor(Math.random()*a.length)];
const en2=id=>B[id].en2||B[id].en;
function rng(seed){return()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hash=(a,b)=>{let h=Math.imul((a*374761393+b*668265263)|0,1274126177);h^=h>>>13;return((h>>>0)%1000)/1000};

/* ---------- images ---------- */
const IM={};
function im(src){if(!IM[src]){const i=new Image();i.src=src;IM[src]=i}return IM[src]}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
const faceImg=m=>S.photo?im(S.photo):S.cartoon?null:im(`img/face-${m}.jpg`);
const bodySrc=(id,px)=>S.fmap&&FA[id]?fart(id):img(id,px);
const bw3=id=>S.fmap&&FA[id]?1:id==='saturn'?2.3:id==='uranus'?1.2:1.06;
['smile','grin','pout'].forEach(faceImg);

/* ---------- distances ---------- */
function routeKm(a,b){if(a===b)return 0;const em=(a==='moon')!==(b==='moon');if(em&&(a==='earth'||b==='earth'))return 384400;return Math.abs(AU[a]-AU[b])*1.496e8+(em?384400:0)}
const kmZh=k=>k>=1e8?(k/1e8).toFixed(1).replace(/\.0$/,'')+'亿公里':k>=1e4?Math.round(k/1e4)+'万公里':Math.round(k)+'公里';
const kmEn=k=>k>=1e9?(k/1e9).toFixed(1).replace(/\.0$/,'')+' billion km':k>=1e6?Math.round(k/1e6)+' million km':Math.round(k).toLocaleString('en-US')+' km';

/* ---------- overlay ---------- */
const CSS=`#adv{position:fixed;inset:0;z-index:19;background:#05040f;touch-action:none;-webkit-touch-callout:none;overflow:hidden}
#adv[hidden],.advb[hidden]{display:none}
#advC{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.advb{position:absolute;display:grid;place-items:center;border-radius:50%;background:rgba(20,18,60,.4);border:3px solid rgba(255,255,255,.6);color:#fff;touch-action:none;padding:0;-webkit-touch-callout:none}
.advb .ic{width:50%;height:50%}
.advb.on{background:rgba(255,255,255,.45);transform:scale(.93)}
#advX{top:max(14px,env(safe-area-inset-top));left:max(14px,env(safe-area-inset-left));width:58px;height:58px}
#advL,#advR{bottom:max(24px,env(safe-area-inset-bottom));width:108px;height:108px}
#advL{left:max(20px,env(safe-area-inset-left))}
#advR{left:calc(max(20px,env(safe-area-inset-left)) + 124px)}
#advJ,#advB{right:max(24px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));width:138px;height:138px}
#advJ{background:rgba(255,107,91,.6)}
#advB{background:rgba(255,178,61,.5)}
.advhead{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-bottom:16px}
.advat{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:999px;padding:6px 18px 6px 6px;font-size:19px;min-height:58px}
.advat img{width:46px;height:46px;object-fit:contain}
.advat svg{width:30px;height:30px;margin-left:10px}
.autot{display:flex;align-items:center;gap:10px;background:var(--card);border-radius:999px;padding:10px 18px;font-size:18px;min-height:58px}
.autot input{width:26px;height:26px;accent-color:var(--acc)}
.lvgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:14px}
.lv{position:relative;background:var(--card2);border-radius:26px;padding:30px 10px 14px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:22px;font-weight:800;line-height:1.1;text-align:center}
.lv img{width:104px;height:104px;object-fit:contain}
.lv small{font-size:15px;font-weight:600;color:var(--mute)}
.lv .tg{position:absolute;top:8px;font-size:14px;border-radius:999px;padding:2px 10px;font-weight:800;color:#0e0c2a}
.lv .flagd{right:10px;background:var(--good)}
.lv .here{left:10px;background:var(--sky)}
.lv.sun{opacity:.8}`;
const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
const sv=p=>`<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const FLAGSVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 22V3" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M6 4h12l-3 4 3 4H6z" fill="#ff6b5b"/></svg>';
const ov=document.createElement('div');ov.id='adv';ov.hidden=true;
ov.innerHTML=`<canvas id="advC"></canvas><button class="advb" id="advX" aria-label="close">${sv('<path d="M6 6l12 12M18 6L6 18"/>')}</button><button class="advb" id="advL" data-k="l" aria-label="left">${sv('<path d="M15 5l-7 7 7 7"/>')}</button><button class="advb" id="advR" data-k="r" aria-label="right">${sv('<path d="M9 5l7 7-7 7"/>')}</button><button class="advb" id="advJ" data-k="j" aria-label="jump">${sv('<path d="M12 19V6M6 11l6-6 6 6"/>')}</button><button class="advb" id="advB" data-k="b" aria-label="boost">${ic('rocket')}</button>`;
document.body.appendChild(ov);
const cv=$('#advC'),c=cv.getContext('2d');
let W=0,H=0,FF='sans-serif';
function size(){W=innerWidth;H=innerHeight;cv.width=Math.round(W*DPR);cv.height=Math.round(H*DPR);c.setTransform(DPR,0,0,DPR,0,0)}
addEventListener('resize',()=>{if(!ov.hidden)size()});

/* ---------- input ---------- */
const K={l:0,r:0,u:0,d:0,j:0,b:0};let jq=0;const ptr={on:0,x:0,y:0};
ov.querySelectorAll('[data-k]').forEach(b=>{const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();K[k]=1;b.classList.add('on');if(k==='j')jq=.18;try{b.setPointerCapture(e.pointerId)}catch(_){}});
 ['pointerup','pointercancel','lostpointercapture'].forEach(t=>b.addEventListener(t,()=>{K[k]=0;b.classList.remove('on')}))});
cv.addEventListener('pointerdown',e=>{ptr.on=1;ptr.x=e.clientX;ptr.y=e.clientY;if(mode==='plat'&&A().auto)jq=.18;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(ptr.on){ptr.x=e.clientX;ptr.y=e.clientY}});
['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{ptr.on=0}));
const KM={ArrowLeft:'l',a:'l',A:'l',ArrowRight:'r',d:'r',D:'r',ArrowUp:'u',w:'u',W:'u',ArrowDown:'d',s:'d',S:'d',' ':'j',Shift:'b'};
addEventListener('keydown',e=>{if(ov.hidden||!$('#modal').hidden||(window.KB&&KB.isOpen()))return;const m=KM[e.key];if(!m)return;e.preventDefault();if(!K[m]&&(m==='j'||(m==='u'&&mode==='plat')))jq=.18;K[m]=1});
addEventListener('keyup',e=>{const m=KM[e.key];if(m)K[m]=0});
$('#advX').addEventListener('click',()=>{SFX.tap();modal({title:L('要离开冒险吗？','Leave the adventure?'),zh:'可以随时回来继续玩。',en:'You can come back any time.',speak:false,btns:[{zh:'继续玩',en:'Keep playing'},{zh:'离开',en:'Leave',fn:exitAdv}]})});
function btns(){const fly=mode==='fly',auto=A().auto;$('#advB').hidden=!fly;$('#advJ').hidden=fly;$('#advL').hidden=fly||auto;$('#advR').hidden=fly||auto}

/* ---------- loop ---------- */
let mode='',raf=0,last=0,fade=0,fadeC='#fff',T0=0;
function loop(t){raf=requestAnimationFrame(loop);let dt=last?Math.min(.05,(t-last)/1000):0;last=t;if(!$('#modal').hidden||(window.KB&&KB.isOpen()))dt=0;T0+=dt;
 if(mode==='fly'){flyStep(dt);if(mode==='fly')flyDraw()}if(mode==='plat'){platStep(dt);platDraw()}
 if(fade>0){fade=Math.max(0,fade-dt*1.3);c.globalAlpha=Math.min(1,fade);c.fillStyle=fadeC;c.fillRect(0,0,W,H);c.globalAlpha=1}}
function open(){if(ov.hidden){ov.hidden=false;FF=getComputedStyle(document.body).fontFamily||'sans-serif';size()}if(!raf){last=0;raf=requestAnimationFrame(loop)}}
function exitAdv(){ov.hidden=true;cancelAnimationFrame(raf);raf=0;mode='';for(const k in K)K[k]=0;ov.querySelectorAll('.on').forEach(b=>b.classList.remove('on'));show('adv')}
const setMood=(o,m,t)=>{o.mood=m;o.mt=t};
const sfx={jump:()=>{tone(520,.09,'square',0,.04);tone(780,.12,'square',.05,.04)},coin:()=>{tone(1320,.07,'triangle',0,.08);tone(1760,.12,'triangle',.05,.08)},
 stomp:()=>{tone(260,.08,'square',0,.06);tone(520,.12,'triangle',.06,.08)},thud:()=>tone(120,.18,'sawtooth',0,.07)};

/* ---------- drawing helpers ---------- */
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function circ(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,Math.PI*2);c.fill()}
function ell(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,Math.PI*2);c.fill()}
function star(x,y,r,k=1,col='#ffd34d'){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;c.lineTo(x+Math.cos(a)*q*k,y+Math.sin(a)*q)}c.closePath();c.fillStyle=col;c.fill()}
function pill(x,y,txt,o={}){const sz=o.size||22;c.font=`800 ${sz}px ${FF}`;const tw=c.measureText(txt).width,pad=sz*.7,iw=o.icon?sz*1.2:0,w=tw+pad*2+iw,h=sz*1.9;
 const x0=o.align==='center'?x-w/2:o.align==='right'?x-w:x;c.fillStyle=o.bg||'rgba(14,12,42,.75)';rr(x0,y,w,h,h/2);c.fill();
 if(o.icon==='star')star(x0+pad+sz*.45,y+h/2,sz*.55);c.fillStyle='#fff';c.textBaseline='middle';c.textAlign='left';c.fillText(txt,x0+pad+iw,y+h/2+1);return w}
function wrap(t,mw){const out=[];let line='';for(const tok of t.match(/[⺀-鿿＀-￯　-〿]|[^\s⺀-鿿＀-￯　-〿]+|\s+/g)||[]){const tryL=line+tok;if(c.measureText(tryL).width>mw&&line.trim()){out.push(line.trim());line=tok.trimStart()}else line=tryL}if(line.trim())out.push(line.trim());return out}
function banner(m,y){if(!m)return;const sz=Math.max(20,Math.min(26,W/40));c.font=`800 ${sz}px ${FF}`;const mw=Math.min(W-60,640)-40;let lines=[];
 if(S.lang!=='en')lines=lines.concat(wrap(X.nmS(m.zh),mw));if(S.lang!=='zh')lines=lines.concat(wrap(X.nmS(m.en),mw));
 const lh=sz*1.35,h=lines.length*lh+26,w=Math.min(W-60,640);c.globalAlpha=Math.min(1,m.t*2);c.fillStyle='rgba(14,12,42,.82)';rr(W/2-w/2,y,w,h,22);c.fill();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';lines.forEach((l,i)=>{c.fillStyle=i&&S.lang==='both'&&/^[\x00-\x7f]/.test(l)?'#c9c6f2':'#fff';c.fillText(l,W/2,y+13+lh*(i+.5))});c.globalAlpha=1}
const msg=(o,zh,en,t=3.5)=>{o.msg={zh,en,t}};

function drawFace(x,y,rx,ry,mood){c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.clip();const i=faceImg(mood);
 if(ok(i)){const ar=i.naturalWidth/i.naturalHeight,bw=rx*2,bh=ry*2;let w=bw,h=bw/ar;if(h<bh){h=bh;w=bh*ar}c.drawImage(i,x-w/2,y-h/2,w,h)}
 else{c.fillStyle='#ffd9b8';c.fillRect(x-rx,y-ry,rx*2,ry*2);ell(x,y-ry*.85,rx*1.05,ry*.55,'#4a2f1c');circ(x-rx*.35,y,rx*.13,'#2b2b2b');circ(x+rx*.35,y,rx*.13,'#2b2b2b');
  c.strokeStyle='#2b2b2b';c.lineWidth=rx*.1;c.lineCap='round';c.beginPath();if(mood==='pout')c.arc(x,y+ry*.55,rx*.12,0,Math.PI*2);else c.arc(x,y+ry*.25,rx*(mood==='grin'?.35:.25),.3,Math.PI-.3);c.stroke()}
 c.restore()}
function limb(px,py,ang,len,w,col,boot){c.save();c.translate(px,py);c.rotate(ang);c.fillStyle=col;rr(-w/2,0,w,len,w/2);c.fill();if(boot){c.fillStyle='#ff6b5b';rr(-w/2-2,len-9,w+6,12,5);c.fill()}else circ(0,len-2,w*.62,'#fff');c.restore()}
/* astronaut standing with feet at (x,y), s = height in px */
function drawAstro(x,y,s,o){const k=s/124;c.save();c.translate(x,y);c.scale(k,k);c.translate(-50,-124);if(o.flick&&Math.floor(T0*14)%2)c.globalAlpha=.4;
 c.save();if(o.dir<0){c.translate(100,0);c.scale(-1,1)}const sw=o.run?Math.sin(o.run):0,air=o.air;
 c.fillStyle='#c3c6de';rr(14,58,16,34,6);c.fill();
 limb(36,64,air?2.4:-sw*.8,26,12,'#e3e5f2');
 limb(42,92,air?.55:sw*.65,24,14,'#f4f5fb',1);limb(58,92,air?-.35:-sw*.65,24,14,'#f4f5fb',1);
 c.fillStyle='#f4f5fb';rr(26,56,48,42,12);c.fill();c.strokeStyle='#d5d7ea';c.lineWidth=2;c.stroke();
 c.fillStyle='#2b2768';rr(41,68,24,13,4);c.fill();['#ff6b5b','#ffd34d','#57e39b'].forEach((cl,i)=>circ(47+i*6,74.5,2.3,cl));
 limb(64,64,air?-2.5:sw*.8,26,12,'#f4f5fb');
 circ(50,37,28,'#fff');c.strokeStyle='#d5d7ea';c.lineWidth=2.5;c.stroke();
 c.restore();ell(50,37,20.5,18.5,'#2b2768');drawFace(50,37,19,17,o.mood);
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(50,37,15,-2.6,-1.95);c.stroke();c.restore()}

/* =================== FLIGHT =================== */
let F=null;const SKY=[];
function startFly(to){const a=A(),from=a.at;if(from===to){startPlat(to);return}
 open();mode='fly';btns();SKY.length=0;for(let i=0;i<240;i++)SKY.push({x:rnd(-2.6,2.6),y:rnd(-2,2),z:Math.random()});
 const km=routeKm(from,to),moonT=(from==='moon'&&to==='earth')||(to==='moon'&&from==='earth'),au=Math.abs(AU[from]-AU[to]);
 const dur=moonT?18:Math.min(40,20+5*Math.log2(1+au*3)),la=Math.log(AU[from]),lb=Math.log(AU[to]);
 const pass=moonT?[]:LV.filter(id=>id!=='moon'&&(AU[id]-AU[from])*(AU[id]-AU[to])<0).map(id=>({id,p:(Math.log(AU[id])-la)/(lb-la),done:0})).filter(q=>q.p>.08&&q.p<.9);
 let belt=null;if(!moonT&&Math.min(AU[from],AU[to])<2.2&&Math.max(AU[from],AU[to])>3.3){const p0=(Math.log(2.2)-la)/(lb-la),p1=(Math.log(3.3)-la)/(lb-la);belt=[Math.min(p0,p1),Math.max(p0,p1)]}
 F={from,to,km,dur,t:0,p:0,ci:-1,sx:0,sy:.4,vx:0,obs:[],sp:1,ss:.5,hits:0,got:0,hit:0,arr:0,pass,belt,beltSaid:0,mood:'smile',mt:0,msg:null,dest:im(bodySrc(to,520)),orig:im(bodySrc(from,520))};
 fade=.8;fadeC='#05040f';
 say(`准备发射！我们飞去${B[to].zh}！用手指拖着飞船，躲开石头，收集星星！`,`Get ready! We're flying to ${en2(to)}! Drag the rocket to dodge rocks and grab stars!`)}
const ZS=.16;const fk=()=>[W*.066,H*.062];
function spawnRock(f,belt){const aim=Math.random()<(belt?.3:.42),n=9,sh=[];for(let i=0;i<n;i++)sh.push(rnd(.72,1.1));
 f.obs.push({k:'m',x:aim?f.sx+rnd(-.25,.25):rnd(-1.3,1.3),y:aim?f.sy+rnd(-.2,.2):rnd(-1,1),z:1,r:belt?rnd(.07,.13):rnd(.1,.19),rot:rnd(0,6),vr:rnd(-1.6,1.6),sh,
  col:pick(['#8b7d6b','#7a6f66','#9a8470','#6f6a73','#857560']),cr:[[rnd(-.4,.3),rnd(-.4,.3),rnd(.15,.28)],[rnd(-.3,.4),rnd(-.2,.4),rnd(.1,.2)]]})}
function spawnStars(f){const x=rnd(-.9,.9),y=rnd(-.75,.75),n=Math.random()<.5?3:1;for(let i=0;i<n;i++)f.obs.push({k:'s',x,y,z:1+i*.09,r:.08})}
function flyStep(dt){const f=F;f.t+=dt;const go=f.t>3,[kx,ky]=fk();
 const ci=Math.floor(f.t);if(ci!==f.ci&&ci<=3){f.ci=ci;if(ci<3)SFX.beep();else SFX.go()}
 const boost=go&&!f.arr&&K.b,spd=(boost?1.9:1)*(go?1:.12);
 let tx=f.sx,ty=f.sy;
 if(K.l||K.r||K.u||K.d){tx=f.sx+(K.r-K.l)*.5;ty=f.sy+(K.d-K.u)*.5}else if(ptr.on){tx=(ptr.x-W/2)*ZS/kx;ty=(ptr.y-H*.09-H/2)*ZS/ky}
 tx=clamp(tx,-1,1);ty=clamp(ty,-.85,.85);const nx=f.sx+(tx-f.sx)*Math.min(1,dt*6);f.vx=dt?(nx-f.sx)/dt:0;f.sx=nx;f.sy+=(ty-f.sy)*Math.min(1,dt*6);
 if(go&&!f.arr){f.p=Math.min(1,f.p+dt/f.dur*(boost?1.7:1));if(f.p>=1){f.arr=.001;say(`到达${B[f.to].zh}啦！准备降落！`,`We made it to ${en2(f.to)}! Get ready to land!`);SFX.win()}}
 if(f.arr){f.arr+=dt;if(f.arr>2.1){A().at=f.to;save();fadeC='#fff';fade=1.2;startPlat(f.to,f.got);return}}
 for(const s of SKY){s.pz=s.z;s.z-=dt*spd*.5;if(s.z<=.02){s.z=1;s.pz=1;s.x=rnd(-2.6,2.6);s.y=rnd(-2,2)}}
 const inBelt=f.belt&&f.p>f.belt[0]&&f.p<f.belt[1];
 if(inBelt&&!f.beltSaid){f.beltSaid=1;msg(f,'小行星带！好多石头，小心！','The asteroid belt! Lots of rocks, careful!',4);say('小行星带！好多石头，小心！','The asteroid belt! Lots of rocks, careful!')}
 if(go&&!f.arr&&f.p<.93){
  f.sp-=dt*spd;if(f.sp<=0){f.sp=inBelt?.36:.85;spawnRock(f,inBelt)}
  f.ss-=dt*spd;if(f.ss<=0){f.ss=1.3;spawnStars(f)}
  for(const q of f.pass)if(!q.done&&f.p>=q.p-.04){q.done=1;f.obs.push({k:'p',id:q.id,x:(Math.random()<.5?-1:1)*rnd(1.7,2.1),y:rnd(-.6,.1),z:1,r:.75,im:im(bodySrc(q.id,320))});
   msg(f,`经过${B[q.id].zh}！`,`Passing ${en2(q.id)}!`,3);say(`看！我们经过了${B[q.id].zh}！`,`Look! We're passing ${en2(q.id)}!`)}}
 for(const o of f.obs){const pz=o.z;o.z-=dt*spd*(o.k==='p'?.3:.55);o.rot=(o.rot||0)+(o.vr||0)*dt;
  if(o.k!=='p'&&pz>ZS&&o.z<=ZS){const dx=o.x-f.sx,dy=(o.y-f.sy)*ky/kx,dd=Math.hypot(dx,dy);
   if(o.k==='m'&&dd<o.r+.1&&f.hit<=0){f.hits++;f.hit=1.2;o.gone=1;setMood(f,'pout',1.3);SFX.no();if(f.hits%3===1)say('哎呀，撞到石头了！','Oops, a rock!')}
   else if(o.k==='s'&&dd<o.r+.17){f.got++;o.gone=1;sfx.coin();if(f.got%5===0)setMood(f,'grin',1)}}}
 f.obs=f.obs.filter(o=>o.z>.03&&!o.gone);
 f.hit=Math.max(0,f.hit-dt);if(f.mt>0){f.mt-=dt;if(f.mt<=0)f.mood='smile'}if(f.msg){f.msg.t-=dt;if(f.msg.t<=0)f.msg=null}}
function drawRock(o,x,y,r){c.save();c.translate(x,y);c.rotate(o.rot);c.beginPath();o.sh.forEach((k,i)=>{const a=i/o.sh.length*Math.PI*2;c.lineTo(Math.cos(a)*r*k,Math.sin(a)*r*k)});c.closePath();c.fillStyle=o.col;c.fill();
 c.save();c.clip();c.rotate(-o.rot);circ(r*.35,r*.4,r*.95,'rgba(0,0,0,.3)');circ(-r*.35,-r*.4,r*.55,'rgba(255,255,255,.13)');c.rotate(o.rot);for(const[a,b,q]of o.cr)circ(a*r,b*r,q*r,'rgba(0,0,0,.22)');c.restore();c.restore()}
function drawImg(i,x,y,w){if(!ok(i))return;const h=w*i.naturalHeight/i.naturalWidth;c.drawImage(i,x-w/2,y-h/2,w,h)}
function drawShip(x,y,s,bank,o){c.save();c.translate(x,y);c.rotate(bank);const u=s/100;c.scale(u,u);
 if(o.lit){const fl=(o.boost?34:18)+Math.random()*9;for(const fx of[-20,20]){ell(fx,36+fl*.45,9,fl*.55,'#ffb23d');ell(fx,36+fl*.3,4.5,fl*.32,'#fff3b0')}}
 c.fillStyle='#8b8fb3';rr(-29,20,17,17,4);c.fill();rr(12,20,17,17,4);c.fill();
 c.fillStyle='#ff6b5b';for(const m of[-1,1]){c.beginPath();c.moveTo(m*20,-4);c.lineTo(m*58,24);c.lineTo(m*54,33);c.lineTo(m*16,25);c.closePath();c.fill()}
 c.beginPath();c.moveTo(-7,-36);c.lineTo(0,-54);c.lineTo(7,-36);c.fill();
 ell(0,4,32,38,'#f4f5fb');c.strokeStyle='#c3c6de';c.lineWidth=2.5;c.stroke();
 c.save();c.beginPath();c.ellipse(0,4,32,38,0,0,Math.PI*2);c.clip();c.fillStyle='#ff6b5b';c.fillRect(-34,24,68,6);c.restore();
 circ(0,-8,27,'rgba(143,211,255,.35)');c.strokeStyle='#8fd3ff';c.lineWidth=3;c.stroke();circ(0,-8,23,'#fff');ell(0,-8,17.5,15.5,'#2b2768');drawFace(0,-8,16.5,14.5,o.mood);
 c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.arc(0,-8,13,-2.6,-1.95);c.stroke();
 c.fillStyle='#2b2768';c.font=`800 9px ${FF}`;c.textAlign='center';c.textBaseline='middle';c.fillText((S.name||'Felix').toUpperCase().slice(0,9),0,35);
 if(o.hit>0){c.strokeStyle=`rgba(143,211,255,${Math.min(1,o.hit)})`;c.lineWidth=5;c.beginPath();c.arc(0,0,64,0,Math.PI*2);c.stroke()}c.restore()}
function flyDraw(){const f=F,[kx,ky]=fk();
 const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'#1d1856');g.addColorStop(1,'#04030c');c.fillStyle=g;c.fillRect(0,0,W,H);
 const boost=K.b&&f.t>3;c.strokeStyle='rgba(255,255,255,.75)';c.fillStyle='#fff';
 for(const s of SKY){const x=W/2+s.x*kx/s.z,y=H/2+s.y*ky/s.z,r=Math.min(2.6,(1-s.z)*2.6+.3);if(boost&&s.pz){const px=W/2+s.x*kx/s.pz,py=H/2+s.y*ky/s.pz;c.lineWidth=r;c.beginPath();c.moveTo(px,py);c.lineTo(x,y);c.stroke()}else c.fillRect(x-r/2,y-r/2,r,r)}
 const sz=18+Math.pow(f.p,3)*Math.min(W,H)*.8+(f.arr?Math.pow(f.arr,2.4)*Math.max(W,H)*.9:0);
 drawImg(f.dest,W/2-f.sx*14,H/2-f.sy*10,sz*bw3(f.to));
 if(f.t<5){const k=1-f.t/5,s0=Math.min(W,H)*1.3*k*k;c.globalAlpha=Math.min(1,k*2);drawImg(f.orig,W/2,H*.92+f.t*f.t*H*.06,s0*bw3(f.from));c.globalAlpha=1}
 const obs=f.obs.slice().sort((a,b)=>b.z-a.z);
 const drawO=o=>{const x=W/2+o.x*kx/o.z,y=H/2+o.y*ky/o.z,r=o.r*kx/o.z;c.globalAlpha=clamp((1-o.z)*5,0,1);
  if(o.k==='m')drawRock(o,x,y,r);else if(o.k==='s'){circ(x,y,r*1.6,'rgba(255,211,77,.25)');star(x,y,r*1.15,.55+.45*Math.abs(Math.cos(T0*3+o.x*5)))}else drawImg(o.im,x,y,r*2*bw3(o.id));c.globalAlpha=1};
 obs.filter(o=>o.z>=ZS).forEach(drawO);
 const shx=W/2+f.sx*kx/ZS,shy=H/2+f.sy*ky/ZS;drawShip(shx+(f.hit>0?Math.sin(T0*60)*5:0),shy,Math.min(W,H)*.25,clamp(f.vx*.22,-.5,.5),{lit:f.t>2.6,boost,hit:f.hit,mood:f.mood});
 obs.filter(o=>o.z<ZS).forEach(drawO);
 /* HUD */
 const bw=Math.min(520,W-260),bx=W/2-bw/2,by=20;c.font=`800 20px ${FF}`;c.textBaseline='middle';
 c.fillStyle='rgba(14,12,42,.75)';rr(bx-14,by-6,bw+28,78,22);c.fill();
 c.textAlign='left';c.fillStyle='#fff';c.fillText(L(B[f.from].zh,B[f.from].en),bx,by+12);c.textAlign='right';c.fillText(L(B[f.to].zh,B[f.to].en),bx+bw,by+12);
 c.fillStyle='rgba(255,255,255,.2)';rr(bx,by+30,bw,12,6);c.fill();c.fillStyle='#ffb23d';rr(bx,by+30,Math.max(12,bw*f.p),12,6);c.fill();circ(bx+bw*f.p,by+36,9,'#fff');
 c.font=`700 16px ${FF}`;c.textAlign='center';c.fillStyle='#c9c6f2';const left=f.km*(1-f.p);c.fillText(f.p>=1?L('到啦！','We’re here!'):L(`还有${kmZh(left)}`,`${kmEn(left)} to go`),W/2,by+60);
 pill(W-20,20,String(f.got),{align:'right',icon:'star',size:24});
 if(f.t<3.9){const n=3-Math.floor(f.t),t=n>0?String(n):L('出发！','Go!');c.font=`800 ${Math.min(W,H)*.2}px ${FF}`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd34d';c.globalAlpha=1-(f.t%1)*.6;c.fillText(t,W/2,H*.42);c.globalAlpha=1}
 if(f.t<3.9&&f.t>.3)banner({zh:'用手指拖着飞船走',en:'Drag the rocket with your finger',t:Math.min(1,3.9-f.t)},H*.6);
 banner(f.msg,112)}

/* =================== PLATFORM LEVEL =================== */
function wpick(list,R){let s=0;for(const[,w]of list)s+=w;let r=R()*s;for(const[k,w]of list){r-=w;if(r<=0)return k}return list[0][0]}
function gen(id){const th=TH[id],R=rng(LV.indexOf(id)*7919+101),ri=(a,b)=>a+Math.floor(R()*(b-a+1));
 const N=th.gas?118:132,tl=new Uint8Array(N*ROWS),stars=[],ens=[];const set=(x,r,v)=>{if(x>=0&&x<N&&r>=0&&r<ROWS)tl[r*N+x]=v};
 const air=2*Math.sqrt(2*th.h/th.g),reach=RUN*air,maxGap=clamp(Math.floor(reach*.5),2,4),ph=Math.min(3,Math.floor(th.h*.75)),stepMax=clamp(Math.floor(th.h*.45),1,2);
 const arc=(x0,x1,y0,hg)=>{const n=Math.max(1,Math.round(x1-x0));for(let i=0;i<=n;i++)stars.push({x:x0+i,y:y0-Math.sin(i/n*Math.PI)*hg})};
 const enemy=(x,y)=>({x,y,vx:-1.3,w:.9,h:.85,ph:R()*6,dead:0});
 const boxAt=[.2,.48,.76].map(k=>Math.floor(N*k));let bi=0,gl=9,c=0,lastS='';
 if(!th.gas){const ground=(a,b)=>{for(let x=a;x<b;x++)for(let r=gl;r<ROWS;r++)set(x,r,1)};
  ground(0,10);c=10;const WS=[['flat',2],['gap',2.4],['step',1.6],['plat',1.6],['enemy',2.2],['pillar',1.2]];
  while(c<N-16){
   if(bi<3&&c>=boxAt[bi]){ground(c,c+7);set(c+2,gl-3,2);set(c+3,gl-3,3);set(c+4,gl-3,2);stars.push({x:c+3.5,y:gl-4.7});c+=7;bi++;continue}
   let s=c<14?'flat':wpick(WS,R);if(s===lastS&&s!=='flat')s='flat';lastS=s;
   if(s==='flat'){const n=ri(4,7);ground(c,c+n);arc(c+1.5,c+n-1.5,gl-1.2,1.1);c+=n}
   else if(s==='gap'){const w=ri(2,maxGap);if(th.lava)for(let x=c;x<c+w;x++)set(x,11,6);arc(c-.5,c+w+.5,gl-1.4,Math.min(th.h-1.6,3));c+=w;ground(c,c+3);c+=3}
   else if(s==='step'){let d=ri(1,stepMax)*(R()<.5?-1:1);if(gl+d<6||gl+d>9)d=-d;gl+=d;ground(c,c+5);stars.push({x:c+2.5,y:gl-1.2});c+=5}
   else if(s==='plat'){ground(c,c+9);const n=ri(3,4);for(let i=0;i<n;i++)set(c+3+i,gl-ph,2);arc(c+3.5,c+2.5+n,gl-ph-1.3,.5);c+=9}
   else if(s==='enemy'){const n=ri(6,8);ground(c,c+n);ens.push(enemy(c+n/2,gl));c+=n}
   else{ground(c,c+6);const hh=clamp(Math.floor(th.h*.55),1,2);for(let r=1;r<=hh;r++)set(c+3,gl-r,1);stars.push({x:c+3.5,y:gl-hh-1.3});c+=6}}
  ground(c,N)}
 else{const plat=(a,b,y)=>{for(let x=a;x<b;x++)set(x,y,5)};let y=9;plat(0,11,y);c=11;
  while(c<N-16){const g=ri(1,maxGap);arc(c-.5,c+g+.5,y-1.4,Math.min(th.h-1.5,2.4));c+=g;
   let d=ri(-stepMax,stepMax);if(y+d<6||y+d>9)d=-d;y+=d;const w=ri(4,8);plat(c,c+w,y);
   if(bi<3&&c>=boxAt[bi]){set(c+Math.floor(w/2),y-3,3);bi++}else if(w>=6&&R()<.6)ens.push(enemy(c+w/2,y));else arc(c+1,c+w-1,y-1.2,.5);c+=w}
  plat(c,N,y);gl=y}
 let cp=null;for(let x=Math.floor(N/2);x<N-20&&!cp;x++)for(let r=2;r<ROWS;r++){const v=tl[r*N+x];if(!v)continue;if((v===1||v===5)&&tl[r*N+x-1]===v&&tl[r*N+x+1]===v&&!tl[(r-1)*N+x])cp={x:x+.5,y:r};break}
 return{N,tl,stars,ens,flag:{x:N-6,y:gl},cp:cp||{x:N/2,y:9},start:{x:3,y:9}}}
let P=null;
function startPlat(id,carry=0){open();mode='plat';const th=TH[id],lv=gen(id),R=rng(id.length*31+7);
 P={id,th,...lv,p:{x:lv.start.x,y:lv.start.y,vx:0,vy:0,w:.8,h:1.3,on:1,co:0,dir:1,inv:0,kb:0,y0:lv.start.y},safe:{x:lv.start.x,y:lv.start.y},got:carry,parts:[],t:0,win:0,done:0,
  mood:'smile',mt:0,msg:null,bump:{},cpOn:0,cam:0,flagY:0,facts:0,lastSay:-9,
  sky:Array.from({length:110},()=>({x:R(),y:R()*.75,s:R()*1.8+.4})),ws:Array.from({length:th.wind?46:th.dust?40:0},()=>({x:R()*1.2,y:R(),l:R()*.06+.02,v:R()*.5+.6}))};
 btns();jq=0;msg(P,th.zh,th.en,5.5);say(th.zh,th.en)}
const tileAt=(x,r)=>x<0||x>=P.N||r<0||r>=ROWS?0:P.tl[r*P.N+x];
const solid=(x,r)=>{if(x<0)return 1;const v=tileAt(x,r);return v>=1&&v<=4};
function phys(dt){const p=P.p,th=P.th,ax=A().auto?1:(K.r-K.l);
 if(p.kb>0)p.kb-=dt;else{const acc=p.on?40:24;p.vx+=clamp(ax*RUN-p.vx,-acc*dt,acc*dt)}
 if(ax)p.dir=ax>0?1:-1;if(p.on)p.co=.1;else p.co-=dt;
 if(jq>0&&p.co>0){p.vy=-Math.sqrt(2*th.g*th.h);p.on=0;p.co=0;jq=0;sfx.jump()}
 p.vy=Math.min(p.vy+th.g*dt,20);const wind=th.wind?-(1.4+1.1*Math.sin(P.t*.7)):0,vx=p.vx+wind;
 p.x+=vx*dt;const r0=Math.floor(p.y-p.h),r1=Math.floor(p.y-.02);
 if(vx>0){const cx=Math.floor(p.x+p.w/2);for(let r=r0;r<=r1;r++)if(solid(cx,r)){p.x=cx-p.w/2-.001;p.vx=Math.min(0,p.vx);break}}
 else if(vx<0){const cx=Math.floor(p.x-p.w/2);for(let r=r0;r<=r1;r++)if(solid(cx,r)){p.x=cx+1+p.w/2+.001;p.vx=Math.max(0,p.vx);break}}
 const py=p.y;p.y+=p.vy*dt;p.on=0;const c0=Math.floor(p.x-p.w/2+.04),c1=Math.floor(p.x+p.w/2-.04);
 if(p.vy>=0){const r=Math.floor(p.y);for(let cx=c0;cx<=c1;cx++){const v=tileAt(cx,r);if((v>=1&&v<=4)||(v===5&&py<=r+.001)){p.y=r;p.vy=0;p.on=1;break}}}
 else{const r=Math.floor(p.y-p.h),mid=Math.floor(p.x);const cols=[mid,c0,c1];for(const cx of cols)if(solid(cx,r)){p.y=r+1+p.h;p.vy=0;if(tileAt(cx,r)===3)bumpBox(cx,r);break}}}
function bumpBox(cx,r){P.tl[r*P.N+cx]=4;P.bump[cx+','+r]=.3;SFX.ding();P.got++;for(let i=0;i<6;i++)P.parts.push({x:cx+.5,y:r,vx:rnd(-2,2),vy:rnd(-6,-3),l:.8,k:'s'});
 const id=P.id,fs=B[id].facts,f=fs[P.facts++%fs.length];
 const lv=P;setTimeout(()=>{if(mode==='plat'&&P===lv)modal({art:`<img src="${FA[id]?fart(id):img(id,180)}" alt="">`,title:L('知识宝盒！','Knowledge box!'),zh:f[0],en:f[1],onClose:()=>{jq=0}})},350)}
function fall(lava){const p=P.p,th=P.th;SFX.no();setMood(P,'pout',1.5);fadeC='#000';fade=.55;
 {P.lastSay=P.t;const m=lava?['好烫！是岩浆！再试一次！','Hot! That’s lava! Try again!']:th.gas?['掉进云里啦！再试一次！','Fell into the clouds! Try again!']:['哎呀，掉下去了！再试一次！','Oops, you fell! Try again!'];msg(P,m[0],m[1],2.5);for(const k in K)K[k]=0;if(window.KB)KB.gate(()=>{jq=0},[m[0].replace('再试一次！',''),m[1].replace(' Try again!','')]);else say(m[0],m[1])}
 p.x=P.safe.x;p.y=P.safe.y;p.vx=p.vy=0;p.inv=1.5;p.on=1}
function platStep(dt){const th=P.th,p=P.p;P.t+=dt;if(P.mt>0){P.mt-=dt;if(P.mt<=0)P.mood='smile'}if(P.msg){P.msg.t-=dt;if(P.msg.t<=0)P.msg=null}
 for(const k in P.bump){P.bump[k]-=dt;if(P.bump[k]<=0)delete P.bump[k]}
 for(const q of P.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=14*dt;q.l-=dt}P.parts=P.parts.filter(q=>q.l>0);
 for(const w of P.ws){w.x-=w.v*dt*(th.wind?1:.25);if(w.x<-.1){w.x=1.1;w.y=Math.random()}}
 const T=Math.min(H/ROWS,W/(W>H?15:11)),vc=W/T;
 if(P.win){winStep(dt);P.cam=clamp(p.x-vc*.38,0,Math.max(0,P.N-vc));return}
 p.y0=p.y;const n=Math.max(1,Math.ceil(dt*120));for(let i=0;i<n;i++)phys(dt/n);jq=Math.max(0,jq-dt);
 p.inv=Math.max(0,p.inv-dt);if(p.on&&Math.abs(p.vx)>.4)p.ph=(p.ph||0)+dt*14;
 if(p.on){const a=tileAt(Math.floor(p.x-p.w/2+.05),Math.floor(p.y)),b=tileAt(Math.floor(p.x+p.w/2-.05),Math.floor(p.y));if(a&&b&&a!==6&&b!==6&&p.inv<=0)P.safe={x:p.x,y:p.y}}
 if(th.lava&&p.y>11.15&&tileAt(Math.floor(p.x),11)===6)fall(1);else if(p.y>ROWS+1.5)fall(0);
 for(const e of P.ens){if(e.dead){e.dead+=dt;continue}const nx=e.x+e.vx*dt,fr=Math.floor(e.vx>0?nx+e.w/2:nx-e.w/2),below=tileAt(fr,Math.floor(e.y+.01));
  if(solid(fr,Math.floor(e.y-.5))||!(below>=1&&below<=5))e.vx=-e.vx;else e.x=nx;e.ph+=dt*8;
  if(Math.abs(p.x-e.x)<(p.w+e.w)/2*.85&&p.y>e.y-e.h+.05&&p.y-p.h<e.y){
   if(p.vy>0&&p.y0<=e.y-e.h+.4){e.dead=.001;p.vy=-Math.sqrt(2*th.g*th.h*.55);sfx.stomp();P.got+=2;setMood(P,'grin',.9);for(let i=0;i<5;i++)P.parts.push({x:e.x,y:e.y-.4,vx:rnd(-3,3),vy:rnd(-7,-3),l:.9,k:'s'})}
   else if(p.inv<=0){p.inv=1.6;p.kb=.25;p.vx=(p.x<e.x?-1:1)*5;p.vy=-Math.sqrt(2*th.g*1.1);p.on=0;SFX.no();setMood(P,'pout',1.3);if(P.t-P.lastSay>5){P.lastSay=P.t;say('哎呀！小心外星怪！跳到它头上！','Ouch! Jump on the alien’s head!')}}}}
 P.ens=P.ens.filter(e=>!e.dead||e.dead<.5);
 for(const s of P.stars)if(!s.got&&Math.abs(s.x-p.x)<.7&&Math.abs(s.y-(p.y-p.h/2))<.85){s.got=1;P.got++;sfx.coin();P.parts.push({x:s.x,y:s.y,vx:0,vy:-3,l:.4,k:'p'})}
 if(!P.cpOn&&p.x>=P.cp.x){P.cpOn=1;P.safe={x:P.cp.x,y:P.cp.y};SFX.ding();msg(P,'检查点！掉下去会从这里开始。','Checkpoint! You’ll restart here.',2.5)}
 if(p.x>=P.flag.x-.5)startWin();
 P.cam=clamp(p.x-vc*.38,0,Math.max(0,P.N-vc))}
function nextLv(id){const a=A(),i=LV.indexOf(id);for(let k=1;k<=LV.length;k++){const n=LV[(i+k)%LV.length];if(!a.done[n])return n}return LV[(i+1)%LV.length]}
function startWin(){if(P.win)return;P.win=.001;const p=P.p;p.vx=0;p.vy=Math.max(0,p.vy);SFX.win();confetti();setMood(P,'grin',99);
 const a=A(),first=!a.done[P.id];a.done[P.id]=1;a.best[P.id]=Math.max(a.best[P.id]||0,P.got);a.at=P.id;save();P.earn=(first?3:1)+Math.floor(P.got/10);
 say(`太棒了！{n}在${B[P.id].zh}插上了旗子！`,`Hooray! {n} planted a flag on ${en2(P.id)}!`)}
function winStep(dt){const p=P.p;P.win+=dt;const fx=P.flag.x-.7;if(p.x<fx){p.x=Math.min(fx,p.x+3*dt);p.ph=(p.ph||0)+dt*14}
 if(!p.on){p.vy=Math.min(p.vy+P.th.g*dt,20);p.y+=p.vy*dt;if(p.y>=P.flag.y){p.y=P.flag.y;p.on=1;p.vy=0}}
 P.flagY=Math.min(1,P.win/1.6);
 if(P.win>2.8&&!P.done){P.done=1;addStars(P.earn);const b=B[P.id],nx=nextLv(P.id);
  modal({art:astro('','grin'),title:L(`登上${b.zh}！`,`${b.en} cleared!`),zh:`{n}收集了${P.got}颗小星星，得到${P.earn}颗大星星！下一站去${B[nx].zh}吗？`,en:`{n} collected ${P.got} stars and earned ${P.earn} big stars! Fly to ${en2(nx)} next?`,
   btns:[{zh:`飞去${B[nx].zh}`,en:`Fly to ${B[nx].en}`,fn:()=>startFly(nx)},{zh:'再玩一次',en:'Play again',fn:()=>startPlat(P.id)},{zh:'冒险地图',en:'Adventure map',fn:exitAdv}],
   onClose:()=>setTimeout(()=>{if(mode==='plat'&&P.done)exitAdv()},0)})}}

/* ---------- level drawing ---------- */
function hills(col,par,base,amp,wl,T){const off=P.cam*T*par;c.fillStyle=col;c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20){const wx=x+off;c.lineTo(x,base-amp*(.6+.4*Math.sin(wx/wl)+.25*Math.sin(wx/(wl*.37)+1)))}c.lineTo(W,H);c.closePath();c.fill()}
function heart(x,y,s,col){c.fillStyle=col;c.beginPath();c.moveTo(x,y+s*.35);c.bezierCurveTo(x-s*1.1,y-s*.3,x-s*.45,y-s*.95,x,y-s*.45);c.bezierCurveTo(x+s*.45,y-s*.95,x+s*1.1,y-s*.3,x,y+s*.35);c.fill()}
function drawBg(th,T,oy){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,th.sky[0]);g.addColorStop(1,th.sky[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 if(th.dark){c.fillStyle='#fff';for(const s of P.sky){const x=((s.x*W*1.6-P.cam*T*.03)%(W*1.6)+W*1.6)%(W*1.6);c.globalAlpha=.5+.5*Math.abs(Math.sin(T0+s.x*40));c.fillRect(x,s.y*H,s.s,s.s)}c.globalAlpha=1}
 const base=oy+9*T,par=P.cam*T,bg=th.bg;
 if(bg==='sun'){const x=W*.78-par*.02,y=H*.3,r=H*.3,gg=c.createRadialGradient(x,y,r*.6,x,y,r*1.7);gg.addColorStop(0,'rgba(255,200,80,.55)');gg.addColorStop(1,'rgba(255,150,40,0)');c.fillStyle=gg;c.fillRect(0,0,W,H);circ(x,y,r,'#ffcf4d');circ(x-r*.15,y-r*.1,r*.8,'#ffe07a');hills('#3a3436',.15,base-T*.5,T*2.2,260,T)}
 else if(bg==='volcano'){for(let i=0;i<5;i++){c.fillStyle=`rgba(255,${200+i*8},120,.22)`;const yy=H*(.08+i*.11),off=((T0*12*(i%2?1:-1)+i*200)%W+W)%W;rr(off-W,yy,W*.9,H*.06,H*.03);c.fill();rr(off+W*.1,yy,W*.9,H*.06,H*.03);c.fill()}
  for(let k=-1;k<4;k++){const x=((k*520-par*.2)%(520*4)+520*4)%(520*4)-300,b2=base-T*.4;c.fillStyle='#6e3b17';c.beginPath();c.moveTo(x,b2);c.lineTo(x+150,b2-T*3.6);c.lineTo(x+200,b2-T*3.6);c.lineTo(x+350,b2);c.fill();ell(x+175,b2-T*3.6,32,10,'#ff7a2a')}hills('#8a4a1e',.3,base,T*1.2,180,T)}
 else if(bg==='earth'){circ(W*.86,H*.16,Math.min(56,H*.07),'#ffe36b');for(let i=0;i<6;i++){const x=((i*330-par*.08-T0*8)%(W+400)+W+400)%(W+400)-200,y=H*(.12+(i%3)*.09);ell(x,y,70,22,'rgba(255,255,255,.9)');ell(x+30,y-14,40,22,'rgba(255,255,255,.9)')}
  hills('#8fd6a0',.12,base-T*1.2,T*2,300,T);hills('#5fbf5f',.3,base,T*1.3,170,T)}
 else if(bg==='moon'){drawImg(im(img('earth',220)),W*.8-par*.015,H*.2,Math.min(W,H)*.2);hills('#4a4a52',.15,base-T*.6,T*1.8,240,T)}
 else if(bg==='mars'){circ(W*.18,H*.16,20,'#fff2d6');const ox=((900-par*.1)%(W*2.5)+W*2.5)%(W*2.5)-W*.6;c.fillStyle='#b86a4c';c.beginPath();c.moveTo(ox,base);c.lineTo(ox+W*.35,base-T*4);c.lineTo(ox+W*.55,base-T*4);c.lineTo(ox+W*.9,base);c.fill();hills('#c06a48',.25,base,T*1.4,200,T)}
 else if(bg==='bands'){for(let i=0;i<8;i++){c.fillStyle=i%2?'rgba(150,80,35,.28)':'rgba(255,245,220,.3)';const off=Math.sin(T0*.2+i)*40;c.fillRect(-60+off,H*i/8,W+120,H/8*.8)}const x=((W*.7-par*.04)%(W*1.6)+W*1.6)%(W*1.6);ell(x,H*.32,Math.min(130,W*.12),Math.min(60,H*.07),'rgba(190,80,55,.75)')}
 else if(bg==='saturn'){const x=W*.72-par*.03;c.globalAlpha=.95;drawImg(im(img('saturn',560)),x,H*.78,Math.min(W*1.1,1300));c.globalAlpha=1}
 else if(bg==='uranus'){for(let i=0;i<5;i++){c.fillStyle='rgba(255,255,255,.12)';c.fillRect(0,H*(.1+i*.17),W,H*.07)}c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=3;const x=((W*.75-par*.03)%(W*1.5)+W*1.5)%(W*1.5);for(const rx of[36,50]){c.beginPath();c.ellipse(x,H*.36,rx,rx*4,0,0,Math.PI*2);c.stroke()}}
 else if(bg==='neptune'){for(let i=0;i<6;i++){c.fillStyle=i%2?'rgba(10,20,80,.25)':'rgba(120,170,255,.15)';c.fillRect(0,H*i/6,W,H/6*.7)}const x=((W*.7-par*.04)%(W*1.6)+W*1.6)%(W*1.6);ell(x,H*.3,90,40,'rgba(10,20,70,.55)')}
 else if(bg==='pluto'){circ(W*.2,H*.2,34,'#9b958f');circ(W*.2-8,H*.2-8,26,'#b7b1aa');hills('#6d6573',.1,base-T*1.4,T*2.4,280,T);const hx=((W*.6-par*.18)%(W*1.8)+W*1.8)%(W*1.8);heart(hx,base-T*1.6,T*2.4,'#f6efe6');hills('#9e9aa8',.25,base-T*.2,T*1.2,190,T)}
 if(th.gas&&th.bg==='bands'){c.fillStyle='rgba(170,110,60,.85)';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W+20;x+=20)c.lineTo(x,oy+11.4*T+Math.sin((x+par*.6)/60+T0)*T*.18);c.lineTo(W,H);c.fill()}
 else if(th.gas&&th.bg!=='saturn'){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,oy+11.5*T,W,H)}
 if(P.ws.length){c.strokeStyle=th.wind?'rgba(255,255,255,.6)':'rgba(255,220,190,.55)';c.lineWidth=3;for(const w of P.ws){const x=w.x*W,y=w.y*H;c.beginPath();c.moveTo(x,y);c.lineTo(x+w.l*W*(th.wind?1:.15),y);c.stroke()}}}
function drawTile(v,cx,r,x,y,T,th){
 if(v===1){c.fillStyle=th.gnd;c.fillRect(x-.5,y-.5,T+1,T+1);const h1=hash(cx,r);if(h1<.4)circ(x+T*(.2+hash(r,cx)*.6),y+T*(.35+h1),T*(.07+h1*.18),th.dk);
  const ab=tileAt(cx,r-1);if(!(ab>=1&&ab<=4)){c.fillStyle=th.top;c.fillRect(x-.5,y-.5,T+1,T*.28);for(let i=0;i<3;i++)circ(x+T*(i+.5)/3,y+T*.26,T*.1,th.top);
   if(th.grass){c.fillStyle='#3f9e45';for(let i=0;i<4;i++){const gx=x+T*(i+.3)/4;c.beginPath();c.moveTo(gx,y);c.lineTo(gx+T*.05,y-T*.14);c.lineTo(gx+T*.1,y);c.fill()}}
   if(th.crater&&hash(cx,r+7)<.3)ell(x+T*.5,y+T*.12,T*.26,T*.07,th.dk)}}
 else if(v===2){c.fillStyle=th.dk||'#555';rr(x+1,y+1,T-2,T-2,T*.18);c.fill();c.fillStyle='rgba(255,255,255,.18)';rr(x+T*.12,y+T*.1,T*.5,T*.16,T*.08);c.fill();c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=2;c.beginPath();c.moveTo(x+T*.6,y+T*.35);c.lineTo(x+T*.45,y+T*.6);c.lineTo(x+T*.6,y+T*.8);c.stroke()}
 else if(v===3||v===4){const b=P.bump[cx+','+r]||0,yy=y-Math.sin(b/.3*Math.PI)*T*.25,on=v===3;
  if(on){circ(x+T/2,yy+T/2,T*(.62+.06*Math.sin(T0*4)),'rgba(255,211,77,.25)')}c.fillStyle=on?'#6a5cf0':'#3d3a66';rr(x+2,yy+2,T-4,T-4,T*.2);c.fill();c.strokeStyle=on?'#ffd34d':'#5d5a8a';c.lineWidth=3;c.stroke();
  circ(x+T/2,yy+T/2,T*.15,on?'#fff':'#6d6a99');c.strokeStyle=on?'#fff':'#6d6a99';c.lineWidth=2.5;c.beginPath();c.ellipse(x+T/2,yy+T/2,T*.32,T*.1,-.35,0,Math.PI*2);c.stroke()}
 else if(v===5){const l=tileAt(cx-1,r)===5,rt=tileAt(cx+1,r)===5;
  if(th.ps==='cloud'){ell(x+T/2,y+T*.55,T*.62,T*.32,th.pdk);circ(x+T*.3,y+T*.35,T*(.26+hash(cx,1)*.1),th.plat);circ(x+T*.72,y+T*.3,T*(.28+hash(cx,2)*.1),th.plat);c.fillStyle=th.plat;rr(x-(l?2:-2),y+T*.3,T+(l?2:-2)+(rt?2:-2),T*.36,T*.18);c.fill()}
  else if(th.ps==='rock'){c.fillStyle=th.pdk;rr(x+(l?-1:3),y+T*.15,T+(l?1:-3)+(rt?1:-3),T*.75,T*.2);c.fill();c.fillStyle=th.plat;rr(x+(l?-1:3),y+T*.05,T+(l?1:-3)+(rt?1:-3),T*.45,T*.18);c.fill();if(hash(cx,3)<.4)circ(x+T*hash(cx,4),y+T*.2,2.5,'#fff')}
  else{c.fillStyle=th.pdk;rr(x+(l?-1:2),y+T*.1,T+(l?1:-2)+(rt?1:-2),T*.6,T*.14);c.fill();c.fillStyle=th.plat;rr(x+(l?-1:2),y,T+(l?1:-2)+(rt?1:-2),T*.3,T*.14);c.fill();
   if(hash(cx,5)<.5){c.fillStyle=th.pdk;c.beginPath();c.moveTo(x+T*.3,y+T*.68);c.lineTo(x+T*.4,y+T*.95);c.lineTo(x+T*.5,y+T*.68);c.fill()}}}
 else if(v===6){const g=c.createLinearGradient(0,y,0,y+T);g.addColorStop(0,'#ffcf4d');g.addColorStop(1,'#ff5a1f');c.fillStyle=g;c.beginPath();c.moveTo(x,y+T);for(let i=0;i<=4;i++)c.lineTo(x+T*i/4,y+T*.25+Math.sin(T0*4+cx*2+i*1.6)*T*.08);c.lineTo(x+T,y+T);c.fill();
  if(hash(cx,Math.floor(T0*2))<.2)circ(x+T*.5,y+T*.2,T*.06,'#fff3b0')}}
function drawEnemy(e,x,y,T,th){const w=e.w*T,h=e.h*T;if(e.dead){c.globalAlpha=Math.max(0,1-e.dead/.5);ell(x,y-h*.12,w*.62,h*.14,th.en);c.globalAlpha=1;return}
 const bob=Math.sin(e.ph)*T*.04,d=e.vx>0?1:-1;ell(x-w*.25+Math.sin(e.ph)*T*.05,y-T*.05,w*.17,T*.07,'#2b2768');ell(x+w*.25-Math.sin(e.ph)*T*.05,y-T*.05,w*.17,T*.07,'#2b2768');
 c.strokeStyle=th.en;c.lineWidth=T*.06;c.beginPath();c.moveTo(x,y-h+bob);c.lineTo(x+d*T*.12,y-h-T*.25+bob);c.stroke();circ(x+d*T*.12,y-h-T*.25+bob,T*.08,'#ffd34d');
 ell(x,y-h*.5+bob,w*.52,h*.5,th.en);ell(x,y-h*.32+bob,w*.32,h*.22,'rgba(255,255,255,.25)');
 for(const s of[-1,1]){circ(x+s*w*.17,y-h*.6+bob,w*.14,'#fff');circ(x+s*w*.17+d*w*.05,y-h*.6+bob,w*.065,'#1b1b2f')}
 c.strokeStyle='#1b1b2f';c.lineWidth=T*.04;c.beginPath();c.arc(x,y-h*.42+bob,w*.12,.4,Math.PI-.4);c.stroke()}
function platDraw(){const th=P.th,T=Math.min(H/ROWS,W/(W>H?15:11)),oy=H-ROWS*T,vc=W/T,p=P.p,sx=x=>(x-P.cam)*T,sy=y=>oy+y*T;
 drawBg(th,T,oy);
 const c0=Math.max(0,Math.floor(P.cam)-1),c1=Math.min(P.N-1,Math.ceil(P.cam+vc)+1);
 for(let r=0;r<ROWS;r++)for(let cx=c0;cx<=c1;cx++){const v=P.tl[r*P.N+cx];if(v)drawTile(v,cx,r,sx(cx),sy(r),T,th)}
 for(const s of P.stars)if(!s.got&&s.x>=c0-1&&s.x<=c1+1){const x=sx(s.x),y=sy(s.y);star(x,y,T*.3,.5+.5*Math.abs(Math.cos(T0*3+s.x)));}
 const cpx=sx(P.cp.x),cpy=sy(P.cp.y);c.fillStyle='#d5d7ea';c.fillRect(cpx-3,cpy-T*2.2,6,T*2.2);if(P.cpOn)circ(cpx,cpy-T*2.3,T*.45,'rgba(87,227,155,.35)');circ(cpx,cpy-T*2.3,T*.22,P.cpOn?'#57e39b':'#6b6890');
 const fxp=sx(P.flag.x),fyp=sy(P.flag.y),top=fyp-T*4.2;ell(fxp,fyp-T*.1,T*.45,T*.18,'#6b6890');c.fillStyle='#e6e8f5';c.fillRect(fxp-3,top,6,T*4.2);circ(fxp,top,T*.16,'#ffd34d');
 const fy=top+T*.2+(1-P.flagY)*T*2.4,wv=Math.sin(T0*6)*T*.08;c.fillStyle='#ff6b5b';c.beginPath();c.moveTo(fxp+3,fy);c.quadraticCurveTo(fxp+T*.9,fy+wv-T*.1,fxp+T*1.8,fy+wv);c.lineTo(fxp+T*1.8,fy+T+wv);c.quadraticCurveTo(fxp+T*.9,fy+T+wv-T*.1,fxp+3,fy+T);c.fill();
 c.fillStyle='#fff';c.font=`800 ${Math.round(T*.32)}px ${FF}`;c.textAlign='center';c.textBaseline='middle';c.fillText((S.name||'Felix').slice(0,8),fxp+T*.95,fy+T*.5+wv*.6);
 for(const e of P.ens){const x=sx(e.x);if(x>-T*2&&x<W+T*2)drawEnemy(e,x,sy(e.y),T,th)}
 drawAstro(sx(p.x),sy(p.y),T*1.7,{dir:p.dir,run:p.on&&(Math.abs(p.vx)>.4||P.win)?p.ph:0,air:!p.on,flick:p.inv>0,mood:P.mood});
 for(const q of P.parts){c.globalAlpha=Math.min(1,q.l*2);if(q.k==='s')star(sx(q.x),sy(q.y),T*.18);else{c.fillStyle='#fff3b0';c.font=`800 ${Math.round(T*.4)}px ${FF}`;c.textAlign='center';c.fillText('+1',sx(q.x),sy(q.y))}c.globalAlpha=1}
 /* HUD */
 pill(86,20,String(P.got),{icon:'star',size:24});
 const nm=L(B[P.id].zh,B[P.id].en);pill(W/2,14,nm,{align:'center',size:22});
 const bw=Math.min(360,W*.4),bx=W/2-bw/2,byy=66;c.fillStyle='rgba(255,255,255,.3)';rr(bx,byy,bw,8,4);c.fill();const k=clamp(p.x/P.flag.x,0,1);c.fillStyle='#57e39b';rr(bx,byy,bw*k,8,4);c.fill();
 c.fillStyle='#ff6b5b';c.fillRect(bx+bw-2,byy-14,4,22);c.beginPath();c.moveTo(bx+bw+2,byy-14);c.lineTo(bx+bw+16,byy-9);c.lineTo(bx+bw+2,byy-4);c.fill();
 circ(bx+bw*k,byy+4,15,'#fff');drawFace(bx+bw*k,byy+4,13,13,P.mood);
 banner(P.msg,96)}

/* =================== adventure menu =================== */
function render(){const w=$('#advWrap');if(!w)return;const a=A(),nd=LV.filter(id=>a.done[id]).length;
 const cards=['sun',...LV].map(id=>{const b=B[id],sun=id==='sun';return`<button class="lv${sun?' sun':''}" data-lv="${id}">${a.at===id?`<span class="tg here">${L('飞船在这','Ship here')}</span>`:''}${a.done[id]?`<span class="tg flagd">${L('已插旗','Flag')} ✓</span>`:''}<img src="${bodySrc(id,140)}" alt=""><span>${L(b.zh,b.en)}</span><small>${sun?L('太热了，不能降落','Too hot to land'):L(TH[id].tag[0],TH[id].tag[1])}</small></button>`}).join('');
 w.innerHTML=`<h2 class="sec">${L('太空冒险','Space adventure')}</h2><p class="lead">${tx('开飞船飞到一个星球，在上面闯一关，插上{n}的旗子！','Fly the rocket to a world, run through its level, and plant {n}’s flag!')}</p>
<div class="advhead"><div class="advat"><img src="${bodySrc(a.at,100)}" alt="">${L('飞船停在：','Rocket is at: ')}${L(B[a.at].zh,B[a.at].en)}</div><div class="advat">${FLAGSVG}${nd} / ${LV.length}</div>
<label class="autot"><input type="checkbox" id="advAuto" ${a.auto?'checked':''}>${L('自动往前跑（点屏幕就跳）','Auto-run (tap to jump)')}</label></div>
<div class="lvgrid">${cards}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('#advWrap [data-lv]');if(!b)return;SFX.tap();const id=b.dataset.lv;
 if(id==='sun'){say('太阳太热了，飞船不能降落！我们去别的星球吧。','The Sun is far too hot to land on! Let’s pick another world.');return}startFly(id)});
document.addEventListener('change',e=>{if(e.target.id!=='advAuto')return;A().auto=e.target.checked;save();SFX.tap();if(e.target.checked)say('自动跑打开了：小宇航员会自己往前跑，点屏幕就能跳！','Auto-run is on: the astronaut runs by itself. Tap to jump!')});
window.ADV={render,startFly,startPlat,exit:exitAdv,_:()=>({mode,F,P,K,platStep,jump:()=>{jq=.18}})};
})();
