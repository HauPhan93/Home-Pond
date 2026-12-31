/* Ao Nhà - lớp bay quanh cho cá bậc 1 (5 sao). HieuUng5.ve(c, l, k, t, S, truoc): l mã loài, k số liệu hu của loài, S như trong HieuUng.veCa.
   Gọi với truoc=false TRƯỚC khi vẽ cá, truoc=true SAU khi vẽ cá. Một vòng bay 7 giây, cùng nhịp với hiệu ứng đang có. Không che mắt cá: đường bay phía trước luôn đi dưới bụng. */
(function(){'use strict';
const TAU=Math.PI*2,VONG=7,rnd=s=>{const x=Math.sin(s*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`},tam={};
const nho=(id,w,h,ve)=>{if(!tam[id]){const o=document.createElement('canvas');o.width=w;o.height=h;ve(o.getContext('2d'));tam[id]=o}return tam[id]};
const dan=(c,o,x,y,w,h,a,g)=>{if(a<.01)return;const m=c.globalAlpha;c.globalAlpha=m*Math.min(1,a);if(g){c.save();c.translate(x,y);c.rotate(g);c.drawImage(o,-w/2,-h/2,w,h);c.restore()}else c.drawImage(o,x-w/2,y-h/2,w,h);c.globalAlpha=m};
const quang=m=>nho('q'+m,96,96,c=>{const g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,rgba(m,1));g.addColorStop(.4,rgba(m,.5));g.addColorStop(1,rgba(m,0));c.fillStyle=g;c.fillRect(0,0,96,96)});
const HAT={
 sao:m=>nho('s'+m,64,64,c=>{c.drawImage(quang(m),0,0,64,64);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const g=i*TAU/8,q=i%2?5:29;c.lineTo(32+Math.sin(g)*q,32-Math.cos(g)*q)}c.fill()}),
 ngoc:m=>nho('n'+m,64,64,c=>{c.globalAlpha=.6;c.drawImage(quang(m),0,0,64,64);c.globalAlpha=1;const g=c.createRadialGradient(25,24,1,32,32,19);g.addColorStop(0,'#fff');g.addColorStop(.55,m);g.addColorStop(1,'#a89cc8');c.fillStyle=g;c.beginPath();c.arc(32,32,18,0,TAU);c.fill()}),
 canh:m=>nho('c'+m,64,64,c=>{c.translate(32,32);const g=c.createLinearGradient(0,-24,0,24);g.addColorStop(0,'#fff');g.addColorStop(1,m);c.fillStyle=g;c.beginPath();c.moveTo(0,-25);c.bezierCurveTo(20,-12,17,16,0,25);c.bezierCurveTo(-17,16,-20,-12,0,-25);c.fill();c.strokeStyle=rgba(m,.9);c.lineWidth=2.5;c.stroke()}),
 vay:m=>nho('v'+m,64,64,c=>{c.globalAlpha=.7;c.drawImage(quang(m),0,0,64,64);c.globalAlpha=1;c.fillStyle=m;c.beginPath();c.moveTo(32,8);c.lineTo(52,32);c.lineTo(32,56);c.lineTo(12,32);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.moveTo(32,8);c.lineTo(32,32);c.lineTo(12,32);c.fill()}),
 cat:m=>quang(m)};
const khung=k=>{const w=k.x1-k.x0,h=k.y1-k.y0;return{w,h,cx:(k.x0+k.x1)/2,cy:(k.y0+k.y1)/2}};
/* đường bay nghiêng: z>0 là phía trước, đi dưới bụng; to: rộng hẹp */
const bay=(q,p,to)=>{const x=Math.cos(p),z=Math.sin(p);return[q.cx+x*q.w*.61*to,q.cy+q.h*.05+z*Math.max(q.h*.46,.19)*to+x*q.w*.10,z]};
const vang=(c,q,S,m,t,a)=>{const n=1+.05*Math.sin(t*1.1);c.save();c.globalCompositeOperation='screen';dan(c,quang(m),q.cx*S,q.cy*S,q.w*1.62*S*n,Math.max(q.h*2,.62)*S*n,a*window.HieuUng5.dam);c.restore()};
/* vệt sáng bay vòng: đầu đậm và dày, thon dần rồi tan hẳn ở đuôi; nhiều màu thì xếp cạnh nhau. Mỗi nửa vòng (trước, sau) tô một lượt bằng chuyển màu theo chiều ngang nên không có vết nối */
const dai=(c,q,S,t,truoc,mau,o)=>{const{pha=0,dai:L=2.7,day=.05,nguoc=0,to=1}=o||{},N=18,d=nguoc?-1:1,P=pha+d*t/VONG*TAU,n=mau.length,D=[];
 for(let i=0;i<=N;i++){const b=bay(q,P-d*i*L/N,to);D.push([b[0]*S,b[1]*S+Math.sin(i*.7-t*1.8)*.007*S*(i/N),b[2]])}
 const V=D.map((p,i)=>{const a=D[Math.max(0,i-1)],b=D[Math.min(N,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,f=1-i/N;return{x:p[0],y:p[1],nx:-(b[1]-a[1])/l,ny:(b[0]-a[0])/l,w:day*S*1.18*Math.pow(f,.8)*Math.min(1,.35+i*.27),a:Math.min(1,1.15*Math.pow(f,1.25))}});
 const mauToi=(A,B,m)=>{const xa=V[A].x,r=V[B].x-xa,g=c.createLinearGradient(xa,0,V[B].x,0),b=Math.max(1,Math.round((B-A)/5));let cu=0;for(let i=A;;i=Math.min(B,i+b)){const u=Math.max(cu,Math.min(1,(V[i].x-xa)/r));cu=u;g.addColorStop(u,rgba(m,V[i].a));if(i===B)break}return g};
 const to_=(A,B,g,e0,e1,k)=>{c.fillStyle=g;c.globalAlpha=k*goc;c.beginPath();for(let i=A;i<=B;i++)c.lineTo(V[i].x+V[i].nx*V[i].w*e0,V[i].y+V[i].ny*V[i].w*e0);for(let i=B;i>=A;i--)c.lineTo(V[i].x+V[i].nx*V[i].w*e1,V[i].y+V[i].ny*V[i].w*e1);c.fill()},goc=c.globalAlpha;
 for(let A=0;A<N;){const z=D[A][2]+D[A+1][2]>0;let B=A+1;while(B<N&&(D[B][2]+D[B+1][2]>0)===z)B++;if(z===truoc&&Math.abs(V[B].x-V[A].x)>=.5){const g=mau.map(m=>mauToi(A,B,m));for(const[e,k]of[[1.1,.08],[.86,.12],[.68,.16]])to_(A,B,g[n>>1],-e,e,k);for(let j=0;j<n;j++)to_(A,B,g[j],j/n-.5,(j+1)/n-.5+(j<n-1?.03:0),1);c.globalAlpha=goc}A=B}
 const[x,y,z]=D[0];if((z>0)===truoc){dan(c,quang(mau[n>>1]),x,y,day*3.1*S,day*3.1*S,.9);dan(c,HAT.sao(mau[0]),x,y,day*2.3*S,day*2.3*S,1)}};
const hat=(c,q,S,t,truoc,loai,n,mau,co,o)=>{const{to=1,tan=.14,xoay=.7}=o||{};for(let i=0;i<n;i++){const[x,y,z]=bay(q,i*TAU/n+rnd(i)*.35+t/VONG*TAU,to*(1+(rnd(i+40)-.5)*tan));if((z>0)!==truoc)continue;const s=S*co*(.75+.5*rnd(i+9))*(1+.18*z);dan(c,HAT[loai](mau[i%mau.length]),x*S,(y+.012*Math.sin(t*1.3+i*2))*S,s,s,loai==='sao'?.55+.45*Math.sin(t*1.5+i*1.9):1,loai==='canh'?t*xoay+i:0)}};
/* ngân hà: đĩa sao nghiêng, hai tay xoắn, hạt nhỏ dày */
const nganHa=(c,q,S,t,truoc,mau,n)=>{for(let i=0;i<n;i++){const r=.84+.34*rnd(i),p=(i%2)*Math.PI+rnd(i+70)*2.2+(r-.84)*3+t/VONG*TAU,[x,y,z]=bay(q,p,r);if((z>0)!==truoc)continue;const s=S*(.018+.03*rnd(i+20));dan(c,i%7?quang(mau[i%mau.length]):HAT.sao(mau[i%mau.length]),x*S,y*S,i%7?s:s*1.9,i%7?s:s*1.9,.9)}};
/* nắng rọi: các vệt sáng mềm đứng nghiêng từ trên xuống, như nắng xuyên nước */
const nang=(c,q,S,t,m)=>{const o=nho('ng'+m,64,256,c=>{const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,rgba(m,0));g.addColorStop(.25,rgba(m,.95));g.addColorStop(1,rgba(m,0));c.fillStyle=g;c.beginPath();c.moveTo(24,0);c.lineTo(40,0);c.lineTo(60,256);c.lineTo(4,256);c.fill();const f=c.createLinearGradient(0,0,64,0);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(.5,'#000');f.addColorStop(1,'rgba(0,0,0,0)');c.globalCompositeOperation='destination-in';c.fillStyle=f;c.fillRect(0,0,64,256)});c.save();c.globalCompositeOperation='screen';for(let i=0;i<6;i++){const u=i/5;dan(c,o,(q.cx+(u-.5)*q.w*1.15)*S,(q.cy-.02)*S,(.10+.05*rnd(i))*S,(q.h+.34)*S,.45+.4*Math.sin(t*.8+i*1.7),.22)}c.restore()};
const cauVong=(c,q,S,t)=>{const o=nho('cv',320,170,c=>{const M=['#ff5a6a','#ff9f3f','#ffe04a','#5fd87a','#3fb8f0','#6a7af0','#c06af0'];c.lineWidth=7.4;M.forEach((m,i)=>{const g=c.createLinearGradient(0,0,320,0);g.addColorStop(0,m);g.addColorStop(1,m);c.strokeStyle=g;c.beginPath();c.arc(160,166,150-i*7,Math.PI,TAU);c.stroke()});c.globalCompositeOperation='destination-in';const f=c.createLinearGradient(0,60,0,166);f.addColorStop(0,'#000');f.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=f;c.fillRect(0,0,320,170)});const w=q.w*1.42;dan(c,o,q.cx*S,(q.cy-q.h*.36)*S,w*S,w*.53*S,.82+.12*Math.sin(t*.9))};
/* cực quang: các dải sáng dựng đứng uốn theo lưng cá */
const cucQuang=(c,q,S,t,mau)=>{c.save();const n=26;for(let i=0;i<n;i++){const u=i/(n-1),x=q.cx+(u-.5)*q.w*1.45+.018*Math.sin(t*.8+i*.5),y=q.cy-q.h*.15-.07*Math.sin(u*Math.PI)+.03*Math.sin(t*.7+u*7),h=.34+.10*Math.sin(t*.9+i*.9),m=mau[Math.floor((u*mau.length+t*.25)%mau.length)];dan(c,quang(m),x*S,(y-h*.25)*S,.12*S,h*S*1.5,.62*Math.sin(Math.PI*(.12+.76*u)))}c.restore()};
/* dải bay ra từ đuôi, uốn theo nhịp bơi */
const duoi=(c,q,k,S,t,mau,o)=>{const{L=.42,day=.035,xoe=.5}=o||{},n=mau.length;for(let j=0;j<n;j++){const e=j-(n-1)/2,T=[],D=[];for(let i=0;i<=12;i++){const u=i/12,x=k.x0+.2-u*(L+.1),y=q.cy+e*day*(.45+xoe*u*2)+Math.sin(t*1.9-u*4.2+j*.22)*.085*u,w=day*.62*(1-u*.75);T.push([x*S,(y-w)*S]);D.unshift([x*S,(y+w)*S])}const g=c.createLinearGradient((k.x0+.2)*S,0,(k.x0+.1-L)*S,0);g.addColorStop(0,rgba(mau[j],0));g.addColorStop(.3,rgba(mau[j],.95));g.addColorStop(.65,rgba(mau[j],.85));g.addColorStop(1,rgba(mau[j],0));c.fillStyle=g;c.beginPath();T.concat(D).forEach(p=>c.lineTo(p[0],p[1]));c.fill()}};
/* hạt bốc lên hoặc rơi quanh thân */
const boc=(c,q,S,t,truoc,mau,n,len,loai,co)=>{for(let i=0;i<n;i++){if((i%3===0)!==truoc)continue;const f=(t/VONG*1.2+rnd(i))%1,x=q.cx+(rnd(i+30)-.5)*q.w*1.35+.02*Math.sin(t+i),y=q.cy+(len?1:-1)*(.5-f)*(q.h+.24),s=S*co*(.6+.8*rnd(i+60));if(truoc&&x>q.cx+q.w*.12&&y<q.cy+q.h*.22)continue;dan(c,HAT[loai](mau[i%mau.length]),x*S,y*S,s,s,Math.sin(f*Math.PI))}};
const V=['#fff3b0','#ffd23f','#ffa92e'],SAO=['#ffe066','#8fd0ff','#e2a8ff','#ffffff'],CV=['#ff5a6a','#ff9f3f','#ffe04a','#5fd87a','#3fb8f0','#6a7af0','#c06af0'];
/* mỗi loài một chủ đề, đi theo tên hiệu ứng đang có. s: lớp sau lưng cố định; v: lớp bay vòng, gọi cho cả sau lẫn trước */
const DO={
C00:{s:(c,q,k,S,t)=>vang(c,q,S,'#8a6bff',t,.8),v:(c,q,k,S,t,f)=>{nganHa(c,q,S,t,f,SAO,44);dai(c,q,S,t,f,['#c9b6ff','#8fd0ff'],{pha:2.4,day:.034})}},
C01:{s:(c,q,k,S,t)=>vang(c,q,S,'#ffc6dc',t,.6),v:(c,q,k,S,t,f)=>dai(c,q,S,t,f,['#ff8fb0','#ffd166','#7fdc92','#7cc6ff','#b98cf5'],{day:.085,dai:3})},
C02:{s:(c,q,k,S,t)=>cauVong(c,q,S,t),v:(c,q,k,S,t,f)=>hat(c,q,S,t,f,'ngoc',9,['#bfe6ff','#8fd0ff'],.05)},
C03:{s:(c,q,k,S,t)=>vang(c,q,S,'#a8e84a',t,.65),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#fbffd0','#c6f24a','#5fd06a'],{day:.055});boc(c,q,S,t,f,['#eaff7a','#c6f24a'],16,1,'cat',.06)}},
C05:{s:(c,q,k,S,t)=>vang(c,q,S,'#22d8ff',t,.8),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#c8fff2','#35e8ff','#2f8cff'],{day:.05});dai(c,q,S,t,f,['#d8ffe8','#4affc0'],{day:.036,pha:3.14});boc(c,q,S,t,f,['#7af4ff','#b4ffd8'],18,1,'cat',.05)}},
C06:{s:(c,q,k,S,t)=>{vang(c,q,S,'#ff7a1f',t,.75);duoi(c,q,k,S,t,['#ffd23f','#ff7a1f','#e8262e','#ff7a1f','#ffd23f'],{day:.045})},v:(c,q,k,S,t,f)=>boc(c,q,S,t,f,['#ffe27a','#ff9a3f','#ff5a3a'],20,1,'cat',.055)},
C09:{s:(c,q,k,S,t)=>{vang(c,q,S,'#ffd86a',t,.85);nang(c,q,S,t,'#ffd86a')},v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#fff6c0','#ffd23f','#e8962e'],{day:.06});hat(c,q,S,t,f,'sao',7,V,.075,{to:1.08})}},
C10:{s:(c,q,k,S,t)=>cucQuang(c,q,S,t,['#25e0b8','#3f9cff','#9a5cf0','#f070c0','#8fe070']),v:(c,q,k,S,t,f)=>hat(c,q,S,t,f,'sao',8,['#b8fff0','#e8c8ff'],.07)},
C15:{s:(c,q,k,S,t)=>{vang(c,q,S,'#ffc04a',t,.85);nang(c,q,S,t,'#ffc04a')},v:(c,q,k,S,t,f)=>dai(c,q,S,t,f,['#fff0b0','#ffb84a','#ff8a5a'],{day:.052})},
C17:{s:(c,q,k,S,t)=>vang(c,q,S,'#4a6bff',t,.85),v:(c,q,k,S,t,f)=>nganHa(c,q,S,t,f,['#8fd0ff','#ffffff','#b8a0ff','#ffe066'],64)},
C18:{s:(c,q,k,S,t)=>vang(c,q,S,'#ff9adf',t,.75),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#ffd1ec','#d9a8ff','#8fd0ff'],{day:.05});hat(c,q,S,t,f,'vay',9,['#ff9ad8','#8fd8ff','#ffe27a','#c0a0ff'],.062)}},
C19:{s:(c,q,k,S,t)=>vang(c,q,S,'#7a4bff',t,.9),v:(c,q,k,S,t,f)=>{nganHa(c,q,S,t,f,['#ff8fe0','#8fd0ff','#ffffff','#c8a0ff'],70)}},
C21:{s:(c,q,k,S,t)=>{vang(c,q,S,'#ffe08a',t,.85);nang(c,q,S,t,'#ffe08a')},v:(c,q,k,S,t,f)=>hat(c,q,S,t,f,'vay',12,['#ffd23f','#fff0b0','#ffb03a'],.06)},
C24:{s:(c,q,k,S,t)=>vang(c,q,S,'#c4fff2',t,.65),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#ffd9ec','#ffffff','#b8f8ec'],{day:.06});hat(c,q,S,t,f,'ngoc',8,['#ffd9ec','#d0fff4'],.052)}},
C25:{s:(c,q,k,S,t)=>vang(c,q,S,'#6ac8ff',t,.75),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#ffffff','#a8e4ff','#4a9cff'],{day:.065,dai:3});hat(c,q,S,t,f,'vay',7,['#d8f4ff','#8fd8ff'],.055,{to:1.05})}},
C26:{s:(c,q,k,S,t)=>vang(c,q,S,'#ff6a2a',t,.75),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#fff0b0','#ffa02e','#ff4b2a'],{day:.058,dai:2.3});dai(c,q,S,t,f,['#ffd0a0','#ff6a5a','#e0317a'],{day:.048,dai:2.3,pha:3.14})}},
C27:{s:(c,q,k,S,t)=>vang(c,q,S,'#ff9ac8',t,.7),v:(c,q,k,S,t,f)=>{hat(c,q,S,t,f,'ngoc',14,['#ffe3ef','#fff6e0','#d8dcff'],.085);boc(c,q,S,t,f,['#ffd8ea','#ffffff'],12,1,'ngoc',.036)}},
C28:{s:(c,q,k,S,t)=>duoi(c,q,k,S,t,CV,{L:.5,day:.024,xoe:.75}),v:(c,q,k,S,t,f)=>hat(c,q,S,t,f,'sao',9,CV,.08)},
C29:{s:(c,q,k,S,t)=>vang(c,q,S,'#ff8a5a',t,.55),v:(c,q,k,S,t,f)=>hat(c,q,S,t,f,'canh',16,['#ff4b3a','#ffa82a','#ff5fa2','#9a5cf0'],.085,{tan:.3})},
C30:{s:(c,q,k,S,t)=>vang(c,q,S,'#a86bff',t,.75),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#f4e2ff','#c88aff','#7a3fd0'],{day:.055,dai:2.3});dai(c,q,S,t,f,['#fffbe0','#ffe07a','#f0a020'],{day:.05,dai:2.3,pha:1.9,nguoc:1,to:.94})}},
C31:{s:(c,q,k,S,t)=>vang(c,q,S,'#ffc9ec',t,.7),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#ffffff','#ffd0ec','#c8e4ff'],{day:.048});hat(c,q,S,t,f,'ngoc',10,['#ffe8f4','#e4f0ff'],.058)}},
C32:{s:(c,q,k,S,t)=>vang(c,q,S,'#ffb3c4',t,.65),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#ff6f91','#fff0d8','#5dbb7a'],{day:.065,dai:3});hat(c,q,S,t,f,'ngoc',7,['#ffd0dc','#c8f0c8'],.055)}},
C33:{s:(c,q,k,S,t)=>vang(c,q,S,'#ffc83a',t,.75),v:(c,q,k,S,t,f)=>{nganHa(c,q,S,t,f,['#fff2b8','#ffcf4a','#ffa92e'],60);dai(c,q,S,t,f,['#fff2b8','#ffcf4a'],{day:.036})}},
C34:{s:(c,q,k,S,t)=>vang(c,q,S,'#ffb52e',t,.7),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#fff6c0','#ffd23f','#f08a1a'],{day:.052,dai:2.3});dai(c,q,S,t,f,['#ffe8b0','#ffb52e','#c8641a'],{day:.046,dai:2.3,pha:1.9,nguoc:1,to:.94})}},
C35:{s:(c,q,k,S,t)=>vang(c,q,S,'#5a5cff',t,.8),v:(c,q,k,S,t,f)=>{nganHa(c,q,S,t,f,SAO,52);hat(c,q,S,t,f,'sao',6,['#ffffff','#ffe066'],.085,{to:1.06})}},
C36:{s:(c,q,k,S,t)=>vang(c,q,S,'#3fd8e0',t,.6),v:(c,q,k,S,t,f)=>{dai(c,q,S,t,f,['#c8fff8','#35d0c8','#3f8cff'],{day:.055});dai(c,q,S,t,f,['#f4ffb8','#b9e85a','#35d0a0'],{day:.045,pha:3.14});boc(c,q,S,t,f,['#d8fbff'],10,1,'ngoc',.036)}}};
function ve(c,l,k,t,S,truoc){const d=DO[l];if(!d)return;const q=khung(k);c.save();if(!truoc)d.s(c,q,k,S,t);d.v(c,q,k,S,t,truoc);c.restore()}
window.HieuUng5={ve,dam:1};   // dam: quầng sáng đậm nhạt; vẽ sẵn ra tấm rời thì không cộng sáng với nền được nên để nhạt hơn
})();
