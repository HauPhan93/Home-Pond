/* Ao Nhà - hiệu ứng riêng của bộ đồ bậc 1. veCa(c, k, t, S): vẽ cá k (đầu quay phải) tại giây t vào ô vuông S; k.img hình cá, k.imgMat vùng được phát sáng hoặc thân trắng để chạy màu. Một vòng bay là VONG giây. */
(function () {
'use strict';
const VONG=7,TAU=Math.PI*2;
const rnd=s=>{const x=Math.sin(s*127.1+31.7)*43758.5453;return x-Math.floor(x)};
const rgba=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16},${n>>8&255},${n&255},${a})`};
const cham={};   // chấm sáng vẽ sẵn cho mỗi màu rồi dán, khỏi dựng chuyển màu ở mỗi khung hình
function dom(c,x,y,r,mau,a){if(!(a>.004))return;let o=cham[mau];if(!o){o=cham[mau]=document.createElement('canvas');o.width=o.height=64;const g=o.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,rgba(mau,1));q.addColorStop(.35,rgba(mau,.55));q.addColorStop(1,rgba(mau,0));g.fillStyle=q;g.fillRect(0,0,64,64)}const m=c.globalAlpha;c.globalAlpha=m*Math.min(1,a);c.drawImage(o,x-r,y-r,r*2,r*2);c.globalAlpha=m}
function sao(c,x,y,r,mau,a){if(a<=.02)return;dom(c,x,y,r*1.1,mau,a*.55);c.fillStyle=rgba('#ffffff',a);c.beginPath();for(let i=0;i<8;i++){const g=i*TAU/8,q=i%2?r*.16:r;c.lineTo(x+Math.sin(g)*q,y-Math.cos(g)*q)}c.closePath();c.fill()}
// quỹ đạo: vòng nghiêng, phía đầu thấp hơn nên khi bay phía trước không che mắt
function quyDao(k,p,S,cheo){const cx=(k.x0+k.x1)/2,w=k.x1-k.x0,h=k.y1-k.y0,cy=(k.y0+k.y1)/2;const x=Math.cos(p)*w*.6,y=Math.sin(p)*Math.max(h*.40,.17),n=cheo?-.1:.24;return[(cx+x)*S,(cy+h*.06+y+x*n)*S,Math.sin(p)]}
function hanhTinh(c,x,y,r,m1,m2,vanh){const v=q=>{if(!vanh)return;c.strokeStyle=rgba('#ffe9b0',.95);c.lineWidth=r*.28;c.beginPath();c.ellipse(x,y,r*1.9,r*.55,-.35,q?0:Math.PI,q?Math.PI:TAU);c.stroke()};v(0);dom(c,x,y,r*2.1,m1,.35);const g=c.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.35,m1);g.addColorStop(1,m2);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();v(1)}
/* hình trong game nằm trong khung rộng hơn hình gốc: khung = [lệch ngang, lệch dọc, bề rộng] tính theo S */
function dan(c,k,im,S){c.drawImage(im,k.khung[0]*S,k.khung[1]*S,k.khung[2]*S,k.khung[2]*S)}
function phu(k,S,ve){const o=k.tam||(k.tam=document.createElement('canvas'));if(o.width!==S){o.width=o.height=S}const c=o.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,S,S);ve(c);c.globalCompositeOperation='destination-in';dan(c,k,k.imgMat,S);return o}
function bui(c,k,t,S,truoc,n,mau){for(let i=0;i<n;i++)for(let d=0;d<3;d++){const p=rnd(i)*TAU+t/VONG*TAU-d*.045,[x,y,z]=quyDao(k,p,S);if((z>0)!==truoc)continue;const b=1+(rnd(i+50)-.5)*.22,cx=(k.x0+k.x1)/2*S,cy=(k.y0+k.y1)/2*S;dom(c,cx+(x-cx)*b,cy+(y-cy)*b+(rnd(i+90)-.5)*.07*S,S*(.011+.015*rnd(i+20))*(1-d*.22),mau[i%mau.length],(.8+.2*Math.sin(t*1.6+i))*(1-d*.3));if(!d&&i%6===0)sao(c,cx+(x-cx)*b,cy+(y-cy)*b+(rnd(i+90)-.5)*.07*S,S*.022,mau[i%mau.length],.5+.5*Math.sin(t*1.6+i))}}
function troiSao(c,k,t,S,dam){const g=c.createLinearGradient(0,0,S,S);g.addColorStop(0,'#1b1450');g.addColorStop(.5,'#3a1f86');g.addColorStop(1,'#0e2a6e');c.globalAlpha=dam;c.fillStyle=g;c.fillRect(0,0,S,S);c.globalAlpha=1;
 const v=['#ff5fc0','#4fa8ff','#9a6bff','#35e0d0'];c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const p=t/VONG*TAU/2+i*2.1;dom(c,(rnd(i+3)+.09*Math.cos(p))*S,(rnd(i+13)+.09*Math.sin(p))*S,S*(.16+.1*rnd(i)),v[i%4],k.kieu==='dom_sao'?.2:.42)}
 for(let i=0;i<(k.kieu==='dom_sao'?420:130);i++){const x=(rnd(i+200)+t*.006)%1*S,y=rnd(i+400)*S,a=.45+.55*Math.sin(t*1.3+i*1.7);if(i%14===0)sao(c,x,y,S*.021,'#ffffff',Math.max(0,a));else dom(c,x,y,S*(.004+.005*rnd(i)),'#ffffff',.6+.4*Math.max(0,a))}}
function saoChoi(c,k,t,S,truoc,[pha,loi,m1,m2,co],i){const N=k.nhe?22:44,buoc=44/N,cheo=k.cheo&&i;for(let d=N;d>=0;d--){const p=pha+(cheo?-1:1)*t/VONG*TAU-(cheo?-1:1)*d*.038*buoc,[x,y,z]=quyDao(k,p,S,cheo);if((z>0)!==truoc)continue;const f=1-d/N;dom(c,x,y,S*(.012+.036*f*f)*co*(z>0?1.1:.9),d<14?m1:m2,.28+.6*f*f);if(d%6===3)dom(c,x+(rnd(d)-.5)*S*.035,y+(rnd(d+9)-.5)*S*.035,S*.010,loi,f)}
 const[x,y,z]=quyDao(k,pha+(cheo?-1:1)*t/VONG*TAU,S,cheo);if((z>0)===truoc){dom(c,x,y,S*.085*co,m1,.95);dom(c,x,y,S*.045*co,loi,1);dom(c,x,y,S*.03*co,'#ffffff',1);sao(c,x,y,S*.062*co,loi,1)}}
const kho={};
function cum(m,b){const id=m.join()+b;if(kho[id])return kho[id];const o=document.createElement('canvas');o.width=160;o.height=110;const c=o.getContext('2d'),P=[[42,68,24],[70,48,31],[104,56,27],[126,72,18],[84,74,26]];if(b)P.forEach(p=>p[0]=160-p[0]);
 c.fillStyle=m[2];P.forEach(([x,y,r])=>{c.beginPath();c.arc(x,y+2,r+2.5,0,TAU);c.fill()});c.fillStyle=m[1];P.forEach(([x,y,r])=>{c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});P.forEach(([x,y,r])=>{const g=c.createRadialGradient(x-r*.2,y-r*.45,r*.1,x-r*.1,y-r*.2,r);g.addColorStop(0,m[0]);g.addColorStop(.55,rgba(m[0],.85));g.addColorStop(1,rgba(m[0],0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()});return kho[id]=o}
function vongMay(c,k,t,S,truoc){const n=k.may.length>1?5:6,cx=(k.ex-.055)*S,cy=(k.dinh-.062)*S,rx=.135*S,ry=.034*S,D=[];for(let i=0;i<n;i++){const p=i*TAU/n+t/VONG*TAU;D.push([Math.sin(p),cx+Math.cos(p)*rx,cy+Math.sin(p)*ry,i])}D.sort((a,b)=>a[0]-b[0]);
 if(!truoc&&k.troi){const y=cy-.03*S;c.save();c.translate(cx,y);c.rotate(t*.25);c.fillStyle='#ffb52e';for(let i=0;i<10;i++){c.rotate(TAU/10);c.beginPath();c.moveTo(-.011*S,-.046*S);c.lineTo(0,-.07*S);c.lineTo(.011*S,-.046*S);c.fill()}c.restore();dom(c,cx,y,.1*S,'#ffd86a',.5);const g=c.createRadialGradient(cx-.012*S,y-.012*S,0,cx,y,.043*S);g.addColorStop(0,'#fff6c0');g.addColorStop(1,'#ffb52e');c.fillStyle=g;c.beginPath();c.arc(cx,y,.042*S,0,TAU);c.fill()}
 for(const[z,x,y,i]of D){if((z>0)!==truoc)continue;const w=S*(.118+.026*z),o=cum(k.may[i%k.may.length],i%2);
  if(k.mua)for(let j=0;j<2;j++){const f=(t*.55+rnd(i*3+j))%1,X=x+(j-.5)*w*.4,Y=y+w*.25+f*.085*S;c.strokeStyle=rgba('#d8f0ff',.95*(1-f));c.lineWidth=S*.008;c.lineCap='round';c.beginPath();c.moveTo(X,Y);c.lineTo(X,Y+.02*S);c.stroke()}
  c.drawImage(o,x-w/2,y-w*.38,w,w*.69);if(k.sao)sao(c,x+w*.2,y-w*.22,S*.022,'#fff0b0',Math.max(0,Math.sin(t*1.5+i*1.9)))}}
function chay(c,k,t,S){const o=k.tam||(k.tam=document.createElement('canvas'));if(o.width!==S)o.width=o.height=S;const x=o.getContext('2d'),n=k.mau.length,L=S*(k.dom?.9:.85),u=t/VONG*L;x.globalCompositeOperation='source-over';x.clearRect(0,0,S,S);x.save();x.translate(S/2,S/2);x.rotate(k.goc||0);
 const g=x.createLinearGradient(-L*2+(-u%L),0,L*2+(-u%L),0);for(let r=0;r<4;r++)for(let i=0;i<n;i++)g.addColorStop((r+i/n)/4,k.mau[i]);g.addColorStop(1,k.mau[0]);x.fillStyle=g;
 if(k.song)for(let i=-60;i<60;i++){const y=i*S/80;x.setTransform(1,0,0,1,S/2+Math.sin(i*.16+t*TAU/VONG)*S*.045,S/2);x.fillRect(-S,y,S*2,S/80+1)}else x.fillRect(-S,-S,S*2,S*2);x.restore();
 x.globalCompositeOperation='multiply';dan(x,k,k.imgMat,S);x.globalCompositeOperation='destination-in';dan(x,k,k.imgMat,S);c.drawImage(o,0,0)}
/* trăng rằm nhỏ bay vòng phía trên lưng, kéo theo vệt sao, rọi ánh sáng xuống thân */
const VONG_TRANG=VONG*1.3,anhT=new WeakMap();let hinhTrang=null;
function layTrang(){if(hinhTrang)return hinhTrang;const o=document.createElement('canvas');o.width=o.height=320;const c=o.getContext('2d'),R=80,X=160,Y=160;dom(c,X,Y,158,'#fff0b0',.95);const g=c.createRadialGradient(X-R*.35,Y-R*.4,R*.1,X,Y,R);g.addColorStop(0,'#fffdf0');g.addColorStop(.6,'#ffeeb0');g.addColorStop(1,'#ffd670');c.fillStyle=g;c.beginPath();c.arc(X,Y,R,0,TAU);c.fill();c.clip();
 c.fillStyle='rgba(222,170,84,.5)';for(const[a,b,r]of[[-.4,-.36,.17],[.4,-.5,.12],[.5,.12,.19],[-.08,.42,.15],[-.62,.2,.11]]){c.beginPath();c.arc(X+a*R,Y+b*R,r*R,0,TAU);c.fill()}return hinhTrang=o}
function choTrang(k,p,S){const w=k.x1-k.x0,cx=(k.x0+k.x1)/2+w*.02,cy=Math.max(.09,k.y0-.078);return[(cx+Math.cos(p)*w*.4)*S,(cy+Math.sin(p)*.05)*S,Math.sin(p)]}
function trangNho(c,k,t,S,truoc){const P=t/VONG_TRANG*TAU,[x,y,z]=choTrang(k,P,S),r=S*.062*(1+.14*z),b2=k.nhe?2:1;
 for(let i=1;i<=16;i+=b2){const[a,b,q]=choTrang(k,P-.16-i*.085,S);if((q>0)!==truoc)continue;const f=1-i/17,l=(rnd(i)-.5)*.035*S;if(i%4===(k.nhe?3:2))sao(c,a,b+l,S*.02,'#fff3c0',f*(.55+.45*Math.sin(t*1.5+i)));else dom(c,a,b+l,S*(.006+.009*f),'#fff0b0',.85*f)}
 if((z>0)!==truoc)return;c.drawImage(layTrang(),x-r*2,y-r*2,r*4,r*4);const W=r*1.7,m=c.globalAlpha;c.globalAlpha=m*.95;c.drawImage(cum(['#ffffff','#dfe6f6','#b8c4e0'],0),x-r*1.35+Math.sin(t*.8)*r*.12,y+r*.12,W,W*.69);c.globalAlpha=m}
/* ánh trăng: dựng sẵn ba tấm (đuôi, giữa, đầu) một lần cho mỗi loài rồi chuyển dần theo trăng */
function anhTrang(c,k,t,S){let A=anhT.get(k.imgMat);if(!A){const N=240;A=[-1,0,1].map(u=>{const o=document.createElement('canvas');o.width=o.height=N;const x=o.getContext('2d'),[X]=choTrang(k,Math.acos(u),N);dom(x,X,(k.y0+.09)*N,N*.36,'#fff2c0',1);x.globalCompositeOperation='destination-in';dan(x,k,k.imgMat,N);return o});anhT.set(k.imgMat,A)}
 const p=t/VONG_TRANG*TAU,u=Math.cos(p),m=.55+.25*Math.sin(p);c.save();c.globalCompositeOperation='screen';[Math.max(0,-u),1-Math.abs(u),Math.max(0,u)].forEach((f,i)=>{if(f<.02)return;c.globalAlpha=m*f;c.drawImage(A[i],0,0,S,S)});c.restore()}
/* bóng bảy màu: bảy cái bóng nối phía đuôi, uốn theo nhịp bơi. Nhuộm sẵn một lần cho mỗi hình cá rồi dùng chung */
const BONG_MAU=['#ff5a6a','#ff9f3f','#ffe04a','#5fd87a','#3fb8f0','#6a7af0','#c06af0'],khoBong=new WeakMap();
function layBong(im){let B=khoBong.get(im);if(!B){B=BONG_MAU.map(m=>{const o=document.createElement('canvas');o.width=o.height=300;const x=o.getContext('2d');x.drawImage(im,0,0,300,300);x.globalCompositeOperation='source-atop';x.globalAlpha=.86;x.fillStyle=m;x.fillRect(0,0,300,300);return o});khoBong.set(im,B)}return B}
function bongMau(c,k,t,S){const B=layBong(k.img),cy=(k.y0+k.y1)/2,[ox,oy,w]=k.khung;
 for(let i=6;i>=0;i--){const n=i+1,p=t*1.7-n*.55,d=n*(.026+.006*Math.sin(t*.9)),z=1-n*.022;c.save();c.globalAlpha*=.86-i*.085;c.translate((k.x1-d)*S,(cy+Math.sin(p)*.0065*n)*S);c.rotate(Math.sin(p-.8)*.012*n);c.scale(z,z);c.drawImage(B[i],(ox-k.x1)*S,(oy-cy)*S,w*S,w*S);c.restore()}}
/* phan: bỏ trống là vẽ đủ; 'than' chỉ con cá; 'sau', 'truoc' chỉ phần bay sau lưng, trước mặt. k.nhe: bớt hạt cho ao đông */
function veCa(c,k,t,S,phan){const B=['#ffe066','#8fd0ff','#e2a8ff','#ffffff'];
 const lop=truoc=>{if(k.kieu==='bui'){bui(c,k,t,S,truoc,k.nhe?26:54,k.sac||B);if(!k.con)[[.6,'#8fd0ff','#2f5fc0',.036,1],[3.5,'#ffb0a0','#c04a6a',.026,0]].forEach(([p,a,b,r,v])=>{const[x,y,z]=quyDao(k,p+t/VONG*TAU,S);if((z>0)===truoc)hanhTinh(c,x,y,S*r*(1+.15*z),a,b,v)})}
  if(k.kieu==='vay_sao'||k.kieu==='dom_sao')bui(c,k,t,S,truoc,k.nhe?14:22,B);
  if(k.kieu==='sao_choi'){k.ds.forEach((d,i)=>saoChoi(c,k,t,S,truoc,d,i));if(k.dom)for(let i=0;i<12;i++){const x=(k.x0+(k.x1-k.x0)*rnd(i+7)+.025*Math.sin(t*.8+i))*S,y=(k.y0-.05+(k.y1-k.y0+.1)*rnd(i+70)+.025*Math.cos(t*.7+i*2))*S;if((i%3===0)===truoc)dom(c,x,y,S*.017,'#e4ff7a',Math.max(0,Math.sin(t*1.4+i*1.3)))}}
  if(k.kieu==='may')vongMay(c,k,t,S,truoc);if(k.kieu==='trang')trangNho(c,k,t,S,truoc);if(k.kieu==='bong'&&!truoc)bongMau(c,k,t,S);
  if(k.kieu==='lan_tinh'&&!truoc)for(let i=0;i<(k.nhe?36:70);i++){const f=(t/VONG+rnd(i))%1,x=k.x0+.2-f*.33,y=(k.y0+k.y1)/2+(rnd(i+30)-.5)*(.16+.34*f)+.02*Math.sin(t+i);dom(c,x*S,y*S,S*(.015+.02*rnd(i+60)),i%3?'#35e8ff':'#b4ffd8',Math.sin(f*Math.PI));if(i%7===0)sao(c,x*S,y*S,S*.024,'#d8ffff',Math.sin(f*Math.PI))}};
 if(phan==='sau')return lop(false);if(phan==='truoc')return lop(true);if(phan!=='than')lop(false);dan(c,k,k.img,S);
 if(k.kieu==='chay')chay(c,k,t,S);if(k.kieu==='trang')anhTrang(c,k,t,S);
 if(k.kieu==='vay_sao')c.drawImage(phu(k,S,x=>troiSao(x,k,t,S,.55)),0,0);
 if(k.kieu==='dom_sao')c.drawImage(phu(k,S,x=>troiSao(x,k,t,S,1)),0,0);
 if(k.kieu==='vay_chop'||k.kieu==='ngoc'){const f=(t/(VONG*.6))%1,x0=(k.x1+.15-f*(k.x1-k.x0+.4))*S;c.save();c.globalCompositeOperation=k.kieu==='ngoc'?'screen':'lighter';c.drawImage(phu(k,S,x=>{const g=x.createLinearGradient(x0-S*.13,0,x0+S*.13,S*.08);const m=k.kieu==='ngoc'?['#ff7ac0','#ffe08a','#7ad8ff']:[k.mau[1],k.mau[0],k.mau[1]];g.addColorStop(0,rgba(m[0],0));g.addColorStop(.3,rgba(m[0],.26));g.addColorStop(.5,rgba(m[1],.38));g.addColorStop(.7,rgba(m[2],.26));g.addColorStop(1,rgba(m[2],0));x.fillStyle=g;x.fillRect(0,0,S,S)}),0,0);c.restore();
  k.diem.forEach(([x,y],i)=>{let a;if(k.kieu==='ngoc')a=Math.max(0,Math.sin(t*1.25+i*2.4));else a=Math.exp(-Math.pow((x*S-x0)/(S*.09),2));sao(c,x*S,y*S,S*(.026+.016*rnd(i)),k.mau[i%k.mau.length],a)})}
 if(k.kieu==='ngoc_trai'){k.diem.forEach(([x,y],i)=>{const a=.35+.65*Math.max(0,Math.sin(t*1.1+i*1.7)),r=S*(.013+.008*rnd(i)),X=x*S,Y=y*S;dom(c,X,Y,r*2.8,'#ffe6f4',a*.8);const g=c.createRadialGradient(X-r*.35,Y-r*.35,0,X,Y,r);g.addColorStop(0,rgba('#ffffff',a));g.addColorStop(.6,rgba('#ffe3ef',a));g.addColorStop(1,rgba('#b9c8ff',a));c.fillStyle=g;c.beginPath();c.arc(X,Y,r,0,TAU);c.fill()});
  for(let i=0;i<9;i++){const f=(t/VONG+rnd(i+5))%1,x=(k.x0+(k.x1-k.x0)*rnd(i+40)+.012*Math.sin(t*1.2+i))*S,y=(k.y1-(k.y1-k.y0+.12)*f)*S,r=S*(.008+.009*rnd(i+3)),a=Math.sin(f*Math.PI);if(Math.hypot(x/S-k.ex,y/S-k.ey)<.09)continue;const g=c.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);g.addColorStop(0,rgba('#ffffff',a));g.addColorStop(1,rgba('#ffc9e4',a*.75));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()}}
 if(phan!=='than')lop(true)}
window.HieuUng = { veCa, VONG };
})();
