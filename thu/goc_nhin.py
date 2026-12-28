"""Lấy bộ xoay 8 hướng ở ../11_Xoay_8_Huong đưa vào game: hình ngang (thay hình cũ, giữ đúng chỗ và cỡ để khớp chân càng không lệch), hình chéo (_x1), hình chính diện (_x2),
rồi ghi js/gocnhin.js. Hướng bên trái thì game tự lật gương.   python -X utf8 thu/goc_nhin.py [E01 Q04 ...]   (không ghi mã nào thì làm hết)"""
import os,sys,re,json
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));H=os.path.join(D,'..','hinh');B=os.path.join(D,'..','..','11_Xoay_8_Huong');n=512
GIU={'R01':(0.736,.40,0.522)}                      # con giữ hình ngang cũ (rô-bốt vươn tay): cỡ, chỗ trục xoay trên hình cũ
NGANG_CU={'Q08','E19'};NGUONG={'E07':.7,'E19':.8}      # con giữ hình ngang đang có (chum tách lớp, cánh chuồn tách rời); con có dáng hơi khác hình cũ thì nhận mức trùng thấp hơn
SONG={'E05':(0,1.06),'E10':(0,1.12),'E11':(0,0),'E12':(0,0),'E14b':(1,0),'E21':(0,0),'E22':(0,0),'E25':(1,0),'Q03b':(1,0),'Q06b':(0,0),'Q11':(0,0),'Q12':(0,.9),'Q14':(0,0),'Q15':(0,0),'D06':(0,0),'E15':(0,0),'E23':(1,0),'E24':(0,0),'Q13':(0,0),'E10h':(0,.82),'Q03h':(1,0),'Q06h':(1,0),'E05h':(0,.82),'E11h':(0,0),'E12h':(1,.94),'E13':(0,0),'Q11h':(1,.9),'Q12h':(1,0),'Q14h':(0,0),'C16b':(0,0),'D06h':(1,0),'E14h':(1,0),'E15h':(1,0),'E21h':(0,0),'E22h':(0,0),'E24h':(0,0),'E25h':(1,0),'Q15h':(0,0),'E13h':(0,0),'E23h':(1,0),'Q13h':(0,0)}   # quái và bạn (mã có h) ở cửa sông: so cỡ với hình ngang (0) hay hình chéo (1); số sau là cỡ tự chọn khi dáng khác quá, nhỏ hơn 1 là thu nhỏ quanh giữa thân
VIEN=1.5                                           # hình xoay của quái cửa sông cao hơn hình ngang bấy nhiêu lần, chừa chỗ cho sừng, vây
CAO_HON={'Q12':1.8,'Q15':1.8,'Q15h':1.8}                      # con có đuôi dài thì chừa nhiều hơn
THAY={'Q03b','Q03h'}                                      # con thay luôn hình đứng bằng hình chéo mới (người trong dưa to hơn bản cũ); chỉ làm một lần
TEN=lambda t:t+'_lon' if t[0]=='C' else t
def bb(a,k=40):
    ys,xs=np.where(a>k);return xs.min(),ys.min(),xs.max()+1,ys.max()+1
def dat(im,s,tx,ty):                             # phóng và đặt vào ô 512, nhân sẵn độ trong để viền không bị quầng
    a=np.array(im).astype(np.float32);a[...,:3]*=a[...,3:]/255;z=np.stack([np.array(Image.fromarray(a[...,k]).transform((n,n),Image.AFFINE,(1/s,0,-tx/s,0,1/s,-ty/s),Image.BICUBIC)) for k in range(4)],-1)
    z[...,3]=np.clip(z[...,3],0,255);z[...,:3]=np.where(z[...,3:]>0,np.clip(z[...,:3]*255/np.maximum(z[...,3:],1),0,255),0);return Image.fromarray(z.round().astype(np.uint8),'RGBA')
def khop(cu,moi):                                # tìm cỡ và chỗ đặt để hình ngang mới trùng hình cũ nhiều nhất
    o=cu.resize((n,n),3).getchannel('A');na=moi.getchannel('A');b=bb(np.array(o));c=bb(np.array(na));f=n/96;A=np.array(o.resize((96,96),4))>100;best=(0,)
    s0=((b[2]-b[0])/(c[2]-c[0])+(b[3]-b[1])/(c[3]-c[1]))/2;ox,oy,cx,cy=(b[0]+b[2])/2,(b[1]+b[3])/2,(c[0]+c[2])/2,(c[1]+c[3])/2
    for s in s0*np.linspace(.88,1.12,13):
        w0=np.array(na.transform((160,160),Image.AFFINE,(f/s,0,cx-80*f/s,0,f/s,cy-80*f/s),2))>100
        for x in range(73-round(ox/f),88-round(ox/f)):
            for y in range(73-round(oy/f),88-round(oy/f)):
                if x<0 or y<0 or x>64 or y>64:continue
                w=w0[y:y+96,x:x+96];u=(A&w).sum()/(A|w).sum()
                if u>best[0]:best=(u,s,(80-x)*f-cx*s,(80-y)*f-cy*s)
    return best
def ghi(im,ten):
    c=bb(np.array(im)[...,3],8);d=6-c[0] if c[0]<6 and c[2]<n-12 else n-6-c[2] if c[2]>n-6 and c[0]>12 else 0   # sát mép thì nhích vào vài điểm
    if d and '_x' in ten:im=im.transform(im.size,Image.AFFINE,(1,0,-d,0,1,0));print(ten,'nhích',d)
    a=np.array(im)[...,3];mep=max(a[0].max(),a[-1].max(),a[:,0].max(),a[:,-1].max());im.save(os.path.join(H,ten+'.webp'),quality=88,method=4);return '' if mep<60 else ' CHẠM MÉP '+ten
J=os.path.join(D,'goc_nhin.json');CHO=json.load(open(J)) if os.path.exists(J) else {}   # chỗ đặt đã khớp với hình cũ, chạy lại thì dùng lại để không lệch dần
F=os.path.join(D,'..','js','gocnhin.js');cu=json.loads(re.search(r'\{.*\}',open(F,encoding='utf8').read())[0]) if os.path.exists(F) else {}
FS=os.path.join(D,'..','js','gocsong.js');SG=json.loads(re.search(r'\{.*\}',open(FS,encoding='utf8').read())[0]) if os.path.exists(FS) else {}
def song(t):                                     # hình vẽ phẳng, không vuông: giữ hình ngang cũ, thêm _x1, _x2 cùng cỡ
    if t in THAY and t in CHO:print(t,'đã thay hình, bỏ qua');return
    c=Image.open(os.path.join(H,t+'.webp')).convert('RGBA');m=max(c.size);q=Image.new('RGBA',(m,m));q.paste(c,((m-c.width)//2,(m-c.height)//2));im=[Image.open(f'{B}/{t}_xoay8/{t}_xoay8_{v}.png').convert('RGBA') for v in('0_phai','1_cheo_truoc_phai','2_truoc')];w,h=im[0].size;k,tay=SONG[t]
    trung,s,tx,ty=CHO.get(t) or khop(q,im[k]);CHO[t]=[round(float(x),4) for x in(trung,s,tx,ty)]
    if 0<tay<1:tx+=s*(1-tay)*w/2;ty+=s*(1-tay)*h*.45;s*=tay
    elif tay:a=bb(np.array(q.resize((n,n),3))[...,3]);b=bb(np.array(im[k])[...,3]);s=tay;tx=(a[0]+a[2]-(b[0]+b[2])*s)/2;ty=(a[1]+a[3]-(b[1]+b[3])*s)/2
    f=m/n;s*=f;tx=tx*f-(m-c.width)/2;ty=ty*f-(m-c.height)/2;ca=round(c.height*CAO_HON.get(t,VIEN));le=(ca-c.height)/2;ra=[]
    for i in(1,2):
        b=bb(np.array(im[i])[...,3],8);ro=int(max(w/2-b[0],b[2]-w/2)*s+5)*2;a=np.array(im[i]).astype(np.float32);a[...,:3]*=a[...,3:]/255
        nho=[Image.fromarray(a[...,z]) for z in range(4)]
        z=np.stack([np.array(g.resize((round(w*s),round(h*s)),Image.LANCZOS).transform((ro,ca),Image.AFFINE,(1,0,round(w*s)/2-ro/2,0,1,-(ty+le)),Image.BICUBIC)) for g in nho],-1)
        z[...,3]=np.clip(z[...,3],0,255);z[...,:3]=np.where(z[...,3:]>0,np.clip(z[...,:3]*255/np.maximum(z[...,3:],1),0,255),0);g=Image.fromarray(z.round().astype(np.uint8),'RGBA');g.save(os.path.join(H,f'{t}_x{i}.webp'),quality=88,method=4)
        if t in THAY and i==1:e=bb(z[...,3],8);k2=int(e[3]-e[1]+4);d=int(e[1]-2);g.crop((0,d,ro,d+k2)).save(os.path.join(H,t+'.webp'),quality=90,method=4)
        A=np.array(g)[...,3];ra.append('CHẠM MÉP' if max(A[0].max(),A[-1].max())>60 else 'ok')
    SG[t]=[0,round(ca/k2,3),round(float((d+k2/2-ca/2)/k2),3),round(k2/c.height,3)] if t in THAY else [round(float(w/2*s+tx-c.width/2)/c.height,3),round(ca/c.height,3)];print(t,'trùng %.2f'%trung,'trục lệch',SG[t],ra)
for t in sys.argv[1:] or sorted(x[:-6] for x in os.listdir(B) if x.endswith('_xoay8')):
    if t in SONG:song(t);continue
    if t in('E16b','E16h'):print(t,'hàu đứng yên một chỗ, không quay người, giữ hình nhìn thẳng');continue
    if not os.path.exists(os.path.join(H,TEN(t)+'.webp')):print(t,'game chưa có con này, bỏ qua');continue
    im=[Image.open(f'{B}/{t}_xoay8/{t}_xoay8_{v}.png').convert('RGBA') for v in('0_phai','1_cheo_truoc_phai','2_truoc')];w,h=im[0].size;loi=''
    if t in GIU:s,u,v=GIU[t];trung=1;ty=v*n-h/2*s
    else:
        trung,s,tx,ty=CHO.get(t) or khop(Image.open(os.path.join(H,TEN(t)+'.webp')).convert('RGBA'),im[0]);u=(w/2*s+tx)/n
        if trung<NGUONG.get(t,.9):print(t,'chỉ trùng %.2f với hình trong game, BỎ QUA, xem lại'%trung);continue
        CHO[t]=[round(float(x),4) for x in(trung,s,tx,ty)];loi+='' if t in NGANG_CU else ghi(dat(im[0],s,tx,ty),TEN(t))
    for k in(1,2):loi+=ghi(dat(im[k],s,n/2-w/2*s,ty),f'{TEN(t)}_x{k}')
    cu[TEN(t)]=round(u-.5,3);print(t,'trùng %.2f, cỡ %.2f, trục lệch %.3f'%(trung,s,u-.5),loi)
open(F,'w',encoding='utf8',newline='\n').write('/* con nào có hình chéo (_x1) và chính diện (_x2) để xoay người; số là trục xoay lệch khỏi giữa hình ngang. Do thu/goc_nhin.py ghi, đừng sửa tay */\nwindow.GOC_NHIN = '+json.dumps(cu)+';\n')
json.dump(CHO,open(J,'w'),indent=0)
open(FS,'w',encoding='utf8',newline='\n').write('/* quái cửa sông có hình chéo (_x1), chính diện (_x2) để xoay người; số là trục xoay lệch khỏi giữa hình ngang, tính theo chiều cao, và hình xoay cao gấp mấy lần hình ngang (con thay hình đứng thì thêm: tâm lệch lên, cao gấp mấy lần bản cũ). Do thu/goc_nhin.py ghi, đừng sửa tay */\nwindow.GOC_SONG = '+json.dumps(SG,sort_keys=True)+';\n')
