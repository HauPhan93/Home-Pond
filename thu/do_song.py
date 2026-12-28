"""Cho máy chơi thử 12 màn cửa sông bằng luật thật: python -X utf8 thu/do_song.py <số ván> [ten={json chỉnh SONG}]...
MAN=1,2,3 để chỉ đo vài màn, MOC=1000 để bốc bộ ván khác, KIEU=nhanh,dungY,vua,vung; CO=1200x150 (iPad: bề ngang ao x mép cột nút), điện thoại là 1953x250; LUU=file để ghi kết quả"""
import http.server,threading,queue,subprocess,sys,json,os,tempfile
D=os.path.dirname(os.path.abspath(__file__));J=os.path.join(D,'..','js','')
doc=lambda f:open(f,encoding='utf-8').read()
s=doc(J+'luat.js')+'\n'+doc(J+'luatsong.js')
RONG,TRAI=os.environ.get('CO','1200x150').split('x')
N=int(sys.argv[1]);PB=[a.split('=',1) for a in sys.argv[2:]] or [['nay','{}']];MAN=[int(x) for x in os.environ.get('MAN','1,2,3,4,5,6,7,8,9,10,11,12').split(',')];KI=os.environ.get('KIEU','dungY,vua,vung').split(',')
def nguon(c):return 'self.window=self;self.TRAI='+TRAI+';self.CHINH='+c+';\n'+s+'\nObject.assign(self.Luat.song.SONG,self.CHINH);\n'+doc(D+'/may_song.js')+"\nonmessage=e=>{const[p,r,k,i]=e.data;let o;try{o=choi(k,"+RONG+",(i+"+os.environ.get('MOC','0')+")*77,r)}catch(x){o={loi:x.stack.slice(0,300)}}postMessage([p,r,k,i,o])}"
HT='''<script>const PB=%d,viec=[];for(let i=1;i<=%d;i++)for(const r of %s)for(const k of %s)for(let p=0;p<PB;p++)viec.push([p,r,k,i]);const ds=[];let con=0;(async()=>{const u=[];for(let p=0;p<PB;p++)u.push(URL.createObjectURL(new Blob([await(await fetch('/n'+p)).text()],{type:'text/javascript'})));
for(let j=0;j<%d;j++){const ws={};con++;const tiep=()=>{const v=viec.shift();if(!v){if(!--con)fetch('/kq',{method:'POST',body:JSON.stringify(ds)});return}const w=ws[v[0]]||(ws[v[0]]=Object.assign(new Worker(u[v[0]]),{onmessage:e=>{ds.push(e.data);tiep()},onerror:e=>{ds.push([v[0],v[1],v[2],v[3],{loi:e.message}]);tiep()}}));w.postMessage(v)};tiep()}})()</script>'''%(len(PB),N,json.dumps(MAN),json.dumps(KI),max(2,((os.cpu_count() or 4)-2)//2))
Q=queue.Queue()
class X(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def do_POST(s):Q.put(s.rfile.read(int(s.headers['Content-Length'])));s.send_response(200);s.send_header('Content-Length','0');s.end_headers()
    def do_GET(s):
        d=(nguon(PB[int(s.path[2:])][1]) if s.path.startswith('/n') else HT).encode();s.send_response(200);s.send_header('Content-Type','text/html; charset=utf-8' if s.path=='/' else 'text/plain; charset=utf-8');s.send_header('Content-Length',str(len(d)));s.end_headers();s.wfile.write(d)
v=http.server.ThreadingHTTPServer(('127.0.0.1',0),X);threading.Thread(target=v.serve_forever,daemon=True).start()
with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tam:
    p=subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--no-first-run','--disable-gpu','--user-data-dir='+tam,'--remote-debugging-port=0',f'http://127.0.0.1:{v.server_port}/'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    try:ds=json.loads(Q.get(timeout=int(os.environ.get('CHO','100'))))
    finally:subprocess.run(['taskkill','/PID',str(p.pid),'/T','/F'],capture_output=True)
loi={d[4]['loi'] for d in ds if 'loi' in d[4]};print('LOI',loi) if loi else None
if os.environ.get('LUU'):json.dump([PB,ds],open(os.environ['LUU'],'w'))
tb=lambda l:sum(l)/max(1,len(l))
for q,(ten,_) in enumerate(PB):
    for r in MAN:
        o=f'{ten} {r:2d}'
        for k in KI:
            x=[d[4] for d in ds if d[0]==q and d[1]==r and d[2]==k and 'loi' not in d[4]];f=lambda n:tb([a[n] for a in x])
            o+=f' | {k[:5]} {sum(a["pha"]=="thang" for a in x)}/{len(x)} duoi{f("duoi"):.2f} ca{f("ca"):.0f} loai{f("loai"):.1f} long{f("long"):.0f} sung{f("sung"):.1f} xu{f("tien"):.0f} ky{f("ky"):.0f} benh{f("benh"):.0f}/{f("thuoc"):.0f} va{f("va"):.0f}'
        print(o)
