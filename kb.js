/* Felix space: space knowledge bank + "answer one question to keep playing" gate.
   Built for a child who can't read yet: every question and every choice is spoken,
   answers are big pictures, wrong picks fade away so he always gets there. */
(()=>{
const F=window.FX;if(!F)return;
const {S,B,say,SFX,save,addStars,confetti,L,tx,ic,img,shuffle,astro}=F;
const $=s=>document.querySelector(s);

/* original picture answers (not planets) */
const ARTS={
 rocket:{zh:'火箭',en:'Rocket',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#1d1a4f"/><path d="M60 14c16 12 22 30 20 54H40c-2-24 4-42 20-54z" fill="#f4f5fb"/><circle cx="60" cy="46" r="9" fill="#8fd3ff" stroke="#2b3a8f" stroke-width="3"/><path d="M40 60l-12 22 14-4zM80 60l12 22-14-4z" fill="#ff5a4e"/><path d="M48 70h24l-4 10H52z" fill="#d5d7ea"/><path d="M52 82c2 14 6 20 8 26 2-6 6-12 8-26z" fill="#ffb020"/></svg>'},
 car:{zh:'汽车',en:'Car',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#cfe8ff"/><rect x="14" y="78" width="92" height="6" fill="#7a8899"/><path d="M22 74V60l12-16h40l16 16h8v14z" fill="#ff5a4e"/><path d="M38 48h14v12H30zM58 48h14l10 12H58z" fill="#e8f6ff"/><circle cx="38" cy="76" r="9" fill="#2a2a3a"/><circle cx="84" cy="76" r="9" fill="#2a2a3a"/><circle cx="38" cy="76" r="3.5" fill="#ccc"/><circle cx="84" cy="76" r="3.5" fill="#ccc"/></svg>'},
 bike:{zh:'自行车',en:'Bicycle',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#d9f5e3"/><g fill="none" stroke="#2a2a3a" stroke-width="5"><circle cx="34" cy="76" r="16"/><circle cx="86" cy="76" r="16"/></g><path d="M34 76l18-28h28l6 28M52 48l14 28h20M50 40h12M78 48l-4-10h10" fill="none" stroke="#3d5afe" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>'},
 night:{zh:'晚上',en:'Night',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#10133f"/><path d="M78 26a20 20 0 1 0 14 34 24 24 0 0 1-14-34z" fill="#ffe9a0"/><g fill="#fff"><circle cx="30" cy="34" r="2.6"/><circle cx="46" cy="20" r="2"/><circle cx="24" cy="62" r="2.2"/><circle cx="54" cy="48" r="2.8"/><circle cx="40" cy="84" r="2"/><circle cx="92" cy="82" r="2.4"/><circle cx="70" cy="96" r="2"/><circle cx="98" cy="38" r="1.8"/></g><path d="M8 96q30-10 52 0t52 0v14H8z" fill="#1f2a5c"/></svg>'},
 day:{zh:'白天',en:'Daytime',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#8fd3ff"/><circle cx="76" cy="40" r="16" fill="#ffd34d"/><g stroke="#ffd34d" stroke-width="4" stroke-linecap="round"><path d="M76 14v6M76 60v6M50 40h6M96 40h6M58 22l4 4M90 54l4 4M58 58l4-4M90 26l4-4"/></g><ellipse cx="38" cy="58" rx="18" ry="9" fill="#fff"/><ellipse cx="48" cy="52" rx="12" ry="9" fill="#fff"/><path d="M8 92q30-10 52 0t52 0v18H8z" fill="#57c27a"/></svg>'},
 telescope:{zh:'望远镜',en:'Telescope',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#1d1a4f"/><g fill="#fff"><circle cx="90" cy="22" r="2.4"/><circle cx="102" cy="40" r="1.8"/><circle cx="76" cy="14" r="1.6"/></g><g transform="rotate(-30 60 60)"><rect x="24" y="48" width="62" height="20" rx="5" fill="#f4f5fb"/><rect x="84" y="44" width="12" height="28" rx="3" fill="#8fd3ff"/><rect x="16" y="52" width="10" height="12" rx="2" fill="#d5d7ea"/></g><path d="M58 68l-16 38M62 68l16 38M60 68v38" stroke="#c9c6f2" stroke-width="4" stroke-linecap="round"/></svg>'},
 umbrella:{zh:'雨伞',en:'Umbrella',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#e2e6f5"/><path d="M16 60a44 40 0 0 1 88 0q-11-8-22 0-11-8-22 0-11-8-22 0-11-8-22 0z" fill="#ff5a7a"/><path d="M60 60v34q0 8-8 8t-8-8" fill="none" stroke="#2a2a3a" stroke-width="5" stroke-linecap="round"/></svg>'},
 spoon:{zh:'勺子',en:'Spoon',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#fff0d6"/><ellipse cx="60" cy="38" rx="16" ry="22" fill="#b8bfd0"/><ellipse cx="56" cy="34" rx="6" ry="10" fill="#e6eaf3"/><rect x="55" y="56" width="10" height="50" rx="5" fill="#b8bfd0"/></svg>'},
 astronaut:{zh:'宇航员',en:'Astronaut',svg:null},
 fish:{zh:'小鱼',en:'Fish',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#8fd3ff"/><path d="M24 60q22-26 52 0-30 26-52 0z" fill="#ff9a2a"/><path d="M74 60l22-16v32z" fill="#ff9a2a"/><circle cx="38" cy="56" r="4" fill="#2a2a3a"/><g fill="#fff" opacity=".8"><circle cx="30" cy="30" r="4"/><circle cx="40" cy="20" r="3"/></g></svg>'}
};

/* the knowledge bank. lv 1 = easy (recognise it), lv 2 = a bit harder (know a fact about it) */
const QS=[
 {lv:1,zh:'哪个是太阳？',en:'Which one is the Sun?',o:['sun','earth','moon'],a:'sun',w:['太阳是一颗大大的星星，给我们光和温暖。','The Sun is a big star. It gives us light and keeps us warm.']},
 {lv:1,zh:'哪个是地球？我们住在那里。',en:'Which one is Earth? That’s where we live.',o:['earth','mars','jupiter'],a:'earth',w:['地球是蓝色的，因为有好多海洋。','Earth looks blue because it has lots of ocean.']},
 {lv:1,zh:'哪个是月亮？',en:'Which one is the Moon?',o:['moon','sun','saturn'],a:'moon',w:['月亮绕着地球转，晚上常常能看到它。','The Moon goes around Earth. We often see it at night.']},
 {lv:1,zh:'哪个星球有漂亮的大光环？',en:'Which planet has big, beautiful rings?',o:['saturn','mars','earth'],a:'saturn',w:['土星的光环是好多冰块和石头组成的。','Saturn’s rings are made of lots of ice and rock.']},
 {lv:1,zh:'哪个是红色的星球？',en:'Which one is the red planet?',o:['mars','neptune','earth'],a:'mars',w:['火星是红色的，因为它的土像生锈的铁。','Mars is red because its dirt is like rusty iron.']},
 {lv:1,zh:'哪个星球最大？',en:'Which planet is the biggest?',o:['jupiter','mercury','mars'],a:'jupiter',w:['木星是最大的行星，能装下一千多个地球！','Jupiter is the biggest planet. More than a thousand Earths could fit inside!']},
 {lv:1,zh:'哪个最小？',en:'Which one is the smallest?',o:['pluto','jupiter','sun'],a:'pluto',w:['冥王星很小，比月亮还小。','Pluto is tiny. It is even smaller than our Moon.']},
 {lv:1,zh:'哪个能飞去太空？',en:'Which one can fly to space?',o:['rocket','car','bike'],a:'rocket',w:['火箭往下喷火，就能飞上太空！','A rocket pushes fire down, so it can fly up to space!']},
 {lv:1,zh:'什么时候能看到满天的星星？',en:'When can we see lots of stars?',o:['night','day'],a:'night',w:['晚上天黑了，就能看到星星。白天太阳太亮，星星躲起来了。','At night it is dark, so we can see the stars. In the day the Sun is too bright.']},
 {lv:1,zh:'哪个是宇航员？',en:'Which one is the astronaut?',o:['astronaut','fish','car'],a:'astronaut',w:['宇航员穿着太空服，坐火箭去太空。','Astronauts wear space suits and ride rockets to space.']},
 {lv:1,zh:'哪个又热又亮，会发光？',en:'Which one is hot and bright and glows?',o:['sun','moon','pluto'],a:'sun',w:['太阳是一团超级热的火球。月亮自己不会发光哦。','The Sun is a super hot ball of glowing gas. The Moon does not glow by itself.']},
 {lv:1,zh:'哪个星球上有小朋友、小狗和大树？',en:'Which planet has children, puppies and trees?',o:['earth','moon','mars'],a:'earth',w:['地球是我们知道的唯一有生命的星球。','Earth is the only planet we know that has life.']},
 {lv:1,zh:'哪个是蓝色的、很远很远的冰巨星？',en:'Which one is the blue, faraway ice giant?',o:['neptune','mars','sun'],a:'neptune',w:['海王星离太阳特别远，那里又冷又刮大风。','Neptune is very far from the Sun. It is cold and very windy there.']},
 {lv:1,zh:'哪个是土星？',en:'Which one is Saturn?',o:['saturn','jupiter','earth'],a:'saturn',w:['土星有光环，它是第二大的行星。','Saturn has rings. It is the second biggest planet.']},
 {lv:2,zh:'哪个星球离太阳最近？',en:'Which planet is closest to the Sun?',o:['mercury','venus','neptune'],a:'mercury',w:['水星离太阳最近，跑得也最快。','Mercury is closest to the Sun, and it moves the fastest.']},
 {lv:2,zh:'哪个星球最热？',en:'Which planet is the hottest?',o:['venus','mercury','mars'],a:'venus',w:['金星最热！厚厚的云像被子一样，把热量都关在里面。','Venus is the hottest! Its thick clouds trap the heat like a blanket.']},
 {lv:2,zh:'哪个星球离太阳最远？',en:'Which planet is farthest from the Sun?',o:['neptune','earth','venus'],a:'neptune',w:['海王星是离太阳最远的行星。','Neptune is the planet farthest from the Sun.']},
 {lv:2,zh:'哪个星球是躺着转圈的？',en:'Which planet spins lying on its side?',o:['uranus','earth','mars'],a:'uranus',w:['天王星是侧躺着转的，像在地上滚的球。','Uranus spins on its side, like a ball rolling along.']},
 {lv:2,zh:'哪个是冥王星？它是一颗小小的矮行星。',en:'Which one is Pluto? It is a little dwarf planet.',o:['pluto','mars','neptune'],a:'pluto',w:['冥王星又小又冷，上面有一大块爱心形状的冰原。','Pluto is small and cold, and it has a big icy plain shaped like a heart.']},
 {lv:2,zh:'哪个星球上有一个超大的红色风暴，像一只大眼睛？',en:'Which planet has a giant red storm, like a big eye?',o:['jupiter','saturn','mars'],a:'jupiter',w:['木星的大红斑是一个比地球还大的风暴。','Jupiter’s Great Red Spot is a storm bigger than Earth.']},
 {lv:2,zh:'哪个星球有太阳系最高的火山？',en:'Which planet has the tallest volcano?',o:['mars','earth','venus'],a:'mars',w:['火星上的奥林帕斯山，比珠穆朗玛峰高差不多三倍。','Olympus Mons on Mars is about three times taller than Mount Everest.']},
 {lv:2,zh:'哪个星球轻得能浮在超级大浴缸里？',en:'Which planet is so light it could float in a giant bathtub?',o:['saturn','earth','mercury'],a:'saturn',w:['土星比水还轻，所以能浮起来！','Saturn is lighter than water, so it would float!']},
 {lv:2,zh:'哪个是绕着地球转的？',en:'Which one goes around Earth?',o:['moon','io','titan'],a:'moon',w:['月亮是地球的卫星。木卫一绕木星转，土卫六绕土星转。','The Moon goes around Earth. Io goes around Jupiter, and Titan goes around Saturn.']},
 {lv:2,zh:'哪个卫星上有好多喷火的火山？',en:'Which moon has lots of erupting volcanoes?',o:['io','europa','moon'],a:'io',w:['木卫一是太阳系火山最多的地方。','Io has more volcanoes than anywhere else in the solar system.']},
 {lv:2,zh:'哪个卫星的冰下面藏着大海洋？',en:'Which moon hides an ocean under its ice?',o:['europa','io','phobos'],a:'europa',w:['木卫二的冰壳下面有一片大海洋。','Europa has a big ocean under its icy shell.']},
 {lv:2,zh:'哪个卫星长得像一个土豆？',en:'Which moon looks like a potato?',o:['phobos','moon','titan'],a:'phobos',w:['火卫一很小，形状像个土豆。','Phobos is small and shaped like a potato.']},
 {lv:2,zh:'哪个卫星有厚厚的橙色大气和湖泊？',en:'Which moon has thick orange air and lakes?',o:['titan','europa','moon'],a:'titan',w:['土卫六的湖里不是水，是很冷很冷的液体甲烷。','Titan’s lakes are not water. They are very cold liquid methane.']},
 {lv:2,zh:'哪个卫星会喷出高高的水柱？',en:'Which moon shoots tall jets of water?',o:['enceladus','phobos','callisto'],a:'enceladus',w:['土卫二的南极会往太空喷水，像喷泉一样。','Enceladus sprays water into space from its south pole, like a fountain.']},
 {lv:2,zh:'哪个卫星是倒着转圈的？',en:'Which moon goes around backwards?',o:['triton','moon','ganymede'],a:'triton',w:['海卫一绕海王星倒着转，和别的大卫星方向相反。','Triton goes around Neptune backwards, the opposite way from other big moons.']},
 {lv:2,zh:'哪个是最大的卫星？',en:'Which one is the biggest moon?',o:['ganymede','phobos','moon'],a:'ganymede',w:['木卫三是最大的卫星，比水星还大！','Ganymede is the biggest moon. It is even bigger than Mercury!']},
 {lv:2,zh:'哪颗星星最热？',en:'Which star is the hottest?',o:['bluestar','reddwarf','redgiant'],a:'bluestar',w:['蓝色的星星最热，红色的星星比较凉。','Blue stars are the hottest. Red stars are cooler.']},
 {lv:2,zh:'哪颗星星最大？',en:'Which star is the biggest?',o:['redsuper','sun','whitedwarf'],a:'redsuper',w:['红超巨星特别大，能装下好多好多个太阳。','A red supergiant is huge. It could hold lots and lots of Suns.']},
 {lv:2,zh:'哪颗星星转得飞快，像灯塔一样一闪一闪？',en:'Which star spins super fast and flashes like a lighthouse?',o:['neutron','sun','reddwarf'],a:'neutron',w:['中子星很小很重，转得飞快，会发出一束束光。','A neutron star is tiny and heavy. It spins very fast and sends out beams of light.']},
 {lv:2,zh:'太阳老了以后，会先变成哪个？',en:'When the Sun gets old, what will it become first?',o:['redgiant','bluestar','neutron'],a:'redgiant',w:['太阳老了会胀大，变成红巨星，最后变成白矮星。','When it gets old, the Sun will puff up into a red giant, then become a white dwarf.']},
 {lv:2,zh:'用什么能看清很远很远的星星？',en:'What helps us see faraway stars?',o:['telescope','umbrella','spoon'],a:'telescope',w:['望远镜能把很远的星星放大，让我们看得更清楚。','A telescope makes faraway stars look bigger, so we can see them better.']},
 {lv:2,zh:'哪个离我们最近的星星？',en:'Which is the star closest to us?',o:['sun','bluestar','redgiant'],a:'sun',w:['太阳就是离我们最近的星星！','The Sun is the star closest to us!']},
 {lv:2,zh:'哪个星球是一大团气体，人不能站在上面？',en:'Which planet is a giant ball of gas you can’t stand on?',o:['jupiter','earth','mars'],a:'jupiter',w:['木星没有地面，全是气体和云。','Jupiter has no ground. It is all gas and clouds.']},
 {lv:2,zh:'哪个星球被叫做地球的姐妹，大小和地球差不多？',en:'Which planet is called Earth’s sister, because it is about the same size?',o:['venus','jupiter','pluto'],a:'venus',w:['金星和地球差不多大，可是金星上特别热。','Venus is about the same size as Earth, but it is super hot.']}
];

const css=document.createElement('style');css.textContent=`
#kbq{position:fixed;inset:0;z-index:30;background:radial-gradient(circle at 50% 30%,#2b2770,#0b0a26 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.4vh,24px);padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));touch-action:manipulation}
#kbq[hidden]{display:none}
#kbq .kh{display:flex;align-items:center;gap:16px;max-width:900px}
#kbq .ka{width:clamp(80px,12vh,120px);flex:none}
#kbq .ka .astrosvg{width:100%;height:auto}
#kbq .kt{font-size:clamp(22px,3vw,32px);font-weight:800;line-height:1.25}
#kbq .kt small{display:block;font-size:.6em;color:var(--sky);font-weight:600;margin-top:4px}
#kbq .ksay{width:72px;height:72px;border-radius:50%;background:var(--card2);display:grid;place-items:center;flex:none}
#kbq .ksay svg{width:36px;height:36px}
#kbq .ko{display:flex;gap:clamp(12px,3vw,36px);justify-content:center;flex-wrap:wrap}
#kbq .kc{width:clamp(140px,min(27vw,32vh),260px);aspect-ratio:1;border-radius:28px;background:rgba(255,255,255,.07);border:5px solid transparent;display:grid;place-items:center;padding:10px;transition:transform .2s,opacity .3s,border-color .2s}
#kbq .kc img,#kbq .kc svg{width:100%;height:100%;object-fit:contain}
#kbq .kc .astrosvg{width:80%;height:auto}
#kbq .kc.hl{border-color:var(--sun);transform:scale(1.08)}
#kbq .kc.no{opacity:.15;pointer-events:none;transform:scale(.9)}
#kbq .kc.ok{border-color:var(--good);transform:scale(1.12);box-shadow:0 0 40px rgba(87,227,155,.6)}
#kbq .kc.shake{animation:shake .4s}
#kbq .kgo{width:104px;height:104px;border-radius:50%;background:var(--good);color:#06301a;display:grid;place-items:center;box-shadow:0 7px 0 #1f8a55}
#kbq .kgo svg{width:52px;height:52px}
#kbq .kgo[hidden]{display:none}
#kbq .kbadge{font-size:18px;color:var(--sun);font-weight:700}
`;document.head.appendChild(css);
const ov=document.createElement('div');ov.id='kbq';ov.hidden=true;document.body.appendChild(ov);

const st=()=>S.kb||(S.kb={seen:[],ok:0});
let cur=null;
function optHtml(o){if(B[o])return`<img src="${img(o,240)}" alt="">`;if(o==='astronaut')return astro('','grin');return ARTS[o].svg}
function nameOf(o){return B[o]?[B[o].zh,B[o].en]:[ARTS[o].zh,ARTS[o].en]}
function choose(){const k=st(),easy=Math.random()<(k.ok<6?0.8:0.6);let pool=QS.filter(q=>q.lv===(easy?1:2)&&!k.seen.includes(QS.indexOf(q)));if(!pool.length)pool=QS.filter(q=>!k.seen.includes(QS.indexOf(q)));if(!pool.length){k.seen=[];pool=QS}
 const q=pool[Math.floor(Math.random()*pool.length)];k.seen.push(QS.indexOf(q));if(k.seen.length>QS.length-6)k.seen.splice(0,k.seen.length-(QS.length-6));return q}
function readOut(intro){const q=cur.q;F.hush();if(intro)say(intro[0],intro[1],true);if(intro&&cur.cb)say('答对一个问题，就可以继续玩！','Answer one question to keep playing!',true);say(q.zh,q.en,true);
 cur.order.forEach((o,i)=>{F.cue(()=>hl(i));const n=nameOf(o);say(n[0],n[1],true)});F.cue(()=>hl(-1))}
function hl(i){ov.querySelectorAll('.kc').forEach((b,j)=>b.classList.toggle('hl',j===i))}
function render(){const q=cur.q;
 ov.innerHTML=`<div class="kh"><div class="ka">${astro('',cur.done?'grin':'smile')}</div><p class="kt">${tx(q.zh,q.en)}${cur.note?`<small>${tx(cur.note[0],cur.note[1])}</small>`:''}</p><button class="ksay" data-k="say" aria-label="say again">${ic('speaker')}</button></div>
 <div class="ko">${cur.order.map((o,i)=>`<button class="kc ${cur.gone.has(o)?'no':''} ${cur.done&&o===q.a?'ok':''}" data-k="o${i}" aria-label="${nameOf(o).join(' ')}">${optHtml(o)}</button>`).join('')}</div>
 <button class="kgo" data-k="go" aria-label="continue" ${cur.done?'':'hidden'}><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></button>`}
function gate(cb,intro){if(cur)return;const q=choose();cur={q,cb,order:shuffle(q.o.slice()),gone:new Set(),first:true,done:false,
  note:['答对这个问题，就可以继续玩！','Answer this to keep playing!']};
 ov.hidden=false;render();cur.intro=intro||['哎呀！','Oops!'];setTimeout(()=>readOut(cur.intro),250)}
function ask(cb){if(cur)return;const q=choose();cur={q,cb:cb||null,order:shuffle(q.o.slice()),gone:new Set(),first:true,done:false,note:null};ov.hidden=false;render();setTimeout(()=>readOut(),250)}
ov.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||!cur)return;F.ac();const k=b.dataset.k,q=cur.q;
 if(k==='say'){SFX.tap();readOut();return}
 if(k==='go'){SFX.tap();F.hush();const cb=cur.cb;cur=null;ov.hidden=true;ov.innerHTML='';if(cb)cb();return}
 if(k[0]==='o'&&!cur.done){const o=cur.order[+k.slice(1)];F.hush();hl(-1);
  if(o===q.a){cur.done=true;SFX.win();confetti();if(cur.first){st().ok++;addStars(1)}save();render();
   say('答对了！','You got it!');say(q.w[0],q.w[1],true);F.cue(()=>{const g=ov.querySelector('.kgo');if(g)g.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:600,iterations:2})})}
  else{cur.first=false;cur.gone.add(o);SFX.no();b.classList.add('shake');setTimeout(()=>{if(cur&&!cur.done){render()}},420);
   say('不对哦，再想想！','Not that one. Think again!')}}});
function run(n){let i=0;const nx=()=>{if(i++<n)ask(nx);else{SFX.win();confetti();F.modal({art:astro('','grin'),title:L('挑战完成！','Challenge done!'),zh:'{n}知道好多太空知识，真棒！',en:'{n} knows so much about space. Amazing!'})}};nx()}
const ak=$('#artKb');if(ak)ak.innerHTML=`<svg viewBox="0 0 170 110"><rect width="170" height="110" rx="18" fill="#2b2770"/><circle cx="40" cy="62" r="20" fill="#e2734a"/><circle cx="85" cy="62" r="20" fill="#3d7bd9"/><circle cx="130" cy="62" r="20" fill="#e2c341"/><text x="85" y="32" font-size="30" font-weight="800" fill="#ffd34d" text-anchor="middle">?</text></svg>`;
window.KB={gate,ask,run,isOpen:()=>!!cur,QS,ARTS};
})();
