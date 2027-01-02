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
 fish:{zh:'小鱼',en:'Fish',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#8fd3ff"/><path d="M24 60q22-26 52 0-30 26-52 0z" fill="#ff9a2a"/><path d="M74 60l22-16v32z" fill="#ff9a2a"/><circle cx="38" cy="56" r="4" fill="#2a2a3a"/><g fill="#fff" opacity=".8"><circle cx="30" cy="30" r="4"/><circle cx="40" cy="20" r="3"/></g></svg>'},
 comet:{zh:'彗星',en:'Comet',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#10133f"/><path d="M82 82L14 30l34 12L26 14l62 54z" fill="#7fd0ff" opacity=".75"/><path d="M84 84L36 46l26 10z" fill="#e6f8ff"/><circle cx="84" cy="82" r="15" fill="#f4fbff"/><circle cx="80" cy="78" r="4" fill="#b9dcf0"/><circle cx="90" cy="88" r="3" fill="#b9dcf0"/><g fill="#fff"><circle cx="92" cy="28" r="2"/><circle cx="26" cy="86" r="2"/><circle cx="58" cy="100" r="1.6"/></g></svg>'},
 station:{zh:'空间站',en:'Space station',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#1d1a4f"/><path d="M6 96q54-30 108 0v8q-54 26-108 0z" fill="#3d8fe0"/><g fill="#3f63c9" stroke="#cfe0ff" stroke-width="2"><rect x="10" y="40" width="26" height="30"/><rect x="84" y="40" width="26" height="30"/></g><path d="M36 55h48" stroke="#c9cdda" stroke-width="5"/><rect x="46" y="42" width="28" height="26" rx="8" fill="#f4f5fb"/><rect x="53" y="30" width="14" height="14" rx="4" fill="#d5d7ea"/><circle cx="60" cy="55" r="6" fill="#8fd3ff"/></svg>'},
 volcano:{zh:'火山',en:'Volcano',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#ffd9a8"/><path d="M14 98l32-54h28l32 54z" fill="#7a4a3a"/><path d="M46 44h28l8 14-8 8-7-8-7 16-8-14-10 4z" fill="#ff6a2a"/><path d="M52 44q-4-16 2-24 4 8 8-4 8 12 6 28z" fill="#ffb020"/><g fill="#ff6a2a"><circle cx="36" cy="28" r="4"/><circle cx="86" cy="24" r="5"/><circle cx="78" cy="12" r="3"/></g></svg>'},
 rover:{zh:'火星车',en:'Mars rover',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#f0a672"/><path d="M4 84q56-14 112 0-10 34-56 34T4 84z" fill="#b5562f"/><rect x="28" y="54" width="62" height="18" rx="5" fill="#f4f5fb"/><path d="M22 52h56l-6-10H30z" fill="#3f63c9"/><path d="M80 54V30" stroke="#c9cdda" stroke-width="5"/><rect x="70" y="20" width="22" height="13" rx="4" fill="#f4f5fb"/><circle cx="76" cy="26" r="3" fill="#222"/><circle cx="86" cy="26" r="3" fill="#222"/><g fill="#2a2a3a"><circle cx="34" cy="82" r="10"/><circle cx="59" cy="82" r="10"/><circle cx="84" cy="82" r="10"/></g></svg>'},
 dino:{zh:'恐龙',en:'Dinosaur',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#d9f5e3"/><path d="M12 84q26 4 34-20 4-16 18-18 0-22 22-22 20 0 20 18 0 10-12 10h-12q2 22-8 34v14H62V88H48v12H36V86q-14 4-24-2z" fill="#4fb36a"/><circle cx="88" cy="36" r="4" fill="#1b1b2b"/><path d="M84 48h18" stroke="#2c7a42" stroke-width="3" stroke-linecap="round"/></svg>'},
 icecube:{zh:'冰块',en:'Ice',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#dff4ff"/><path d="M30 46l30-16 30 16v34L60 98 30 80z" fill="#9fdcff"/><path d="M30 46l30 16v36L30 80z" fill="#7cc6f2"/><path d="M30 46l30-16 30 16-30 16z" fill="#e8f9ff"/><path d="M40 62v10M76 60l6 12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>'},
 ball:{zh:'皮球',en:'Ball',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#fff0d6"/><circle cx="60" cy="60" r="34" fill="#ff5a4e"/><path d="M60 26q-22 34 0 68M60 26q22 34 0 68M26 60h68" fill="none" stroke="#fff" stroke-width="5"/></svg>'},
 box:{zh:'盒子',en:'Box',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#e2e6f5"/><rect x="28" y="40" width="64" height="50" rx="4" fill="#c98a4a"/><path d="M28 40h64v12H28z" fill="#a86c34"/><path d="M54 40h12v50H54z" fill="#e8c48a"/></svg>'},
 tree:{zh:'大树',en:'Tree',svg:'<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="58" fill="#cfe8ff"/><rect x="53" y="66" width="14" height="36" fill="#7a5334"/><circle cx="60" cy="44" r="24" fill="#4fa04a"/><circle cx="40" cy="56" r="16" fill="#5fb35a"/><circle cx="80" cy="56" r="16" fill="#5fb35a"/></svg>'}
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
 {lv:2,zh:'哪个星球被叫做地球的姐妹，大小和地球差不多？',en:'Which planet is called Earth’s sister, because it is about the same size?',o:['venus','jupiter','pluto'],a:'venus',w:['金星和地球差不多大，可是金星上特别热。','Venus is about the same size as Earth, but it is super hot.']},
 {lv:1,zh:'哪个是木星？它有一条一条的花纹。',en:'Which one is Jupiter? It has lots of stripes.',o:['jupiter','mars','moon'],a:'jupiter',w:['木星身上的条纹，是一圈一圈的云。','The stripes on Jupiter are bands of clouds.']},
 {lv:1,zh:'哪个是水星？它灰灰的，有好多坑。',en:'Which one is Mercury? It is gray with lots of craters.',o:['mercury','neptune','saturn'],a:'mercury',w:['水星上的坑，是石头从太空掉下来砸出来的。','The craters on Mercury were made by rocks falling from space.']},
 {lv:1,zh:'哪个是金星？它是黄黄的。',en:'Which one is Venus? It looks yellow.',o:['venus','neptune','earth'],a:'venus',w:['金星外面包着厚厚的黄色的云。','Venus is wrapped in thick yellow clouds.']},
 {lv:1,zh:'哪个是彗星？它拖着长长的尾巴。',en:'Which one is the comet? It has a long tail.',o:['comet','moon','mars'],a:'comet',w:['彗星是一个大冰球，靠近太阳就会长出尾巴。','A comet is a big ball of ice. It grows a tail when it gets near the Sun.']},
 {lv:1,zh:'宇航员在太空里住在哪里？',en:'Where do astronauts live in space?',o:['station','car','box'],a:'station',w:['宇航员住在空间站里，它绕着地球飞。','Astronauts live in a space station that flies around Earth.']},
 {lv:1,zh:'哪个能在火星上开来开去？',en:'Which one drives around on Mars?',o:['rover','bike','fish'],a:'rover',w:['火星车是机器人，它帮我们给火星拍照片。','A rover is a robot. It takes pictures of Mars for us.']},
 {lv:1,zh:'地球是什么形状的？',en:'What shape is Earth?',o:['ball','box','umbrella'],a:'ball',w:['地球圆圆的，像一个大皮球。','Earth is round, like a giant ball.']},
 {lv:1,zh:'土星的光环里，最多的是什么？',en:'What are the rings of Saturn mostly made of?',o:['icecube','tree','spoon'],a:'icecube',w:['土星的光环里，有好多好多冰块。','There are lots and lots of pieces of ice in Saturn’s rings.']},
 {lv:1,zh:'很久很久以前，地球上住着谁？',en:'Who lived on Earth a long, long time ago?',o:['dino','rover','rocket'],a:'dino',w:['恐龙很久以前住在地球上，比人早多了。','Dinosaurs lived on Earth long ago, long before people.']},
 {lv:1,zh:'哪个在白天给我们亮光？',en:'Which one gives us light in the day?',o:['sun','pluto','comet'],a:'sun',w:['太阳的光要飞八分钟，才能到地球。','Sunlight takes eight minutes to reach Earth.']},
 {lv:1,zh:'宇航员去过哪里走路？',en:'Where have astronauts walked?',o:['moon','sun','jupiter'],a:'moon',w:['宇航员坐飞船去过月球，在上面留下了脚印。','Astronauts flew to the Moon and left footprints there.']},
 {lv:1,zh:'哪个星球上有大海、鱼和恐龙化石？',en:'Which planet has oceans, fish and dinosaur bones?',o:['earth','venus','pluto'],a:'earth',w:['只有地球上有大海和小鱼。','Only Earth has oceans full of fish.']},
 {lv:2,zh:'哪个星球里面会下钻石雨？',en:'Inside which planet might it rain diamonds?',o:['neptune','mars','moon'],a:'neptune',w:['科学家觉得，海王星里面会下钻石雨。','Scientists think it rains diamonds inside Neptune.']},
 {lv:2,zh:'哪个星球的云，闻起来像臭鸡蛋？',en:'Which planet has clouds that smell like rotten eggs?',o:['uranus','earth','mercury'],a:'uranus',w:['天王星的云有臭鸡蛋的味道，好臭呀！','The clouds of Uranus smell like rotten eggs. Yuck!']},
 {lv:2,zh:'哪个星球上有一颗大大的爱心？',en:'Which one has a giant heart on it?',o:['pluto','jupiter','venus'],a:'pluto',w:['冥王星的爱心，是氮冰做的。','The heart on Pluto is made of nitrogen ice.']},
 {lv:2,zh:'哪个星球上的风刮得最快？',en:'Which planet has the fastest winds?',o:['neptune','mercury','earth'],a:'neptune',w:['海王星的风，比飞机飞得还快！','The winds on Neptune are faster than a jet plane!']},
 {lv:2,zh:'在哪里轻轻一跳，就能跳得好高？',en:'Where can you jump super high?',o:['moon','earth','jupiter'],a:'moon',w:['月球的重力很小，所以跳得特别高。','Gravity is weak on the Moon, so you can jump very high.']},
 {lv:2,zh:'哪个星球跑得最快？',en:'Which planet moves the fastest?',o:['mercury','saturn','neptune'],a:'mercury',w:['水星离太阳最近，绕一圈只要八十八天。','Mercury goes around the Sun in only eighty eight days.']},
 {lv:2,zh:'哪个星球转一圈最快，一天只有十个小时？',en:'Which planet spins the fastest, with a day only ten hours long?',o:['jupiter','venus','mars'],a:'jupiter',w:['木星虽然最大，转得却最快。','Jupiter is the biggest planet, but it spins the fastest.']},
 {lv:2,zh:'哪个星球的土里有生锈的铁，所以红红的？',en:'Which planet has rusty iron in its dirt?',o:['mars','uranus','moon'],a:'mars',w:['火星的土里有生锈的铁，所以红红的。','The dirt on Mars has rusty iron in it, so it looks red.']},
 {lv:2,zh:'哪里会喷出热热的岩浆？',en:'What shoots out hot lava?',o:['volcano','icecube','telescope'],a:'volcano',w:['火山会喷岩浆。金星、地球和火星上都有火山。','Volcanoes shoot out lava. Venus, Earth and Mars all have volcanoes.']},
 {lv:2,zh:'哪个离太阳太远了，冷得气体都冻成了冰？',en:'Which one is so far and cold that even gas freezes?',o:['pluto','mercury','venus'],a:'pluto',w:['冥王星好冷好冷，连空气都会冻成雪。','Pluto is so cold that its air can freeze into snow.']},
 {lv:2,zh:'哪个星球的光环是黑黑的、竖起来的？',en:'Which planet has dark rings that stand up tall?',o:['uranus','mars','mercury'],a:'uranus',w:['天王星躺着转，所以它的光环是竖起来的。','Uranus lies on its side, so its rings stand up.']},
 {lv:2,zh:'月亮绕着谁转？',en:'What does the Moon go around?',o:['earth','sun','mars'],a:'earth',w:['月亮绕地球一圈，差不多要一个月。','The Moon takes about one month to go around Earth.']},
 {lv:2,zh:'地球绕着谁转？',en:'What does Earth go around?',o:['sun','moon','jupiter'],a:'sun',w:['地球绕太阳一圈，就是一年。','Earth takes one year to go around the Sun.']},
 {lv:2,zh:'哪个最重、最大，所有行星都绕着它转？',en:'Which one is the biggest, with all the planets going around it?',o:['sun','jupiter','earth'],a:'sun',w:['太阳超级大，能装下一百多万个地球。','The Sun is huge. More than a million Earths could fit inside.']},
 {lv:2,zh:'哪个星球有美丽的蓝色，是因为甲烷？',en:'Which planet is blue because of methane gas?',o:['neptune','saturn','mars'],a:'neptune',w:['甲烷让海王星看起来蓝蓝的。','Methane makes Neptune look blue.']},
 {lv:2,zh:'哪个往下喷火，就能往上飞？',en:'Which one pushes fire down to fly up?',o:['rocket','umbrella','ball'],a:'rocket',w:['火箭往下喷火，自己就往上飞。','A rocket pushes fire down and flies up.']}
];

/* adding up, for a child who already knows "one plus two equals..." : he puts in the number himself */
const ZN=['零','一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五','十六','十七','十八','十九','二十'],EN=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'],cap=s=>s[0].toUpperCase()+s.slice(1);
const sumQ=(a,b)=>[`${ZN[a]}加${ZN[b]}等于几？`,`What is ${EN[a]} plus ${EN[b]}?`],sumA=(a,b)=>[`${ZN[a]}加${ZN[b]}等于${ZN[a+b]}！`,`${cap(EN[a])} plus ${EN[b]} equals ${EN[a+b]}!`],numS=n=>[ZN[n]+'！',cap(EN[n])+'!'];

const css=document.createElement('style');css.textContent=`
#kbq{position:fixed;inset:0;z-index:30;background:radial-gradient(circle at 50% 30%,#2b2770,#0b0a26 70%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.4vh,24px);padding:max(16px,env(safe-area-inset-top)) 16px max(16px,env(safe-area-inset-bottom));touch-action:manipulation}
#kbq[hidden]{display:none}
#kbq .kx{position:absolute;left:max(14px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));width:62px;height:62px;border-radius:50%;background:rgba(20,22,60,.62);border:3px solid rgba(255,255,255,.34);display:grid;place-items:center;z-index:2;pointer-events:auto}#kbq .kx svg{width:32px;height:32px}
#kbq .kh{display:flex;align-items:center;gap:16px;max-width:900px}
#kbq .ka{width:clamp(70px,11vh,110px);flex:none}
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
#kbq .kc.no{opacity:.2;transform:scale(.88)}
#kbq .kc.ok{border-color:var(--good);transform:scale(1.12);box-shadow:0 0 40px rgba(87,227,155,.6)}
#kbq.lock .kc{pointer-events:none}
#kbq .shake{animation:shake .4s}
#kbq .kgo{width:104px;height:104px;border-radius:50%;background:var(--good);color:#06301a;display:grid;place-items:center;box-shadow:0 7px 0 #1f8a55}
#kbq .kgo svg{width:52px;height:52px}
#kbq .kgo[hidden]{display:none}
#kbq .kgo:disabled{opacity:.28;box-shadow:none}
#kbq .keq{display:flex;align-items:center;gap:clamp(8px,1.8vw,22px);font:800 clamp(52px,9.4vh,96px)/1 var(--f)}
#kbq .keq i{font-style:normal;color:var(--sky)}
#kbq .kbx{min-width:1.7em;height:1.35em;border-radius:22px;border:5px dashed var(--sun);display:grid;place-items:center;color:var(--sun);background:rgba(255,211,77,.1)}
#kbq .kbx.fill{border-style:solid}#kbq .kbx.ok{border-color:var(--good);color:var(--good)}
#kbq .kn{display:grid;grid-template-columns:repeat(var(--c),clamp(56px,min(10.4vw,9.4vh),84px));gap:clamp(7px,1.1vh,12px);justify-content:center}
#kbq .kn button{aspect-ratio:1;border-radius:20px;background:var(--card2);font:800 clamp(26px,4.2vh,38px)/1 var(--f);padding:0;box-shadow:0 4px 0 rgba(0,0,0,.35)}
#kbq .kn button.sel{background:var(--sun);color:#2a1c00;transform:translateY(3px);box-shadow:none}
#kbq .kn button.out{opacity:.25;pointer-events:none}
#kbq .kcnt{display:flex;align-items:center;gap:clamp(8px,2vw,24px);min-height:clamp(64px,10vh,96px);font:800 40px var(--f);color:var(--sky)}
#kbq .kcnt div{display:flex;flex-wrap:wrap;align-items:center;gap:6px;justify-content:center;max-width:36vw;min-width:60px;min-height:60px;padding:6px;border-radius:18px;background:rgba(255,255,255,.06)}
#kbq .kcnt button{width:clamp(46px,7.4vh,62px);aspect-ratio:1;background:none;padding:0;position:relative}#kbq .kcnt img{width:100%;height:100%;object-fit:contain;pointer-events:none}
#kbq .kcnt b{position:absolute;inset:0;display:grid;place-items:center;font:800 26px var(--f);color:#fff;text-shadow:0 0 5px #000,0 0 5px #000}#kbq .kcnt .cn img{opacity:.55}
#kbq .kb2{display:flex;gap:26px;align-items:center}#kbq .khint{width:84px;height:84px;border-radius:50%;background:#3a6ee6;display:grid;place-items:center}#kbq .khint svg{width:46px;height:46px}
`;document.head.appendChild(css);
const ov=document.createElement('div');ov.id='kbq';ov.hidden=true;document.body.appendChild(ov);

const st=()=>{const k=S.kb||(S.kb={seen:[],ok:0});k.miss=k.miss||[];k.m=k.m||{ok:0,last:''};return k};
let cur=null,lastT=[],tk=0;
function optHtml(o){if(B[o])return`<img src="${img(o,240)}" alt="">`;if(o==='astronaut')return astro('','grin');return ARTS[o].svg}
function nameOf(o){return B[o]?[B[o].zh,B[o].en]:[ARTS[o].zh,ARTS[o].en]}
function choose(){const k=st();
 /* a question he missed comes back later */
 const ms=k.miss.filter(i=>i!==cur?.i&&i!==k.seen[k.seen.length-1]);if(ms.length&&Math.random()<.3){const i=ms[0];return{i,q:QS[i]}}
 const easy=Math.random()<(k.ok<6?0.8:0.5);let pool=QS.filter(q=>q.lv===(easy?1:2)&&!k.seen.includes(QS.indexOf(q)));if(!pool.length)pool=QS.filter(q=>!k.seen.includes(QS.indexOf(q)));if(!pool.length){k.seen=[];pool=QS}
 const q=pool[Math.floor(Math.random()*pool.length)],i=QS.indexOf(q);k.seen.push(i);if(k.seen.length>QS.length-8)k.seen.splice(0,k.seen.length-(QS.length-8));return{i,q}}
/* small sums first, then everything up to ten */
function sum(){const k=st().m,mx=k.ok<4?5:k.ok<9?7:10;let a,b,n=0;do{const s=2+Math.floor(Math.random()*(mx-1));a=Math.floor(Math.random()*(s+1));b=s-a;n++}while(n<40&&((a+'+'+b)===k.last||((!a||!b)&&Math.random()<.8)));k.last=a+'+'+b;const P=shuffle([['mars','earth'],['moon','mars'],['jupiter','neptune'],['venus','earth'],['uranus','mars']])[0];return{a,b,max:k.ok<6?10:k.ok<14?15:20,pa:P[0],pb:P[1]}}
function make(kind){const t=kind||(lastT[0]===lastT[1]&&lastT[0]?(lastT[0]==='m'?'k':'m'):Math.random()<.5?'m':'k');lastT=[t,lastT[0]];return t}
/* put a fresh question on the screen, keeping what should happen afterwards */
function start(o,kind){tk++;const t=make(kind),c={cb:null,note:null,first:true,...o,done:false,gone:null,t};if(t==='m')Object.assign(c,{m:sum(),val:null,show:false,cn:[],bad:0,out:new Set()});else{const x=choose();Object.assign(c,{q:x.q,i:x.i,order:shuffle(x.q.o.slice())})}cur=c;ov.hidden=false;ov.classList.toggle('lock',t==='k');render()}
function readOut(intro){F.hush();const c=cur,my=tk;if(intro){say(intro[0],intro[1],true);if(c.cb)say('答对一个问题，就可以继续玩！','Answer one question to keep playing!',true)}
 if(c.t==='m'){const s=sumQ(c.m.a,c.m.b);say(s[0],s[1],true);if(!st().m.said){st().m.said=1;say('点一个数字，再点绿色的勾。','Tap a number, then tap the green check.',true)}return}
 say(c.q.zh,c.q.en,true);const open=()=>{if(tk===my)ov.classList.remove('lock')};F.cue(open);setTimeout(open,S.sound?4200:1200);
 c.order.forEach((o,i)=>{F.cue(()=>hl(i));const n=nameOf(o);say(n[0],n[1],true)});F.cue(()=>hl(-1))}
function hl(i){ov.querySelectorAll('.kc').forEach((b,j)=>b.classList.toggle('hl',j===i))}
const GO='<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>',CK='<svg viewBox="0 0 24 24"><path d="M4 13l6 6L20 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function render(){const c=cur;const top=(z,e)=>(c.quit?`<button class="kx" data-k="quit" aria-label="back"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg></button>`:'')+`<div class="kh"><div class="ka">${astro('',c.done?'grin':'smile')}</div><p class="kt">${tx(z,e)}${c.note?`<small>${tx(c.note[0],c.note[1])}</small>`:''}</p><button class="ksay" data-k="say" aria-label="say again">${ic('speaker')}</button></div>`;
 if(c.t==='m'){const m=c.m,n=m.max+1,cols=n===11?6:n===16?(innerWidth>innerHeight?8:6):7,cell=(k,p,o)=>`<div>${Array.from({length:k},(_,i)=>{const j=c.cn.indexOf(o+i);return`<button data-k="c${o+i}" class="${j>=0?'cn':''}" aria-label="count"><img src="${img(p,120)}" alt="">${j>=0?`<b>${j+1}</b>`:''}</button>`}).join('')}</div>`;
  ov.innerHTML=top('算一算！','Add them up!')+`<div class="keq"><span>${m.a}</span><i>+</i><span>${m.b}</span><i>=</i><span class="kbx ${c.val!=null?'fill':''} ${c.done?'ok':''}">${c.val!=null?c.val:'?'}</span></div><div class="kcnt">${c.show?cell(m.a,m.pa,0)+'+'+cell(m.b,m.pb,m.a):''}</div>
  <div class="kn" style="--c:${cols}">${c.done?'':Array.from({length:n},(_,i)=>`<button data-k="n${i}" class="${c.val===i?'sel':''} ${c.out.has(i)?'out':''}">${i}</button>`).join('')}</div>
  <div class="kb2">${c.done||c.show?'':`<button class="khint" data-k="hint" aria-label="hint"><svg viewBox="0 0 24 24"><path d="M9 21h6M9.500 18h5M12 3a6 6 0 0 0-3.500 11c.6.500 1 1.200 1 2h5c0-.8.4-1.500 1-2A6 6 0 0 0 12 3z" fill="#ffe27a" stroke="#fff" stroke-width="1.600" stroke-linecap="round"/></svg></button>`}<button class="kgo" data-k="${c.done?'go':'chk'}" aria-label="${c.done?'continue':'check'}" ${c.done||c.val!=null?'':'disabled'}>${c.done?GO:CK}</button></div>`;return}
 const q=c.q;ov.innerHTML=top(q.zh,q.en)+`<div class="ko">${c.order.map((o,i)=>`<button class="kc ${c.gone===o?'no':''} ${(c.done||c.gone)&&o===q.a?'ok':''}" data-k="o${i}" aria-label="${nameOf(o).join(' ')}">${optHtml(o)}</button>`).join('')}</div>
 <button class="kgo" data-k="go" aria-label="continue" ${c.done?'':'hidden'}>${GO}</button>`}
function gate(cb,intro){if(cur)return;start({cb,note:['答对这个问题，就可以继续玩！','Answer this to keep playing!']});const my=tk;setTimeout(()=>{if(tk===my)readOut(intro||['哎呀！','Oops!'])},250)}
function ask(cb,kind,quit){if(cur)return;start({cb:cb||null,quit},kind);const my=tk;setTimeout(()=>{if(tk===my)readOut()},250)}
function right(){const c=cur;c.done=true;SFX.win();confetti();if(c.first){if(c.t==='k')st().ok++;addStars(1)}if(c.t==='m')st().m.ok++;save();render();say('答对了！','You got it!');const w=c.t==='m'?sumA(c.m.a,c.m.b):c.q.w;say(w[0],w[1],true);F.cue(()=>{const g=ov.querySelector('.kgo');if(g)g.animate([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:600,iterations:2})})}
/* wrong picture: show the right one, tell him about it, then bring a different question */
function swap(o){const c=cur,k=st(),my=tk;c.gone=o;c.at=performance.now();if(!k.miss.includes(c.i))k.miss.push(c.i);if(k.miss.length>8)k.miss.shift();SFX.no();render();ov.classList.add('lock');say('不是这个哦。','Not that one.');say(c.q.w[0],c.q.w[1],true);say('我们换一道题吧！','Let’s try a different question!',true);
 const go=()=>{if(tk!==my||cur!==c)return;const w=2600-(performance.now()-c.at);if(w>0){setTimeout(go,w);return}F.hush();start({cb:c.cb,note:c.note,quit:c.quit,first:false});readOut()};c.next=go;F.cue(go);setTimeout(go,S.sound?15000:3200)}
/* the quiz he opened himself can be left at any time; the one question after a game over cannot */
const quit=()=>{SFX.tap();F.hush();cur=null;tk++;ov.hidden=true;ov.innerHTML=''};
ov.addEventListener('click',e=>{if(!cur)return;const c=cur;if(e.target.closest('[data-k=quit]')){quit();return}if(c.gone&&performance.now()-c.at>2600){c.next();return}const b=e.target.closest('[data-k]');if(!b)return;F.ac();const k=b.dataset.k;
 if(k==='say'){if(c.gone)return;SFX.tap();readOut();return}
 if(k==='go'){SFX.tap();F.hush();const cb=c.cb;cur=null;tk++;ov.hidden=true;ov.innerHTML='';if(cb)cb();return}
 if(c.done||c.gone)return;
 if(c.t==='m'){const m=c.m;if(k[0]==='n'){c.val=+k.slice(1);SFX.tap();render();const s=numS(c.val);say(s[0],s[1])}
  else if(k==='hint'){SFX.tap();c.show=true;render();say('点一点小星球，数一数一共有几个！','Tap the little planets and count them all!')}
  else if(k[0]==='c'&&k!=='chk'){const i=+k.slice(1);if(c.cn.includes(i)){if(c.cn.length===m.a+m.b)c.cn=[];else return}c.cn.push(i);SFX.tap();render();const s=numS(c.cn.length);say(s[0],s[1])}
  else if(k==='chk'&&c.val!=null&&!c.wait){if(c.val===m.a+m.b){right();return}c.first=false;c.bad++;c.out.add(c.val);SFX.no();c.wait=1;const bx=ov.querySelector('.kbx');bx.classList.add('shake');c.show=true;if(c.bad>2)c.cn=Array.from({length:m.a+m.b},(_,i)=>i);else c.cn=[];const my=tk;setTimeout(()=>{if(tk!==my)return;c.wait=0;c.val=null;render()},700);
   say('不对哦。点一点小星球，数一数一共有几个！','Not quite. Tap the little planets and count them all!')}return}
 if(k[0]==='o'){const o=c.order[+k.slice(1)];F.hush();hl(-1);if(o===c.q.a)right();else swap(o)}});
function run(n){let i=0;const nx=()=>{if(i++<n)ask(nx,null,true);else{SFX.win();confetti();F.modal({art:astro('','grin'),title:L('挑战完成！','Challenge done!'),zh:'{n}会太空知识，还会算加法，真棒！',en:'{n} knows about space and can add numbers. Amazing!'})}};nx()}
const ak=$('#artKb');if(ak)ak.innerHTML=`<svg viewBox="0 0 170 110"><rect width="170" height="110" rx="18" fill="#2b2770"/><circle cx="40" cy="62" r="20" fill="#e2734a"/><circle cx="85" cy="62" r="20" fill="#3d7bd9"/><circle cx="130" cy="62" r="20" fill="#e2c341"/><text x="85" y="32" font-size="28" font-weight="800" fill="#ffd34d" text-anchor="middle">1+2=?</text></svg>`;
window.KB={gate,ask,run,isOpen:()=>!!cur,QS,ARTS,sumQ,sumA,numS,_:{get cur(){return cur}}};
})();
