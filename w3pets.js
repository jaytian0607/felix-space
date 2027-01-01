/* Felix space 3D: twenty friendly space animals. Each one is an animal he knows, changed by the planet it lives on.
   They use the same bones as the four legged dinosaurs, so they walk, look round and eat the same way. */
(()=>{'use strict';
const {V,M,MB,sculpt,noise3,rng,hex:H,clamp,mix,sstep,TAU}=window.G3,GM=window.G3M,{eye,mx}=GM._k,PI=Math.PI,SK=GM._k.SK;
/* shape of each animal: h leg height, l half length, w half width, t half thickness, hd head place, s head size, n neck, g leg radius */
const SH={
 tiger:{h:.72,l:.66,w:.37,t:.35,hd:[0,1.16,.86],s:1.22,n:.25,g:.135,tail:[1.15,.075,.07,.5],mz:[.19,.14,.17],ear:'round',pat:'tiger'},
 lion:{h:.74,l:.64,w:.38,t:.36,hd:[0,1.2,.86],s:1.2,n:.26,g:.135,tail:[1.1,.06,.05,.45],mz:[.19,.15,.18],ear:'round',pat:'plain',mane:1,tuft:1},
 elephant:{h:.86,l:.72,w:.5,t:.5,hd:[0,1.38,.92],s:1.42,n:.33,g:.2,tail:[.6,.05,.03,.1],mz:[.1,.1,.1],ear:'big',pat:'plain',trunk:1,toe:1},
 giraffe:{h:1.2,l:.58,w:.34,t:.36,hd:[0,2.66,1.1],s:.98,n:.19,g:.11,tail:[.7,.05,.03,-.1],mz:[.17,.15,.25],ear:'side',pat:'cells',osc:1,long:1,tuft:1,hoof:1},
 panda:{h:.62,l:.6,w:.46,t:.45,hd:[0,1.18,.72],s:1.4,n:.3,g:.18,tail:[.22,.12,.1,.1],mz:[.17,.12,.13],ear:'round',pat:'panda'},
 zebra:{h:.96,l:.62,w:.34,t:.34,hd:[0,1.68,1.0],s:1.02,n:.21,g:.105,tail:[.8,.05,.035,-.1],mz:[.17,.15,.27],ear:'up',pat:'zebra',crest:1,tuft:1,hoof:1},
 rabbit:{h:.5,l:.48,w:.34,t:.36,hd:[0,1.04,.56],s:1.24,n:.24,g:.115,tail:[.16,.13,.12,.3],mz:[.15,.11,.11],ear:'long',pat:'plain',hop:1},
 fox:{h:.62,l:.56,w:.28,t:.28,hd:[0,1.06,.78],s:1.14,n:.2,g:.095,tail:[1.15,.17,.05,.35],mz:[.11,.1,.24],ear:'point',pat:'fox',bush:1},
 hippo:{h:.62,l:.78,w:.54,t:.5,hd:[0,.98,1.02],s:1.3,n:.36,g:.2,tail:[.35,.06,.04,0],mz:[.27,.2,.26],ear:'small',pat:'plain',wide:1,toe:1},
 bear:{h:.7,l:.68,w:.46,t:.46,hd:[0,1.16,.9],s:1.28,n:.32,g:.19,tail:[.2,.11,.09,.1],mz:[.17,.13,.18],ear:'round',pat:'plain'},
 cow:{h:.82,l:.7,w:.42,t:.42,hd:[0,1.3,.98],s:1.2,n:.27,g:.13,tail:[.95,.05,.03,-.1],mz:[.21,.15,.19],ear:'side',pat:'spots',horn:1,tuft:1,hoof:1}};
/* looks: a coat, b belly and face, c markings, d mane, horns and hooves, e eye, i ear and nose, st surface, x extras */
const LK={
 tiger:{mercury:{a:'#aebbd0',b:'#f6f8fc',c:'#33415f',d:'#f0b23a',e:'#ffb52e',i:'#ff9a8a',st:'metal',x:['ant']},jupiter:{a:'#ffab42',b:'#fff3dc',c:'#7a2a1a',d:'#ffe23a',e:'#58c8ff',i:'#ff8a7a',st:'glow',x:['bolt']}},
 zebra:{mercury:{a:'#f2cf86',b:'#fff0cc',c:'#4b3570',d:'#4b3570',e:'#ff9a3a',i:'#c98a9a',st:'metal',x:['ant']},saturn:{a:'#fff6de',b:'#ffffff',c:'#b0803a',d:'#e0a83a',e:'#8f6ae0',i:'#e0a0a0',st:'',x:['ring']}},
 lion:{venus:{a:'#e89240',b:'#ffe0a4',c:'#7a2a12',d:'#ff4f1a',e:'#ffe14a',i:'#8a3020',st:'lava',x:[]},neptune:{a:'#86aeff',b:'#eaf2ff',c:'#2a4fd0',d:'#2f58e0',e:'#ffd84a',i:'#5a6ad0',st:'ice',x:['horn']}},
 hippo:{venus:{a:'#a5504c',b:'#ffb894',c:'#5c201c',d:'#ffe0c0',e:'#ffe14a',i:'#ff8a70',st:'lava',x:[]},uranus:{a:'#62cdd6',b:'#eaffff',c:'#2f8fa6',d:'#ffffff',e:'#ff9a5a',i:'#ffa8d0',st:'ice',x:['bub']}},
 panda:{earth:{a:'#fbfaf2',b:'#ffffff',c:'#262b40',d:'#6fc04a',e:'#7ad04a',i:'#2a2434',st:'',x:['sprout']},uranus:{a:'#eaffff',b:'#ffffff',c:'#1f7fa8',d:'#bff8ff',e:'#ffb52e',i:'#1c4a66',st:'ice',x:['ant']}},
 elephant:{earth:{a:'#86b8a4',b:'#d8f0dc',c:'#4f8a72',d:'#fff8e6',e:'#ffb52e',i:'#ffb4c0',st:'',x:['flower']},jupiter:{a:'#f2cfa6',b:'#fff2de',c:'#bb6f42',d:'#fff8ea',e:'#58a8ff',i:'#ffb088',st:'band',x:['cloud']}},
 rabbit:{moon:{a:'#eceffb',b:'#ffffff',c:'#b9c2e6',d:'#ffe27a',e:'#ff7aa8',i:'#ffb8d2',st:'',x:['moon']},neptune:{a:'#ab94ff',b:'#f0e8ff',c:'#6a50d8',d:'#9ff0ff',e:'#58e0ff',i:'#ffc4f0',st:'ice',x:['gem']}},
 cow:{moon:{a:'#fdfcff',b:'#ffffff',c:'#7f86cc',d:'#ffd95a',e:'#8fa4ff',i:'#ffb8c8',st:'',x:[]}},
 fox:{mars:{a:'#ff7431',b:'#fff2e4',c:'#5a2218',d:'#ffd24a',e:'#ffd24a',i:'#3a1c18',st:'',x:['ant','two']},pluto:{a:'#dfe6f8',b:'#ffffff',c:'#c4583f',d:'#a8dcff',e:'#58c8ff',i:'#3a3048',st:'ice',x:['gem']}},
 giraffe:{mars:{a:'#ffdcae',b:'#fff2e0',c:'#c24c28',d:'#5a2a1c',e:'#8fd43a',i:'#e08a7a',st:'',x:['ant']},saturn:{a:'#fff0c4',b:'#ffffff',c:'#9a6fd0',d:'#6a4aa0',e:'#ffb52e',i:'#e0a8d0',st:'',x:['nring']}},
 bear:{pluto:{a:'#f2f5ff',b:'#ffffff',c:'#ff8ab0',d:'#a8dcff',e:'#6a8aff',i:'#33304a',st:'',x:['heart']}}};
function coat(sh,k,N,eyes){const a=H(k.a),b=H(k.b),c=H(k.c),hz=sh.hd[2]-.1*sh.s;return(p,n,col,o,bone)=>{if(o.sk<.02)return;const[x,y,z]=p,t=N.fbm(x*3,y*3,z*3,2),leg=bone>7&&bone<16,hd=bone===3||bone===4,tl=bone>4&&bone<8;let m=a,q=0;const X=Math.abs(x);
  const dn=sstep(-.15,-.65,n[1]+t*.3);
  if(sh.pat==='tiger'){const w=leg?Math.sin(y*26+t*5):hd?Math.sin((y-sh.hd[1])*24*(y>sh.hd[1]?1:.4)+X*9+t*3)*sstep(.07,.13,X+(y>sh.hd[1]+.12?.1:0)):Math.sin(z*15+t*7+X*3);q=sstep(.45,.62,w)*(1-dn)}
  else if(sh.pat==='zebra'){const w=leg?Math.sin(y*26+t*3):hd?Math.sin((z*.8-y)*26+t*3):Math.sin((z+(y-sh.h)*.45*(z>0?1:-1))*19+t*4);q=sstep(-.05,.2,w)*(1-dn*.8)}
  else if(sh.pat==='cells'){const f=3.5,A=x*f,B=y*f*.85,C=z*f;let m1=9,m2=9;const i0=Math.floor(A),j0=Math.floor(B),k0=Math.floor(C);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let l=-1;l<2;l++){const e=i0+i,g=j0+j,r=k0+l,h=Math.abs(Math.sin(e*12.9+g*78.2+r*37.7)*43758.5)%1,d=Math.hypot(A-e-h,B-g-(h*7%1),C-r-(h*13%1));if(d<m1){m2=m1;m1=d}else if(d<m2)m2=d}q=sstep(.1,.18,m2-m1)*(1-dn)*(hd?.25:1)*(leg&&y<sh.h*.45?0:1)}
  else if(sh.pat==='spots'){q=sstep(.1,.16,N(x*2.1+4,y*2.1,z*2.1))*(leg&&y<.4?0:1);if(hd&&X<.09)q=0}
  else if(sh.pat==='panda'){q=leg?1:sstep(.16,.24,z-.1-(y-sh.h)*.3)*sstep(sh.hd[1]-.06,sh.hd[1]-.16,y)*(hd?0:1)}
  else if(sh.pat==='fox')q=leg?sstep(.36,.26,y+t*.1):0;
  if(k.st==='band'&&!hd){const w=Math.sin(y*17+t*5);q=Math.max(q,sstep(.1,.5,w)*.85)}
  m=mx(a,c,q);if(sh.pat!=='panda'){m=mx(m,b,dn*(leg?.3:.9));if(hd){const f=sstep(-.02,-.14,y-sh.hd[1]+t*.1)*sstep(hz+.1,hz+.3,z);m=mx(m,b,f*(sh.trunk?0:1)*(sh.wide?.5:1))}if(sh.pat==='fox'&&hd)m=mx(m,b,sstep(.03,.09,X+.16-(y-sh.hd[1]+.2))*sstep(.04,-.04,y-sh.hd[1])*.95)}
  if(sh.bush&&tl)m=mx(m,b,sstep(-sh.l-.72,-sh.l-.84,z+t*.12));
  if(sh.pat==='panda'&&hd)for(const e of eyes){const d=Math.hypot((X-e[0])*1.05,(y-e[1]+.02)*.85,(z-e[2])*.8);m=mx(m,c,sstep(.155,.125,d))}
  m=V.sc(m,1+t*.14-.12*sstep(.5,1,n[1])*0);o.r=.72;
  if(k.st==='metal'){o.k=.5;o.r=.36+t*.1}
  if(k.st==='lava'){const r=Math.abs(N(x*3.3+9,y*3.3,z*3.3));if(r<.04&&n[1]>-.5&&!hd){m=[1,.5,.1];o.g=.9*(1-r/.04)}}
  if(k.st==='glow'&&q>.5)o.g=0;if(k.st==='ice'){o.r=.3;m=mx(m,[1,1,1],sstep(.55,1,n[1]+t*.4)*.35)}
  for(let i=0;i<3;i++)col[i]=clamp(mix(col[i],m[i],o.sk),0,1)}}
function animal(sp,pl){const sh=SH[sp],k=LK[sp][pl],mb=new MB,c=SK,s=sh.s,HD=sh.hd,bh=sh.h,l=sh.l,w=sh.w,tl=sh.tail,N=noise3(sp.length*31+pl.length*7),nb=[0,bh+.08,l*.68],nm=V.lerp(nb,HD,.5),tz=-l*.86;
 const B=[{n:'body',at:[0,bh,0]},{n:'neck',p:'body',at:nb},{n:'neck2',p:'neck',at:nm},{n:'head',p:'neck2',at:[0,HD[1],HD[2]-.12*s]},{n:'jaw',p:'head',at:[0,HD[1]-.1*s,HD[2]+.05]},{n:'t1',p:'body',at:[0,bh+.1,tz]},{n:'t2',p:'t1',at:[0,bh+.1+tl[3]*tl[0]*.35,tz-tl[0]*.36]},{n:'t3',p:'t2',at:[0,bh+.1+tl[3]*tl[0]*.8,tz-tl[0]*.7]}],lx=w*.64;
 const LG=[['FL',1,.58],['FR',-1,.58],['BL',1,-.6],['BR',-1,-.6]];for(const[n,q,z]of LG){B.push({n:'u'+n,p:'body',at:[q*lx,bh-.06,z*l]});B.push({n:'d'+n,p:'u'+n,at:[q*lx,bh*.46,z*l+.02]})}
 const h=p=>[p[0]*s,HD[1]+p[1]*s,HD[2]+p[2]*s],mz=sh.mz,ey=h([sh.wide?.15:.145,sh.wide?.17:.07,sh.wide?.12:.215]),S=[{t:'e',a:[0,bh+.06,l*.3],r:[w*.98,sh.t,l*.66],k:.2,b:0,c},{t:'e',a:[0,bh+.05,-l*.34],r:[w,sh.t*1.02,l*.64],k:.2,b:0,c},
  {t:'c',a:nb,z:nm,r:sh.n,q:sh.n*.92,k:.16,b:1,c},{t:'c',a:nm,z:[0,HD[1]-.03,HD[2]-.1*s],r:sh.n*.92,q:sh.n*.86,k:.12,b:2,c},
  {t:'e',a:HD,r:[.3*s,.28*s,.27*s],k:.1,b:3,c},{t:'e',a:h([0,-.085,.2+mz[2]*.35]),r:[mz[0]*s,mz[1]*s,mz[2]*s],k:.1,b:3,c},{t:'e',a:h([0,-.19,.15+mz[2]*.3]),r:[mz[0]*.74*s,.07*s,mz[2]*.8*s],k:.012,b:4,c},
  {t:'c',a:[0,bh+.1,tz+.1],z:[0,bh+.1+tl[3]*tl[0]*.35,tz-tl[0]*.36],r:tl[1],q:tl[1]*(sh.bush?1.25:.92),k:.08,b:5,c},{t:'c',a:[0,bh+.1+tl[3]*tl[0]*.35,tz-tl[0]*.36],z:[0,bh+.1+tl[3]*tl[0]*.8,tz-tl[0]*.7],r:tl[1]*(sh.bush?1.25:.92),q:tl[1]*(sh.bush?1.05:.8),k:.06,b:6,c},{t:'c',a:[0,bh+.1+tl[3]*tl[0]*.8,tz-tl[0]*.7],z:[0,bh+.1+tl[3]*tl[0]*1.2,tz-tl[0]],r:tl[1]*(sh.bush?1.05:.8),q:tl[2],k:.05,b:7,c}];
 if(k.x.includes('two'))for(const q of[1,-1])S.push({t:'c',a:[q*.06,bh+.1,tz],z:[q*.42,bh+.5,tz-.7],r:tl[1]*.8,q:tl[1]*1.15,k:.08,b:6,c},{t:'c',a:[q*.42,bh+.5,tz-.7],z:[q*.46,bh+.95,tz-.95],r:tl[1]*1.15,q:tl[2],k:.06,b:7,c});
 if(sh.pat!=='fox'&&!sh.trunk&&!sh.long)S.push({t:'e',a:h([.14,-.07,.1]),r:[.15*s,.14*s,.14*s],k:.1,b:3,c,m:1,mb:3});
 LG.forEach(([n,q,z],i)=>{const u=8+i*2,g=sh.g,bk=z<0;S.push({t:'c',a:[q*lx,bh-.04,z*l],z:[q*lx,bh*.46,z*l+.02],r:g*(bk?1.55:1.35),q:g,k:.12,b:u,c},{t:'c',a:[q*lx,bh*.46,z*l+.02],z:[q*lx,.12,z*l+.02],r:g,q:g*.95,k:.05,b:u+1,c},{t:'e',a:[q*lx,.085,z*l+.07],r:[g*1.15,.09,g*(sh.hop&&bk?1.9:1.3)],k:.05,b:u+1,c})});
 if(sh.trunk){B.push({n:'k1',p:'head',at:h([0,-.08,.24])},{n:'k2',p:'k1',at:h([0,-.36,.46])},{n:'k3',p:'k2',at:h([0,-.62,.5])});const P=[h([0,-.03,.2]),h([0,-.3,.44]),h([0,-.58,.5]),h([0,-.72,.66])];for(let i=0;i<3;i++)S.push({t:'c',a:P[i],z:P[i+1],r:(.13-.026*i)*s,q:(.105-.026*i)*s,k:.07,b:16+i,c})}
 const er=(t,o={})=>S.push({b:3,k:.035,m:1,mb:3,c,t,...o});if(sh.ear==='big'||sh.ear==='long'){const i=B.length,at=sh.ear==='big'?h([.24,.06,-.02]):h([.1,.24,-.02]);B.push({n:'eL',p:'head',at},{n:'eR',p:'head',at:[-at[0],at[1],at[2]]});
   if(sh.ear==='big')S.push({t:'e',a:h([.46,.02,-.1]),r:[.27*s,.3*s,.05*s],k:.05,b:i,m:1,mb:i+1,c});else S.push({t:'e',a:h([.12,.5,-.06]),r:[.085*s,.31*s,.055*s],rz:-.14,k:.04,b:i,m:1,mb:i+1,c})}
 else if(sh.ear==='round')er('e',{a:h([.2,.235,-.03]),r:[.105*s,.105*s,.055*s],c:sp==='panda'?k.c:SK});else if(sh.ear==='small')er('e',{a:h([.17,.25,-.08]),r:[.06*s,.07*s,.035*s]});else if(sh.ear==='side')er('e',{a:h([.31,.11,-.06]),r:[.15*s,.065*s,.045*s],rz:.3});else if(sh.ear==='up')er('e',{a:h([.13,.3,-.07]),r:[.06*s,.14*s,.04*s],rz:-.15});else er('c',{a:h([.15,.16,-.03]),z:h([.2,.44,-.05]),r:.1*s,q:.015});
 if(sh.wide)S.push({t:'e',a:h([.12,.08,.42]),r:[.08*s,.06*s,.07*s],k:.05,b:3,c,m:1,mb:3},{t:'e',a:h([.14,.17,.12]),r:[.08*s,.08*s,.08*s],k:.05,b:3,c,m:1,mb:3});
 if(sh.mane&&k.st!=='lava')S.push({t:'e',a:h([0,-.02,-.13]),r:[.5*s,.5*s,.2*s],k:.02,b:3,c:k.d,ro:.85});
 if(sh.mane&&k.st==='lava')S.push({t:'e',a:h([0,-.02,-.14]),r:[.44*s,.44*s,.18*s],k:.02,b:3,c:k.d,g:.25});
 if(sh.tuft)S.push({t:'e',a:[0,bh+.1+tl[3]*tl[0]*1.22,tz-tl[0]*1.03],r:[.09,.09,.12],k:.03,b:7,c:sh.mane?k.d:k.c});
 if(sh.hoof)LG.forEach(([n,q,z],i)=>S.push({t:'c',a:[q*lx,.07,z*l+.03],z:[q*lx,.04,z*l+.035],r:sh.g*1.14,q:sh.g*1.22,k:.015,b:9+i*2,c:sp==='cow'?k.c:k.d}));
 sculpt(mb,S,{cell:sh.long?.088:.078,bones:B.length,kb:.1,ao:.15,paint:coat(sh,k,N,[ey]),disp:sh.mane?(x,y,z)=>{const X=x-HD[0],Y=y-HD[1],R=Math.hypot(X,Y),a=Math.atan2(Y,X);return z<HD[2]+.02&&R>.33*s?-.05*Math.max(0,Math.sin(a*11+z*9)):0}:null});
 /* face */
 eye(mb,{...k,a:sp==='panda'?k.c:sh.wide||sh.trunk||sh.pat==='plain'||sh.pat==='tiger'||sh.pat==='fox'?k.a:k.b},3,ey[0],ey[1],ey[2],.082*s,sh.long||sp==='zebra'?.85:.5);
 const st=o=>mb.set({b:3,g:0,k:0,x:0,r:.5,...o}),nz=.2+mz[2]*1.32;if(!sh.trunk){if(sh.wide||sh.hoof){st({c:V.sc(H(k.i),.55)});for(const q of[1,-1]){mb.at(...h([q*(sh.wide?.12:.07),sh.wide?.12:-.05,sh.wide?.47:nz-.03]));mb.ball(.026*s,8,6)}}else{st({c:k.i,r:.25});mb.at(...h([0,-.025,nz-.01]),0,0,0,1.35,1,.8);mb.ball(.05*s,12,8);st({c:k.i,r:.6});mb.at(...h([0,-.1,nz-.022]));mb.box(.012*s,.1*s,.012*s,.005)}
  /* a smile */
  st({c:V.sc(H(k.i),.45),r:.8});for(const q of[1,-1]){const P=[];for(let i=0;i<5;i++){const a=i/4;P.push(h([q*mz[0]*.62*a,-.15-.035*Math.sin(a*PI*.8)+a*.035,nz-.035-a*a*mz[2]*(sh.wide?.45:.62)]))}mb.at();mb.tube(P,[.012*s],5)}}
 st({c:'#ff9aa8',r:.9});
 if(sh.ear==='round'){st({c:sp==='panda'?V.sc(H(k.c),1.5).map(v=>Math.min(1,v)):k.i});for(const q of[1,-1]){mb.at(...h([q*.2,.23,.008]),0,0,0,1,1,.4);mb.ball(.062*s,10,8)}}
 if(sh.ear==='long'){for(const q of[1,-1]){st({c:k.i,b:B.findIndex(b=>b.n===(q>0?'eL':'eR'))});mb.at(...h([q*.12,.49,-.018]),0,0,q*-.14,.048*s,.23*s,.02*s);mb.ball(1,10,10)}}
 if(sh.ear==='big'){for(const q of[1,-1]){st({c:k.i,b:B.findIndex(b=>b.n===(q>0?'eL':'eR'))});mb.at(...h([q*.46,.01,-.062]),0,0,0,.2*s,.22*s,.025*s);mb.ball(1,14,10)}}
 if(sh.ear==='point'){st({c:k.b});for(const q of[1,-1]){mb.at(...h([q*.172,.25,.03]),0,0,-q*.18,.045*s,.1*s,.02*s);mb.ball(1,8,8)}}
 if(sh.ear==='side'){st({c:k.i});for(const q of[1,-1]){mb.at(...h([q*.32,.105,-.024]),0,0,q*.3,.1*s,.035*s,.015*s);mb.ball(1,10,8)}}
 if(sh.trunk){st({c:k.d,r:.3});for(const q of[1,-1]){mb.at(...h([q*.13,-.16,.24]),1.9,0,-q*.15);mb.cone(.045*s,.3*s,10,-.1)}st({c:V.sc(H(k.c),.5),r:.8});const P=[];for(let i=0;i<5;i++)P.push(h([(i/4-.5)*.2,-.2-.04*Math.sin(i/4*PI),.2]));mb.at();mb.tube(P,[.01*s],5)}
 if(sh.osc&&!k.x.includes('ant')){for(const q of[1,-1]){st({c:k.a});mb.at(...h([q*.09,.22,-.02]),0,0,-q*.12);mb.cyl(.03*s,.025*s,.2*s,8);st({c:k.d});mb.at(...h([q*.115,.44,-.02]));mb.ball(.045*s,10,8)}}
 if(sh.horn){for(const q of[1,-1]){st({c:k.d,g:.25,r:.3});const P=[],R=[];for(let i=0;i<7;i++){const a=-.3+i*.3;P.push(h([q*(.14+.17*Math.cos(a-.9)),.2+.2*Math.sin(a+.1)+.05,-.02]));R.push(.045*s*(1-i/7.5))}mb.at();mb.tube(P,R,8)}}
 if(sh.crest){for(let i=0;i<8;i++){const t=i/7,p=t<.5?V.lerp(nb,nm,t*2):V.lerp(nm,[0,HD[1]+.16*s,HD[2]-.1*s],t*2-1),d=V.norm(V.sub(HD,nb));st({c:k.d,b:t<.35?1:t<.8?2:3,r:.8});mb.at(p[0],p[1]+d[2]*sh.n*.72,p[2]-d[1]*sh.n*.72,-.5);mb.cone(.06,.24,7)}}
 if(sh.mane&&k.st==='lava')for(let i=0;i<15;i++){const a=i/15*TAU;st({c:i%2?'#ff7a1a':'#ffc02e',g:.55,r:.6});mb.at(...h([Math.cos(a)*.38,-.02+Math.sin(a)*.38,-.12]),-.25,0,a-PI/2);mb.cone(.11*s,.27*s,7)}
 /* what its planet gave it */
 const top=h([0,.27,.02]);for(const x of k.x){if(x==='ant')for(const q of[1,-1]){const P=[0,1,2,3,4].map(i=>h([q*(.07+.045*i),.2+.085*i-.004*i*i,-.02+.02*i]));st({c:k.a});mb.at();mb.tube(P,[.022*s,.018*s,.015*s,.013*s,.012*s],6);st({c:k.d,g:1});mb.at(...P[4]);mb.ball(.055*s,12,8)}
  else if(x==='horn'){st({c:k.e,g:.5,r:.2});mb.at(...h([0,.2,.16]),.6);mb.cone(.06*s,.36*s,9)}
  else if(x==='sprout'||x==='flower'){st({c:'#5fae3e'});mb.at();mb.tube([top,V.add(top,[0,.13,.01]),V.add(top,[0,.22,.03])],[.022,.018,.016],6);if(x==='sprout')for(const q of[1,-1]){st({c:'#7ed04e'});mb.at(top[0]+q*.1,top[1]+.25,top[2]+.03,0,0,q*.5,.13,.035,.07);mb.ball(1,12,8)}else{for(let i=0;i<6;i++){const a=i*TAU/6;st({c:'#ff8ac0'});mb.at(top[0]+Math.cos(a)*.1,top[1]+.25+Math.sin(a)*.1,top[2]+.05,0,0,0,.075,.075,.03);mb.ball(1,8,6)}st({c:'#ffd24a'});mb.at(top[0],top[1]+.25,top[2]+.07);mb.ball(.055,10,8)}}
  else if(x==='gem'){st({c:k.d,g:.25,r:.1,b:0});for(let i=0;i<5;i++){const z=l*.6-i*l*.3;mb.at(0,bh+sh.t*.82,z,-.2+.08*i,0,(i%2-.5)*.4);mb.gem(.075,.3-.02*i,{tip:.45})}}
  else if(x==='ring'){st({c:'#ffd98a',g:.25,r:.3,b:0});mb.at(0,bh+.06,0,.22,0,.18);mb.ring(l*1.32,.03,40,6);mb.ring(l*1.5,.045,40,6)}
  else if(x==='nring'){for(let i=0;i<3;i++){const p=V.lerp(nb,HD,.3+i*.18),d=V.norm(V.sub(HD,nb));st({c:['#ffd98a','#fff2cc','#d8a8ff'][i],g:.35,r:.25,b:i<1?1:2});mb.at(p[0],p[1],p[2],Math.atan2(d[2],d[1]));mb.ring(.33,.035,28,6)}}
  else if(x==='bolt'){st({c:k.d,g:1,b:7});mb.at(0,bh+.1+tl[3]*tl[0]*1.3,tz-tl[0]*1.05,0,PI/2,0,.55);mb.plate([[.14,.38],[-.18,-.05],[.07,-.02]],.12,.2);mb.plate([[-.05,-.38],[.2,.07],[-.06,.03]],.12,.2)}
  else if(x==='moon'){st({c:k.d,g:.6,r:.3});const P=[],R=[];for(let i=0;i<9;i++){const a=.5+i/8*(TAU-1.9);P.push(h([Math.cos(a)*.075,.1+.1+Math.sin(a)*.075,.255]));R.push(.032*s*Math.sin((i+.35)/8.7*PI))}mb.at();mb.tube(P,R,7)}
  else if(x==='cloud'){for(const[q,y,z,r]of[[0,0,0,.2],[.17,-.03,.03,.14],[-.17,-.03,.02,.15],[.05,.09,-.1,.14]]){st({c:'#fffaf0',r:1,b:0});mb.at(q,bh+sh.t+.04+y,-.05+z);mb.ball(r,12,8)}}
  else if(x==='bub'){for(const[q,y,z,r]of[[.1,.5,-.3,.09],[-.16,.48,-.05,.07],[.02,.55,.1,.06],[.2,.46,.15,.05]]){st({c:'#d8ffff',r:.05,b:0,g:.15});mb.at(q,bh+y+.02,z);mb.ball(r,12,8)}}
  else if(x==='heart'){const P=[];for(let i=0;i<20;i++){const t=i/20*TAU;P.push([.0105*16*Math.pow(Math.sin(t),3),.0105*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))])}P.reverse();st({c:k.c,g:.25,b:0,r:.4});for(const q of[1,-1]){mb.at(q*w*.985,bh+.14,-l*.25,0,q*PI/2,0);mb.plate(P,.05,.3)}mb.set({b:3});mb.at(...h([0,.2,.2]),-.5,0,0,.42);mb.plate(P,.1,.3)}}
 return{mb,bones:B,top:HD[1]+.45*s,r:w+.25,type:'quad',long:sh.long,an:1,hop:sh.hop,seat:[0,bh+sh.t*.92,-.05],mouth:h([0,-.14,nz]),mid:[0,bh+.1,0]}}
/* the parts a dinosaur does not have: trunk and big ears */
function animalAnim(R,d,s){GM.dinoAnim(R,d,s);const t=s.t,v=s.v;if(R.ix.k1!=null){const a=s.eat||0;R.rot('k1',-.15+Math.sin(t*1.1)*.12-a*.5,0,Math.sin(t*.9)*.1);R.rot('k2',Math.sin(t*1.1-.6)*.16-a*.4,0,Math.sin(t*.9-.5)*.12);R.rot('k3',-.3+Math.sin(t*1.1-1.2)*.3+a*1.6)}
 if(R.ix.eL!=null){const f=d.hop?Math.sin(t*1.7)*.08+v*.25:Math.max(0,Math.sin(t*1.9))*.35+.1;R.rot('eL',d.hop?-f:0,d.hop?0:f,d.hop?Math.sin(t*2.3)*.06:0);R.rot('eR',d.hop?-f:0,d.hop?0:-f,d.hop?-Math.sin(t*2.1)*.06:0)}
 if(d.hop){const c=Math.max(0,Math.sin(s.ph*.5))*v;R.mov('body',0,c*.34,0);R.rot('body',-.18*Math.cos(s.ph*.5)*v)}}
Object.assign(GM,{animal,animalAnim,ASH:SH,ALK:LK});
})();
