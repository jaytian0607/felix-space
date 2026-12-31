/* Felix space 3D: words, treasure facts, monsters and upgrade recipes. */
(()=>{'use strict';
const EL={fire:{zh:'火',en:'Fire',c:'#ff7a2a',l:[3.2,.85,.16]},water:{zh:'水',en:'Water',c:'#3fa9ff',l:[.25,1.2,3.2]},wood:{zh:'木',en:'Wood',c:'#4cc25f',l:[.4,2.6,.5]},metal:{zh:'金',en:'Metal',c:'#f0b92e',l:[2.8,1.9,.45]},soil:{zh:'土',en:'Soil',c:'#b9824a',l:[2,1.05,.45]},ice:{zh:'冰',en:'Ice',c:'#9be8ff',l:[1.2,2.3,3]}};
/* what beats what, the same idea as in Planet Heroes */
const BEAT={fire:['ice','metal'],water:['fire'],wood:['soil'],metal:['wood'],soil:['water']};
const R={
 iron:{p:'mercury',zh:'铁矿石',en:'Iron ore',c:'#c9cdd6',z:'铁矿石！水星的肚子里有一个特别大的铁球。',e:'Iron ore! Inside Mercury there is a giant ball of iron.'},
 graphite:{p:'mercury',zh:'石墨',en:'Graphite',c:'#6a6f80',z:'石墨！铅笔芯就是用石墨做的。水星的地面因为有石墨，所以黑黑的。',e:'Graphite! Pencils are made with it. It makes the ground of Mercury look dark.'},
 pice:{p:'mercury',zh:'极地冰',en:'Polar ice',c:'#c4ecff',z:'冰！水星白天特别热，可是南极和北极的深坑里，永远晒不到太阳，所以藏着冰。',e:'Ice! Mercury is very hot, but deep craters at its poles never see the Sun, so ice hides there.'},
 sulfur:{p:'venus',zh:'硫磺',en:'Sulfur',c:'#ffe02e',z:'黄黄的硫磺！金星的火山会喷出好多硫磺。',e:'Yellow sulfur! The volcanoes on Venus blow out a lot of it.'},
 basalt:{p:'venus',zh:'玄武岩',en:'Basalt',c:'#5a5663',z:'玄武岩！岩浆变冷了，就会变成这种黑石头。',e:'Basalt! When lava cools down, it turns into this dark rock.'},
 msnow:{p:'venus',zh:'金属雪',en:'Metal snow',c:'#e8edf6',z:'金属雪！科学家觉得，金星的高山上有一层亮亮的金属霜。',e:'Metal snow! Scientists think shiny metal frost covers the high mountains of Venus.'},
 acorn:{p:'earth',zh:'橡果',en:'Acorn',c:'#b9742f',z:'橡果！它是大树的种子。只有地球上有大树。',e:'An acorn! It is the seed of a big tree. Only Earth has trees.'},
 shell:{p:'earth',zh:'贝壳',en:'Seashell',c:'#ffc9b2',z:'贝壳！地球上有大海，海边就能捡到贝壳。',e:'A seashell! Earth has oceans, so you can find shells on the beach.'},
 amber:{p:'earth',zh:'琥珀',en:'Amber',c:'#ffa21f',z:'琥珀！恐龙时代的树汁变成了石头，里面还有一只小虫子。',e:'Amber! It is tree sap from the time of the dinosaurs, with a tiny bug inside.'},
 dust:{p:'moon',zh:'月壤',en:'Moon dust',c:'#b9b9bd',z:'月壤！月球上的土，像面粉一样细。',e:'Moon dust! The soil on the Moon is as fine as flour.'},
 glass:{p:'moon',zh:'橙色玻璃珠',en:'Orange glass beads',c:'#ff8a2a',z:'橙色的玻璃珠！宇航员真的在月球上找到过，是很久以前的火山喷出来的。',e:'Orange glass beads! Astronauts really found them on the Moon. Old volcanoes made them.'},
 he3:{p:'moon',zh:'氦三',en:'Helium three',c:'#7fe9ff',z:'氦三！太阳风把它吹到月球上，以后也许能用来发电。',e:'Helium three! The solar wind blew it onto the Moon. One day it may give us power.'},
 hema:{p:'mars',zh:'火星蓝莓石',en:'Mars blueberries',c:'#6a6f8c',z:'火星蓝莓！不能吃哦，它是圆圆的小铁球，火星车发现的。',e:'Mars blueberries! You cannot eat them. They are little iron balls that a rover found.'},
 mice:{p:'mars',zh:'地下冰',en:'Underground ice',c:'#d6f1ff',z:'冰！火星的红土下面藏着好多冰。',e:'Ice! Lots of ice hides under the red soil of Mars.'},
 olivine:{p:'mars',zh:'橄榄石',en:'Olivine',c:'#8fd43a',z:'绿色的橄榄石！火星的火山石头里就有它。',e:'Green olivine! You can find it in the volcano rocks of Mars.'},
 mush:{p:'jupiter',zh:'蘑菇冰雹',en:'Mushballs',c:'#d2ecfa',z:'蘑菇冰雹！木星上会下软软的大冰雹，里面是水和氨。',e:'Mushballs! On Jupiter it hails big slushy balls of water and ammonia.'},
 mh:{p:'jupiter',zh:'金属氢',en:'Metallic hydrogen',c:'#dfe6f2',z:'金属氢！木星里面压得太紧了，气体都变得像金属一样亮。',e:'Metallic hydrogen! Jupiter squeezes so hard that gas turns shiny like metal.'},
 bolt:{p:'jupiter',zh:'闪电能量',en:'Lightning power',c:'#ffe23a',z:'闪电能量！木星上的闪电，比地球上的厉害多了。',e:'Lightning power! Lightning on Jupiter is much stronger than on Earth.'},
 ring:{p:'saturn',zh:'光环冰块',en:'Ring ice',c:'#eaf6ff',z:'光环冰块！土星的光环，是好多好多冰块排成的。',e:'Ring ice! The rings of Saturn are made of lots and lots of ice.'},
 rrock:{p:'saturn',zh:'光环石头',en:'Ring rock',c:'#cbb58c',z:'光环石头！土星的光环里，除了冰还有小石头。',e:'Ring rock! There are little rocks in the rings of Saturn too.'},
 heli:{p:'saturn',zh:'氦雨滴',en:'Helium rain',c:'#ffd98a',z:'氦雨滴！科学家觉得，土星里面会下氦气变成的雨。气球里装的就是氦气。',e:'Helium rain! Scientists think it rains helium inside Saturn. That is the gas in floating balloons.'},
 stink:{p:'uranus',zh:'臭臭云',en:'Stinky cloud',c:'#b8d84a',z:'臭臭云！天王星的云，闻起来像臭鸡蛋。好臭呀！',e:'A stinky cloud! The clouds of Uranus smell like rotten eggs. Yuck!'},
 amm:{p:'uranus',zh:'氨冰晶',en:'Ammonia ice',c:'#a8f4ee',z:'氨冰晶！天王星里面有好多冰冰的水和氨。',e:'Ammonia ice! There is a lot of icy water and ammonia inside Uranus.'},
 uring:{p:'uranus',zh:'黑色光环石',en:'Dark ring stone',c:'#4a5262',z:'黑色光环石！天王星也有光环，像煤炭一样黑。',e:'A dark ring stone! Uranus has rings too, and they are as dark as coal.'},
 diamond:{p:'neptune',zh:'钻石',en:'Diamond',c:'#c2f2ff',z:'钻石！科学家觉得，海王星里面会下钻石雨。',e:'A diamond! Scientists think it rains diamonds inside Neptune.'},
 hotice:{p:'neptune',zh:'黑色热冰',en:'Black hot ice',c:'#ff7a3a',z:'黑色热冰！在海王星里面，冰被压得又黑又烫。',e:'Black hot ice! Deep inside Neptune, ice is squeezed until it is black and hot.'},
 meth:{p:'neptune',zh:'蓝甲烷',en:'Blue methane',c:'#4f8dff',z:'蓝甲烷！海王星有了这种气体，才变得这么蓝。',e:'Methane! This gas is what makes Neptune so blue.'},
 nice:{p:'pluto',zh:'氮冰',en:'Nitrogen ice',c:'#fff4e2',z:'氮冰！冥王星上有一颗大大的爱心，就是氮冰做的。',e:'Nitrogen ice! Pluto has a giant heart, and it is made of this ice.'},
 tholin:{p:'pluto',zh:'红色托林',en:'Red tholin',c:'#d9583a',z:'红色托林！阳光把冥王星的冰，慢慢晒成了红色。',e:'Red tholin! Sunlight slowly turned some of the ice on Pluto red.'},
 psnow:{p:'pluto',zh:'甲烷雪',en:'Methane snow',c:'#ffffff',z:'甲烷雪！冥王星的高山顶上，盖着白白的甲烷雪。',e:'Methane snow! The tall mountains of Pluto have white methane snow on top.'}};
const PT={
 mercury:{z:'水星到啦！这里到处都是陨石坑，太阳看起来特别大。',e:'Welcome to Mercury! There are craters everywhere, and the Sun looks huge.',look:'M',el:['metal','fire','fire','metal'],m:['anky','rapt','ptero'],b:'anky'},
 venus:{z:'金星到啦！这里是最热的行星，有火山和岩浆。小心，别踩到岩浆！',e:'Welcome to Venus! It is the hottest planet, with volcanoes and lava. Careful, do not step in the lava!',look:'V',el:['fire','soil','fire','fire'],m:['rex','anky','ptero'],b:'stego'},
 earth:{z:'地球到啦！这是恐龙时代的地球，有大海、大树和草地。',e:'Welcome to Earth! This is Earth in the time of the dinosaurs, with oceans, trees and grass.',look:'E',el:['wood','wood','water','wood'],m:['rapt','trike','ptero'],b:'rex'},
 moon:{z:'月球到啦！这里重力很小，跳一下就能飞得好高。看，天上有地球！',e:'Welcome to the Moon! Gravity is weak here, so you can jump super high. Look, there is Earth in the sky!',look:'L',el:['soil','soil','ice','soil'],m:['anky','rapt','swim'],b:'trike'},
 mars:{z:'火星到啦！这里有红色的沙子、大峡谷和太阳系最高的火山。',e:'Welcome to Mars! It has red sand, a giant canyon and the tallest volcano in the solar system.',look:'R',el:['soil','fire','metal','fire'],m:['trike','rapt','anky'],b:'sauro'},
 jupiter:{z:'木星到啦！木星没有地面，全是云。穿上云朵靴，就能在云上走。快去找大红斑！',e:'Welcome to Jupiter! There is no ground, only clouds. Your cloud boots let you walk on them. Go and find the Great Red Spot!',look:'J',el:['water','metal','wood','wood'],m:['swim','ptero','rex'],b:'rex'},
 saturn:{z:'土星到啦！抬头看，天上有好大好大的光环！',e:'Welcome to Saturn! Look up, giant rings fill the sky!',look:'S',el:['ice','metal','soil','soil'],m:['swim','ptero','trike'],b:'swim'},
 uranus:{z:'天王星到啦！它是躺着转的，光环也是竖起来的。',e:'Welcome to Uranus! It spins lying on its side, so its rings stand up tall.',look:'U',el:['ice','water','ice','ice'],m:['swim','ptero','anky'],b:'stego'},
 neptune:{z:'海王星到啦！这里的风是太阳系里最快的，抓紧啦！',e:'Welcome to Neptune! The winds here are the fastest in the solar system. Hold on tight!',look:'N',el:['water','ice','ice','water'],m:['swim','ptero','rex'],b:'sauro'},
 pluto:{z:'冥王星到啦！这里又小又冷，地上有一颗大大的爱心。',e:'Welcome to Pluto! It is small and very cold, and there is a giant heart on the ground.',look:'P',el:['ice','ice','soil','ice'],m:['anky','swim','trike'],b:'trike'}};
/* upgrade recipes: c[i] is the price of level i+1 (or the first level when it starts locked) */
const UP={
 laser:{zh:'激光枪',en:'Laser gun',c:[null,{iron:5},{glass:4,olivine:4},{mh:5,bolt:4},{diamond:6}],z:'激光枪可以打得很远！',e:'The laser gun shoots far!'},
 sword:{zh:'激光剑',en:'Laser sword',c:[null,{basalt:5},{hema:5,amber:3},{ring:5,rrock:4},{hotice:5}],z:'激光剑在近处最厉害！',e:'The laser sword is strongest up close!'},
 missile:{zh:'导弹',en:'Missiles',c:[{sulfur:5},{he3:5,graphite:4},{mush:5,heli:4},{tholin:5,psnow:4}],z:'导弹会自己追怪兽，然后轰的一声！',e:'Missiles chase the monsters and go boom!'},
 suit:{zh:'宇航服',en:'Space suit',c:[null,{pice:4},{acorn:4,shell:4},{mice:5,msnow:4},{nice:5}],z:'宇航服升级，爱心更多，飞得更久！',e:'A better space suit gives more hearts and longer flying!'},
 ship:{zh:'宇宙飞船',en:'Spaceship',c:[null,{graphite:5},{dust:5,he3:3},{stink:5,amm:5},{meth:5,uring:4}],z:'飞船升级，飞得更快，火力更强！',e:'A better spaceship flies faster and hits harder!'}};
const CHIP={metal:{c:{iron:3},z:'金属子弹做好啦！它能打败木头怪兽。',e:'Metal power is ready! It beats wood monsters.'},water:{c:{pice:3},z:'水子弹做好啦！它能打败火怪兽。',e:'Water power is ready! It beats fire monsters.'},fire:{c:{sulfur:3},z:'火子弹做好啦！它能打败冰怪兽和金属怪兽。',e:'Fire power is ready! It beats ice monsters and metal monsters.'},wood:{c:{acorn:3},z:'木子弹做好啦！它能打败泥土怪兽。',e:'Wood power is ready! It beats soil monsters.'},soil:{c:{dust:3},z:'土子弹做好啦！它能打败水怪兽。',e:'Soil power is ready! It beats water monsters.'}};
const DN={rex:['霸王龙','T-rex'],rapt:['迅猛龙','Raptor'],trike:['三角龙','Triceratops'],stego:['剑龙','Stegosaurus'],anky:['甲龙','Ankylosaurus'],sauro:['长颈龙','Long-neck'],ptero:['翼龙','Pterosaur'],swim:['蛇颈龙','Plesiosaur']};
window.G3D={EL,BEAT,R,PT,UP,CHIP,DN};
})();
