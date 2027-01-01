/* Pet planet: toy blocks, decorations, food models and building plans. */
(()=>{'use strict';
const {V,M,MB,Rig,rng,hex:H,mix,TAU}=window.G3,PR=window.G3M.PR,PI=Math.PI;
/* ---------- what blocks are made of: p = pattern number in the shader ---------- */
const MAT={
 wood:{zh:'木头',en:'Wood',c:'#cf8f52',r:.8,p:1},brick:{zh:'红砖',en:'Brick',c:'#d8573f',r:.85,p:2},stone:{zh:'石头',en:'Stone',c:'#b4b8c4',r:.9,p:3},
 ice:{zh:'冰块',en:'Ice',c:'#9fdcff',r:.12,p:4},glass:{zh:'玻璃',en:'Glass',c:'#c4f0ff',r:.05,p:0,gl:1},gold:{zh:'金子',en:'Gold',c:'#ffca3a',r:.24,k:.85,p:0},
 cloud:{zh:'云朵',en:'Cloud',c:'#ffffff',r:1,p:7},leaf:{zh:'树叶',en:'Leaves',c:'#63c04a',r:.9,p:8},candy:{zh:'糖果',en:'Candy',c:'#ff6fa8',r:.2,p:9},
 crystal:{zh:'水晶',en:'Crystal',c:'#a46bff',r:.1,p:10},lava:{zh:'岩浆石',en:'Lava rock',c:'#5b4658',r:.85,p:11},cheese:{zh:'奶酪',en:'Cheese',c:'#ffd84a',r:.55,p:12}};
const MK=Object.keys(MAT);
/* ---------- shapes: w wide, d deep, h high; b = boxes you bump into (from the middle of the base) ---------- */
const arc=(w,h,n,top)=>{const P=[];for(let i=0;i<=n;i++){const a=i/n*PI;P.push([Math.cos(a)*w/2,Math.sin(a)*h])}return P};
const full=(w,h,d,k=1)=>[[-w/2*k,0,-d/2*k,w/2*k,h,d/2*k]];
/* an outline pushed into a solid, with its own flat sides */
function prism(m,P,d){const n=P.length;for(const s of[1,-1]){const o=m.count;for(const p of P)m.v([p[0],p[1],s*d/2],[0,0,s]);for(let i=1;i<n-1;i++)s>0?m.tri(o,o+i,o+i+1):m.tri(o,o+i+1,o+i)}for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],N=V.norm([b[1]-a[1],a[0]-b[0],0]),o=m.count;m.v([a[0],a[1],d/2],N);m.v([a[0],a[1],-d/2],N);m.v([b[0],b[1],-d/2],N);m.v([b[0],b[1],d/2],N);m.quad(o,o+1,o+2,o+3)}}
const E=.985;
const SH={
 cube:{zh:'正方体',en:'Cube',w:1,d:1,h:1,f:m=>{m.at(0,.5,0);m.box(E,E,E,.07)}},
 bar:{zh:'长方体',en:'Long block',w:2,d:1,h:1,f:m=>{m.at(0,.5,0);m.box(2*E,E,E,.07)}},
 tall:{zh:'高柱子',en:'Tall block',w:1,d:1,h:2,f:m=>{m.at(0,1,0);m.box(E,2*E,E,.07)}},
 tile:{zh:'方板',en:'Square plate',w:2,d:2,h:.5,f:m=>{m.at(0,.25,0);m.box(2*E,.5*E,2*E,.06)}},
 plank:{zh:'长板',en:'Plank',w:4,d:1,h:.5,f:m=>{m.at(0,.25,0);m.box(4*E,.5*E,E,.06)}},
 roof:{zh:'三角形',en:'Triangle',w:2,d:1,h:1,f:m=>{m.at();prism(m,[[-1,0],[1,0],[.06,.97],[-.06,.97]],E)},b:[[-.8,0,-.48,.8,.5,.48],[-.35,.5,-.48,.35,1,.48]]},
 bigroof:{zh:'大屋顶',en:'Big roof',w:4,d:2,h:2,f:m=>{m.at();prism(m,[[-2.15,0],[2.15,0],[2.15,.12],[.1,1.97],[-.1,1.97],[-2.15,.12]],2*E)},b:[[-1.7,0,-1,1.7,.9,1],[-.8,.9,-1,.8,1.9,1]]},
 pyr:{zh:'金字塔',en:'Pyramid',w:2,d:2,h:1.5,f:m=>{const a=.98,h=1.48;for(let i=0;i<4;i++){const c=i*PI/2,X=(x,z)=>[x*Math.cos(c)+z*Math.sin(c),-x*Math.sin(c)+z*Math.cos(c)],p=X(-a,a),q=X(a,a),n=X(0,h),N=V.norm([n[0],a,n[1]]),o=m.count;m.at();m.v([p[0],0,p[1]],N);m.v([q[0],0,q[1]],N);m.v([0,h,0],N);m.tri(o,o+1,o+2)}},b:[[-.8,0,-.8,.8,.5,.8],[-.5,.5,-.5,.5,1,.5]]},
 half:{zh:'半圆',en:'Half circle',w:2,d:1,h:1,f:m=>{m.at();prism(m,arc(2*E,E,16),E)},b:[[-.9,0,-.48,.9,.6,.48],[-.5,.6,-.48,.5,1,.48]]},
 dome:{zh:'半圆球',en:'Dome',w:2,d:2,h:1,f:m=>{m.at();m.ball(.985,24,9,0,PI/2)},b:[[-.8,0,-.8,.8,.5,.8],[-.5,.5,-.5,.5,1,.5]]},
 bigdome:{zh:'大圆顶',en:'Big dome',w:4,d:4,h:2,f:m=>{m.at();m.ball(2.06,32,12,0,PI/2);m.at(0,.0,0);m.lathe([[1.9,0],[2.16,0],[2.16,.16],[2.0,.2]],32)},b:[[-1.7,0,-1.7,1.7,.9,1.7],[-1,.9,-1,1,2,1]]},
 cyl:{zh:'圆柱体',en:'Cylinder',w:2,d:2,h:1,f:m=>{m.at();m.cyl(.985,.985,E,26)},b:full(2,1,2,.88)},
 post:{zh:'小圆柱',en:'Little cylinder',w:1,d:1,h:1,f:m=>{m.at();m.cyl(.48,.48,E,18)},b:full(1,1,1,.86)},
 cone:{zh:'圆锥',en:'Cone',w:2,d:2,h:2,f:m=>{m.at();m.lathe([[0,0],[1.02,0],[1.06,.06],[1.0,.16],[.06,1.93],[0,1.97]],24)},b:[[-.75,0,-.75,.75,.8,.75],[-.35,.8,-.35,.35,1.8,.35]]},
 orb:{zh:'圆球',en:'Ball',w:1,d:1,h:1,f:m=>{m.at(0,.49,0);m.ball(.49,20,14)},b:full(1,1,1,.8)},
 arch:{zh:'拱门',en:'Arch',w:3,d:1,h:2,f:m=>{m.at();const r=.92,y=.62,P=[];for(const s of[1]){const O=[[1.49,0],[1.49,1.97],[-1.49,1.97],[-1.49,0],[-r,0],[-r,y]];for(let i=1;i<14;i++){const a=PI-i/14*PI;O.push([Math.cos(a)*r,y+Math.sin(a)*r])}O.push([r,y],[r,0]);P.push(...O)}
   const d=E/2;for(const s of[1,-1]){const q=(a,b,c,e)=>{const o=m.count;for(const p of[a,b,c,e])m.v([p[0],p[1],s*d],[0,0,s]);s>0?m.quad(o,o+1,o+2,o+3):m.quad(o,o+3,o+2,o+1)};q([r,0],[1.49,0],[1.49,y],[r,y]);q([-1.49,0],[-r,0],[-r,y],[-1.49,y]);const n=16,X=i=>{const a=i/n*PI;return[Math.cos(a)*r,y+Math.sin(a)*r]},Y=i=>{const t=i/n;if(t<.25)return[1.49,mix(y,1.97,t*4)];if(t>.75)return[-1.49,mix(1.97,y,(t-.75)*4)];return[mix(1.49,-1.49,(t-.25)*2),1.97]};for(let i=0;i<n;i++)q(X(i),Y(i),Y(i+1),X(i+1))}
   for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],N=V.norm([b[1]-a[1],a[0]-b[0],0]),o=m.count;m.v([a[0],a[1],d],N);m.v([a[0],a[1],-d],N);m.v([b[0],b[1],-d],N);m.v([b[0],b[1],d],N);m.quad(o,o+1,o+2,o+3)}},b:[[-1.5,0,-.5,-.95,2,.5],[.95,0,-.5,1.5,2,.5],[-.95,1.5,-.5,.95,2,.5]]},
 ramp:{zh:'滑坡',en:'Ramp',w:2,d:1,h:1,f:m=>{m.at();prism(m,[[-.99,0],[.99,0],[.99,.97],[.9,.985],[-.99,.05]],E)},b:[[-1,0,-.48,-.5,.25,.48],[-.5,0,-.48,0,.5,.48],[0,0,-.48,.5,.75,.48],[.5,0,-.48,1,1,.48]]},
 win:{zh:'窗户',en:'Window',w:2,d:1,h:1,f:m=>{const t=.16;m.at(0,t/2,0);m.box(1.97,t,E,.04);m.at(0,1-t/2,0);m.box(1.97,t,E,.04);for(const s of[1,-1]){m.at(s*(.985-t/2),.5,0);m.box(t,.7,E,.04)}m.at(0,.5,0);m.box(.09,.7,.3,.02);m.box(1.7,.09,.3,.02);const k={...m.st};m.set({c:'#9fe4ff',r:.06,k:0,x:0,g:.12});m.box(1.7,.72,.06,.01);m.set(k)}},
 fence:{zh:'栅栏',en:'Fence',w:2,d:1,h:1,f:m=>{for(let i=0;i<4;i++){m.at(-.75+i*.5,.42,0);m.box(.24,.84,.13,.03);m.at(-.75+i*.5,.84,0,0,PI/4,0,.75,1,.42);m.cone(.16,.14,4)}for(const y of[.26,.6]){m.at(0,y,-.02);m.box(2,.12,.09,.02)}},b:[[-1,0,-.14,1,.9,.14]]}};
const SK_=Object.keys(SH);
/* ---------- decorations ---------- */
const s_=(m,o)=>m.set({g:0,r:.6,k:0,x:0,...o});
const puff=(m,c,L)=>{for(const[x,y,z,r]of L){s_(m,{c:V.sc(H(c),.86+.1*((x*7+y*5)%1+1)),r:.95});m.at(x,y,z);m.ball(r,12,8)}};
const addP=(m,o,s,y=0)=>{m.at(0,y,0,0,0,0,s);m.add(o)};
const DC={
 bowl:{zh:'饭碗',en:'Food bowl',w:1,d:1,h:.5,use:'eat',f:m=>{s_(m,{c:'#ff6b5b',r:.3});m.at();m.lathe([[0,.02],[.4,0],[.44,.06],[.4,.3],[.35,.32],[.3,.26],[.26,.14],[0,.12]],22);const R=rng(4);for(let i=0;i<14;i++){s_(m,{c:['#b9742f','#d99a55','#8a5a2a'][i%3]});const a=i*2.4,q=.065*Math.sqrt(i);m.at(Math.cos(a)*q,.22+.04*R(),Math.sin(a)*q);m.ball(.07,7,5)}s_(m,{c:'#ffffff'});for(let i=0;i<5;i++){const a=i/5*TAU;m.at(Math.cos(a)*.415,.17,Math.sin(a)*.415);m.ball(.045,7,5)}},b:[[-.32,0,-.32,.32,.3,.32]]},
 water:{zh:'水碗',en:'Water bowl',w:1,d:1,h:.5,use:'drink',f:m=>{s_(m,{c:'#3a8ee6',r:.3});m.at();m.lathe([[0,.02],[.4,0],[.44,.06],[.4,.3],[.35,.32],[.31,.26],[0,.2]],22);s_(m,{c:'#9fe8ff',r:.03,g:.12});m.at(0,.25,0);m.cyl(.32,.32,.02,20);s_(m,{c:'#ffffff'});for(let i=0;i<5;i++){const a=i/5*TAU;m.at(Math.cos(a)*.415,.17,Math.sin(a)*.415);m.ball(.045,7,5)}},b:[[-.32,0,-.32,.32,.3,.32]]},
 pool:{zh:'游泳池',en:'Swimming pool',w:4,d:4,h:.5,use:'swim',f:m=>{const n=32;s_(m,{c:'#ffffff',r:.35});for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU;}for(let k=0;k<8;k++){s_(m,{c:k%2?'#ff7fb0':'#fff6fa',r:.3});const P=[];for(let i=0;i<=4;i++){const a=(k+i/4)/8*TAU;P.push([Math.cos(a)*1.72,.2,Math.sin(a)*1.72])}m.at();m.tube(P,[.24],9)}s_(m,{c:'#4fc8f2',r:.04,g:.12});m.at(0,.06,0);m.cyl(1.66,1.66,.14,30);s_(m,{c:'#ffd34d',r:.3});m.at(.7,.25,.5,.1);m.ring(.3,.11,18,8)},b:[]},
 bed:{zh:'小床',en:'Cosy bed',w:2,d:2,h:.5,use:'nap',f:m=>{s_(m,{c:'#8f7bff',r:.9});m.at(0,.16,0);m.ring(.74,.22,26,10);s_(m,{c:'#fff2c8',r:1});m.at(0,.08,0,0,0,0,1,.28,1);m.ball(.72,20,10);s_(m,{c:'#ffd34d'});for(let i=0;i<6;i++){const a=i/6*TAU;m.at(Math.cos(a)*.8,.34,Math.sin(a)*.8);m.ball(.06,8,6)}},b:[[-.7,0,-.7,.7,.2,.7]]},
 tramp:{zh:'蹦床',en:'Trampoline',w:2,d:2,h:.5,use:'bounce',f:m=>{s_(m,{c:'#3a6ee6',r:.4});m.at(0,.38,0);m.ring(.86,.1,28,8);s_(m,{c:'#26304e',r:.9});m.at(0,.34,0);m.cyl(.8,.8,.04,24);s_(m,{c:'#ffd34d',r:.8,g:.1});const P=[];for(let i=0;i<10;i++){const a=i*PI/5,q=i%2?.18:.42;P.push([Math.cos(a)*q,Math.sin(a)*q])}m.at(0,.385,0,-PI/2);m.plate(P,.02,.1);s_(m,{c:'#c9d0dd',k:.6,r:.3});for(let i=0;i<6;i++){const a=i/6*TAU;m.at(Math.cos(a)*.82,0,Math.sin(a)*.82);m.cyl(.045,.045,.36,8)}},b:[[-.75,0,-.75,.75,.4,.75]]},
 ball:{zh:'皮球',en:'Bouncy ball',w:1,d:1,h:.5,use:'ball',dyn:1,f:m=>{for(let i=0;i<6;i++){s_(m,{c:['#ff5a4e','#ffffff','#3a8ee6','#ffffff','#ffd34d','#ffffff'][i],r:.3});m.at(0,0,0,0,i/6*TAU,0);m.grid(4,10,(u,v)=>{const a=u*TAU/6,t=v*PI,n=[Math.cos(a)*Math.sin(t),Math.cos(t),-Math.sin(a)*Math.sin(t)];return[V.sc(n,.3),n]},true)}},b:[]},
 tree:{zh:'大树',en:'Tree',w:1,d:1,h:3,f:m=>addP(m,PR.tree(3),.78),b:[[-.18,0,-.18,.18,2.4,.18]]},
 pink:{zh:'粉色树',en:'Pink tree',w:1,d:1,h:3,f:m=>addP(m,PR.tree(8,'#ff8fbe','#ffd0e4'),.74),b:[[-.18,0,-.18,.18,2.4,.18]]},
 palm:{zh:'椰子树',en:'Palm tree',w:1,d:1,h:3,f:m=>addP(m,PR.palm(2),.85),b:[[-.16,0,-.16,.16,2.4,.16]]},
 flower:{zh:'花朵',en:'Flowers',w:1,d:1,h:.5,f:m=>{for(const[x,z,c,h]of[[0,0,'#ff5a7a',.5],[.26,.16,'#ffb52e',.38],[-.24,.2,'#9a6bff',.42],[-.1,-.27,'#ff8ac8',.36],[.22,-.2,'#58b8ff',.44]]){s_(m,{c:'#4f9a3a'});m.at(x,0,z);m.cyl(.025,.018,h,5);s_(m,{c});for(let i=0;i<6;i++){const a=i*TAU/6;m.at(x+Math.cos(a)*.085,h,z+Math.sin(a)*.085,0,-a,.25,.08,.03,.06);m.ball(1,6,3)}s_(m,{c:'#ffe27a',g:.15});m.at(x,h+.02,z);m.ball(.05,8,6)}for(let i=0;i<6;i++){s_(m,{c:'#6cbf4a'});const a=i*1.05;m.at(Math.cos(a)*.15,.06,Math.sin(a)*.15,0,-a,.5,.16,.02,.05);m.ball(1,6,4)}},b:[]},
 bush:{zh:'草丛',en:'Bush',w:1,d:1,h:.5,f:m=>{puff(m,'#5fb848',[[0,.26,0,.32],[.24,.18,.1,.22],[-.24,.19,.06,.23],[.05,.17,-.24,.22],[-.06,.18,.25,.2]]);for(let i=0;i<7;i++){s_(m,{c:i%2?'#ff5a5a':'#ffd34d',r:.3});const a=i*2.4;m.at(Math.cos(a)*.27,.3+.1*Math.sin(i*3),Math.sin(a)*.27);m.ball(.05,7,5)}},b:[]},
 mush:{zh:'蘑菇',en:'Mushroom',w:1,d:1,h:1,f:m=>{for(const[x,z,s,c]of[[0,0,1,'#ff5a5a'],[.3,.2,.5,'#b46bff'],[-.28,.24,.42,'#ffb52e']]){s_(m,{c:'#fff4e0',r:.8});m.at(x,0,z);m.cyl(.13*s,.1*s,.5*s,12);s_(m,{c,r:.35});m.at(x,.42*s,z,0,0,0,1,.8,1);m.ball(.42*s,18,8,0,PI*.55);s_(m,{c:'#ffffff'});for(let i=0;i<6;i++){const a=i*2.4,t=.35+.16*i/2;m.at(x+Math.cos(a)*Math.sin(t)*.41*s,.42*s+Math.cos(t)*.335*s,z+Math.sin(a)*Math.sin(t)*.41*s);m.ball(.055*s,7,5)}}},b:[[-.2,0,-.2,.2,.8,.2]]},
 cactus:{zh:'仙人掌',en:'Cactus',w:1,d:1,h:1.5,f:m=>{s_(m,{c:'#57b06a',r:.8});m.at();m.tube([[0,0,0],[0,.5,0],[0,1,0],[0,1.28,0],[0,1.36,0]],[.2,.22,.22,.17,.02],12);m.tube([[.15,.55,0],[.42,.56,0],[.46,.75,0],[.46,.98,0],[.46,1.04,0]],[.1,.11,.11,.09,.01],9);m.tube([[-.15,.4,0],[-.4,.42,0],[-.44,.6,0],[-.44,.78,0],[-.44,.84,0]],[.09,.1,.1,.08,.01],9);s_(m,{c:'#ff7fb0'});for(let i=0;i<5;i++){const a=i/5*TAU;m.at(Math.cos(a)*.08,1.4,Math.sin(a)*.08);m.ball(.07,7,5)}},b:[[-.22,0,-.22,.22,1.3,.22]]},
 lamp:{zh:'星星灯',en:'Star lamp',w:1,d:1,h:2,f:m=>{s_(m,{c:'#5a6390',k:.3,r:.4});m.at();m.cyl(.2,.16,.14,14);m.cyl(.055,.045,1.5,10);s_(m,{c:'#ffe27a',g:1,r:.4});const P=[];for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?.17:.38;P.push([Math.cos(a)*q,Math.sin(a)*q])}m.at(0,1.78,0);m.plate(P,.18,.2)},b:[[-.14,0,-.14,.14,1.6,.14]],li:1.78},
 umbrella:{zh:'太阳伞',en:'Sunshade',w:2,d:2,h:2,f:m=>{s_(m,{c:'#ffffff',r:.4});m.at();m.cyl(.05,.05,1.9,8);for(let k=0;k<8;k++){s_(m,{c:k%2?'#ff6b5b':'#fff6ea',r:.7});m.at(0,1.35,0,0,k/8*TAU,0);for(const s of[1,-1])m.grid(3,4,(u,v)=>{const a=u*TAU/8,q=v*1.15,y=.62*(1-v*v);return[[Math.cos(a)*q,y-(s<0?.02:0),-Math.sin(a)*q],V.norm([Math.cos(a)*v*s,s,-Math.sin(a)*v*s])]},s>0)}s_(m,{c:'#ffd34d'});m.at(0,1.99,0);m.ball(.08,10,8)},b:[[-.1,0,-.1,.1,1.9,.1]]},
 star:{zh:'金星星',en:'Gold star',w:1,d:1,h:1.5,f:m=>{s_(m,{c:'#b9a5e8',r:.6});m.at();m.cyl(.42,.34,.3,16);s_(m,{c:'#ffca3a',k:.8,r:.22});const P=[];for(let i=0;i<10;i++){const a=i*PI/5+PI/2,q=i%2?.24:.54;P.push([Math.cos(a)*q,Math.sin(a)*q])}m.at(0,.82,0);m.plate(P,.24,.25)},b:[[-.3,0,-.3,.3,1.2,.3]]}};
const DK=Object.keys(DC);
/* plans: [shape, material, x, z, turns]; heights work themselves out as the pieces stack up */
const box=(mt,wn)=>[['bar',mt,3,1],['bar',mt,5,1],['bar',mt,7,1],['bar',mt,3,2,1],['bar',mt,8,2,1],['cube',mt,3,4],['arch',mt,4,4],['bar',mt,7,4],['bar',mt,3,1],['win',wn||mt,5,1],['bar',mt,7,1],['win',wn||mt,3,2,1],['win',wn||mt,8,2,1],['cube',mt,3,4],['win',wn||mt,7,4]];
const lid=(a,b)=>[...[3,5,7].flatMap(x=>[['tile',a,x,1],['tile',a,x,3]]),...[3,5,7].map(x=>['bigroof',b,x,1,1])];
const TP={
 cabin:{zh:'木头小屋',en:'Wood cabin',L:[...box('wood'),...lid('wood','brick')]},
 igloo:{zh:'冰雪小屋',en:'Ice house',L:[['bar','ice',4,1],['bar','ice',6,1],['bar','ice',4,2,1],['bar','ice',7,2,1],['arch','ice',4,4],['cube','ice',7,4],['bar','ice',4,1],['bar','ice',6,1],['bar','ice',4,2,1],['bar','ice',7,2,1],['cube','ice',7,4],['bigdome','ice',4,1]]},
 candy:{zh:'糖果屋',en:'Candy house',L:[...box('cheese','candy'),...lid('candy','candy'),['orb','gold',5,2],['orb','crystal',6,2]]},
 castle:{zh:'城堡',en:'Castle',L:[['cyl','stone',2,1],['cyl','stone',8,1],['cyl','stone',2,5],['cyl','stone',8,5],['bar','stone',4,1],['bar','stone',6,1],['bar','stone',2,3,1],['bar','stone',9,3,1],['arch','stone',4,5],['cube','stone',7,5],['cyl','stone',2,1],['cyl','stone',8,1],['cyl','stone',2,5],['cyl','stone',8,5],['bar','stone',4,1],['bar','stone',6,1],['bar','stone',2,3,1],['bar','stone',9,3,1],['cube','stone',7,5],['cyl','stone',2,1],['cyl','stone',8,1],['cyl','stone',2,5],['cyl','stone',8,5],['plank','gold',4,5],['cone','candy',2,1],['cone','candy',8,1],['cone','candy',2,5],['cone','candy',8,5]]},
 glass:{zh:'玻璃花房',en:'Glass house',L:[...box('glass'),...lid('glass','glass'),['flower','',4,2],['flower','',7,2]]},
 cave:{zh:'恐龙山洞',en:'Dino cave',L:[...[1,2,3,4].map(z=>['arch','lava',4,z]),...[1,3].map(z=>['cube','stone',3,z]),...[1,3].map(z=>['cube','stone',7,z]),['dome','leaf',4,1],['dome','leaf',4,3],['dome','leaf',5,1],['cactus','',8,2],['bush','',3,4],['bush','',7,4]].filter(a=>!(a[0]==='dome'&&a[2]===5))},
 rocket:{zh:'火箭塔',en:'Rocket tower',L:[['cyl','gold',5,2],['ramp','candy',3,2,0],['ramp','candy',7,2,2],['ramp','candy',5,0,3],['ramp','candy',5,4,1],['cyl','cloud',5,2],['cyl','cloud',5,2],['cyl','crystal',5,2],['cyl','cloud',5,2],['cone','candy',5,2]]},
 pyramid:{zh:'大金字塔',en:'Great pyramid',L:[...[3,5,7].flatMap(x=>[0,2,4].map(z=>['tile','cheese',x,z])),...[4,6].flatMap(x=>[1,3].map(z=>['tile','cheese',x,z])),['pyr','gold',5,2]]},
 yard:{zh:'小院子',en:'Little yard',L:[...[1,3,5,7,9].map(x=>['fence','wood',x,0]),...[1,3,5,7].flatMap(z=>[['fence','wood',1,z,1],['fence','wood',10,z,1]]),['fence','wood',1,9],['fence','wood',3,9],['fence','wood',7,9],['fence','wood',9,9],['pool','',6,5],['bowl','',2,6],['water','',3,6],['flower','',2,8],['flower','',4,8],['lamp','',2,2],['pink','',9,2]]},
 park:{zh:'游乐场',en:'Playground',L:[['tramp','',3,2],['tramp','',7,2],['ball','',5,4],['bed','',2,6],['umbrella','',5,6],['bed','',8,6],['bowl','',4,9],['water','',7,9],['tree','',5,0],['palm','',1,4],['palm','',10,4],['mush','',3,8],['star','',5,2],['flower','',8,8]]}};
/* ---------- food he can hold out ---------- */
const FD={
 meat:m=>{s_(m,{c:'#b5523a',r:.5});m.at(0,0,0,0,0,.5,1,.8,.8);m.ball(.24,18,12);s_(m,{c:'#fff4e0',r:.5});m.at(0,0,0,0,0,.5);m.tube([[.2,0,0],[.48,0,0]],[.05,.045],8);m.at(.42,.2,0);m.ball(.07,8,6);m.at(.38,.28,0);m.ball(.07,8,6)},
 fish:m=>{s_(m,{c:'#5aa8e8',r:.25});m.at(0,0,0,0,0,0,1.5,.8,.45);m.ball(.2,18,12);m.at(-.36,0,0,0,0,PI/2);m.at();m.plate([[-.26,0],[-.5,.18],[-.44,0],[-.5,-.18]].reverse(),.05,.2);s_(m,{c:'#ffb52e'});m.at(0,.14,0);m.plate([[-.12,0],[.1,0],[-.06,.12]],.03,.2);s_(m,{c:'#ffffff'});for(const s of[1,-1]){m.at(.17,.04,s*.07);m.ball(.035,8,6)}s_(m,{c:'#111122'});for(const s of[1,-1]){m.at(.185,.04,s*.09);m.ball(.02,8,6)}},
 grass:m=>{for(let i=0;i<16;i++){const a=i*2.4,q=.03*Math.sqrt(i);s_(m,{c:i%3?'#6cc044':'#a4dd66',r:.8});m.at(Math.cos(a)*q,-.24,Math.sin(a)*q,Math.sin(a)*.3,0,-Math.cos(a)*.3);m.cone(.03,.46+.05*(i%4),5,.05)}s_(m,{c:'#ffb52e'});m.at(0,-.08,0);m.ring(.1,.03,14,6)},
 leaf:m=>{for(const[x,y,a]of[[0,.1,0],[.16,-.02,-.9],[-.16,-.02,.9]]){s_(m,{c:'#4fae3a',r:.6});m.at(x,y,0,0,0,a,.11,.22,.03);m.ball(1,12,8);s_(m,{c:'#a8e07a'});m.at(x,y,.02,0,0,a,.012,.19,.02);m.ball(1,6,5)}s_(m,{c:'#8a6a44'});m.at();m.tube([[0,0,0],[0,-.3,0]],[.022,.028],7)},
 bamboo:m=>{for(const[x,r]of[[-.1,.1],[.08,-.14]]){for(let i=0;i<3;i++){s_(m,{c:i%2?'#8fd04a':'#7ac043',r:.4});m.at(x+i*.2*-Math.sin(r),-.3+i*.21,0,0,0,r);m.cyl(.055,.055,.2,12);s_(m,{c:'#5a9a34'});m.ring(.055,.014,12,5)}}for(const[x,y,a]of[[.16,.24,-1],[-.26,.22,1],[.02,.34,-.3]]){s_(m,{c:'#5fb83a'});m.at(x,y,0,0,0,a,.045,.16,.015);m.ball(1,8,6)}},
 carrot:m=>{s_(m,{c:'#ff8a2a',r:.5});m.at(0,.1,0,0,0,PI-.3);m.lathe([[0,0],[.12,.02],[.13,.08],[.08,.3],[.02,.46],[0,.48]],14);for(let i=0;i<5;i++){s_(m,{c:'#5fb83a'});m.at(0,.1,0,0,0,(i-2)*.3-.25);m.cone(.035,.26,6)}},
 fruit:m=>{s_(m,{c:'#ff4a4a',r:.25});m.at(-.08,-.04,0);m.ball(.19,18,12);s_(m,{c:'#7a5334'});m.at(-.08,.13,0);m.cyl(.015,.015,.1,6);s_(m,{c:'#6cc044'});m.at(-.01,.2,0,0,0,-.9,.04,.09,.02);m.ball(1,8,6);s_(m,{c:'#ffd84a',r:.4});m.at();m.tube([[.02,-.2,.12],[.18,-.17,.14],[.31,-.05,.12],[.36,.1,.08]],[.03,.07,.07,.025],9)},
 honey:m=>{s_(m,{c:'#ffb52e',r:.15,g:.12});m.at(0,-.24,0);m.lathe([[0,0],[.16,.01],[.21,.1],[.2,.26],[.15,.34],[.15,.38],[0,.38]],20);s_(m,{c:'#fff4e0',r:.6});m.at(0,.13,0);m.cyl(.175,.175,.08,18);s_(m,{c:'#8a5a2a'});m.at(0,-.08,.205);m.box(.18,.12,.02,.01)}};
const item=id=>SH[id]||DC[id];
/* a finished piece, kept so that it is only made once */
const KEEP={};
function piece(id,mat){const k=id+'|'+(DC[id]?'':mat);if(KEEP[k])return KEEP[k];const m=new MB;if(SH[id]){const a=MAT[mat]||MAT.wood;m.set({c:a.c,r:a.r,k:a.k||0,g:0,x:a.p/20});SH[id].f(m)}else{DC[id].f(m);for(let i=0;i<m.count;i++)m.m[i*4+3]=0}return KEEP[k]=m}
window.PTB={MAT,MK,SH,SHK:SK_,DC,DK,TP,TK:Object.keys(TP),FD,item,piece};
})();
