/* Felix space: Planet Heroes, a side-on adventure where Felix IS the planet.
   Each planet has an element (fire, water, metal, wood, soil, ice) and a real trait of its own,
   and every obstacle needs the right planet. World units are tiles, y points up. */
(()=>{
const F=window.FX;if(!F)return;
const {S,B,say,SFX,save,addStars,confetti,modal,L,tx,tone,toast}=F;
const $=s=>document.querySelector(s);
const st=()=>{const h=S.hero||(S.hero={});h.done=h.done||{};h.best=h.best||{};h.met=h.met||{};h.won=h.won||{};return h};
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=k=>k<0?0:k>1?1:k*k*(3-2*k);

/* ---------- the nine heroes ---------- */
const EL={fire:{zh:'火',en:'Fire',c:'#ff7a2a'},water:{zh:'水',en:'Water',c:'#3fa9ff'},metal:{zh:'金',en:'Metal',c:'#f0b92e'},wood:{zh:'木',en:'Wood',c:'#4cc25f'},soil:{zh:'土',en:'Soil',c:'#b9824a'},ice:{zh:'冰',en:'Ice',c:'#9be8ff'}};
const HK=['sun','mercury','venus','earth','mars','jupiter','saturn','uranus','neptune'];
const H={
 sun:{el:'fire',s:1.28,c:'#ffc22e',zh:'太阳！火！',en:'Sun! Fire!',iz:'太阳代表火，能把冰融化。太阳还会发光，能让太阳能门打开！',ie:'The Sun is fire. It melts ice! The Sun also shines, so it can open solar doors!'},
 mercury:{el:'water',s:0.6,sp:6.1,c:'#7fb4d8',zh:'水星！水！',en:'Mercury! Water!',iz:'水星代表水，能把火浇灭。它是最小的行星，能钻过小小的洞！',ie:'Mercury is water. It puts out fires! It is the smallest planet, so it fits through tiny holes!'},
 venus:{el:'metal',s:1,c:'#f3c04a',zh:'金星！金！',en:'Venus! Metal!',iz:'金星代表金，金光闪闪的圆环能把刺藤剪断！',ie:'Venus is metal. Its shiny gold ring cuts through thorny vines!'},
 earth:{el:'wood',s:1,c:'#3f8fe0',zh:'地球！木！',en:'Earth! Wood!',iz:'地球上有好多大树，所以它代表木，能种出高高的豆苗！',ie:'Earth is full of trees, so it is wood. It grows tall beanstalks!'},
 mars:{el:'fire',s:0.84,g:12.6,j:10.5,c:'#e2643a',zh:'火星！火！',en:'Mars! Fire!',iz:'火星代表火，能把冰融化。火星的重力小，所以跳得特别高，特别远！',ie:'Mars is fire. It melts ice! Gravity on Mars is weak, so it jumps extra high and extra far!'},
 jupiter:{el:'wood',s:1.42,sp:4.8,c:'#d9a066',zh:'木星！木！',en:'Jupiter! Wood!',iz:'木星代表木，能种出豆苗。它是最大最重的行星，能撞碎大石头！',ie:'Jupiter is wood. It grows beanstalks! It is the biggest and heaviest planet, so it smashes big rocks!'},
 saturn:{el:'soil',s:1.08,c:'#e8cf8a',zh:'土星！土！',en:'Saturn! Soil!',iz:'土星代表土，能把大坑填平。土星比水还轻，能浮在水上！',ie:'Saturn is soil. It fills up big pits! Saturn is lighter than water, so it can float!'},
 uranus:{el:'ice',s:1.04,c:'#9fe6e8',zh:'天王星！冰！',en:'Uranus! Ice!',iz:'天王星代表冰，能把水冻住。它的外面全是气体，能变成一团气，从栏杆中间挤过去！',ie:'Uranus is ice. It freezes water! It is wrapped in gas, so it can turn into a cloud and squeeze through bars!'},
 neptune:{el:'ice',s:1.04,c:'#3f6be8',zh:'海王星！冰！',en:'Neptune! Ice!',iz:'海王星代表冰，能把水冻住。它的风是最快的，能吹动大风车。它也能变成气体！',ie:'Neptune is ice. It freezes water! It has the fastest winds, so it can spin windmills. It can turn into gas too!'}};
const GAS=['uranus','neptune'];

/* ---------- obstacles: who solves them and what is said ---------- */
const PZ={
 ice:{el:['fire'],ask:['冰墙挡住了！谁能把冰融化？','An ice wall! Who can melt it?'],hint:[[['sun','mars'],'要用火！点一点发亮的星球！','Use fire! Tap the glowing planet!']],ok:['冰融化啦，变成水了！','The ice melted into water!'],icon:'ice'},
 fire:{el:['water','ice'],ask:['火好大呀！谁能把火浇灭？','What a big fire! Who can put it out?'],hint:[[['mercury'],'要用水！点一点发亮的星球！','Use water! Tap the glowing planet!'],[['uranus','neptune'],'冰雪也能灭火！点一点发亮的星球！','Snow can put out fire too! Tap the glowing planet!']],ok:['火灭啦！','The fire is out!'],icon:'fire'},
 icefire:{el:['fire','water','ice'],ask:['火上面挂着一块冰！冰融化了，会变成什么？','There is ice above the fire! What does melting ice turn into?'],hint:[[['sun','mars'],'用火把上面的冰融化，水就会把火浇灭！','Melt the ice with fire, and the water will put the fire out!'],[['mercury','uranus','neptune'],'要用水！点一点发亮的星球！','Use water! Tap the glowing planet!']],ok:['冰变成水，把火浇灭啦！','The ice turned into water and put out the fire!'],icon:'icefire'},
 pool:{el:['ice'],pass:['saturn','mars'],ask:['前面是深深的水！怎么过去呢？','Deep water ahead! How can we cross?'],hint:[[['uranus','neptune'],'用冰把水冻住，就能走过去！','Freeze the water with ice, then walk across!'],[['saturn'],'土星很轻，会浮在水上！','Saturn is light. It floats on water!']],ok:['水冻成冰啦，可以走过去了！','The water froze! Now we can walk across!'],icon:'pool'},
 pit:{el:['soil'],pass:['mars'],ask:['好大的坑呀！怎么过去呢？','What a big pit! How can we cross?'],hint:[[['saturn'],'要用土！把大坑填平！','Use soil! Fill up the pit!'],[['mars'],'火星跳得又高又远！换成火星跳过去！','Mars jumps high and far! Switch to Mars and jump!']],ok:['大坑填平啦！','The pit is all filled up!'],icon:'pit'},
 thorn:{el:['metal','fire'],ask:['刺藤挡住了路！谁能剪断它？','Thorny vines! Who can cut them?'],hint:[[['venus'],'要用金！金星的圆环最锋利！','Use metal! The gold ring of Venus is sharp!'],[['sun','mars'],'要用火！点一点发亮的星球！','Use fire! Tap the glowing planet!']],ok:['刺藤不见啦！','The thorns are gone!'],icon:'thorn'},
 cliff:{el:['wood'],pass:['mars'],ask:['好高的山呀！怎么上去呢？','What a tall cliff! How do we get up?'],hint:[[['earth','jupiter'],'要用木！种一棵高高的豆苗！','Use wood! Grow a tall beanstalk!'],[['mars'],'火星跳得又高又远！换成火星跳过去！','Mars jumps high and far! Switch to Mars and jump!']],ok:['豆苗长高啦，踩着叶子跳上去！','The beanstalk grew! Jump up on the leaves!'],icon:'cliff'},
 rock:{by:['jupiter'],ask:['大石头挡住了！谁最大最重，能撞碎它？','Big rocks! Who is big and heavy enough to smash them?'],hint:[[['jupiter'],'换成木星，用力撞过去！','Switch to Jupiter and bump into them!']],ok:['轰隆！石头碎啦！','Boom! The rocks broke!'],icon:'rock'},
 tunnel:{touch:['mercury'],ask:['这个洞好小呀！谁能钻过去？','What a tiny hole! Who can fit through?'],hint:[[['mercury'],'换成最小的水星，钻过去！','Switch to tiny Mercury and go through!']],ok:['钻过来啦！水星是最小的行星。','You made it! Mercury is the smallest planet.'],icon:'tunnel'},
 grate:{touch:GAS,ask:['铁栏杆挡住了！谁能变成气体，挤过去？','Metal bars! Who can turn into gas and squeeze through?'],hint:[[GAS,'换成蓝色的冰巨星，变成一团气！','Switch to a blue ice giant and turn into a cloud!']],ok:['变成气体，挤过来啦！','You turned into gas and squeezed through!'],icon:'grate'},
 solar:{by:['sun'],ask:['这是太阳能门，要有阳光才会开！','This is a solar door. It needs sunlight to open!'],hint:[[['sun'],'换成太阳，照亮它！','Switch to the Sun and shine on it!']],ok:['有阳光，就有电，门开啦！','Sunlight makes electricity! The door is open!'],icon:'solar'},
 mill:{by:['neptune'],ask:['风车转起来，桥才会放下来。谁的风最大？','The windmill must spin to lower the bridge. Who has the strongest wind?'],hint:[[['neptune'],'换成海王星，用大风吹它！','Switch to Neptune and blow a big wind!']],ok:['风车转啦，桥放下来了！','The windmill is spinning, and the bridge is down!'],icon:'mill'}};
/* the last level's grumpy cloud changes its shield; each one has an answer */
const SH=[{k:'ice',el:['fire'],zh:'它有冰盾！用火！',en:'An ice shield! Use fire!'},{k:'fire',el:['water','ice'],zh:'它有火盾！用水！',en:'A fire shield! Use water!'},{k:'thorn',el:['metal'],zh:'它有刺藤盾！用金！',en:'A thorn shield! Use metal!'},{k:'water',el:['soil'],zh:'它有水盾！用土！',en:'A water shield! Use soil!'},{k:'soil',el:['wood'],zh:'它有泥土盾！用木！',en:'A mud shield! Use wood!'}];

const LV=[
 {zh:'冰墙和小洞',en:'Ice and Tiny Holes',t:['sun','mercury'],m:'f7 s3 f4 ice f6 s2 g2 f6 e f6 fire f6 p f6 tunnel f6 p f5 e f6 ice f5 s3 f3 g2 f6 fire f7',sky:['#1b1650','#5a3a8e'],gr:['#5b4a86','#8f79c4']},
 {zh:'冰与火',en:'Ice and Fire',t:['sun','mercury','uranus'],m:'f7 s3 f4 icefire f6 e f7 pool f6 g2 f6 p f6 ice f6 grate f6 e f7 fire f5 g2 f5 tunnel f6 p f6 icefire f7',sky:['#0f2148','#2f6f94'],gr:['#3f6c86','#8fc7d6']},
 {zh:'跳跳山',en:'Jumping Hills',t:['earth','mars'],m:'f7 s3 f3 cliff f7 dn f6 g2.4 f6 e f7 cliff f5 s2 f3 dn f6 pit f6 p f6 e f6 g2 f6 cliff f6 g2 f6 dn f7',sky:['#3a1430','#b3563c'],gr:['#8a4030','#d9825a']},
 {zh:'刺藤森林',en:'Thorny Forest',t:['venus','jupiter'],m:'f7 thorn f6 e f7 rock f6 p f6 thorn f5 cliff f6 dn f6 g2 f6 rock f6 e f7 g2.4 f6 thorn f6 p f6 cliff f5 dn f7',sky:['#0f2c2c','#3f7a4e'],gr:['#35593a','#6fae5c']},
 {zh:'漂浮大湖',en:'Floating Lake',t:['saturn','neptune'],m:'f7 pit f6 s3 f4 pool f6 e f7 mill f6 grate f6 g2.4 f6 pool f6 p f6 e f6 pit f6 grate f7',sky:['#0c1c50','#3b66c4'],gr:['#7a6238','#d6b768']},
 {zh:'阳光和大风',en:'Sunshine and Wind',t:['sun','mercury','neptune'],m:'f7 solar f6 tunnel f6 e f7 mill f6 ice f6 p f6 fire f6 solar f6 g2 f6 e f7 tunnel f6 mill f7',sky:['#40205e','#d9804a'],gr:['#6a4a70','#c98fae']},
 {zh:'金木水火土',en:'Five Elements',t:['venus','jupiter','mercury','mars','saturn'],m:'f7 thorn f6 cliff f7 dn f6 fire f6 e f7 ice f6 pit f6 rock f6 g2.4 f6 tunnel f6 p f6 thorn f6 e f6 pool f7',sky:['#241a4e','#7a4a9c'],gr:['#5a5038','#b8a45c']},
 {zh:'冰雪星球',en:'Snowy Planet',t:['sun','earth','saturn','uranus'],m:'f7 pool f6 ice f6 e f7 cliff f6 dn f6 grate f6 icefire f6 p f6 pit f6 g2 f6 e f6 pool f6 solar f7',sky:['#16345e','#7fb8dc'],gr:['#7d9cc0','#eaf6ff']},
 {zh:'星球大集合',en:'All Together',t:['sun','mercury','venus','jupiter','neptune'],m:'f7 solar f6 thorn f6 e f7 tunnel f6 mill f6 rock f6 g2.4 f6 grate f6 cliff f6 dn f6 fire f6 p f6 pool f6 ice f7',sky:['#12123c','#4a4ab0'],gr:['#444a80','#8a93d8']},
 {zh:'乌云怪的城堡',en:'The Grumpy Cloud',t:HK,m:'f7 ice f6 tunnel f6 e f7 mill f6 pit f6 p f6 thorn f7 boss f9',sky:['#1a0f2e','#5a3560'],gr:['#40324e','#806a94']}];

/* ---------- page ---------- */
const css=document.createElement('style');css.textContent=`
#hero{position:fixed;inset:0;z-index:19;background:#120f36;touch-action:none;-webkit-user-select:none;user-select:none}
#hero[hidden]{display:none}
#hrC{position:absolute;inset:0;width:100%;height:100%}
#hrMenu{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;padding:max(14px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) 28px max(16px,env(safe-area-inset-left));display:none;background:rgba(10,8,34,.72)}
#hero.menu #hrMenu{display:block}#hero.menu .hrc,#hero.menu #hrT,#hero.menu #hrMsg{display:none}
#hrMenu .in{max-width:1100px;margin:0 auto;padding-top:56px}
.hrb{position:absolute;border-radius:50%;display:grid;place-items:center;background:rgba(43,39,104,.86);border:3px solid rgba(255,255,255,.28);color:#fff;touch-action:none}
.hrb svg{width:54%;height:54%}
#hrX{left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));width:58px;height:58px;z-index:3}
.hrc{width:clamp(88px,10.6vw,122px);height:clamp(88px,10.6vw,122px);bottom:max(18px,env(safe-area-inset-bottom))}
#hrL{left:max(14px,env(safe-area-inset-left))}
#hrR{left:calc(max(14px,env(safe-area-inset-left)) + clamp(100px,12vw,138px))}
#hrJ{right:max(14px,env(safe-area-inset-right));background:#2fa866;border-color:#c5ffdf}
#hrP{right:calc(max(14px,env(safe-area-inset-right)) + clamp(100px,12vw,138px));background:#ff7a2a;border-color:#fff}
.hrb.on{filter:brightness(1.35);transform:translateY(3px)}
.hrb.pul,.hh.pul{animation:hrp .7s ease-in-out infinite alternate}
@keyframes hrp{to{box-shadow:0 0 0 7px #ffe27a,0 0 26px 10px rgba(255,220,100,.75)}}
#hrT{position:absolute;top:max(8px,env(safe-area-inset-top));left:82px;right:14px;display:flex;justify-content:center;gap:clamp(5px,.9vw,12px);pointer-events:none;z-index:2}
.hh{position:relative;pointer-events:auto;touch-action:none;width:var(--w);height:var(--w);border-radius:24%;background:rgba(43,39,104,.8);border:3px solid rgba(255,255,255,.22);flex:none}
.hh canvas{width:100%;height:100%;display:block;pointer-events:none}
.hh.cur{background:#fff;border-color:#ffd34d;box-shadow:0 0 0 3px #ffd34d}
.hh i{position:absolute;right:-6px;bottom:-6px;width:38%;height:38%;border-radius:50%;display:grid;place-items:center;border:2px solid #fff;pointer-events:none}
.hh i svg{width:74%;height:74%}
#hrMsg{position:absolute;left:50%;transform:translateX(-50%);max-width:min(88vw,720px);background:rgba(255,255,255,.95);color:#251f5c;border-radius:20px;padding:8px 20px;font-size:clamp(18px,2.5vw,25px);line-height:1.25;text-align:center;pointer-events:none;z-index:2;transition:opacity .25s;opacity:0}
#hrMsg .en{display:block;font-size:.72em;color:#5b5391}
#hrMsg.on{opacity:1}
.hcards{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:12px;margin:8px 0 22px}
.hcard{background:var(--card);border-radius:20px;padding:8px 6px 10px;text-align:center;font-weight:800;position:relative}
.hcard canvas{width:84px;height:84px;display:block;margin:0 auto}
.hcard small,.hlv small{display:block;font-weight:600;color:var(--mute)}
.hel{display:inline-flex;align-items:center;gap:4px;border-radius:99px;padding:1px 10px 1px 5px;font-size:15px;color:#1d1a48}
.hel svg{width:20px;height:20px}
.hlvs{display:grid;grid-template-columns:repeat(auto-fill,minmax(176px,1fr));gap:14px}
.hlv{border-radius:24px;padding:12px 10px;font-weight:800;text-align:center;border:3px solid rgba(255,255,255,.18);font-size:20px;line-height:1.2}
.hlv .tm{display:flex;justify-content:center;flex-wrap:wrap;height:58px;align-content:center}
.hlv .tm canvas{width:54px;height:54px;margin:0 -7px}
.hlv.n4 .tm canvas{width:40px;height:40px;margin:0 -5px}
.hlv.n9 .tm canvas{width:36px;height:36px;margin:-3px -4px}
.hlv .no{display:inline-block;background:#fff;color:#251f5c;border-radius:99px;min-width:34px;padding:0 9px;margin-bottom:4px}
.hlv.lock{opacity:.4}.hlv .sts{color:var(--sun);font-size:22px;letter-spacing:2px}
.hbk{display:grid;place-items:center}.hbk canvas{width:92px;height:92px}
.badge:not(.got) canvas{filter:grayscale(1) brightness(.4)}
@media (prefers-reduced-motion:reduce){.hrb.pul,.hh.pul{box-shadow:0 0 0 7px #ffe27a!important}}
`;document.head.appendChild(css);

const ICO={fire:'<path d="M12 1c1 5 7 7 7 14a7 7 0 0 1-14 0c0-3 1.500-5 3-6 0 2 1 3 2 3 1-3-1-6 2-11z" fill="#ff5a1f"/><path d="M12 12c.6 2.500 3 3 3 5.600a3 3 0 0 1-6 0c0-2.200 2.400-3 3-5.600z" fill="#ffe27a"/>',
 water:'<path d="M12 1.500c4 6 7 9 7 13.500a7 7 0 0 1-14 0C5 10.500 8 7.500 12 1.500z" fill="#1f86f0"/><path d="M8 15c0 2 1 3.600 3 4" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>',
 metal:'<circle cx="12" cy="12" r="8.500" fill="none" stroke="#c98a00" stroke-width="5.500"/><circle cx="12" cy="12" r="8.500" fill="none" stroke="#ffe27a" stroke-width="2.200"/><path d="M12 0v4M12 20v4M0 12h4M20 12h4" stroke="#c98a00" stroke-width="3"/>',
 wood:'<path d="M12 23V11" stroke="#2c7a3c" stroke-width="3" stroke-linecap="round"/><path d="M12 13C3 13 2 7 2 3c7 0 10 3 10 10z" fill="#37a84c"/><path d="M12 11c0-6 4-8 10-8 0 5-3 8-10 8z" fill="#5fd074"/>',
 soil:'<path d="M1 21C3 12 7 7 12 7s9 5 11 14z" fill="#8a5a2c"/><path d="M4 21c2-4 4-6 8-6s6 2 8 6z" fill="#b9824a"/><circle cx="9" cy="12" r="1.300" fill="#e0b27c"/><circle cx="15" cy="11" r="1.300" fill="#e0b27c"/>',
 ice:'<g stroke="#1b7fb8" stroke-width="2.600" stroke-linecap="round"><path d="M12 1.500v21M3 6.800l18 10.400M21 6.800L3 17.200M9 3.500l3 3 3-3M9 20.500l3-3 3 3"/></g>'};
const ico=k=>`<svg viewBox="0 0 24 24">${ICO[k]}</svg>`;
const PALE={fire:'#ffd9b8',water:'#c4e4ff',metal:'#fff0bd',wood:'#cdf5d2',soil:'#f0d8b8',ice:'#dff7ff'};
const elTag=k=>`<span class="hel" style="background:${PALE[k]}">${ico(k)}${S.lang==='en'?EL[k].en:EL[k].zh}</span>`;

const ov=document.createElement('div');ov.id='hero';ov.hidden=true;ov.className='menu';
const arrow=d=>`<svg viewBox="0 0 24 24"><path d="${d}" fill="currentColor"/></svg>`;
ov.innerHTML=`<canvas id="hrC"></canvas><div id="hrT"></div><div id="hrMsg"></div><div id="hrMenu"></div>
<button class="hrb" id="hrX" aria-label="close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
<button class="hrb hrc" id="hrL" aria-label="left">${arrow('M15.5 4L6.5 12l9 8z')}</button>
<button class="hrb hrc" id="hrR" aria-label="right">${arrow('M8.5 4l9 8-9 8z')}</button>
<button class="hrb hrc" id="hrP" aria-label="power"></button>
<button class="hrb hrc" id="hrJ" aria-label="jump">${arrow('M12 3l9 10h-5.500v8h-7v-8H3z')}</button>`;
document.body.appendChild(ov);
const cv=$('#hrC'),c=cv.getContext('2d');

/* ---------- drawing the planets, with Felix's face inside ---------- */
let face=null;const faceCbs=[];
function loadFace(){const src=S.photo||(S.cartoon?'':'img/face-smile.jpg');if(!src){face=null;return}if(face&&face._src===src)return;face=new Image();face._src=src;face.onload=()=>faceCbs.forEach(f=>f());face.src=src}
function faceDisc(x,cx,cy,r,mood){x.save();x.beginPath();x.arc(cx,cy,r,0,TAU);x.fillStyle='#ffd9b8';x.fill();x.save();x.clip();
 if(face&&face.complete&&face.naturalWidth){const k=Math.max(2*r/face.naturalWidth,2*r/face.naturalHeight)*1.04;x.drawImage(face,cx-face.naturalWidth*k/2,cy-face.naturalHeight*k/2,face.naturalWidth*k,face.naturalHeight*k)}
 else{x.fillStyle='#3a2410';x.beginPath();x.arc(cx-r*.35,cy-r*.1,r*.11,0,TAU);x.arc(cx+r*.35,cy-r*.1,r*.11,0,TAU);x.fill();x.strokeStyle='#3a2410';x.lineWidth=r*.09;x.lineCap='round';x.beginPath();x.arc(cx,cy+r*.12,r*.38,.25,Math.PI-.25);x.stroke()}
 x.restore();x.lineWidth=Math.max(1.5,r*.11);x.strokeStyle='rgba(255,255,255,.92)';x.stroke();x.restore()}
function blob(x,cx,cy,rx,ry,col,a){x.fillStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,a||0,0,TAU);x.fill()}
function leaf(x,cx,cy,l,a,col){x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=col;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(l*.45,-l*.42,l,0);x.quadraticCurveTo(l*.45,l*.42,0,0);x.fill();x.restore()}
/* the still part of each planet is drawn once per size and kept */
const BC={};
function body(id,r){r=Math.max(8,Math.round(r));const k=id+r+(face&&face.complete&&face.naturalWidth?face._src.length+'p':'c');if(BC[k])return BC[k];
 const m=r*2,q=2,v=document.createElement('canvas');v.width=v.height=m*2*q;const x=v.getContext('2d');x.scale(q,q);x.translate(m,m);
 const ring=(front,rx,ry,rot,cols)=>{x.save();x.rotate(rot);cols.forEach(([k2,col,w])=>{x.strokeStyle=col;x.lineWidth=r*w;x.beginPath();x.ellipse(0,0,rx*k2,ry*k2,0,front?0:Math.PI,front?Math.PI:TAU);x.stroke()});x.restore()};
 const satR=[[1,'#c79d4e',.13],[.86,'#f3dca0',.13]],urR=[[1,'rgba(230,255,255,.9)',.06]];
 if(id==='saturn')ring(false,r*1.62,r*.46,-.2,satR);if(id==='uranus')ring(false,r*1.42,r*.3,1.35,urR);
 const C={sun:['#fff3a8','#ffc52e','#f58a12'],mercury:['#d8ecf8','#8fb9d4','#52789a'],venus:['#fff6cf','#f5c64f','#b97a12'],earth:['#8fd0ff','#2f86dc','#1a4a9c'],mars:['#ffb48a','#e0623a','#97321c'],jupiter:['#fff0da','#dfae78','#9c6638'],saturn:['#fff6d8','#ecd08a','#a98444'],uranus:['#efffff','#a4e8ea','#4fa6b8'],neptune:['#a4c4ff','#3f6cec','#1c2f94']}[id];
 const g=x.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r*1.05);g.addColorStop(0,C[0]);g.addColorStop(.5,C[1]);g.addColorStop(1,C[2]);
 x.beginPath();x.arc(0,0,r,0,TAU);x.fillStyle=g;x.fill();x.save();x.clip();
 if(id==='mercury'){for(const[a,b,s]of[[-.72,.35,.16],[.76,-.2,.13],[.6,.62,.18],[-.5,-.7,.13],[.2,.86,.1]]){blob(x,a*r,b*r,s*r,s*r,'rgba(50,80,110,.45)');blob(x,(a+.03)*r,(b+.03)*r,s*r*.7,s*r*.7,'rgba(220,240,255,.4)')}
  x.fillStyle='rgba(50,150,255,.55)';x.beginPath();x.moveTo(-r,r*.62);for(let i=0;i<=8;i++)x.quadraticCurveTo((-1+(i+.5)*.25)*r,(i%2?.72:.5)*r,(-1+(i+1)*.25)*r,r*.62);x.lineTo(r,r);x.lineTo(-r,r);x.fill()}
 if(id==='venus'){x.strokeStyle='rgba(255,250,215,.65)';x.lineWidth=r*.12;for(const y of[-.72,-.1,.55,.86]){x.beginPath();x.moveTo(-r,y*r);x.bezierCurveTo(-r*.4,(y-.25)*r,r*.4,(y+.25)*r,r,(y-.05)*r);x.stroke()}}
 if(id==='earth'){x.fillStyle='#46b45a';for(const[a,b,rx,ry,t]of[[-.72,-.42,.4,.24,.5],[.72,.1,.24,.5,.2],[-.55,.72,.42,.2,-.3],[.45,-.8,.3,.14,.3]])blob(x,a*r,b*r,rx*r,ry*r,'#46b45a',t);blob(x,0,-r*.98,r*.4,r*.12,'#fff');blob(x,0,r*.98,r*.4,r*.1,'#fff')}
 if(id==='mars'){for(const[a,b,rx,ry]of[[-.7,.2,.24,.12],[.7,.45,.3,.14],[.66,-.4,.2,.1],[-.4,-.78,.26,.08]])blob(x,a*r,b*r,rx*r,ry*r,'rgba(120,36,18,.45)');blob(x,0,-r*.96,r*.42,r*.14,'#fff4ec')}
 if(id==='jupiter'){for(const[y,h,col]of[[-.86,.14,'#b57a48'],[-.58,.16,'#f6e2c4'],[-.3,.16,'#b26f42'],[.2,.14,'#c98a58'],[.5,.16,'#f6e2c4'],[.8,.14,'#a8683c']]){x.fillStyle=col;x.globalAlpha=.75;x.fillRect(-r,y*r-h*r*.5,2*r,h*r)}x.globalAlpha=1;blob(x,r*.68,r*.42,r*.2,r*.13,'#d2502e')}
 if(id==='saturn'){for(const[y,col]of[[-.7,'#d9b566'],[-.35,'#fbeebc'],[.4,'#d9b566'],[.75,'#c49a50']]){x.fillStyle=col;x.globalAlpha=.6;x.fillRect(-r,y*r-r*.07,2*r,r*.14)}x.globalAlpha=1}
 if(id==='uranus'){x.fillStyle='rgba(255,255,255,.4)';x.fillRect(-r*.92,-r,r*.14,2*r);x.fillRect(r*.74,-r,r*.12,2*r)}
 if(id==='neptune'){blob(x,-r*.66,-r*.3,r*.22,r*.12,'rgba(16,30,110,.6)');x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=r*.07;x.lineCap='round';for(const[a,b,l]of[[.4,-.66,.4],[-.75,.5,.4],[.45,.72,.34]]){x.beginPath();x.moveTo(a*r,b*r);x.quadraticCurveTo((a+l*.5)*r,(b-.12)*r,(a+l)*r,b*r);x.stroke()}}
 x.restore();
 faceDisc(x,0,r*.03,r*.64);
 if(id==='saturn'){x.save();x.translate(0,r*.18);ring(true,r*1.62,r*.5,-.2,satR);x.restore()}if(id==='uranus')ring(true,r*1.42,r*.3,1.35,urR);
 /* a little element hat */
 const e=H[id].el;x.save();x.translate(0,-r*.93);
 if(e==='wood'){x.strokeStyle='#2c7a3c';x.lineWidth=r*.09;x.lineCap='round';x.beginPath();x.moveTo(0,r*.06);x.lineTo(0,-r*.22);x.stroke();leaf(x,0,-r*.18,r*.5,-.45,'#5fd074');leaf(x,0,-r*.18,r*.46,Math.PI+.5,'#37a84c')}
 if(e==='water'){x.fillStyle='#2f9bff';x.beginPath();x.moveTo(0,-r*.62);x.quadraticCurveTo(r*.36,-r*.1,0,r*.06);x.quadraticCurveTo(-r*.36,-r*.1,0,-r*.62);x.fill();blob(x,-r*.06,-r*.14,r*.05,r*.1,'#fff')}
 if(e==='ice'){x.fillStyle='#fff';x.strokeStyle='#8fdcf5';x.lineWidth=r*.05;for(const[a,h]of[[-.34,.3],[0,.5],[.34,.3]]){x.beginPath();x.moveTo((a-.15)*r,r*.1);x.lineTo(a*r,-h*r);x.lineTo((a+.15)*r,r*.1);x.closePath();x.fill();x.stroke()}}
 if(e==='metal'){x.fillStyle='#ffe27a';x.strokeStyle='#c98a00';x.lineWidth=r*.05;x.beginPath();x.moveTo(-r*.4,r*.12);x.lineTo(-r*.46,-r*.3);x.lineTo(-r*.18,-r*.08);x.lineTo(0,-r*.42);x.lineTo(r*.18,-r*.08);x.lineTo(r*.46,-r*.3);x.lineTo(r*.4,r*.12);x.closePath();x.fill();x.stroke()}
 if(e==='soil'){blob(x,0,r*.02,r*.44,r*.18,'#8a5a2c');blob(x,0,-r*.06,r*.28,r*.14,'#b9824a')}
 x.restore();return BC[k]=v}
function flames(x,r,t,n,len,cols){for(const[k2,col]of cols){x.fillStyle=col;x.beginPath();for(let i=0;i<n*2;i++){const a=i/(n*2)*TAU+t*.25,rr=i%2?r*.9:r*(1+len*k2*(.75+.35*Math.sin(t*7+i*2.3)));x[i?'lineTo':'moveTo'](Math.cos(a)*rr,Math.sin(a)*rr)}x.closePath();x.fill()}}
/* o: t time, walk, air, gas 0..1, dir, sq squash */
function drawHero(x,id,cx,cy,r,o={}){const t=o.t||0,gas=o.gas||0;x.save();x.translate(cx,cy);
 if(gas>.02){const col=H[id].c;x.globalAlpha=.9;x.scale(1-gas*.5,1+gas*.34);for(let i=0;i<9;i++){const a=i/9*TAU+t*1.6,q=r*(.55+.14*Math.sin(t*5+i));blob(x,Math.cos(a)*r*.62,Math.sin(a)*r*.62,q,q,i%2?col:'rgba(255,255,255,.75)')}x.globalAlpha=1;faceDisc(x,0,0,r*.6);x.restore();return}
 if(o.feet!==false){const w=o.walk||0,s=Math.sin(w*9),f=o.air?.2:0;for(const k of[-1,1])blob(x,k*r*.42+(o.air?0:s*k*r*.16),r*(.98-f)-Math.max(0,s*k)*(w?r*.14:0),r*.27,r*.17,'#2b2768')}
 if(id==='sun')flames(x,r,t,11,.44,[[1,'#ff6a1a'],[.62,'#ffb52e']]);
 if(id==='mars'){x.save();x.translate(0,-r*.86);for(const[s,col]of[[1,'#ff5a1f'],[.55,'#ffe27a']]){x.fillStyle=col;x.beginPath();x.moveTo(-r*.28*s,r*.1);x.quadraticCurveTo(-r*.3*s,-r*.3*s,Math.sin(t*9)*r*.07,-r*(.62+.08*Math.sin(t*13))*s);x.quadraticCurveTo(r*.32*s,-r*.3*s,r*.28*s,r*.1);x.fill()}x.restore()}
 if(id==='neptune'&&t){x.strokeStyle='rgba(210,235,255,.6)';x.lineWidth=r*.06;x.lineCap='round';for(let i=0;i<3;i++){const a=t*3+i*2.1;x.beginPath();x.arc(0,0,r*(1.12+i*.07),a,a+.8);x.stroke()}}
 const b=body(id,r),m=Math.max(8,Math.round(r))*2;x.rotate(o.tilt||0);x.drawImage(b,-m,-m,m*2,m*2);
 if(id==='venus'&&t){const k=(t*.6)%1.6;if(k<1){x.fillStyle=`rgba(255,255,255,${.9*Math.sin(k*Math.PI)})`;star(x,r*.66,-r*.6,r*.24,4)}}
 x.restore()}
function star(x,cx,cy,r,n,rot){x.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+i*Math.PI/n+(rot||0),q=i%2?r*(n===4?.3:.46):r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.closePath();x.fill()}
function portrait(el){const id=el.dataset.hp,px=Math.round((el.clientWidth||64)*Math.min(2,devicePixelRatio||1));el.width=el.height=px;const wide={sun:.32,saturn:.29,uranus:.33,mars:.35,mercury:.35,neptune:.36}[id]||.37;drawHero(el.getContext('2d'),id,px/2,px*.55,px*wide,{feet:false,t:id==='sun'||id==='mars'?1:0})}
const hp=id=>`<canvas data-hp="${id}"></canvas>`;
const paint=root=>root.querySelectorAll('canvas[data-hp]').forEach(portrait);
faceCbs.push(()=>{for(const k in BC)delete BC[k];if(!ov.hidden)paint(ov);const b=$('#book');if(b)paint(b)});
/* a picture of some heroes, for pop-ups */
function pic(ids){const n=ids.length,v=document.createElement('canvas');v.width=Math.min(4,n)*200;v.height=200;const x=v.getContext('2d');ids.slice(0,4).forEach((id,i)=>drawHero(x,id,100+i*200,108,{sun:62,saturn:58,uranus:64}[id]||72,{feet:false,t:1}));return`<img src="${v.toDataURL()}" alt="" style="max-width:100%;height:auto;max-height:170px;object-fit:contain">`}

/* ---------- building a level from its recipe ---------- */
function build(i){const lv=LV[i],w={i,lv,gr:[],one:[],pz:[],foes:[],stars:[],goal:0,boss:null,end:0};let x=0,g=0,from=-6;
 const cut=nx=>{if(nx>from)w.gr.push({x0:from,x1:nx,y:g});from=nx};
 const S3=(sx,n,y)=>{for(let k=0;k<n;k++)w.stars.push({x:sx+k*1.1,y})};
 const puz=(k,wd,o={})=>{const p={k,x0:x,x1:x+wd,g,p:0,on:false,near:0,...o};w.pz.push(p);return p};
 for(const tk of lv.m.split(' ')){const m=tk.match(/^([a-z]+?)([\d.]*)$/),k=PZ[tk]?tk:m[1],n=PZ[tk]?0:+m[2]||0;
  if(k==='f')x+=n;
  else if(k==='s')S3(x+.4,n,g+1.1);
  else if(k==='e')w.foes.push({x:x+3.4,y:g,a:x+1.6,b:x+5.4,v:-1.1});
  else if(k==='p'){w.one.push({x0:x+.6,x1:x+4,y:g+1.75});S3(x+1.2,3,g+2.6);x+=1}
  else if(k==='g'){cut(x);S3(x+n/2-1.1,3,g+2.3);x+=n;from=x}
  else if(k==='dn'){cut(x);g-=3.5}
  else if(k==='pool'||k==='pit'||k==='mill'){cut(x);const wd=k==='mill'?5:7;puz(k,wd);x+=wd;from=x}
  else if(k==='cliff'){puz(k,.6);cut(x);g+=3.5}
  else if(k==='boss'){w.boss={x:x+10.5,g,x0:x,n:0,p:0,thr:3,hit:0,say:0,t:0};x+=12.5}
  else if(k==='tunnel'){puz(k,4.2);S3(x+1,3,g+.34);x+=4.2}
  else{const wd={ice:1.5,fire:2.1,icefire:2.3,thorn:1.7,rock:2.2,grate:.7,solar:.9}[k];puz(k,wd);x+=wd}}
 w.goal=x-2;w.gg=g;from<x&&cut(x+14);w.end=x+3;return w}
const inset=(p,k)=>({x0:p.x0,x1:p.x1,y0:p.g,y1:p.g+(k||7)});

/* ---------- game state ---------- */
let W=0,HH=0,u=70,base=0,dpr=1,raf=0,lt=0,mode='menu',G=null;
const keys={l:0,r:0},hold={l:0,r:0};let jq=0;
function layout(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;HH=innerHeight;cv.width=Math.round(W*dpr);cv.height=Math.round(HH*dpr);
 u=clamp(Math.min(W/(W>HH?11.2:9.6),HH/8.6),34,96);const ctl=clamp(W*.106,88,122);base=HH-Math.max(ctl+34,u*1.5);
 const n=G?G.lv.t.length:5,room=W-96-12;const hw=clamp(Math.min(room/n-Math.max(6,W*.011),W>HH?88:96),44,96);ov.style.setProperty('--w',hw+'px');
 G&&(G.row=hw+22);$('#hrMsg').style.top=(hw+(W>HH?30:74))+'px'}
function dims(id){const s=H[id].s;return{w:s*.78,h:s*.96}}
function solids(id,P){const a=[],w=G;for(const s of w.gr)if(s.x1>P-12&&s.x0<P+12)a.push({x0:s.x0,x1:s.x1,y0:-30,y1:s.y,gr:s});
 for(const p of w.pz){if(p.x1<P-12||p.x0>P+12)continue;const k=p.k;
  if(k==='tunnel')a.push({x0:p.x0,x1:p.x1,y0:p.g+.74,y1:p.g+9,pz:p});
  else if(k==='grate'){if(!GAS.includes(id))a.push({...inset(p,9),pz:p})}
  else if(k==='pool'){if(p.p>.6)a.push({x0:p.x0,x1:p.x1,y0:p.g-1,y1:p.g-.02});else if(id==='saturn')a.push({x0:p.x0,x1:p.x1,y0:p.g-3,y1:p.g-.34,fl:p})}
  else if(k==='pit'){if(p.p>.75)a.push({x0:p.x0,x1:p.x1,y0:-30,y1:p.g})}
  else if(k==='mill'){if(p.p>.9)a.push({x0:p.x0,x1:p.x1,y0:p.g-.3,y1:p.g})}
  else if(k!=='cliff'&&p.p<.8)a.push({...inset(p,9),pz:p})}
 if(w.boss&&w.boss.p<1)a.push({x0:w.boss.x-1.6,x1:w.boss.x+2,y0:w.boss.g,y1:w.boss.g+9,boss:1});
 a.push({x0:-9,x1:-1,y0:-30,y1:40});return a}
function ones(){const a=G.one.slice();for(const p of G.pz)if(p.k==='cliff'&&p.p>.55)a.push({x0:p.x0-3.1,x1:p.x0-1.55,y:p.g+.95},{x0:p.x0-1.75,x1:p.x0+.05,y:p.g+1.85});return a}
const over=(s,x,y,d)=>x+d.w/2>s.x0+.001&&x-d.w/2<s.x1-.001&&y<s.y1-.001&&y+d.h>s.y0+.001;

function start(i){loadFace();mode='play';ov.classList.remove('menu');G=build(i);const id=G.lv.t[0];
 Object.assign(G,{id,x:1.2,y:0,vx:0,vy:0,dir:1,gr:G.gr,ground:true,coy:0,walk:0,t:0,hearts:5,got:0,hits:0,inv:0,safe:{x:1.2,y:0},camX:0,camY:0,shots:[],parts:[],cool:0,gas:0,flash:0,tot:G.stars.length,won:0,mT:0,bT:-9});
 for(const k in hold)hold[k]=0;jq=0;layout();team();pick(id,true);
 const lv=G.lv,h=st(),nw=lv.t.filter(k=>!h.met[k]);
 if(nw.length&&nw.length<=4){nw.forEach(k=>h.met[k]=1);save();const act=i===0?[['左边的箭头走路，绿色按钮跳，另一个按钮用本领。上面的星球，点一下就变身！','Use the arrows to walk, the green button to jump, and the other button for your power. Tap a planet at the top to change!']]:[];
  modal({art:pic(nw),title:L(lv.zh,lv.en),pages:[...act,...nw.map(k=>[H[k].iz,H[k].ie])],btns:[{zh:'出发！',en:'Let’s go!'}]})}
 else{const z=i===9?['乌云怪把星星藏起来了！所有的星球一起去救星星吧！','The grumpy cloud is hiding the stars! All planets, let’s save them!']:['碰到难题，想一想要换成哪个星球！','When you get stuck, think about which planet can help!'];show(z,4);say(z[0],z[1])}
 if(i===0&&!h.done[0])glow([],0,1);
 lt=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function show(m,s){const e=$('#hrMsg');e.innerHTML=S.lang==='en'?m[1]:S.lang==='zh'?m[0]:`${m[0]}<span class="en">${m[1]}</span>`;e.classList.add('on');if(G)G.mT=s||3}
function team(){$('#hrT').innerHTML=G.lv.t.map(id=>`<button class="hh" data-h="${id}" aria-label="${B[id].zh} ${B[id].en}">${hp(id)}<i style="background:${PALE[H[id].el]}">${ico(H[id].el)}</i></button>`).join('');paint($('#hrT'))}
function pick(id,quiet){const g=G;if(!g||(!quiet&&id===g.id))return false;
 if(!quiet){const d=dims(id);let y=null;/* a bigger planet may need to shuffle away from the wall it stands against */
  find:for(const sx of[0,-.15,.15,-.3,.3,-.5,.5,-.8,.8])for(const up of[0,.15,.35])if(!solids(id,g.x).some(s=>over(s,g.x+sx,g.y+up,d))){y=g.y+up;g.x+=sx;break find}
  if(y==null){SFX.no();show(['这里太挤啦，先走出去再变身！','Too tight here! Move out first, then change!'],2.4);say('这里太挤啦，先走出去再变身！','Too tight here! Move out first, then change!');return false}g.y=y}
 g.id=id;g.flash=.35;const e=H[id].el;$('#hrP').innerHTML=ico(e);$('#hrP').style.background=PALE[e];
 document.querySelectorAll('.hh').forEach(b=>b.classList.toggle('cur',b.dataset.h===id));glow([]);
 for(const p of g.pz)p.far=0;
 if(!quiet){puff(g.x,g.y+.5,H[id].c,16);tone(520,.09,'triangle');tone(780,.12,'triangle',.07);tone(1040,.16,'triangle',.14);say(H[id].zh,H[id].en)}return true}
function glow(ids,pw,rt){document.querySelectorAll('.hh').forEach(b=>b.classList.toggle('pul',ids.includes(b.dataset.h)));$('#hrP').classList.toggle('pul',!!pw);$('#hrR').classList.toggle('pul',!!rt)}
function puff(x,y,col,n,v=3){for(let i=0;i<n;i++){const a=rnd(0,TAU),s=rnd(.4,v);G.parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s+1,l:rnd(.35,.9),r:rnd(.05,.15),col})}}
/* which planets of this team can deal with an obstacle */
const works=(p,id)=>{const z=PZ[p.k];return!!((z.el&&z.el.includes(H[id].el))||(z.by&&z.by.includes(id))||(z.touch&&z.touch.includes(id))||(z.pass&&z.pass.includes(id)))};
const byPower=(p,id)=>{const z=PZ[p.k];return!!((z.el&&z.el.includes(H[id].el))||(z.by&&z.by.includes(id)))};
const aim=p=>p.k==='icefire'?(H[G.id].el==='fire'?{x:p.x0+1.15,y:p.g+4.1}:{x:p.x0+.8,y:p.g+.9}):p.k==='pool'||p.k==='pit'?{x:p.x0+1.4,y:p.g-.4}:p.k==='mill'?{x:p.x0-1.6,y:p.g+3}:p.k==='cliff'?{x:p.x0-1.4,y:p.g+.1}:p.k==='solar'?{x:p.x0+.4,y:p.g+2.6}:{x:(p.x0+p.x1)/2,y:p.g+1};
function power(){const g=G;if(!g||g.cool>0||g.won)return;g.cool=.42;const el=H[g.id].el,cy=g.y+dims(g.id).h/2;let best=null,bd=99;
 for(const p of g.pz){if(p.on||PZ[p.k].touch)continue;const a=aim(p),d=Math.abs(a.x-g.x),ahead=(a.x-g.x)*g.dir>-.6;if((ahead?d<7:d<4)&&d+(ahead?0:3)<bd&&Math.abs(p.g-g.y)<3.2){bd=d+(ahead?0:3);best={x:a.x,y:a.y,p}}}
 for(const f of g.foes){const d=Math.abs(f.x-g.x);if(!f.dead&&(f.x-g.x)*g.dir>0&&d<6&&d<bd){bd=d;best={x:f.x,y:f.y+.4,f}}}
 const b=g.boss;if(b&&b.p<1&&b.on&&!g.foes.some(f=>!f.dead&&f.peb&&Math.abs(f.x-g.x)<1.8)&&b.x-g.x<13){best={x:b.x-.6,y:b.g+2.3,b};g.dir=1}
 if(best&&!best.b)g.dir=best.x>=g.x?1:-1;
 g.shots.push({x:g.x+g.dir*.4,y:cy,el,id:g.id,to:best||{x:g.x+g.dir*5.5,y:cy},t:0,trail:0});
 ({fire:()=>{tone(180,.25,'sawtooth',0,.07);tone(320,.2,'sawtooth',.05,.05)},water:()=>{tone(700,.12);tone(520,.14,'sine',.08);tone(820,.1,'sine',.16)},metal:()=>{tone(1500,.12,'triangle');tone(2100,.2,'triangle',.05,.08)},wood:()=>{tone(330,.1,'triangle');tone(494,.12,'triangle',.08)},soil:()=>{tone(130,.18,'square',0,.06);tone(100,.2,'square',.1,.06)},ice:()=>{tone(1320,.1);tone(1760,.12,'sine',.07);tone(2200,.18,'sine',.14,.1)}})[el]()}
function solve(p,id){const g=G;if(p.on)return;p.on=true;p.by=id;const m=PZ[p.k].ok;show(m,3);say(m[0],m[1]);SFX.ding();glow([]);won(id)}
function won(id){const h=st();if(h.won[id])return;h.won[id]=1;addStars(1);save();const b=B[id];setTimeout(()=>toast&&toast(L(`得到${b.zh}英雄徽章！`,`${b.en} hero badge!`)),900)}
function nope(p){const g=G;SFX.no();if(g.t-(g.noT||-9)>2.6){g.noT=g.t;const m=['这个没有用，换一个星球试试！','That didn’t work. Try another planet!'];show(m,2.4);say(m[0],m[1])}if(p)p.near=Math.max(p.near,4.5)}
function hurt(){const g=G;if(g.inv>0||g.won)return;g.hearts--;g.hits++;g.inv=1.8;SFX.no();puff(g.x,g.y+.5,'#ff7a8a',14);if(g.hearts<=0)rest()}
function back(){const g=G;g.x=g.safe.x;g.y=g.safe.y+.3;g.vx=g.vy=0;g.inv=1.8;const d=dims(g.id);if(solids(g.id,g.x).some(s=>over(s,g.x,g.y,d)))g.y+=.4}
/* no hearts left: one space question (as in the other games), then carry on from the same place */
function rest(){const g=G;for(const k in hold)hold[k]=0;const go=()=>{if(G!==g)return;g.hearts=5;back();lt=0;show(['休息好啦，继续出发！','All rested. Off we go again!'],2.5)};mode='wait';
 const fin=()=>{mode='play';go()};if(window.KB)KB.gate(fin,['星球累啦，休息一下！','The planet is tired. Let’s take a rest!']);else fin()}

function step(dt){const g=G;if(g.won){g.won+=dt;g.x+=(g.goal-g.x)*Math.min(1,dt*4);g.y+=(g.gg+1.1-g.y)*Math.min(1,dt*3);g.t+=dt;parts(dt);if(g.won>1.6&&!g.fin){g.fin=1;win()}return}
 g.t+=dt;g.cool-=dt;g.inv=Math.max(0,g.inv-dt);g.flash=Math.max(0,g.flash-dt);if(g.mT>0&&(g.mT-=dt)<=0)$('#hrMsg').classList.remove('on');
 const h=H[g.id],d=dims(g.id),dir=(hold.r||keys.r?1:0)-(hold.l||keys.l?1:0),sp=h.sp||5.2;
 g.vx+=(dir*sp-g.vx)*Math.min(1,dt*(g.ground?13:8));if(dir){if(g.dir&&!g.moved){g.moved=1;glow([])}g.dir=dir}if(Math.abs(g.vx)<.05)g.vx=0;g.walk=g.ground&&Math.abs(g.vx)>.6?(g.walk||0)+dt:0;
 jq-=dt;g.coy-=dt;const grav=h.g||26,jv=h.j||10.8;
 if(jq>0&&(g.ground||g.coy>0)){g.vy=jv;g.ground=false;g.coy=0;jq=0;tone(g.id==='mars'?300:420,.16,'triangle');tone(g.id==='mars'?600:640,.14,'triangle',.06)}
 const ss=solids(g.id,g.x);
 /* sideways */
 let nx=g.x+g.vx*dt;for(const s of ss){if(!over(s,nx,g.y,d))continue;const lift=s.y1-g.y;if(lift<=.46&&lift>0&&!ss.some(q=>q!==s&&over(q,nx,s.y1+.01,d))){g.y=s.y1+.005;continue}
  if(over(s,g.x,g.y,d)){continue}
  if(g.vx>0)nx=s.x0-d.w/2-.002;else if(g.vx<0)nx=s.x1+d.w/2+.002;if(s.pz)bump(s.pz);g.vx=0}
 g.x=Math.max(-.4,nx);
 /* up and down */
 const oy=g.y;g.vy=Math.max(-16,g.vy-grav*dt);let ny=g.y+g.vy*dt,land=null;
 for(const s of ss){if(!over(s,g.x,ny,d))continue;if(g.vy<=0&&oy>=s.y1-.25){ny=s.y1;land=s}else if(g.vy>0&&oy+d.h<=s.y0+.2){ny=s.y0-d.h-.002;g.vy=0}}
 if(g.vy<=0)for(const o of ones())if(g.x+d.w/2>o.x0&&g.x-d.w/2<o.x1&&oy>=o.y-.02&&ny<=o.y){ny=o.y;land={one:1}}
 g.y=ny;const was=g.ground;g.ground=!!land;if(land){g.vy=0;if(!was)g.sq=.16;if(land.fl&&!land.fl.fs){land.fl.fs=1;const m=['土星比水还轻，浮起来啦！','Saturn is lighter than water. It floats!'];show(m,3);say(m[0],m[1]);glow([],0,1);won('saturn')}
  if(land.gr&&g.x>land.gr.x0+.9&&g.x<land.gr.x1-.9)g.safe={x:g.x,y:g.y}}else if(was)g.coy=.1;
 g.sq=Math.max(0,(g.sq||0)-dt);
 /* falling into water or a hole */
 for(const p of g.pz)if(p.k==='pool'&&p.p<.6&&g.x>p.x0&&g.x<p.x1&&g.y<p.g-1&&g.id!=='saturn'){splash(p);break}
 if(g.y<g.safe.y-7.5){tone(300,.2,'sine');tone(180,.35,'sine',.12);back();g.inv=0;hurt();if(mode==='play')show(['哎呀，掉下去啦！','Oops, you fell!'],2)}
 obstacles(dt);foes(dt,d);shots(dt);boss(dt);parts(dt);
 for(const s of g.stars)if(!s.got&&Math.abs(s.x-g.x)<d.w/2+.42&&Math.abs(s.y-g.y-d.h/2)<d.h/2+.42){s.got=1;g.got++;tone(988,.07,'triangle');tone(1318,.12,'triangle',.05);puff(s.x,s.y,'#ffe27a',6,2)}
 if(!(g.boss&&g.boss.p<1)&&g.x>g.goal-.6){g.won=.01;SFX.win();glow([]);puff(g.x,g.y+1,'#ffe27a',30,5)}
 /* gas squeeze */
 let gz=0;if(GAS.includes(g.id))for(const p of g.pz)if(p.k==='grate'){const q=Math.max(p.x0-g.x,g.x-p.x1);if(q<.9&&g.y<p.g+7)gz=clamp((.9-q)/.5,0,1)}g.gas+=(gz-g.gas)*Math.min(1,dt*12);
 const vw=W/u,bs=g.boss&&g.boss.on&&g.boss.p<1;g.camX+=((bs?Math.min(g.boss.x+2.3-vw,g.x-1.3):clamp(g.x-vw*(.4-.05*g.dir),-1,Math.max(0,g.end-vw+1)))-g.camX)*Math.min(1,dt*5);
 if(g.ground)g.cg=g.y;const cy=g.y<(g.cg||0)-.5?g.y:Math.max(g.cg||0,g.y-3.6);g.camY+=(Math.max(cy,g.safe.y-3.6)-g.camY)*Math.min(1,dt*4)}
function splash(p){const g=G;puff(g.x,p.g,'#8fd3ff',22,5);tone(420,.12,'sine');tone(240,.25,'sine',.08);back();g.inv=0;hurt();if(mode==='play')show(['扑通！掉进水里啦！','Splash! You fell in!'],2)}
function bump(p){const g=G;if(p.on)return;if(p.k==='rock'&&g.id==='jupiter'){boom(p);return}if(g.t-(g.bT||-9)<.7)return;g.bT=g.t;tone(200,.1,'sine');g.vx*=-.4}
function boom(p){solve(p,'jupiter');tone(90,.4,'square',0,.09);tone(60,.5,'square',.08,.08);puff(p.x0+1,p.g+1.5,'#b8a08a',34,6);G.shake=.4}
function obstacles(dt){const g=G;let act=null;for(const p of g.pz){if(p.on&&p.p<1){p.p=Math.min(1,p.p+dt/({cliff:1.3,mill:2,solar:1.6,icefire:1.7,pit:1.2}[p.k]||1));if(p.k==='ice'&&Math.random()<.5)puff(rnd(p.x0,p.x1),p.g+.2,'#8fd3ff',1,2);if((p.k==='fire'||p.k==='icefire')&&p.p>.4&&Math.random()<.5)puff(rnd(p.x0,p.x1),p.g+1,'rgba(220,220,230,.8)',1,2)}
  if(p.passed&&g.x<p.x0-.3&&g.y<p.g+3)p.passed=0;
  if(!p.on&&!p.passed&&g.x>p.x1+.45&&g.y>p.g-1&&(p.k!=='cliff'||g.y>p.g+3.2)){p.passed=1;const t=PZ[p.k].touch;if(t){show(PZ[p.k].ok,3);say(PZ[p.k].ok[0],PZ[p.k].ok[1]);SFX.ding();won(g.id)}else if(g.id==='mars'){const m=['哇，跳得好高好远！火星的重力很小。','Wow, what a jump! Gravity is weak on Mars.'];show(m,3);say(m[0],m[1]);SFX.ding();won('mars')}glow([])}
  if(!p.on&&!p.passed&&g.x>p.x0-5.2&&g.x<p.x1+.3&&Math.abs(g.y-p.g)<5)act=p}
 if(g.act!==act){g.act=act;if(!act)glow([])}
 if(act){const z=PZ[act.k];if(!act.asked){act.asked=1;show(z.ask,4.5);say(z.ask[0],z.ask[1])}act.near+=dt;
  if(act.near>7&&g.t-(act.ht||-99)>11){act.ht=g.t;const hh=z.hint.find(q=>q[0].some(k=>g.lv.t.includes(k)))||z.hint[0];show([hh[1],hh[2]],4);say(hh[1],hh[2]);act.hh=hh[0]}
  if(works(act,g.id)){const pw=byPower(act,g.id);if(act.near>2)glow([],pw,!pw)}else if(act.hh)glow(act.hh)}}
function foes(dt,d){const g=G;for(const f of g.foes){if(f.dead)continue;f.t=(f.t||0)+dt;f.x+=f.v*dt;if(!f.peb){if(f.x<f.a)f.v=Math.abs(f.v);if(f.x>f.b)f.v=-Math.abs(f.v)}else if(f.x<f.a)f.dead=1;
  if(Math.abs(f.x-g.x)<d.w/2+.34&&g.y<f.y+.82&&g.y+d.h>f.y){if(g.vy<-.5&&g.y>f.y+.28)pop(f,true);else if(g.inv<=0){g.vx=(g.x<f.x?-1:1)*6;hurt()}}}
 g.foes=g.foes.filter(f=>!f.dead||f.pop>0)}
function pop(f,jump){f.dead=1;f.pop=0;const g=G;puff(f.x,f.y+.4,'#ffd34d',16,4);tone(660,.08,'triangle');tone(990,.14,'triangle',.06);if(jump)g.vy=8.4;g.stars.push({x:f.x,y:f.y+.5,got:1});g.got++;g.tot++}
function shots(dt){const g=G;for(const s of g.shots){if(s.to.f&&!s.to.f.dead){s.to.x=s.to.f.x;s.to.y=s.to.f.y+.4}const dx=s.to.x-s.x,dy=s.to.y-s.y,q=Math.hypot(dx,dy),v=13*dt;s.t+=dt;
   g.parts.push({x:s.x,y:s.y,vx:rnd(-.5,.5),vy:rnd(-.5,.8),l:rnd(.2,.45),r:rnd(.05,.13),col:EL[s.el].c});
   if(q>v){s.x+=dx/q*v;s.y+=dy/q*v;continue}s.end=1;puff(s.x,s.y,EL[s.el].c,12);
   if(s.to.p){const p=s.to.p;if(p.on)continue;if(byPower(p,s.id)){if(p.k==='rock')boom(p);else solve(p,s.id)}else nope(p)}
   else if(s.to.f){if(!s.to.f.dead)pop(s.to.f)}
   else if(s.to.b)bossHit(s)}
 g.shots=g.shots.filter(s=>!s.end)}
function parts(dt){for(const p of G.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=6*dt;p.l-=dt}G.parts=G.parts.filter(p=>p.l>0);if(G.parts.length>260)G.parts.splice(0,G.parts.length-260);G.shake=Math.max(0,(G.shake||0)-dt)}
/* the grumpy cloud: five shields, then it cheers up */
function boss(dt){const g=G,b=g.boss;if(!b)return;b.t+=dt;b.hit=Math.max(0,b.hit-dt);if(b.n>=SH.length){if(b.p<1)b.p=Math.min(1,b.p+dt/1.6);return}
 if(!b.on){if(g.x>b.x0+3.4){b.on=1;b.sayT=0;const m=['乌云怪来啦！看它的盾牌，换对星球！','Here is the grumpy cloud! Look at its shield and pick the right planet!'];show(m,4.5);say(m[0],m[1])}return}
 b.sayT+=dt;const s=SH[b.n];if(b.sayT>6.5&&!b.told){b.told=1;show([s.zh,s.en],5);say(s.zh,s.en);b.glow=1}
 if(b.glow){const ok=HK.filter(k=>s.el.includes(H[k].el));if(ok.includes(g.id))glow([],1);else glow(ok)}
 b.thr-=dt;if(b.thr<=0&&g.x>b.x0){b.thr=4.6;g.foes.push({x:b.x-1.7,y:b.g,a:b.x0-1,b:0,v:-2.5,peb:1})}}
function bossHit(s){const b=G.boss,g=G;if(b.n>=SH.length)return;const q=SH[b.n];if(!q.el.includes(s.el)){nope();b.sayT=Math.max(b.sayT,3.5);return}
 won(s.id);b.n++;b.hit=.5;b.sayT=0;b.told=0;b.glow=0;glow([]);SFX.ding();g.shake=.25;puff(b.x-.6,b.g+2.3,EL[s.el].c,30,6);
 if(b.n>=SH.length){for(const f of g.foes)if(f.peb)f.dead=1;const m=['乌云怪笑啦！原来它只是想要朋友。星星都放出来啦！','The cloud is smiling! It just wanted some friends. All the stars are free!'];show(m,6);say(m[0],m[1]);SFX.win();confetti();for(let i=0;i<8;i++)g.stars.push({x:b.x+1+i*.8,y:b.g+1+(i%2)*.9});g.tot+=8}
 else{const m=['打破了一个盾牌！看看下一个！','One shield down! Look at the next one!'];show(m,3);say(m[0],m[1])}}

/* ---------- drawing the world ---------- */
const X=x=>(x-G.camX)*u,Y=y=>base-(y-G.camY)*u;
const hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const SK=Array.from({length:90},(_,i)=>[hash(i+1),hash(i+50),hash(i+99)]);
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
function sky(cols,cam,t){const g=c.createLinearGradient(0,0,0,HH);g.addColorStop(0,cols[0]);g.addColorStop(1,cols[1]);c.fillStyle=g;c.fillRect(0,0,W,HH);
 for(const[a,b,z]of SK){const x=((a*W*1.2-cam*u*.05*(1+z))%(W*1.2)+W*1.2)%(W*1.2)-W*.1;c.fillStyle=`rgba(255,255,255,${.35+.5*Math.abs(Math.sin(t*(.5+z)+a*9))})`;const r=1+z*1.8;c.fillRect(x,b*HH*.75,r,r)}}
function hills(cam,col,k,h,o){c.fillStyle=col;c.beginPath();c.moveTo(0,HH);for(let x=0;x<=W+24;x+=24){const q=(x/u+cam*k)*.55+o;c.lineTo(x,base+u*.6-(Math.sin(q)+Math.sin(q*1.9+1)*.5+1.6)*h*u)}c.lineTo(W,HH);c.fill()}
function flame(x,y,w,h,t,sd){for(const[k,col]of[[1,'#ff4a1f'],[.7,'#ff9a2a'],[.4,'#ffe27a']]){c.fillStyle=col;c.beginPath();c.moveTo(x-w/2*k,y);const tip=Math.sin(t*8+sd)*w*.14;c.bezierCurveTo(x-w*.6*k,y-h*.45*k,x-w*.12+tip,y-h*.6*k,x+tip,y-h*k*(.9+.1*Math.sin(t*11+sd*2)));c.bezierCurveTo(x+w*.12+tip,y-h*.6*k,x+w*.6*k,y-h*.45*k,x+w/2*k,y);c.fill()}}
function iceBlock(x,y,w,h,a){c.globalAlpha=a==null?1:a;const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'#f2fdff');g.addColorStop(.5,'#a8e6fb');g.addColorStop(1,'#62bfe6');c.fillStyle=g;rr(x,y,w,h,u*.16);c.fill();c.strokeStyle='#fff';c.lineWidth=u*.05;c.stroke();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=u*.08;c.lineCap='round';if(h>u)for(let i=0;i<h/u-.5;i+=1.3){c.beginPath();c.moveTo(x+w*.2,y+(i+.75)*u);c.lineTo(x+w*.42,y+(i+.35)*u);c.stroke()}c.globalAlpha=1}
function boulder(x,y,r,sd,col='#9a8674'){c.fillStyle=col;c.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,q=r*(.86+.16*hash(sd+i));c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill();c.strokeStyle='rgba(50,34,26,.55)';c.lineWidth=u*.05;c.stroke();c.beginPath();c.moveTo(x-r*.5,y-r*.3);c.lineTo(x-r*.05,y+r*.05);c.lineTo(x-r*.2,y+r*.5);c.moveTo(x-r*.05,y+r*.05);c.lineTo(x+r*.45,y-r*.1);c.stroke()}
function rail(x,y0,y1){c.strokeStyle='#5d6480';c.lineWidth=u*.14;c.lineCap='round';c.beginPath();c.moveTo(x,y0);c.lineTo(x,y1);c.stroke();c.strokeStyle='#c9d0e6';c.lineWidth=u*.05;c.beginPath();c.moveTo(x-u*.03,y0);c.lineTo(x-u*.03,y1);c.stroke()}
function drawPz(p,t){const x=X(p.x0),y=Y(p.g),w=(p.x1-p.x0)*u,k=p.k,q=ease(p.p),top=Math.min(y-6*u,-20);
 if(x>W+4*u||x+w<-4*u)return;
 if(k==='ice'){if(q<1){const h=6*u*(1-q);iceBlock(x,y-h,w,h,1-q*.4)}if(q>0){c.fillStyle='rgba(110,200,255,.6)';c.beginPath();c.ellipse(x+w/2,y-u*.02,w*.8*q,u*.1,0,0,TAU);c.fill()}}
 else if(k==='fire'||k==='icefire'){const f=k==='fire'?1-q:1-ease((p.p-.45)/.4);c.fillStyle='#4a2f22';for(let i=0;i<3;i++){c.save();c.translate(x+w*(.25+i*.25),y-u*.12);c.rotate(i%2?.3:-.3);rr(-u*.5,-u*.12,u,u*.24,u*.1);c.fill();c.restore()}
  if(f>.02)for(let i=0;i<3;i++)flame(x+w*(.2+i*.3),y-u*.06,w*.55,u*(k==='fire'?3.5:2.2)*(i===1?1.15:.85)*f,t,i*2+p.x0);
  if(k==='icefire'){c.fillStyle='#4b4266';c.beginPath();c.moveTo(x-u*.9,-20);c.lineTo(x+w+u*.9,-20);c.lineTo(x+w*.7,y-u*5.1);c.lineTo(x+w*.3,y-u*5.1);c.fill();const m=p.by&&H[p.by].el!=='fire'?0:ease(p.p/.4);if(m<1)iceBlock(x+w*.18,y-u*5.1,w*.64,u*1.7*(1-m),1);if(p.on&&m>.1&&p.p<.75){c.fillStyle='rgba(80,175,255,.85)';for(let i=0;i<9;i++){const yy=((t*3+i*.37)%1);blob(c,x+w*(.25+.5*hash(i)),y-u*3.6+yy*u*3.3,u*.1,u*.2,'rgba(90,185,255,.9)')}}}}
 else if(k==='pool'){const d=u*3.2;const g=c.createLinearGradient(0,y,0,y+d);g.addColorStop(0,'#4fb4ff');g.addColorStop(1,'#123c8c');c.fillStyle=g;c.fillRect(x-1,y+u*.25,w+2,HH-y);c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=u*.07;c.beginPath();for(let i=0;i<=w;i+=6)c.lineTo(x+i,y+u*(.27+.05*Math.sin(i/u*3+t*3)));c.stroke();
  if(q>0){const ww=w*q;iceBlock(x-1,y,ww+2,u*.62)}}
 else if(k==='pit'){if(q>0){const h=u*3.4*q;c.fillStyle='#8a5a2c';c.beginPath();c.moveTo(x-1,HH+9);c.lineTo(x-1,y+u*3.4-h+(1-q)*u);c.quadraticCurveTo(x+w/2,y+u*3.4-h-(1-q)*u*1.6,x+w+1,y+u*3.4-h+(1-q)*u);c.lineTo(x+w+1,HH+9);c.fill();c.fillStyle='#b9824a';if(q>.98)c.fillRect(x-1,y,w+2,u*.24);c.fillStyle='rgba(60,34,14,.5)';for(let i=0;i<16;i++){const yy=y+u*(.4+hash(i+7)*2);if(yy>y+u*3.4-h+u*.6)blob(c,x+w*hash(i+3),yy,u*.08,u*.06,'rgba(60,34,14,.5)')}}
  else{c.fillStyle='rgba(8,5,22,.55)';c.fillRect(x,y+u*.1,w,HH)}}
 else if(k==='thorn'){if(q>=1)return;c.save();c.globalAlpha=1-q;c.translate(0,q*u*1.4);const h=6.4*u;c.lineCap='round';for(let i=0;i<4;i++){const bx=x+w*(.14+i*.24);c.strokeStyle=i%2?'#2f6b34':'#3f8a3c';c.lineWidth=u*.2;c.beginPath();c.moveTo(bx,y);for(let j=1;j<=12;j++)c.lineTo(bx+Math.sin(j*1.1+i*2+t*.6)*u*.24,y-h*j/12);c.stroke();c.fillStyle='#e8f3c8';for(let j=1;j<12;j++){const px=bx+Math.sin(j*1.1+i*2+t*.6)*u*.24,py=y-h*j/12,s=j%2?1:-1;c.beginPath();c.moveTo(px+s*u*.06,py-u*.1);c.lineTo(px+s*u*.34,py-u*.04);c.lineTo(px+s*u*.06,py+u*.08);c.fill()}}c.restore()}
 else if(k==='cliff'){if(q>0){const h=2.3*u*q,bx=x-u*1.6;c.strokeStyle='#2f8f46';c.lineWidth=u*.2;c.lineCap='round';c.beginPath();c.moveTo(bx,y);for(let j=1;j<=10;j++)c.lineTo(bx+Math.sin(j*.9)*u*.16,y-h*j/10);c.stroke();const lf=(cx,cy,l,k2)=>{const s=ease((p.p-k2)/.3);if(s<=0)return;leaf(c,cx,cy,l*s,l<0?0:0,'#5fd074');c.strokeStyle='#2f8f46';c.lineWidth=u*.05;c.beginPath();c.moveTo(cx,cy);c.lineTo(cx+l*.85*s,cy);c.stroke()};
   c.save();lf(bx+u*.1,y-u*.82,-u*1.65,.3);lf(bx-u*.1,y-u*1.72,u*1.75,.55);c.restore();if(q>.9){c.fillStyle='#ff8fb8';for(let i=0;i<5;i++)blob(c,bx+Math.cos(i/5*TAU)*u*.16,y-h-u*.1+Math.sin(i/5*TAU)*u*.16,u*.12,u*.12,'#ff8fb8');blob(c,bx,y-h-u*.1,u*.1,u*.1,'#ffe27a')}}}
 else if(k==='rock'){if(p.p<=0){for(const[a,b,r]of[[.3,.52,.62],[.78,.5,.58],[.5,1.5,.66],[.24,2.5,.6],[.76,2.45,.62],[.5,3.45,.64],[.3,4.4,.56],[.75,4.4,.56]])boulder(x+w*a,y-b*u,r*u,a*10+b)}else if(q<1){c.globalAlpha=1-q;for(let i=0;i<9;i++)boulder(x+w/2+(hash(i)-.5)*u*7*q,y-u*(.4+hash(i+20)*3*(1-q)),u*.26,i);c.globalAlpha=1}}
 else if(k==='tunnel'){const h=u*.76;c.fillStyle='#6b5a80';c.beginPath();c.moveTo(x,y-h);c.lineTo(x,top);c.lineTo(x+w,top);c.lineTo(x+w,y-h);c.fill();for(let i=0;i<9;i++)for(const ex of[x,x+w]){const yy=y-h-u*(.45+i*.85);if(yy>-u)blob(c,ex,yy,u*(.24+.14*hash(i+ex*0+(ex===x?1:9))),u*.5,'#6b5a80')}for(let i=0;i<14;i++)blob(c,x+w*hash(i+2),y-h-u*.5-hash(i+31)*5*u,u*.34,u*.22,'rgba(255,255,255,.09)');c.fillStyle='rgba(10,6,28,.62)';c.fillRect(x,y-h,w,h);c.strokeStyle='#ffd34d';c.lineWidth=u*.09;for(const ex of[x,x+w]){c.beginPath();c.moveTo(ex,y);c.lineTo(ex,y-h);c.stroke()}c.beginPath();c.moveTo(x,y-h);c.lineTo(x+w,y-h);c.strokeStyle='rgba(40,26,60,.8)';c.stroke()}
 else if(k==='solar'){const o=q*6.4*u;c.save();c.beginPath();c.rect(x-u*2.4,-30,w+u*3,y+30);c.clip();const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#8c94b8');g.addColorStop(.5,'#dfe4f6');g.addColorStop(1,'#7c84a8');c.fillStyle=g;c.fillRect(x,y-6.4*u-o,w,6.4*u);c.fillStyle='#ffd34d';for(let i=0;i<7;i++){c.save();c.translate(x+w/2,y-(i+.5)*u-o);c.rotate(-.6);c.fillRect(-w*.7,-u*.09,w*1.4,u*.18);c.restore()}c.strokeStyle='#565d80';c.lineWidth=u*.08;c.strokeRect(x,y-6.4*u-o,w,6.4*u);c.restore();
  const px=x-u*1.5,py=y-u*2.7;c.strokeStyle='#565d80';c.lineWidth=u*.12;c.beginPath();c.moveTo(px+u*.3,y);c.lineTo(px+u*.3,py+u*.4);c.stroke();c.save();c.translate(px+u*.3,py+u*.2);c.rotate(-.25);c.fillStyle='#18307a';rr(-u*.75,-u*.5,u*1.5,u,u*.08);c.fill();c.strokeStyle='#8fb4ff';c.lineWidth=u*.04;for(let i=1;i<4;i++){c.beginPath();c.moveTo(-u*.75+i*u*.375,-u*.5);c.lineTo(-u*.75+i*u*.375,u*.5);c.stroke()}c.beginPath();c.moveTo(-u*.75,0);c.lineTo(u*.75,0);c.stroke();if(p.on){c.fillStyle=`rgba(255,235,120,${.6*(1-p.p*.5)})`;rr(-u*.75,-u*.5,u*1.5,u,u*.08);c.fill()}c.restore();blob(c,x-u*.3,y-u*3.8,u*.2,u*.24,p.on?'#fff27a':'#5a5f7a');if(p.on)blob(c,x-u*.3,y-u*3.8,u*.45,u*.5,'rgba(255,242,122,.35)')}
 else if(k==='grate'){for(let i=0;i<3;i++)rail(x+w*(.08+i*.42),y,Math.min(top,0));c.fillStyle='#5d6480';for(const h of[.3,2.6,4.9]){rr(x-u*.12,y-h*u,w+u*.24,u*.16,u*.06);c.fill()}}
 else if(k==='mill'){c.fillStyle='rgba(8,5,22,.55)';c.fillRect(x,y+u*.1,w,HH);const mx=x-u*1.6;c.fillStyle='#e9dcc4';c.beginPath();c.moveTo(mx-u*.5,y);c.lineTo(mx-u*.28,y-u*3);c.lineTo(mx+u*.28,y-u*3);c.lineTo(mx+u*.5,y);c.fill();c.fillStyle='#c0503c';c.beginPath();c.moveTo(mx-u*.4,y-u*2.95);c.lineTo(mx,y-u*3.6);c.lineTo(mx+u*.4,y-u*2.95);c.fill();rr(mx-u*.16,y-u*.7,u*.32,u*.7,u*.12);c.fillStyle='#7a5236';c.fill();
  p.a=(p.a||0)+(p.on?.22:.004);c.save();c.translate(mx,y-u*3);c.rotate(p.a);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.fillStyle='#7a5236';c.fillRect(-u*.04,0,u*.08,u*1.35);c.fillStyle='rgba(255,255,255,.92)';c.fillRect(u*.04,u*.3,u*.34,u*1)}blob(c,0,0,u*.12,u*.12,'#ffd34d');c.restore();
  const an=-(1-ease((p.p-.35)/.55))*1.35;c.save();c.translate(x,y);c.rotate(an);c.fillStyle='#9a6a3e';c.fillRect(0,0,w,u*.28);c.strokeStyle='#5f3d20';c.lineWidth=u*.04;for(let i=0;i<=10;i++){c.beginPath();c.moveTo(w*i/10,0);c.lineTo(w*i/10,u*.28);c.stroke()}c.restore()}}
/* the thinking bubble that shows what is in the way */
function bubble(p,t){if(p.on||p.passed)return;const z=PZ[p.k],hel=p.hh?(z.el?H[p.hh.find(k=>G.lv.t.includes(k))||p.hh[0]].el:null):null;const cx=clamp(X(G.x)+u*.2,u*1.2,W-u*1.2),cy=Y(G.y)-H[G.id].s*u-u*1.05+Math.sin(t*3)*u*.05,r=u*.52;c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(cx,cy,r,0,TAU);c.fill();blob(c,cx-r*.55,cy+r*1.12,r*.17,r*.17,'rgba(255,255,255,.95)');blob(c,cx-r*.8,cy+r*1.42,r*.1,r*.1,'rgba(255,255,255,.95)');
 if(hel){icon(hel,cx,cy,r*1.25);return}c.fillStyle='#5a4fc0';c.font=`800 ${r*1.5}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',cx,cy+r*.1)}
const IC={};function icon(el,x,y,s){let im=IC[el];if(!im){im=IC[el]=new Image();im.src='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">${ICO[el]}</svg>`)}if(im.complete&&im.naturalWidth)c.drawImage(im,x-s/2,y-s/2,s,s)}
function drawFoe(f,t){const x=X(f.x),y=Y(f.y),r=u*.42;if(x<-u||x>W+u)return;c.save();c.translate(x,y-r);for(const k of[-1,1])blob(c,k*r*.45,r*.86+Math.sin(t*10+k)*r*.08,r*.28,r*.17,'#3a2a34');c.save();c.rotate(f.peb?-f.t*5:Math.sin(t*5)*.08);boulder(0,0,r,3,'#8d7f94');c.restore();for(const k of[-1,1]){blob(c,k*r*.32,-r*.1,r*.2,r*.24,'#fff');blob(c,k*r*.32-r*.05,-r*.05,r*.1,r*.12,'#241a30')}c.strokeStyle='#241a30';c.lineWidth=r*.13;c.lineCap='round';c.beginPath();c.moveTo(-r*.58,-r*.5);c.lineTo(-r*.14,-r*.32);c.moveTo(r*.58,-r*.5);c.lineTo(r*.14,-r*.32);c.stroke();c.beginPath();c.arc(0,r*.52,r*.2,Math.PI+.4,-.4);c.stroke();c.restore()}
function drawBoss(b,t){const x=X(b.x),y=Y(b.g+2.3)+Math.sin(t*1.8)*u*.14,happy=b.n>=SH.length,k=ease(b.p),r=u*1.5;if(x<-4*u||x>W+4*u)return;
 const lift=happy?k*u*2.2:0;c.save();c.translate(x+(b.hit>0?rnd(-5,5):0),y-lift);
 const mix=happy?k:0,dark=`rgb(${90+mix*165|0},${72+mix*180|0},${120+mix*135|0})`,lite=`rgb(${128+mix*127|0},${108+mix*147|0},${164+mix*91|0})`;
 for(const[a,d,q]of[[-1,.25,.7],[1,.25,.7],[-.6,-.45,.74],[.6,-.45,.74],[0,-.62,.8],[0,.4,.9],[-.55,.5,.66],[.55,.5,.66]])blob(c,a*r*.8,d*r*.8,q*r*.76,q*r*.72,dark);
 for(const[a,d,q]of[[-.7,-.3,.4],[.1,-.6,.46],[.72,-.2,.36]])blob(c,a*r*.8,d*r*.8,q*r*.76,q*r*.6,lite);
 for(const s of[-1,1]){blob(c,s*r*.36,-r*.08,r*.2,r*.25,'#fff');if(happy){c.strokeStyle='#241a30';c.lineWidth=r*.07;c.lineCap='round';blob(c,s*r*.36,-r*.08,r*.21,r*.26,lite);c.beginPath();c.arc(s*r*.36,0,r*.15,Math.PI,0);c.stroke();blob(c,s*r*.62,r*.18,r*.13,r*.08,'#ff9ab8')}else blob(c,s*r*.36-r*.07,-r*.02,r*.1,r*.13,'#241a30')}
 c.strokeStyle='#241a30';c.lineWidth=r*.09;c.lineCap='round';if(!happy){c.beginPath();c.moveTo(-r*.68,-r*.46);c.lineTo(-r*.16,-r*.28);c.moveTo(r*.68,-r*.46);c.lineTo(r*.16,-r*.28);c.stroke();c.beginPath();c.arc(0,r*.52,r*.24,Math.PI+.3,-.3);c.stroke()}else{c.beginPath();c.arc(0,r*.16,r*.28,.2,Math.PI-.2);c.stroke()}
 if(!happy&&b.on){const s=SH[b.n],R=r*1.42;c.globalAlpha=.9;const n=10;for(let i=0;i<n;i++){const a=i/n*TAU+t*.7,px=Math.cos(a)*R,py=Math.sin(a)*R;if(s.k==='ice')iceBlock(px-u*.24,py-u*.24,u*.48,u*.48,.95);else if(s.k==='fire')flame(px,py+u*.34,u*.5,u*.85,t,i);else if(s.k==='thorn'){c.fillStyle='#3f8a3c';star(c,px,py,u*.4,7,a);blob(c,px,py,u*.14,u*.14,'#8fd36a')}else if(s.k==='water')blob(c,px,py,u*.3,u*.3,i%2?'#4fb4ff':'#9fdcff');else blob(c,px,py,u*.32,u*.27,i%2?'#8a5a2c':'#b9824a')}c.globalAlpha=1;
  c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(-r*.1,-r*1.95,u*.56,0,TAU);c.fill();if(b.told)icon(s.el[0],-r*.1,-r*1.95,u*.74);else{c.fillStyle='#5a4fc0';c.font=`800 ${u*.8}px "Baloo 2",sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('?',-r*.1,-r*1.95+u*.05)}}
 c.restore();
 for(let i=0;i<SH.length;i++){c.fillStyle=i<SH.length-b.n?'#c79bff':'rgba(255,255,255,.25)';if(b.on&&!happy){c.beginPath();c.arc(x+(i-2)*u*.4,Y(b.g)+u*.28,u*.13,0,TAU);c.fill()}}}
function drawShot(s,t){const x=X(s.x),y=Y(s.y),r=u*.3;c.save();c.translate(x,y);if(s.el==='metal'){c.rotate(t*14);c.strokeStyle='#c98a00';c.lineWidth=r*.55;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();c.strokeStyle='#ffe98a';c.lineWidth=r*.24;c.stroke();c.fillStyle='#ffe98a';star(c,0,0,r*1.5,4)}
 else if(s.el==='fire'){c.rotate(s.to.x>s.x?Math.PI/2:-Math.PI/2);flame(0,r,r*2,r*3,t,1)}
 else if(s.el==='water'){blob(c,0,0,r*1.05,r*.85,'#2f9bff');blob(c,-r*.25,-r*.25,r*.28,r*.2,'#fff')}
 else if(s.el==='wood'){c.rotate(t*8);leaf(c,0,0,r*1.7,0,'#5fd074');leaf(c,0,0,r*1.7,Math.PI,'#37a84c')}
 else if(s.el==='soil'){blob(c,0,0,r*1.1,r*.95,'#8a5a2c');blob(c,-r*.2,-r*.2,r*.55,r*.4,'#b9824a')}
 else{c.rotate(t*6);icon('ice',0,0,r*2.8);if(s.id==='neptune'){c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=r*.18;for(let i=0;i<3;i++){c.beginPath();c.arc(0,0,r*(1.3+i*.5),i*2,i*2+1.6);c.stroke()}}}c.restore()}
function heart(x,y,s,on){c.save();c.translate(x,y);c.scale(s/24,s/24);c.beginPath();c.moveTo(12,21);c.bezierCurveTo(2,14,0,8,4,4.5);c.bezierCurveTo(7,2,10.5,3,12,6);c.bezierCurveTo(13.5,3,17,2,20,4.5);c.bezierCurveTo(24,8,22,14,12,21);c.fillStyle=on?'#ff5a7a':'rgba(255,255,255,.2)';c.fill();c.restore()}
function draw(t){const g=G,lv=g.lv;c.setTransform(dpr,0,0,dpr,0,0);sky(lv.sky,g.camX,t);
 hills(g.camX,'rgba(255,255,255,.07)',.18,1.5,1);hills(g.camX,'rgba(12,8,40,.28)',.38,1,4);
 c.save();if(g.shake>0)c.translate(rnd(-5,5),rnd(-5,5));
 /* start sign and goal */
 for(const p of g.pz)if(['pool','pit','mill'].includes(p.k))drawPz(p,t);
 for(const s of g.gr){const x=X(s.x0),x1=X(s.x1),y=Y(s.y);if(x>W||x1<0)continue;const a=Math.max(-20,x),b=Math.min(W+20,x1);c.fillStyle=lv.gr[0];c.fillRect(a,y,b-a,HH-y+20);c.fillStyle=lv.gr[1];rr(a,y-u*.02,b-a,u*.3,a===x||b===x1?u*.12:0);c.fill();
  for(let i=Math.floor(Math.max(s.x0,g.camX-1));i<Math.min(s.x1,g.camX+W/u+1);i++){const h=hash(i*3+7);if(i+h<s.x0+.5||i+h>s.x1-.7)continue;c.fillStyle='rgba(0,0,0,.16)';c.beginPath();c.ellipse(X(i+h),y+u*(.62+hash(i)*.9),u*(.12+h*.16),u*(.07+h*.08),0,0,TAU);c.fill()}}
 for(const o of g.one){c.fillStyle=lv.gr[1];rr(X(o.x0),Y(o.y),(o.x1-o.x0)*u,u*.34,u*.17);c.fill();c.fillStyle='rgba(0,0,0,.18)';rr(X(o.x0)+u*.1,Y(o.y)+u*.18,(o.x1-o.x0)*u-u*.2,u*.14,u*.07);c.fill()}
 for(const p of g.pz)if(!['pool','pit','mill'].includes(p.k))drawPz(p,t);
 const gx=X(g.goal),gy=Y(g.gg+1.35);if(gx<W+3*u&&!(g.boss&&g.boss.p<1)){for(let i=0;i<14;i++){const a=i/14*TAU+t;c.fillStyle=['#ffd34d','#ff8fb8','#8fd3ff','#57e39b'][i%4];star(c,gx+Math.cos(a)*u*1.25,gy+Math.sin(a)*u*1.25,u*.2,5,a)}const rg=c.createRadialGradient(gx,gy,0,gx,gy,u*1.1);rg.addColorStop(0,'rgba(255,255,255,.95)');rg.addColorStop(.5,'rgba(255,226,122,.7)');rg.addColorStop(1,'rgba(143,211,255,.12)');c.fillStyle=rg;c.beginPath();c.arc(gx,gy,u*1.08,0,TAU);c.fill()}
 for(const s of g.stars)if(!s.got){const x=X(s.x);if(x<-u||x>W+u)continue;c.save();c.translate(x,Y(s.y));c.scale(.35+.65*Math.abs(Math.cos(t*2.4+s.x)),1);c.fillStyle='#ffd34d';star(c,0,0,u*.27,5);c.restore()}
 for(const f of g.foes)if(!f.dead)drawFoe(f,t);if(g.boss)drawBoss(g.boss,t);
 const h=H[g.id],r=h.s*u/2,sq=g.sq>0?1-g.sq*1.4:1,show2=!(g.inv>0&&Math.floor(t*11)%2);
 if(show2&&!(g.won>1.3)){const k=g.won?Math.max(.05,1-g.won*.7):1,bob=g.ground&&!g.walk?Math.sin(t*3)*.012:0;c.save();c.translate(X(g.x),Y(g.y)-r);c.translate(0,r);c.scale((2-sq)*k,(sq+bob)*k);c.translate(0,-r);drawHero(c,g.id,0,0,r,{t,walk:g.walk,air:!g.ground,gas:g.gas,tilt:g.won?g.won*5:clamp(g.vx*.018,-.12,.12)});c.restore()}
 if(g.flash>0){c.strokeStyle=`rgba(255,255,255,${g.flash*2.4})`;c.lineWidth=u*.12;c.beginPath();c.arc(X(g.x),Y(g.y)-r,r*(1.2+(.35-g.flash)*4),0,TAU);c.stroke()}
 for(const s of g.shots)drawShot(s,t);
 for(const p of g.parts){c.globalAlpha=clamp(p.l*2,0,1);blob(c,X(p.x),Y(p.y),p.r*u,p.r*u,p.col)}c.globalAlpha=1;
 if(g.act&&!g.won)bubble(g.act,t);c.restore();
 /* hearts, stars, the way so far */
 const yy=(W>HH&&W>1080&&g.lv.t.length<6)?26:g.row,x0=yy===26?84:18,sat=0;for(let i=0;i<5;i++)heart(x0+i*31,yy+sat,29,i<g.hearts);
 c.fillStyle='#fff';c.font='800 28px "Baloo 2",sans-serif';c.textAlign='right';c.textBaseline='middle';c.fillText(String(g.got),W-18,yy+16);const tw=c.measureText(String(g.got)).width;c.fillStyle='#ffd34d';star(c,W-38-tw,yy+14,14,5);
 const bw=Math.min(W*.34,340),bx=(W-bw)/2,by=HH-24;c.fillStyle='rgba(255,255,255,.2)';rr(bx,by,bw,10,5);c.fill();c.fillStyle='#57e39b';rr(bx,by,Math.max(10,bw*clamp(g.x/g.goal,0,1)),10,5);c.fill()}
function loop(ts){raf=requestAnimationFrame(loop);if(ov.hidden){cancelAnimationFrame(raf);return}const t=ts/1000,dt=lt?Math.min(.05,t-lt):0;lt=t;
 if(mode==='menu'||!G){c.setTransform(dpr,0,0,dpr,0,0);sky(['#1b1650','#5a3a8e'],t*.4,t);return}
 const busy=mode!=='play'||!$('#modal').hidden||(window.KB&&KB.isOpen());if(!busy)for(let k=0;k<2;k++)if(mode==='play')step(dt/2);draw(t)}

/* ---------- end of a level and the menu ---------- */
const FACT={0:['水星的名字里有水，可是真的水星又干又热，上面没有大海。','Its Chinese name says water, but the real Mercury is dry and hot, with no seas at all.'],1:['天王星是躺着转的，像一个滚动的球！','Uranus spins lying on its side, like a rolling ball!'],2:['火星的重力很小。在火星上，你能跳得比在地球上高两倍多！','Gravity is weak on Mars. You could jump more than twice as high as on Earth!'],3:['木星最大，里面能装下一千多个地球！','Jupiter is the biggest. More than one thousand Earths could fit inside!'],4:['土星比水还轻。如果有一个超级大的浴缸，土星会浮起来！','Saturn is lighter than water. In a super giant bathtub, it would float!'],5:['海王星上的风，是太阳系里最快的风！','Neptune has the fastest winds in the solar system!'],6:['很久以前，人们用金木水火土，给天上的五颗行星起了名字。','Long ago in China, people named five planets after metal, wood, water, fire and soil.'],7:['天王星和海王星特别冷，所以叫冰巨星。','Uranus and Neptune are very cold, so we call them ice giants.'],8:['太阳是一颗星星，它自己会发光。行星自己不会发光。','The Sun is a star. It makes its own light. Planets do not.'],9:['你认识了所有的星球，真是星球小英雄！','You know every planet now. You are a real planet hero!']};
function win(){const g=G,h=st(),i=g.i,first=!h.done[i],rt=1+(g.got>=g.tot*.7?1:0)+(g.hits<=1?1:0);h.done[i]=1;h.best[i]=Math.max(h.best[i]||0,rt);save();mode='wait';for(const k in hold)hold[k]=0;
 addStars(first?3:1);confetti();const nx=LV[i+1];modal({art:pic(g.lv.t),title:L('过关啦！','Level clear!')+`<br><span style="font-size:.8em">${'★'.repeat(rt)}${'☆'.repeat(3-rt)} · ${g.got}</span>`,pages:[['太棒了，{n}！星球变身，过关成功！','Great job, {n}! You changed planets and cleared the level!'],FACT[i]],
  btns:[...(nx?[{zh:'下一关',en:'Next level',fn:()=>start(i+1)}]:[]),{zh:'再玩一次',en:'Play again',fn:()=>start(i)},{zh:'选关卡',en:'Levels',fn:menu}]})}
function menu(){mode='menu';G=null;ov.classList.add('menu');$('#hrMsg').classList.remove('on');loadFace();const h=st();
 $('#hrMenu').innerHTML=`<div class="in"><h2 class="sec">${L('星球变身大冒险','Planet Heroes')}</h2><p class="lead">${tx('变成不同的星球，用它们的本领闯关！','Turn into different planets and use their powers!')}</p>
 <div class="hlvs">${LV.map((l,i)=>{const open=i===0||h.done[i-1],b=h.best[i]||0;return`<button class="hlv ${open?'':'lock'} ${l.t.length>5?'n9':l.t.length>3?'n4':''}" data-lv="${i}" style="background:linear-gradient(${l.sky[0]},${l.sky[1]})"><span class="no">${i+1}</span><span class="tm">${l.t.map(hp).join('')}</span>${S.lang==='en'?l.en:l.zh}${S.lang==='both'?`<small>${l.en}</small>`:''}<span class="sts">${'★'.repeat(b)}${'☆'.repeat(3-b)}</span></button>`}).join('')}</div>
 <h2 class="sec">${L('星球的本领','Planet powers')}</h2><div class="hcards">${HK.map(id=>`<button class="hcard" data-hc="${id}">${hp(id)}${S.lang==='en'?B[id].en:B[id].zh}${S.lang==='both'?`<small>${B[id].en}</small>`:''}${elTag(H[id].el)}</button>`).join('')}</div></div>`;
 paint($('#hrMenu'));lt=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
function open(){ov.hidden=false;loadFace();layout();menu();say('星球变身大冒险！选一关开始吧。','Planet Heroes! Pick a level to start.')}
function close(){ov.hidden=true;mode='menu';G=null;for(const k in hold)hold[k]=0;cancelAnimationFrame(raf);F.hush()}
/* the badge page asks for this */
function book(){const h=st(),n=HK.filter(k=>h.won[k]).length;setTimeout(()=>{loadFace();const b=$('#book');if(b)paint(b)});return`<h2 class="sec">${L('星球英雄徽章','Planet hero badges')} <small>${n}/${HK.length}</small></h2><div class="grid">${HK.map(id=>`<button class="tile badge ${h.won[id]?'got':''}" data-hb="${id}"><span class="art hbk">${hp(id)}</span>${B[id].zh}<small>${B[id].en}</small></button>`).join('')}</div>`}
$('#book').addEventListener('click',e=>{const b=e.target.closest('[data-hb]');if(!b)return;SFX.tap();const id=b.dataset.hb;if(st().won[id])say(H[id].iz,H[id].ie);else say('在星球变身大冒险里，用它的本领过一个难关，就能得到这枚徽章！','Use this planet’s power in Planet Heroes to win this badge!')});

/* ---------- input: works with several fingers at once ---------- */
$('#hrX').addEventListener('click',()=>{SFX.tap();F.hush();if(mode==='menu')close();else menu()});
$('#hrMenu').addEventListener('click',e=>{const h=e.target.closest('[data-hc]');if(h){F.ac();SFX.tap();say(H[h.dataset.hc].iz,H[h.dataset.hc].ie);return}
 const b=e.target.closest('[data-lv]');if(!b)return;const i=+b.dataset.lv;F.ac();if(i>0&&!st().done[i-1]){SFX.no();say('先完成前面一关吧！','Finish the level before it first!');return}SFX.tap();F.hush();start(i)});
const press=(id,dn,up)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();F.ac();b.classList.add('on');dn();try{b.setPointerCapture(e.pointerId)}catch(_){}});for(const v of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(v,()=>{b.classList.remove('on');up&&up()})};
press('#hrL',()=>hold.l=1,()=>hold.l=0);press('#hrR',()=>hold.r=1,()=>hold.r=0);press('#hrJ',()=>jq=.16);press('#hrP',()=>{if(mode==='play'&&$('#modal').hidden)power()});
$('#hrT').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-h]');if(!b||mode!=='play')return;e.preventDefault();F.ac();pick(b.dataset.h)});
ov.addEventListener('touchstart',e=>{if(!e.target.closest('#hrMenu,#hrX'))e.preventDefault()},{passive:false});
ov.addEventListener('touchmove',e=>{if(!e.target.closest('#hrMenu'))e.preventDefault()},{passive:false});
const KM={ArrowLeft:'l',ArrowRight:'r',a:'l',d:'r'};
addEventListener('keydown',e=>{if(ov.hidden||!$('#modal').hidden||(window.KB&&KB.isOpen()))return;if(KM[e.key]){keys[KM[e.key]]=1;e.preventDefault()}else if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();if(!e.repeat)jq=.16}else if(e.key==='x'||e.key==='Enter'){e.preventDefault();if(mode==='play')power()}else if(G&&+e.key>=1&&G.lv.t[+e.key-1])pick(G.lv.t[+e.key-1]);else if(e.key==='Escape'){if(mode==='menu')close();else menu()}});
addEventListener('keyup',e=>{if(KM[e.key])keys[KM[e.key]]=0});
addEventListener('blur',()=>{keys.l=keys.r=hold.l=hold.r=0});
addEventListener('resize',()=>{if(!ov.hidden){layout();paint(ov)}});

/* card in the Play tab */
const a=$('#artHero');if(a){loadFace();const v=document.createElement('canvas');v.width=510;v.height=330;v.style.cssText='width:100%;height:auto;display:block;border-radius:18px';const dr=()=>{const x=v.getContext('2d');const g=x.createLinearGradient(0,0,0,330);g.addColorStop(0,'#1b1650');g.addColorStop(1,'#7a4a9c');x.fillStyle=g;x.fillRect(0,0,510,330);for(const[p,q,z]of SK){x.fillStyle=`rgba(255,255,255,${.4+z*.5})`;x.fillRect(p*510,q*240,2+z*3,2+z*3)}x.fillStyle='#4a3a78';x.fillRect(0,270,510,60);x.fillStyle='#8f79c4';x.fillRect(0,264,510,16);drawHero(x,'neptune',408,196,58,{t:1});drawHero(x,'saturn',100,192,56,{t:1});drawHero(x,'sun',252,166,84,{t:1})};faceCbs.push(dr);dr();a.appendChild(v)}
window.HERO={open,close,start,menu,book,LV,H,PZ,_:()=>({G,mode,hold,keys,step,power,pick,jump:()=>{jq=.16},works,byPower,draw,build})};
})();
