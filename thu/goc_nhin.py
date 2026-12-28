"""Lấy bộ xoay 8 hướng ở ../11_Xoay_8_Huong đưa vào game: hình ngang (thay hình cũ, giữ đúng chỗ và cỡ để khớp chân càng không lệch), hình chéo (_x1), hình chính diện (_x2),
rồi ghi js/gocnhin.js. Hướng bên trái thì game tự lật gương.   python -X utf8 thu/goc_nhin.py [E01 Q04 ...]   (không ghi mã nào thì làm hết)"""
import os,sys,re,json
import numpy as np
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__));H=os.path.join(D,'..','hinh');B=os.path.join(D,'..','..','11_Xoay_8_Huong');n=512
GIU={'R01':(0.736,.40,0.522)}                      # con giữ hình ngang cũ (rô-bốt vươn tay): cỡ, chỗ trục xoay trên hình cũ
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
for t in sys.argv[1:] or sorted(x[:-6] for x in os.listdir(B) if x.endswith('_xoay8')):
    if not os.path.exists(os.path.join(H,TEN(t)+'.webp')):print(t,'game chưa có con này, bỏ qua');continue
    im=[Image.open(f'{B}/{t}_xoay8/{t}_xoay8_{v}.png').convert('RGBA') for v in('0_phai','1_cheo_truoc_phai','2_truoc')];w,h=im[0].size;loi=''
    if t in GIU:s,u,v=GIU[t];trung=1;ty=v*n-h/2*s
    else:
        trung,s,tx,ty=CHO.get(t) or khop(Image.open(os.path.join(H,TEN(t)+'.webp')).convert('RGBA'),im[0]);u=(w/2*s+tx)/n
        if trung<.9:print(t,'chỉ trùng %.2f với hình trong game, BỎ QUA, xem lại'%trung);continue
        CHO[t]=[round(float(x),4) for x in(trung,s,tx,ty)];loi+=ghi(dat(im[0],s,tx,ty),TEN(t))
    for k in(1,2):loi+=ghi(dat(im[k],s,n/2-w/2*s,ty),f'{TEN(t)}_x{k}')
    cu[TEN(t)]=round(u-.5,3);print(t,'trùng %.2f, cỡ %.2f, trục lệch %.3f'%(trung,s,u-.5),loi)
open(F,'w',encoding='utf8',newline='\n').write('/* con nào có hình chéo (_x1) và chính diện (_x2) để xoay người; số là trục xoay lệch khỏi giữa hình ngang. Do thu/goc_nhin.py ghi, đừng sửa tay */\nwindow.GOC_NHIN = '+json.dumps(cu)+';\n')
json.dump(CHO,open(J,'w'),indent=0)
