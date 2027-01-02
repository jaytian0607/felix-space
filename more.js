/* Felix space: videos, dance party, memory match, star pictures */
(()=>{
const F=window.FX;if(!F)return;
const {S,B,say,SFX,save,addStars,confetti,modal,L,tx,ic,img,astro,esc,shuffle,pick,toast,ORDER,PL}=F;
const $=s=>document.querySelector(s);
const RM=F.RM;
const IN_CLAUDE=!!window.claude;
const SITE='https://jaytian0607.github.io/felix-space/';

const css=document.createElement('style');css.textContent=`
.vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:16px;margin-bottom:8px}
.vcard{background:var(--card);border-radius:24px;overflow:hidden;text-align:left;display:flex;flex-direction:column}
.vthumb{position:relative;aspect-ratio:16/9;background:#141238;display:grid;place-items:center;overflow:hidden}
.vthumb img{width:100%;height:100%;object-fit:cover;display:block}
.vthumb svg.big{width:46%;height:auto}
.vthumb .vplay{position:absolute;width:64px;height:64px;border-radius:50%;background:rgba(255,107,91,.92);display:grid;place-items:center;left:50%;top:50%;transform:translate(-50%,-50%)}
.vthumb .vplay svg{width:30px;height:30px;color:#fff}
.vthumb .len{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,.75);border-radius:8px;padding:1px 8px;font-size:15px}
.vcard .vt{padding:10px 14px 2px;font-size:19px;line-height:1.25}
.vcard .vs{padding:0 14px 12px;font-size:14px;color:var(--mute)}
.vcard.seen .vthumb::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 4px var(--sun);border-radius:0}
.vnote{background:var(--card);border-radius:20px;padding:12px 16px;font-size:16px;color:var(--mute);margin:0 0 14px}
#vp{position:fixed;inset:0;z-index:22;background:rgba(4,3,16,.94);display:grid;grid-template-rows:auto minmax(0,1fr);padding:max(10px,env(safe-area-inset-top)) 14px 14px}
#vp[hidden]{display:none}
#vp .vbar{display:flex;align-items:center;gap:12px;min-height:64px}
#vp .vbar h3{margin:0;font-size:22px;flex:1;line-height:1.2}
#vp .vbox{display:grid;place-items:center;min-height:0}
#vp iframe{width:min(100%,calc((100vh - 110px)*16/9));aspect-ratio:16/9;border:0;border-radius:18px;background:#000}
.dance{position:relative;height:100%;overflow:hidden}
.ytbox{position:absolute;z-index:3;left:50%;top:clamp(70px,13vh,130px);transform:translateX(-50%);width:min(64vw,640px);aspect-ratio:16/9;border-radius:18px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.55);background:#000;transition:all .4s}
.ytbox[hidden]{display:none}
.ytbox iframe{width:100%;height:100%;border:0;display:block}
.ytbox.tap{outline:6px solid var(--sun);animation:ytpulse 1s ease-in-out infinite}
@keyframes ytpulse{50%{outline-color:transparent}}
.dance.full .ytbox.playing{left:auto;transform:none;right:max(14px,env(safe-area-inset-right));top:max(14px,env(safe-area-inset-top));width:min(30vw,330px)}
.dfav{display:flex;align-items:center;gap:6px;font-weight:800;color:var(--sun);font-size:17px}
.dance.full{position:fixed;inset:0;z-index:18;height:auto;background:#120f3a}
.dance.full .dbot{height:min(64vh,600px);bottom:clamp(120px,15vh,170px)}
body.dancing>header,body.dancing>nav{visibility:hidden}
.dance.full .dpl{display:none}
#dX{display:none}.dance.full #dX{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));width:62px;height:62px;border-radius:50%;background:rgba(20,22,60,.62);border:3px solid rgba(255,255,255,.34);color:#fff;display:grid;place-items:center;z-index:5}#dX svg{width:32px;height:32px}
.dance.full .dctl{background:linear-gradient(transparent,rgba(8,7,26,.6) 40%);padding-bottom:max(12px,env(safe-area-inset-bottom))}
.dance.full .dsong{min-height:50px;font-size:16px;padding:0 14px}
.dance.full .dplay{width:74px;height:74px}
.dance.full .dcue{top:max(18px,env(safe-area-inset-top));font-size:clamp(34px,6vw,64px)}
#dCv{position:absolute;inset:0;width:100%;height:100%}
.dcue{position:absolute;z-index:2;left:0;right:0;top:10px;text-align:center;font-size:clamp(30px,5vw,54px);font-weight:800;line-height:1.1;pointer-events:none;text-shadow:0 4px 0 rgba(0,0,0,.45);padding:0 16px}
.dcue small{display:block;font-size:.5em;color:var(--sky);margin-top:4px}
.dcue.freeze{color:#9fe8ff;animation:pop .3s}
.dbot{position:absolute;left:50%;bottom:clamp(150px,26vh,300px);height:min(44vh,380px);aspect-ratio:100/124;transform:translateX(-50%);pointer-events:none}
.dbot .astrosvg{width:100%;height:100%;animation:none;transform-origin:50% 90%}
.dbot .wave{animation-duration:var(--b2,1s)}
.m-jump .astrosvg{animation:djump var(--b,0.5s) ease-in-out infinite}
.m-spin .astrosvg{animation:dspin calc(var(--b,0.5s)*4) linear infinite;transform-origin:50% 55%}
.m-sway .astrosvg{animation:dsway calc(var(--b,0.5s)*2) ease-in-out infinite}
.m-clap .astrosvg{animation:dclap var(--b,0.5s) ease-out infinite}
.m-rocket .astrosvg{animation:drocket calc(var(--b,0.5s)*2) ease-in-out infinite}
.m-up .astrosvg{animation:dup calc(var(--b,0.5s)*2) ease-in-out infinite}
.m-float .astrosvg{animation:dfloat calc(var(--b,0.5s)*4) ease-in-out infinite}
.dbot.frozen .astrosvg,.dbot.frozen .wave{animation-play-state:paused}
.dbot.frozen{filter:drop-shadow(0 0 18px #9fe8ff)}
@keyframes djump{0%,100%{transform:translateY(0) scale(1.04,.96)}45%{transform:translateY(-16%) scale(.97,1.04)}}
@keyframes dspin{to{transform:rotate(360deg)}}
@keyframes dsway{0%,100%{transform:rotate(-14deg) translateX(-6%)}50%{transform:rotate(14deg) translateX(6%)}}
@keyframes dclap{0%{transform:scale(1.1)}60%,100%{transform:scale(1)}}
@keyframes drocket{0%,30%{transform:translateY(8%) scale(1.12,.84)}55%{transform:translateY(-24%) scale(.92,1.1)}80%,100%{transform:translateY(0) scale(1)}}
@keyframes dup{0%,100%{transform:scale(1,1) rotate(-6deg)}50%{transform:scale(.96,1.12) rotate(6deg)}}
@keyframes dfloat{0%,100%{transform:translate(-8%,0) rotate(-10deg)}50%{transform:translate(8%,-10%) rotate(10deg)}}
.dctl{position:absolute;left:0;right:0;bottom:0;padding:10px max(14px,env(safe-area-inset-right)) 12px max(14px,env(safe-area-inset-left));display:flex;flex-direction:column;gap:10px;background:linear-gradient(transparent,rgba(8,7,26,.85) 30%)}
.drow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}
.dsong{min-height:56px;border-radius:999px;padding:0 18px;background:var(--card2);font-size:18px;font-weight:700;line-height:1.1;display:inline-flex;align-items:center;gap:8px}
.dsong[aria-pressed=true]{background:var(--sun);color:#3a2a00}
.dplay{width:84px;height:84px;border-radius:50%;background:var(--acc);display:grid;place-items:center;box-shadow:0 6px 0 #b53a2e}
.dplay svg{width:40px;height:40px}
.dplay.on{background:var(--good);box-shadow:0 6px 0 #1f8a55;color:#06301a}
.dfrz{min-height:56px;border-radius:999px;padding:0 18px;background:var(--card2);font-size:18px;font-weight:700}
.dfrz[aria-pressed=true]{background:#9fe8ff;color:#06303a}
.dpl{display:flex;gap:6px;overflow-x:auto;padding:2px}
.dpl button{width:50px;height:50px;border-radius:50%;flex:none;padding:3px}
.dpl button[aria-pressed=true]{outline:3px solid var(--sun)}
.dpl img{width:100%;height:100%;object-fit:contain}
.mem{display:grid;gap:12px;margin:10px auto 0;max-width:900px}
.mc{aspect-ratio:1;border-radius:22px;background:linear-gradient(135deg,#3a33a0,#1d1a48);display:grid;place-items:center;border:3px solid var(--line);position:relative;overflow:hidden;font-size:16px}
.mc .bk{width:46%;height:46%;color:var(--sun)}
.mc .bk svg{width:100%;height:100%}
.mc img{width:84%;height:74%;object-fit:contain;pointer-events:none}
.mc.up{background:var(--card)}
.mc.fl{animation:flip .25s}
.mc.ok{border-color:var(--good);background:#174a3a}
.mc .nm{position:absolute;bottom:4px;left:0;right:0;text-align:center;font-size:clamp(12px,1.6vw,16px);line-height:1.05}
@keyframes flip{from{transform:scaleX(0)}}
.lvl{display:flex;gap:12px;justify-content:center;margin-top:8px;flex-wrap:wrap}
.skyb{position:relative;background:radial-gradient(circle at 50% 30%,#1e2a6e,#070620);border-radius:28px;margin-top:10px;overflow:hidden}
.skyb svg{display:block;width:100%;height:auto;max-height:max(220px,calc(100vh - 480px))}
.skyb .pic{position:absolute;right:10px;top:10px;width:min(28%,190px);aspect-ratio:1;opacity:0;transition:opacity .8s}
.skyb .pic.on{opacity:1}
.skyb .pic svg{width:100%;height:100%;max-height:none}
.cpick{display:flex;gap:8px;flex:1;overflow-x:auto;padding:4px 2px}
.cpick button{flex:none}
.gtop .btn{flex:none}
.cpick button{min-height:50px;border-radius:999px;padding:0 16px;background:var(--card);font-size:17px}
.cpick button[aria-pressed=true]{background:var(--sky);color:#0e0c2a;font-weight:800}
.cpick button.done::after{content:" ★";color:var(--sun)}
.sstar{cursor:pointer}
.sstar.nx circle.c{animation:twk 1s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes twk{50%{transform:scale(1.6)}}
`;document.head.appendChild(css);

/* ---------------- videos ---------------- */
const VIDS=[
 {g:'real',id:'mYTvg2abusc',zh:'大火箭发射去月球',en:'A giant rocket launches to the Moon',src:'NASA',len:'2:48',a:'rocket'},
 {g:'real',id:'4czjS9h4Fpg',zh:'毅力号降落在火星上',en:'Perseverance lands on Mars',src:'NASA',len:'3:25',a:'rover'},
 {g:'real',id:'xrGAQCq9BMU',zh:'卡西尼号告别土星',en:'Cassini says goodbye to Saturn',src:'NASA JPL',len:'3:40',a:'ring'},
 {g:'real',id:'1C_zuHf6lP4',zh:'韦布望远镜拍的宇宙照片',en:'Space pictures from the Webb telescope',src:'NASA',len:'3:21',a:'nebula'},
 {g:'real',id:'TU9kffoAQ8U',zh:'在太空里怎么刷牙？',en:'How to brush your teeth in space',src:'Space.com',len:'3:11',a:'station'},
 {g:'real',id:'GB1aEIaQmHA',zh:'天宫课堂：太空里的水球',en:'Tiangong class: a water ball in space',src:'中国新闻社',len:'1:39',a:'station'},
 {g:'real',id:'-XIJNSvbuss',zh:'神舟十九号飞船发射',en:'Shenzhou-19 blasts off',src:'中国新闻社',len:'2:05',a:'rocket'},
 {g:'learn',id:'joq-IUFNkrw',zh:'四颗岩石行星',en:'The four rocky planets',src:'SciShow Kids',len:'4:14',p:'mars'},
 {g:'learn',id:'SeC22-94PMw',zh:'四颗气体巨行星',en:'The four gas giants',src:'SciShow Kids',len:'4:10',p:'jupiter'},
 {g:'learn',id:'evIsmxM5c7o',zh:'认识五颗矮行星',en:'Meet the five dwarf planets',src:'SciShow Kids',len:'4:33',p:'pluto'},
 {g:'learn',id:'b9x5n_uHxMM',zh:'月亮是从哪里来的？',en:'Where did the Moon come from?',src:'SciShow Kids',len:'3:50',p:'moon'},
 {g:'learn',id:'yXe0yxzYkjo',zh:'月亮为什么会变样子？',en:'Why does the Moon change?',src:'SciShow Kids',len:'3:48',p:'moon'},
 {g:'learn',id:'PxqltnER8E4',zh:'Paxi 去月球探险',en:'Paxi explores the Moon',src:'ESA',len:'5:46',p:'moon'},
 {g:'learn',id:'w36yxLgwUOc',zh:'Binocs 博士讲太阳系',en:'Dr. Binocs: the Solar System',src:'Peekaboo Kidz',len:'4:22',p:'sun'},
 {g:'song',id:'Wd_EIdZrvaU',zh:'行星歌',en:'The Planets Song',src:'KidsTV123',len:'1:20',p:'saturn'},
 {g:'song',id:'BZ-qLUIj_A0',zh:'太阳系之歌',en:'The Solar System Song',src:'KidsTV123',len:'4:21',p:'earth'},
 {g:'song',id:'91QxgL_DcPc',zh:'太阳系的宝宝（中文儿歌）',en:'Solar System Babies (Chinese song)',src:'小鳟鱼儿童合唱团',len:'1:53',p:'neptune'},
 {g:'song',id:'cuUUrwSQGas',zh:'八大行星中英文',en:'The planets in Chinese and English',src:'快乐斑比',len:'1:36',p:'uranus'}
];
const VG=[['real','看真的太空','Real space'],['learn','学知识','Learn'],['song','唱一唱','Sing along']];
const playSvg=`<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z" fill="currentColor"/></svg>`;
function renderVideos(){const seen=S.vids||{};
 let h=`<h2 class="sec">${L('太空小视频','Space videos')}</h2><p class="vnote">${tx('家长提示：都是横屏、几分钟的短视频，来自 YouTube 上的 NASA、欧洲航天局、SciShow Kids 等频道。播完以后 YouTube 可能会推荐同一个频道的视频，建议陪孩子一起看。','For grown-ups: short landscape videos from NASA, ESA, SciShow Kids and other YouTube channels. YouTube may suggest more videos when one ends, so watching together is best.')}${IN_CLAUDE?`<br><b style="color:var(--sun)">${esc(L('视频要在网站版里播放：','Videos play on the website version: '))}${SITE}</b>`:''}</p>`;
 for(const[g,zh,en]of VG){h+=`<h3 class="gh" style="margin-bottom:10px">${L(zh,en)}</h3><div class="vgrid">`;
  for(const v of VIDS.filter(x=>x.g===g)){const th=IN_CLAUDE?(v.p?`<img src="${img(v.p,160)}" alt="" style="object-fit:contain;padding:14px">`:`<svg class="big" viewBox="0 0 120 120">${''}</svg>`):`<img src="https://i.ytimg.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy">`;
   h+=`<button class="vcard ${seen[v.id]?'seen':''}" data-v="${v.id}"><div class="vthumb">${th}<span class="vplay">${playSvg}</span><span class="len">${v.len}</span></div><div class="vt">${tx(v.zh,v.en)}</div><div class="vs">${esc(v.src)}</div></button>`}
  h+='</div>'}
 const w=$('#vidWrap');w.innerHTML=h;
 if(IN_CLAUDE)w.querySelectorAll('svg.big').forEach((s,i)=>{const v=VIDS.filter(x=>!x.p)[i];if(v)s.outerHTML=F.art(v.a).replace('<svg','<svg class="big"')})}
function openVideo(id){const v=VIDS.find(x=>x.id===id);if(!v)return;SFX.tap();
 if(IN_CLAUDE){modal({title:L('在网站版里看','Watch on the website'),zh:`这个视频要在网站版里播放：${SITE}`,en:`This video plays on the website version: ${SITE}`,speak:false});return}
 let vp=$('#vp');if(!vp){vp=document.createElement('div');vp.id='vp';vp.innerHTML=`<div class="vbar"><button class="btn main" id="vpX">${ic('left')}<span></span></button><h3></h3></div><div class="vbox"></div>`;document.body.appendChild(vp);
  $('#vpX').addEventListener('click',closeVideo)}
 $('#vpX span').textContent=L('返回','Back');vp.querySelector('h3').innerHTML=esc(L(v.zh,v.en));
 vp.querySelector('.vbox').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?rel=0&autoplay=1&playsinline=1&modestbranding=1" title="${esc(v.en)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
 vp.hidden=false;F.hush()
 S.vids=S.vids||{};if(!S.vids[id]){S.vids[id]=1;save();addStars(1)}}
function closeVideo(){const vp=$('#vp');if(!vp)return;vp.querySelector('.vbox').innerHTML='';vp.hidden=true;SFX.tap();renderVideos()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#vp')&&!$('#vp').hidden)closeVideo()});

/* ---------------- dance party ---------------- */
const SONGS=[
 /* bouncy chiptune pop in C major */
 {id:'rocket',zh:'火箭蹦蹦跳',en:'Rocket Bounce',bpm:128,pl:'mars',key:0,sc:'maj',roots:[0,4,5,3],style:'pop',
  mel:[4,4,null,7,6,4,2,null, 1,null,4,null,6,6,4,null, 5,5,null,7,9,7,5,null, 3,null,5,4,3,2,1,null]},
 /* four-on-the-floor disco in A minor: octave bass, open hats, string stabs */
 {id:'disco',zh:'星星迪斯科',en:'Star Disco',bpm:112,pl:'saturn',key:-3,sc:'min',roots:[0,5,3,4],style:'disco',
  mel:[7,null,null,9,null,7,6,null, 7,null,null,4,null,null,null,null, 5,null,null,6,null,7,9,null, 8,null,7,null,6,null,4,null]},
 /* hand drums and marimba, pentatonic in F */
 {id:'savanna',zh:'草原鼓鼓',en:'Savanna Drums',bpm:98,pl:'earth',key:5,sc:'pen',roots:[0,3,4,0],style:'drums',
  mel:[0,2,4,null,4,2,4,7, 5,null,4,null,2,null,null,null, 4,4,5,4,2,0,2,null, 1,null,2,null,0,null,null,null]},
 /* fast racing electro in E minor: driving 16th arpeggios and rising sweeps */
 {id:'zoom',zh:'冲呀冲',en:'Zoom Zoom',bpm:150,pl:'neptune',key:4,sc:'min',roots:[0,5,2,6],style:'race',
  mel:[7,7,7,null,4,null,7,null, 9,9,9,null,7,null,5,null, 8,null,7,null,5,null,3,null, 4,5,6,7,8,null,9,null]},
 /* slow floaty lullaby-waltz in G, 3/4 feel */
 {id:'float',zh:'月亮摇摇',en:'Moon Waltz',bpm:84,pl:'moon',key:7,sc:'maj',roots:[0,3,4,0],style:'waltz',
  mel:[4,null,5,4,null,2, 3,null,null,1,null,null, 2,null,3,2,null,0, 4,null,null,null,null,null]}
];
/* Felix's favourites: played from the official YouTube uploads (not copied), chorus part only, 30-60 s */
const FAVS=[
 {id:'yt-astro',zh:'太空舞曲',en:'Astronomia',yt:'iLBBRuVDOo4',s:12,e:57,bpm:126,pl:'neptune'},
 {id:'yt-lava',zh:'地板是岩浆',en:'The Floor Is Lava',yt:'wbNAiN8FTfc',s:6,e:62,bpm:120,pl:'io'},
 {id:'yt-peng',zh:'企鹅舞',en:'Penguin’s Game',yt:'yg3OuNkT8OU',s:12,e:57,bpm:130,pl:'europa'},
 {id:'yt-love',zh:'恋爱的条件',en:'Love Options',yt:'NPqtL1dtrlA',s:60,e:105,bpm:123,pl:'venus'}
];
SONGS.push(...FAVS);
const MOVES=[['m-jump','跳一跳！','Jump, jump!'],['m-sway','左右摇一摇！','Wiggle side to side!'],['m-spin','转个圈圈！','Spin around!'],['m-clap','拍拍手！','Clap your hands!'],['m-rocket','蹲下来，像火箭一样跳起来！','Crouch down, then blast off like a rocket!'],['m-up','举起手，摇一摇！','Hands up and wave!'],['m-float','像宇航员一样慢慢飘！','Float slowly like an astronaut!']];
const DPL=['sun','mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune','pluto','io','titan','redgiant','bluestar','neutron'];
const SCALES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],pen:[0,2,4,7,9]};
const midi=d=>{const sc=SCALES[D.song.sc]||SCALES.maj,n=sc.length;return 60+(D.song.key||0)+12*Math.floor(d/n)+sc[((d%n)+n)%n]};
const hz=m=>440*Math.pow(2,(m-69)/12);
const D={song:SONGS[0],pl:'mars',on:false,frz:false,frozen:false,step:0,next:0,timer:0,raf:0,master:null,noise:null,beats:[],pulse:0,move:0,dsec:0,earned:0,frzAt:0,lastT:0,planetImg:null,plId:''};
function A(){return F.ac()}
function noiseBuf(a){if(D.noise)return D.noise;const n=a.sampleRate*0.5,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return D.noise=b}
function env(a,g,t,v,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v,t+0.008);g.gain.exponentialRampToValueAtTime(0.0001,t+dur)}
function osc(a,type,f,t,dur,v,f2){const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*0.8);env(a,g,t,v,dur);o.connect(g).connect(D.master);o.start(t);o.stop(t+dur+0.05)}
function nz(a,t,dur,v,type,f){const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=noiseBuf(a);fl.type=type;fl.frequency.value=f;env(a,g,t,v,dur);s.connect(fl).connect(g).connect(D.master);s.start(t);s.stop(t+dur+0.05)}
function sched(a,step,t){const so=D.song,st=so.style,W=st==='waltz',bl=W?6:8,bar=Math.floor(step/bl)%4,s8=step%bl,root=so.roots[bar],len=so.mel.length,m=so.mel[step%len],sd=60/so.bpm/2;
 const chord=(lo,type,dur,v)=>{for(const k of[0,2,4])osc(a,type,hz(midi(root+k)+lo),t,dur,v)};
 if(st==='pop'){ /* chiptune: kick on beats, snare 2 & 4, bouncy octave bass, square lead */
  if(s8%2===0)osc(a,'sine',150,t,0.25,0.9,45);
  if(s8===2||s8===6){nz(a,t,0.14,0.32,'bandpass',2000);nz(a,t+0.01,0.08,0.18,'bandpass',1200)}
  if(s8%2===1)nz(a,t,0.04,0.1,'highpass',8000);
  osc(a,'square',hz(midi(root)-(s8%2?12:24)),t,0.15,0.06);
  if(s8===1||s8===5)chord(0,'square',0.07,0.02);
  if(m!=null)osc(a,'square',hz(midi(m)+12),t,0.18,0.06);
 }else if(st==='disco'){ /* four-on-floor, open hat on offbeats, clap, octave bass, string pad and pluck lead */
  if(s8%2===0)osc(a,'sine',120,t,0.3,1,40);
  if(s8%2===1)nz(a,t,0.22,0.16,'highpass',6500);else nz(a,t,0.03,0.07,'highpass',9000);
  if(s8===2||s8===6){nz(a,t,0.12,0.35,'bandpass',1500);nz(a,t+0.015,0.12,0.25,'bandpass',1100)}
  osc(a,'sawtooth',hz(midi(root)-(s8%2?12:24)),t,0.12,0.07);
  if(s8===0)chord(0,'sawtooth',sd*7,0.018);if(s8===3||s8===7)chord(12,'triangle',0.09,0.05);
  if(m!=null){osc(a,'sawtooth',hz(midi(m)+12),t,0.3,0.05);osc(a,'sine',hz(midi(m)+24),t,0.35,0.06)}
 }else if(st==='drums'){ /* no kick drum: talking toms, congas, shaker, wooden marimba */
  const pat=[1,0,0,1,0,1,0,0][s8];if(pat)osc(a,'sine',s8===0?95:130,t,0.35,0.9,s8===0?55:80);
  if(s8===2||s8===6)osc(a,'sine',330,t,0.12,0.45,250);if(s8===7||s8===4&&bar%2)osc(a,'sine',260,t,0.12,0.4,200);
  nz(a,t,0.05,s8%2?0.09:0.05,'bandpass',5500);
  if(s8===0||s8===4)osc(a,'sine',hz(midi(root)-24),t,0.4,0.4);
  if(m!=null){osc(a,'sine',hz(midi(m)+12),t,0.28,0.26);osc(a,'sine',hz(midi(m)+12)*4,t,0.05,0.05)}
  if(s8===4&&bar===3)for(let k=0;k<4;k++)osc(a,'sine',hz(midi(root+k*2)+24),t+k*sd/2,0.15,0.1);
 }else if(st==='race'){ /* fast electro: driving kick, 16th arpeggio, bright saw lead, sweep every 4 bars */
  if(s8%2===0)osc(a,'sine',170,t,0.18,0.9,50);if(s8===2||s8===6)nz(a,t,0.12,0.3,'bandpass',2600);
  nz(a,t,0.03,0.08,'highpass',9000);
  osc(a,'sawtooth',hz(midi(root)-24),t,0.1,0.09);osc(a,'sawtooth',hz(midi(root)-24),t+sd/2,0.08,0.06);
  const ar=[0,2,4,7][(step*2)%4],ar2=[0,2,4,7][(step*2+1)%4];osc(a,'square',hz(midi(root+ar)+12),t,0.06,0.03);osc(a,'square',hz(midi(root+ar2)+12),t+sd/2,0.06,0.03);
  if(m!=null){osc(a,'sawtooth',hz(midi(m)+12),t,0.16,0.05);osc(a,'square',hz(midi(m)+24),t,0.12,0.03)}
  if(s8===0&&bar===3){const o=a.createOscillator(),g=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(200,t);o.frequency.exponentialRampToValueAtTime(1600,t+sd*8);env(a,g,t,0.03,sd*8);o.connect(g).connect(D.master);o.start(t);o.stop(t+sd*8+0.05)}
 }else{ /* waltz: soft bass on 1, chime chords on 2 and 3, music-box melody */
  if(s8===0){osc(a,'sine',hz(midi(root)-24),t,0.9,0.5);osc(a,'sine',90,t,0.3,0.4,50)}
  if(s8===2||s8===4)chord(0,'triangle',0.4,0.05);
  if(s8%2===1)nz(a,t,0.04,0.04,'highpass',9000);
  if(m!=null){osc(a,'sine',hz(midi(m)+12),t,0.8,0.2);osc(a,'sine',hz(midi(m)+24),t,0.5,0.06)}
 }
 if(s8%(W?2:2)===0)D.beats.push(t)}
function tick(){const a=A();if(!a||!D.on||D.frozen)return;const sd=60/D.song.bpm/2;
 while(D.next<a.currentTime+0.14){sched(a,D.step,D.next);D.step++;D.next+=sd;if(D.step%(D.song.style==='waltz'?12:16)===0)nextMove()}}
let YTP=null,YTready=null;
function ytApi(){if(YTready)return YTready;YTready=new Promise(res=>{if(window.YT&&YT.Player)return res();const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{try{prev&&prev()}catch(e){}res()};const sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';document.head.appendChild(sc)});return YTready}
function ytStart(){const so=D.song;
 if(IN_CLAUDE){modal({title:L('在网站版里跳','Dance on the website'),zh:`Felix 最爱的歌要在网站版里播放：${SITE}`,en:`Felix’s favourite songs play on the website version: ${SITE}`});return}
 D.on=true;D.frozen=false;D.ytPlaying=false;D.bc=0;D.nb=0;D.move=-1;D.frzAt=0;D.lastT=performance.now();
 const box=$('#ytBox');box.hidden=false;box.classList.remove('playing','tap');
 const c=$('#dCue');if(c){c.className='dcue';c.innerHTML=tx(so.zh,so.en)}
 const b=$('#dBot');if(b)b.className='dbot';
 ytApi().then(()=>{if(!D.on||D.song!==so)return;
  if(YTP&&YTP._vid===so.yt&&YTP.seekTo){try{YTP.seekTo(so.s,true);YTP.playVideo()}catch(e){}return}
  if(YTP){try{YTP.destroy()}catch(e){}YTP=null}
  box.innerHTML='<div id="ytP"></div>';
  YTP=new YT.Player('ytP',{host:'https://www.youtube-nocookie.com',videoId:so.yt,playerVars:{start:so.s,end:so.e,autoplay:1,playsinline:1,rel:0,modestbranding:1,fs:0,iv_load_policy:3,controls:1},
   events:{onReady:e=>{try{e.target.playVideo()}catch(_){}},onStateChange:ytState}});YTP._vid=so.yt});
 clearTimeout(D.ytHint);D.ytHint=setTimeout(()=>{if(D.on&&D.song===so&&!D.ytPlaying){box.classList.add('tap');const cc=$('#dCue');if(cc)cc.innerHTML=tx('点一下视频，开始跳舞！','Tap the video to start dancing!');say('点一下视频，开始跳舞！','Tap the video to start dancing!')}},3000);
 loop();drawCtl()}
function ytState(e){const st=e.data,box=$('#ytBox');
 if(st===1){if(!D.ytPlaying){D.ytPlaying=true;D.nb=performance.now();if(box){box.classList.remove('tap');box.classList.add('playing')}if(D.move<0)nextMove(true);const a=A();if(D.frz&&a&&!D.frozen)D.frzAt=a.currentTime+7+Math.random()*6}}
 else if(st===0){if(D.on&&D.song.yt){stopMusic(true);SFX.win();say('跳得真棒！再跳一次吗？','Great dancing! Again?')}}
 else if(st===2){if(!D.frozen)D.ytPlaying=false}}
function startMusic(){if(D.song.yt){ytStart();return}const a=A();if(!a)return;if(!D.master){D.master=a.createGain();D.master.connect(a.destination)}
 D.master.gain.cancelScheduledValues(a.currentTime);D.master.gain.setValueAtTime(0.55,a.currentTime);
 D.on=true;D.frozen=false;D.step=0;D.next=a.currentTime+0.08;D.beats=[];D.lastT=performance.now();D.frzAt=D.frz?a.currentTime+7+Math.random()*6:0;
 clearInterval(D.timer);D.timer=setInterval(tick,25);tick();D.move=-1;nextMove(true);loop();drawCtl()}
function stopMusic(quiet){D.on=false;D.frozen=false;clearInterval(D.timer);clearTimeout(D.ytHint);D.ytPlaying=false;if(YTP){try{YTP.pauseVideo()}catch(e){}}const yb=$('#ytBox');if(yb){yb.hidden=true;yb.classList.remove('tap','playing')}const a=A();if(a&&D.master){D.master.gain.cancelScheduledValues(a.currentTime);D.master.gain.setTargetAtTime(0.0001,a.currentTime,0.05)}
 const b=$('#dBot');if(b){b.className='dbot';}const c=$('#dCue');if(c){c.className='dcue';c.innerHTML=quiet?'':tx('点绿色按钮，一起跳舞吧！','Tap the play button and dance!')}drawCtl()}
function nextMove(first){if(D.frozen)return;let i;do{i=Math.floor(Math.random()*MOVES.length)}while(i===D.move&&MOVES.length>1);if(first)i=0;D.move=i;const[m,zh,en]=MOVES[i],b=$('#dBot');
 if(b){b.className='dbot '+m;b.style.setProperty('--b',(60/D.song.bpm)+'s')}
 const c=$('#dCue');if(c){c.className='dcue';c.innerHTML=tx(zh,en)}say(zh,en)}
function freeze(){const a=A();if(!a)return;D.frozen=true;if(D.song.yt){try{YTP.pauseVideo()}catch(e){}}else D.master.gain.setTargetAtTime(0.0001,a.currentTime,0.02);const b=$('#dBot');if(b)b.classList.add('frozen');
 const c=$('#dCue');c.className='dcue freeze';c.innerHTML=tx('定住！一动也不动！','Freeze! Don’t move!');SFX.beep();say('定住！','Freeze!');
 setTimeout(()=>{if(!D.on||scrNow()!=='dance')return;D.frozen=false;if(D.song.yt){try{YTP.playVideo()}catch(e){}}else{D.master.gain.cancelScheduledValues(a.currentTime);D.master.gain.setValueAtTime(0.55,a.currentTime);D.next=a.currentTime+0.06}D.frzAt=D.frz?a.currentTime+8+Math.random()*7:0;if(b)b.classList.remove('frozen');
  const cue=MOVES[D.move];c.className='dcue';c.innerHTML=tx('继续跳！'+cue[1],'Dance! '+cue[2]);say('继续跳！','Dance!')},2600+Math.random()*1400)}
let curScr='';const scrNow=()=>curScr;
function loop(){cancelAnimationFrame(D.raf);const cv=$('#dCv');if(!cv||curScr!=='dance')return;
 const step=()=>{if(curScr!=='dance')return;D.raf=requestAnimationFrame(step);const a=A(),now=performance.now(),dt=Math.min(0.1,(now-D.lastT)/1000);D.lastT=now;
  if(D.song.yt&&D.on&&D.ytPlaying&&!D.frozen){const bt=60000/D.song.bpm;if(now>=D.nb){D.nb=Math.max(D.nb+bt,now-bt);D.pulse=1;D.bc++;if(D.bc%16===0)nextMove()}}
  if(a&&D.on&&!D.frozen&&(!D.song.yt||D.ytPlaying)){while(D.beats.length&&D.beats[0]<=a.currentTime){D.beats.shift();D.pulse=1}
   D.dsec+=dt;if(D.dsec>=40&&D.earned<5){D.dsec=0;D.earned++;addStars(1);toast(L(`跳得真棒，${S.name}！+1 颗星`,`Great dancing, ${S.name}! +1 star`))}
   if(D.frz&&D.frzAt&&a.currentTime>D.frzAt)freeze()}
  D.pulse*=Math.pow(0.02,dt);drawBg(cv,now/1000)};step()}
function drawBg(cv,t){const dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
 const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#120f3a');g.addColorStop(1,'#2a1550');x.fillStyle=g;x.fillRect(0,0,w,h);
 const on=D.on&&!D.frozen,p=D.pulse;
 for(let i=0;i<70;i++){const sx=(i*137.5%100)/100*w,sy=(i*61.3%100)/100*h*0.8,tw=0.4+0.6*Math.abs(Math.sin(t*2+i));x.fillStyle=`rgba(255,255,255,${tw*0.8})`;x.fillRect(sx,sy,2,2)}
 const pr=Math.min(w,h)*0.36*(1+p*0.05),cx=w/2,cy=h*0.46;
 if(D.planetImg&&D.planetImg.complete){const im=D.planetImg,k=pr*2/Math.min(im.width,im.height)*1.0;x.save();x.translate(cx,cy);x.globalAlpha=0.9;x.drawImage(im,-im.width*k/2,-im.height*k/2,im.width*k,im.height*k);x.restore()}
 if(on){for(let i=0;i<5;i++){const ang=Math.sin(t*(0.7+i*0.13)+i*1.7)*0.6,col=['255,90,160','90,200,255','255,220,80','120,255,160','200,120,255'][i],lx=w*(0.1+i*0.2);x.save();x.translate(lx,-10);x.rotate(ang);const lg=x.createLinearGradient(0,0,0,h);lg.addColorStop(0,`rgba(${col},${0.32+p*0.25})`);lg.addColorStop(1,`rgba(${col},0)`);x.fillStyle=lg;x.beginPath();x.moveTo(-8,0);x.lineTo(-h*0.22,h);x.lineTo(h*0.22,h);x.lineTo(8,0);x.fill();x.restore()}
  x.strokeStyle=`rgba(255,255,255,${p*0.5})`;x.lineWidth=6;x.beginPath();x.arc(cx,cy,pr*(1.05+(1-p)*0.4),0,Math.PI*2);x.stroke()}
 const fy=h*0.82;x.fillStyle='rgba(255,255,255,.06)';for(let i=0;i<8;i++){x.fillStyle=`hsla(${(i*45+t*60)%360},90%,60%,${on?0.18+p*0.25*((i%2)?1:0.4):0.06})`;x.fillRect(i*w/8,fy,w/8-4,h-fy)}}
function setPlanet(id){D.pl=id;D.planetImg=new Image();D.planetImg.src=img(id,420)}
function renderDance(){const w=$('#danceWrap'),keep=$('#ytBox');if(keep)keep.remove();
 w.innerHTML=`<canvas id="dCv"></canvas><div class="dcue" id="dCue"></div><div class="dbot" id="dBot">${astro('','grin')}</div>
 <div class="dctl"><div class="drow">${SONGS.filter(s=>!s.yt).map(s=>`<button class="dsong" data-song="${s.id}" aria-pressed="${s===D.song}">${ic('music')}${esc(L(s.zh,s.en))}</button>`).join('')}</div>
 <div class="drow"><span class="dfav">★ ${esc(L('Felix 最爱','Felix’s favourites'))}</span>${FAVS.map(s=>`<button class="dsong" data-song="${s.id}" aria-pressed="${s===D.song}">${ic('tv')}${esc(L(s.zh,s.en))}</button>`).join('')}</div>
 <div class="drow"><button class="dplay" id="dPlay" aria-label="play"></button><button class="dfrz" id="dFrz"></button><div class="dpl">${DPL.map(id=>`<button data-pl="${id}" aria-pressed="${id===D.pl}" aria-label="${B[id].zh} ${B[id].en}"><img src="${img(id,46)}" alt=""></button>`).join('')}</div></div></div>`;
 if(keep)w.appendChild(keep);else w.insertAdjacentHTML('beforeend','<div class="ytbox" id="ytBox" hidden></div>');
 w.insertAdjacentHTML('beforeend',`<button id="dX" aria-label="back"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button>`);
 if(!D.planetImg||D.plId!==D.pl){setPlanet(D.pl);D.plId=D.pl}
 const c=$('#dCue');c.innerHTML=D.on&&D.move>=0?tx(MOVES[Math.max(0,D.move)][1],MOVES[Math.max(0,D.move)][2]):tx('点绿色按钮，一起跳舞吧！','Tap the play button and dance!');
 if(D.on&&D.move>=0){const b=$('#dBot');b.className='dbot '+MOVES[Math.max(0,D.move)][0];b.style.setProperty('--b',(60/D.song.bpm)+'s')}
 drawCtl();D.lastT=performance.now();requestAnimationFrame(loop)}
function drawCtl(){const p=$('#dPlay');if(!p)return;const dw=$('#danceWrap');if(dw)dw.classList.toggle('full',D.on);document.body.classList.toggle('dancing',D.on);p.classList.toggle('on',D.on);p.innerHTML=D.on?'<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4.5" height="14" rx="1" fill="currentColor"/><rect x="13.5" y="5" width="4.5" height="14" rx="1" fill="currentColor"/></svg>':playSvg;p.setAttribute('aria-label',D.on?'pause':'play');
 const f=$('#dFrz');f.setAttribute('aria-pressed',String(D.frz));f.textContent=L('定住游戏','Freeze game')+(D.frz?' ✓':'');
 document.querySelectorAll('.dsong').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.song===D.song.id)));document.querySelectorAll('.dpl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pl===D.pl)))}
document.addEventListener('click',e=>{if(curScr!=='dance')return;const t=e.target.closest('#danceWrap button');if(!t)return;F.ac();
 if(t.id==='dX'){SFX.tap();stopMusic();return}
 if(t.id==='dPlay'){if(D.on)stopMusic();else{SFX.tap();startMusic()}return}
 if(t.id==='dFrz'){D.frz=!D.frz;SFX.tap();drawCtl();if(D.frz){say('定住游戏：音乐一停，就要定住不动哦！','Freeze game: when the music stops, freeze!');const a=A();if(a&&D.on)D.frzAt=a.currentTime+6+Math.random()*5}else D.frzAt=0;return}
 if(t.dataset.song){const s=SONGS.find(x=>x.id===t.dataset.song);D.song=s;setPlanet(s.pl);D.plId=s.pl;SFX.tap();say(s.zh,s.en);startMusic();return}
 if(t.dataset.pl){setPlanet(t.dataset.pl);D.plId=t.dataset.pl;SFX.tap();drawCtl();say(`在${B[D.pl].zh}上跳舞！`,`Dancing on ${B[D.pl].en2}!`)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&D.on)stopMusic(true)});

/* ---------------- memory match ---------------- */
let M=null;
const back=`<span class="bk"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.3l2.9 6 6.6.8-4.9 4.6 1.3 6.6L12 17.1l-5.9 3.2 1.3-6.6-4.9-4.6 6.6-.8z"/></svg></span>`;
function memStart(n){const pool=shuffle([...PL,'sun','moon','pluto','io','europa','titan','saturn','redgiant','bluestar','whitedwarf'].filter((v,i,a)=>a.indexOf(v)===i));
 const faces=pool.slice(0,n).map(id=>({k:id,src:img(id,140),zh:B[id].zh,en:B[id].en,en2:B[id].en2}));
 if(n>=6){const fid=pick(Object.keys(F.FA));faces[n-1]={k:'fa-'+fid,src:F.fart(fid,0),zh:`${S.name}画的${B[fid].zh}`,en:`${S.name}'s ${B[fid].en}`,en2:`${S.name}'s ${B[fid].en}`}}
 M={n,cards:shuffle([...faces,...faces].map((f,i)=>({...f,i}))).map((c,i)=>({...c,i,up:false,ok:false})),open:[],lock:false,tries:0,found:0};memDraw();
 say('翻开两张牌，找到一样的！','Flip two cards and find a match!')}
function memDraw(){const g=$('#game');if(!M){g.innerHTML=F.gtop()+`<div class="qhead"><p class="qtext">${tx('翻牌配对：选一个难度','Memory match: pick a level')}</p></div><div class="lvl"><button class="btn main" data-g="lv3">${L('简单 · 6 张牌','Easy · 6 cards')}</button><button class="btn" data-g="lv4">${L('中等 · 8 张牌','Medium · 8 cards')}</button><button class="btn" data-g="lv6">${L('挑战 · 12 张牌','Hard · 12 cards')}</button></div>`;return}
 const cols=M.n<=3?3:4;
 g.innerHTML=F.gtop(`<div class="prog">${Array.from({length:M.n},(_,i)=>`<i class="${i<M.found?'on':''}"></i>`).join('')}</div>`)+`<div class="mem" style="grid-template-columns:repeat(${cols},minmax(0,1fr));max-width:${cols*(M.n>4?150:180)}px">${M.cards.map((c,i)=>`<button class="mc ${c.up||c.ok?'up':''} ${c.ok?'ok':''} ${M.just===i?'fl':''}" data-g="c${i}" aria-label="card ${i+1}">${c.up||c.ok?`<img src="${c.src}" alt=""><span class="nm">${esc(L(c.zh,c.en))}</span>`:back}</button>`).join('')}</div>`}
function memTap(i){if(!M||M.lock)return;const c=M.cards[i];if(c.up||c.ok)return;c.up=true;M.open.push(c);SFX.tap();M.just=i;memDraw();M.just=-1;
 if(M.open.length<2)return;M.tries++;const[a,b]=M.open;M.open=[];
 if(a.k===b.k){a.ok=b.ok=true;M.found++;SFX.ding();F.mood('grin');say(`${a.zh}！一样的！`,`${a.en2}! A match!`);memDraw();
  if(M.found===M.n){M.lock=true;const st=M.n>=6?3:2;setTimeout(()=>{addStars(st);SFX.win();confetti();modal({art:astro('','grin'),title:L('全部配对成功！','All matched!'),zh:`{n}用了${M.tries}次就全找到啦！真是好记性！`,en:`{n} found them all in ${M.tries} tries. What a memory!`,btns:[{zh:'再玩一次',en:'Play again',fn:()=>memStart(M.n)},{zh:'选别的游戏',en:'Other games',fn:F.playMenu}]})},900)}}
 else{M.lock=true;setTimeout(()=>{a.up=b.up=false;M.lock=false;if(F.GM==='memory')memDraw()},1100);say('不一样，再找找！','Not a match. Keep looking!')}}

/* ---------------- star pictures (constellations) ---------------- */
const CONS=[
 {id:'cas',zh:'仙后座',en:'Cassiopeia',pts:[[12,22],[30,46],[50,30],[68,50],[88,24]],path:[0,1,2,3,4],ex:[],
  f:['仙后座像一个大大的字母W，在北边的天空里。','Cassiopeia looks like a big letter W in the northern sky.']},
 {id:'crux',zh:'南十字座',en:'Southern Cross',pts:[[50,6],[52,58],[30,30],[72,24],[62,40]],path:[0,1,null,2,3],ex:[],dim:[4],
  f:['南十字座是最小的星座。澳大利亚和新西兰的国旗上都有它！','The Southern Cross is the smallest constellation. It’s on the flags of Australia and New Zealand!']},
 {id:'dip',zh:'北斗七星',en:'Big Dipper',pts:[[8,22],[22,14],[34,18],[46,26],[50,46],[74,50],[76,28]],path:[0,1,2,3,4,5,6],ex:[[6,3]],
  f:['北斗七星像一把大勺子。顺着勺口的两颗星往上找，就能找到北极星！','The Big Dipper looks like a giant spoon. Follow the two stars at its edge to find the North Star!']},
 {id:'ori',zh:'猎户座',en:'Orion',pts:[[30,8],[66,12],[57,33],[50,36],[43,39],[36,62],[70,58]],path:[0,1,2,6,5,4,3],ex:[[3,2],[4,0]],col:{0:'#ff7a50',6:'#9cc0ff'},
  f:['猎户座是一个猎人！他肩膀上红红的是红超巨星参宿四，脚上蓝蓝的是蓝巨星参宿七，中间三颗星是他的腰带。','Orion is a hunter! Red Betelgeuse is on his shoulder, blue Rigel is on his foot, and three stars make his belt.']},
 {id:'leo',zh:'狮子座',en:'Leo the Lion',pts:[[34,8],[24,18],[30,32],[22,44],[30,58],[64,50],[90,44],[68,30]],path:[0,1,2,3,4,5,6,7],ex:[[7,2],[7,5]],pic:'lion',col:{4:'#cfe2ff'},
  f:['狮子座像一只趴着的大狮子！最亮的那颗星叫轩辕十四，就在狮子的心脏上。','Leo looks like a big lion lying down! Its brightest star, Regulus, is the lion’s heart.']}
];
let K=null;
function seqOf(c){return c.path.filter(v=>v!=null)}
function skyStart(ci){const c=CONS[ci];K={ci,c,k:0,lines:[],seq:seqOf(c),done:false};skyDraw();say(`${c.zh}！从1号星星开始，按顺序点一点。`,`${c.en}! Start with star number 1 and tap them in order.`)}
function skyDraw(){const g=$('#game'),c=K.c,S2=S.sky||{};
 const pts=c.pts.map(([x,y])=>[x,y*0.62+4]);
 const lines=[...K.lines,...(K.done?c.ex:[])].map(([a,b])=>`<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}" stroke="#ffe38a" stroke-width="1.1" stroke-linecap="round"/>`).join('');
 const nx=K.done?-1:K.seq[K.k];
 const stars=c.pts.map((_,i)=>{const[x,y]=pts[i],o=K.seq.indexOf(i),got=o>=0&&o<K.k,dim=(c.dim||[]).includes(i);const col=(c.col||{})[i]||(got?'#ffe38a':'#fff');
  return`<g class="sstar ${i===nx?'nx':''}" data-g="s${i}"><circle cx="${x}" cy="${y}" r="7" fill="transparent"/>${i===nx?`<circle cx="${x}" cy="${y}" r="4" fill="rgba(143,211,255,.25)"/>`:''}<circle class="c" cx="${x}" cy="${y}" r="${dim?1.2:i===nx?2.4:1.9}" fill="${col}"/>${o>=0&&!got&&!K.done?`<text x="${x+2.6}" y="${y-2.4}" font-size="3.4" fill="${i===nx?'#8fd3ff':'rgba(255,255,255,.55)'}" font-weight="800" font-family="Baloo 2,sans-serif">${o+1}</text>`:''}</g>`}).join('');
 const bg=Array.from({length:40},(_,i)=>`<circle cx="${(i*37.7)%100}" cy="${(i*23.1)%66}" r=".35" fill="rgba(255,255,255,.5)"/>`).join('');
 g.innerHTML=F.gtop(`<div class="cpick">${CONS.map((x,i)=>`<button data-g="k${i}" aria-pressed="${i===K.ci}" class="${S2[x.id]?'done':''}">${esc(L(x.zh,x.en))}</button>`).join('')}</div>`)+
 `<div class="qhead"><p class="qtext">${K.done?tx(c.f[0],c.f[1]):tx(`${c.zh}：点发光的星星`,`${c.en}: tap the glowing star`)}</p><button class="round" data-g="ksay" aria-label="say again">${ic('speaker')}</button></div>`+
 (K.done?`<div class="acts" style="margin-top:10px;justify-content:center"><button class="btn main" data-g="knext">${ic('right')}${L('下一个星座','Next picture')}</button><button class="btn" data-g="kagain">${L('再连一次','Again')}</button></div>`:'')+
 `<div class="skyb"><svg viewBox="0 0 100 50" aria-label="${esc(c.en)}">${bg}${lines}${stars}</svg><div class="pic ${K.done?'on':''}">${c.pic?F.art(c.pic):''}</div></div>`}
function skyTap(i){if(!K||K.done)return;const want=K.seq[K.k];
 if(i!==want){SFX.no();F.mood&&F.mood('pout');say('找找那颗发光的星星！','Find the glowing star!');return}
 const pos=[];K.c.path.forEach((v,j)=>{if(v!=null)pos.push(j)});const pj=pos[K.k];if(K.k>0&&K.c.path[pj-1]!=null)K.lines.push([K.c.path[pj-1],i]);
 K.k++;tone2(K.k);
 if(K.k===K.seq.length){K.done=true;SFX.win();confetti();const first=!(S.sky||{})[K.c.id];S.sky=S.sky||{};S.sky[K.c.id]=1;save();addStars(first?2:1);skyDraw();say(K.c.f[0],K.c.f[1]);return}
 skyDraw()}
function tone2(n){F.tone(392*Math.pow(2,([0,2,4,5,7,9,11,12][n%8])/12),0.25,'triangle',0,0.12)}

/* ---------------- glue ---------------- */
function game(m){if(m==='memory'){M=null;memDraw();say('翻牌配对！选一个难度。','Memory match! Pick a level.')}else{const done=S.sky||{};const i=Math.max(0,CONS.findIndex(c=>!done[c.id]));skyStart(i)}}
function gclick(a){if(a.startsWith('lv'))memStart(+a.slice(2));else if(a[0]==='c'&&/^c\d+$/.test(a))memTap(+a.slice(1));
 else if(/^s\d+$/.test(a))skyTap(+a.slice(1));else if(/^k\d+$/.test(a))skyStart(+a.slice(1));else if(a==='knext')skyStart((K.ci+1)%CONS.length);else if(a==='kagain')skyStart(K.ci);else if(a==='ksay'){const c=K.c;if(K.done)say(c.f[0],c.f[1]);else say(`点发光的星星`,`Tap the glowing star`)}}
function redraw(){if(F.GM==='memory')memDraw();else if(F.GM==='sky'&&K)skyDraw()}
function show(n){curScr=n;if(n!=='dance')document.body.classList.remove('dancing');if(n!=='dance'&&D.on)stopMusic(true);if(n==='video')renderVideos();if(n==='dance')renderDance()}
const am=$('#artMem');if(am)am.innerHTML=`<svg viewBox="0 0 170 110"><g transform="rotate(-8 50 55)"><rect x="22" y="14" width="56" height="78" rx="10" fill="#3a33a0" stroke="#8fd3ff" stroke-width="3"/><path fill="#ffd34d" d="M50 38l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z"/></g><g transform="rotate(8 120 55)"><rect x="92" y="14" width="56" height="78" rx="10" fill="#1d1a48" stroke="#57e39b" stroke-width="3"/><circle cx="120" cy="53" r="20" fill="#d4572a"/></g></svg>`;
const as=$('#artSky');if(as)as.innerHTML=`<svg viewBox="0 0 170 110"><rect width="170" height="110" rx="18" fill="#0b0a2a"/><path d="M30 30L60 64 90 40 118 70 146 34" stroke="#ffe38a" stroke-width="3" fill="none" stroke-linecap="round"/>${[[30,30],[60,64],[90,40],[118,70],[146,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="6" fill="#fff"/>`).join('')}</svg>`;
window.MORE={show,game,gclick,redraw,_:{D,VIDS,CONS,get M(){return M},get K(){return K},startMusic,stopMusic,freeze}};
document.addEventListener('click',e=>{const v=e.target.closest('#vidWrap [data-v]');if(v)openVideo(v.dataset.v)});
})();
