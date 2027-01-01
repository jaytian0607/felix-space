/* Felix space 3D: the animal friends he has caught, shared by Planet Explorers and by the pet planet. */
(()=>{'use strict';
const S=window.FX.S,D=window.G3D,GM=window.G3M,ORDER=window.G3P.ORDER;
/* the animals of each planet */
const WILD={mercury:['tiger','zebra'],venus:['lion','hippo'],earth:['panda','elephant'],moon:['rabbit','cow'],mars:['fox','giraffe'],jupiter:['tiger','elephant'],saturn:['zebra','giraffe'],uranus:['hippo','panda'],neptune:['lion','rabbit'],pluto:['bear','fox']};
const AN={
 mercury_tiger:['水星铁皮虎','Mercury metal tiger','它的毛亮亮的，像铁一样！','Its fur shines like iron!'],
 mercury_zebra:['水星紫斑马','Mercury purple zebra','地球上的斑马是黑白的，它是紫色的！','Zebras on Earth are black and white. This one is purple!'],
 venus_lion:['金星火焰狮','Venus fire lion','它的鬃毛像火一样，一点也不怕热！','Its mane looks like fire, and it is not afraid of the heat!'],
 venus_hippo:['金星岩浆河马','Venus lava hippo','它喜欢在暖暖的岩浆旁边睡觉！','It loves to nap next to warm lava!'],
 earth_panda:['地球小苗熊猫','Earth sprout panda','它的头上长着一棵小苗！','A little plant grows on its head!'],
 earth_elephant:['地球花花象','Earth flower elephant','它用长长的鼻子喝水和拿东西！','It uses its long trunk to drink and to pick things up!'],
 moon_rabbit:['月球兔','Moon rabbit','月球上重力小，它跳得特别高！','Gravity is weak on the Moon, so it hops very high!'],
 moon_cow:['月球坑坑牛','Moon crater cow','它身上的花纹，像月球上的坑！','The spots on its body look like craters on the Moon!'],
 mars_fox:['火星三尾狐','Mars three tail fox','数一数，它有三条尾巴！','Count them! It has three tails!'],
 mars_giraffe:['火星红斑长颈鹿','Mars red giraffe','它的脖子长长的，能看到很远！','Its neck is so long that it can see very far!'],
 jupiter_tiger:['木星闪电虎','Jupiter lightning tiger','它的尾巴上有一道闪电！','There is a bolt of lightning on its tail!'],
 jupiter_elephant:['木星云朵象','Jupiter cloud elephant','它背着一朵云，身上的条纹和木星一样！','It carries a cloud and has stripes just like Jupiter!'],
 saturn_zebra:['土星光环斑马','Saturn ring zebra','它和土星一样，有漂亮的光环！','It has beautiful rings, just like Saturn!'],
 saturn_giraffe:['土星项圈长颈鹿','Saturn ring giraffe','它的脖子上套着三个光环！','It wears three rings around its neck!'],
 uranus_hippo:['天王星泡泡河马','Uranus bubble hippo','它的背上会冒泡泡！','Bubbles pop up on its back!'],
 uranus_panda:['天王星冰蓝熊猫','Uranus ice panda','地球上的熊猫是黑白的，它是冰蓝色的！','Pandas on Earth are black and white. This one is icy blue!'],
 neptune_lion:['海王星冰狮','Neptune ice lion','它有蓝色的鬃毛，还有一只角！','It has a blue mane and a horn!'],
 neptune_rabbit:['海王星钻石兔','Neptune diamond rabbit','它的背上有亮晶晶的钻石！','Sparkly diamonds grow on its back!'],
 pluto_bear:['冥王星爱心熊','Pluto heart bear','它身上有一颗爱心，和冥王星一样！','It has a heart on its body, just like Pluto!'],
 pluto_fox:['冥王星雪狐','Pluto snow fox','它的毛像雪一样白，一点也不怕冷！','Its fur is as white as snow, and it never feels cold!']};
/* what each kind likes to eat; real animals, real food */
const EAT={tiger:['meat'],lion:['meat'],elephant:['grass','fruit','leaf'],giraffe:['leaf'],panda:['bamboo'],zebra:['grass'],rabbit:['carrot','grass'],fox:['meat','fruit'],hippo:['grass','fruit'],bear:['fish','honey'],cow:['grass'],rex:['meat'],rapt:['meat'],trike:['grass','leaf'],stego:['leaf','grass'],anky:['grass','leaf'],sauro:['leaf'],ptero:['fish'],swim:['fish']};
const FACT={tiger:['老虎最爱吃肉！','Tigers love meat!'],lion:['狮子最爱吃肉！','Lions love meat!'],elephant:['大象吃草、树叶和水果！','Elephants eat grass, leaves and fruit!'],giraffe:['长颈鹿吃高高的树叶！','Giraffes eat leaves from tall trees!'],panda:['熊猫最爱吃竹子！','Pandas love bamboo!'],zebra:['斑马最爱吃青草！','Zebras love grass!'],rabbit:['兔子吃胡萝卜，也吃青草！','Rabbits eat carrots and grass!'],fox:['狐狸吃肉，也吃水果！','Foxes eat meat and fruit!'],hippo:['河马吃青草和水果！','Hippos eat grass and fruit!'],bear:['熊爱吃鱼，也爱吃蜂蜜！','Bears love fish and honey!'],cow:['牛最爱吃青草！','Cows love grass!'],rex:['霸王龙是吃肉的恐龙！','T-rex was a meat eater!'],rapt:['迅猛龙是吃肉的恐龙！','Raptors were meat eaters!'],trike:['三角龙吃草和树叶！','Triceratops ate plants!'],stego:['剑龙吃树叶和青草！','Stegosaurus ate leaves and plants!'],anky:['甲龙吃矮矮的植物！','Ankylosaurus ate plants near the ground!'],sauro:['长颈龙吃高高的树叶！','Long necks ate leaves from tall trees!'],ptero:['翼龙爱吃鱼！','Pterosaurs loved fish!'],swim:['蛇颈龙爱吃鱼！','Plesiosaurs loved fish!']};
const FOOD={meat:['肉','Meat'],fish:['鱼','Fish'],grass:['青草','Grass'],leaf:['树叶','Leaves'],bamboo:['竹子','Bamboo'],carrot:['胡萝卜','Carrot'],fruit:['水果','Fruit'],honey:['蜂蜜','Honey']};
const NAMES=[['豆豆','Bean'],['星星','Star'],['糖糖','Candy'],['球球','Ball'],['泡泡','Bubbles'],['团团','Puff'],['可可','Coco'],['圆圆','Dot'],['跳跳','Hoppy'],['闪闪','Sparkle'],['布丁','Pudding'],['饼干','Cookie'],['小雨','Rainy'],['小雪','Snowy'],['阳阳','Sunny'],['果果','Berry'],['毛毛','Fluffy'],['花花','Blossom'],['嘟嘟','Toot'],['皮皮','Pip'],['贝贝','Shelly'],['麦麦','Oaty'],['奇奇','Chip'],['乐乐','Happy']];
const LV=[0,8,22,42,70,100];                         /* love needed for each of the five hearts */
const st=()=>{const x=S.pt||(S.pt={});x.pets=x.pets||[];x.plots=x.plots||[];while(x.plots.length<6)x.plots.push([]);x.n=x.n||0;return x};
const isDino=t=>!!D.DN[t],key=(t,p)=>p+'_'+t;
const info=o=>{const a=AN[key(o.t,o.p)];if(a)return{zh:a[0],en:a[1],fz:a[2],fe:a[3]};const d=D.DN[o.t];return{zh:d[0],en:d[1],fz:FACT[o.t][0],fe:FACT[o.t][1]}};
const find=(t,p)=>st().pets.find(o=>o.t===t&&o.p===p);
/* keep a new friend; a second one of the same kind comes along as its little brother or sister */
function add(t,p,boss){const x=st(),o=find(t,p);if(o){o.n=Math.min(2,(o.n||1)+1);if(boss)o.b=1;return{o,first:false}}const c=[0,0,0,0,0,0];for(const q of x.pets)if(q.out)c[q.home]++;const built=x.plots.map((l,i)=>l.length?i:-1).filter(i=>i>=0),L=built.length?built:[0];let home=L[0];for(const i of L)if(c[i]<c[home])home=i;const n={t,p,n:1,nm:x.n++%NAMES.length,lv:0,home,out:x.pets.filter(q=>q.out).length<10?1:0,b:boss?1:0,w:1};x.pets.push(n);return{o:n,first:true}}
const level=o=>{let l=0;while(l<5&&(o.lv||0)>=LV[l+1])l++;return l};
const model=o=>isDino(o.t)?GM.dino(o.t,D.PT[o.p].look,(ORDER.indexOf(o.p)*13+o.t.length*5)%97,!!o.b):GM.animal(o.t,o.p);
window.PT={WILD,AN,EAT,FACT,FOOD,NAMES,LV,st,isDino,key,info,find,add,level,model};
})();
