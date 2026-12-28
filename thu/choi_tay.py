"""Chơi thử từng màn cửa sông ngay trên trang game thật, bấm vào màn hình và nút như tay người.
python -X utf8 thu/choi_tay.py 1,2,3 [kha|nhanh|tb] [ipad|dt]     THAT=1 để thử bản đang chạy trên mạng; KEM=số màn chạy cùng lúc (mặc định 4)"""
import http.server,threading,subprocess,sys,json,os,tempfile,urllib.request,concurrent.futures as F
D=os.path.dirname(os.path.abspath(__file__));G=os.path.join(D,'..');MAN=[int(x) for x in sys.argv[1].split(',')];KIEU=(sys.argv+['kha'])[2] if len(sys.argv)>2 else 'kha';MAY=sys.argv[3] if len(sys.argv)>3 else 'ipad'
CO={'ipad':'1080,736','dt':'852,393'}[MAY];MANG='https://hauphan93.github.io/Home-Pond/';THAT=os.environ.get('THAT');KQ={};NHO={};khoa=threading.Lock()
def lay(p):
    if not THAT:return open(os.path.join(G,p),'rb').read()
    with khoa:
        if p not in NHO:NHO[p]=urllib.request.urlopen(MANG+p,timeout=30).read()
        return NHO[p]
class X(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a):pass
    def gui(s,b,k):s.send_response(200);s.send_header('Content-Type',k);s.send_header('Content-Length',str(len(b)));s.end_headers();s.wfile.write(b)
    def do_POST(s):d=json.loads(s.rfile.read(int(s.headers['Content-Length'])));k=KQ[d['man']];k[1]=d;k[0].set();s.gui(b'','text/plain')
    def do_GET(s):
        p=s.path.split('?')[0].lstrip('/')
        try:
            if p.startswith('m'+''.join(c for c in p[1:].split('/')[0] if c.isdigit())+'.html'):
                m=p[1:-5];d=lay('index.html').decode().replace('<script','<script>window.THU={MAN:%s,KIEU:"%s"};%s</script><script'%(m,KIEU,open(D+'/tay.js',encoding='utf-8').read()),1).encode();return s.gui(d,'text/html; charset=utf-8')
            s.gui(lay(p),{'js':'application/javascript','css':'text/css','webp':'image/webp','png':'image/png','woff2':'font/woff2'}.get(p.rsplit('.',1)[-1],'application/octet-stream'))
        except Exception:s.send_error(404)
class V(http.server.ThreadingHTTPServer):request_queue_size=256
v=V(('127.0.0.1',0),X);threading.Thread(target=v.serve_forever,daemon=True).start()
def mot(m):
    KQ[m]=[threading.Event(),None]
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tam:
        p=subprocess.Popen([r'C:\Program Files\Google\Chrome\Application\chrome.exe','--headless=new','--no-first-run','--mute-audio','--disable-background-timer-throttling','--user-data-dir='+tam,'--window-size='+CO,'--remote-debugging-port=0',f'http://127.0.0.1:{v.server_port}/m{m}.html'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        try:KQ[m][0].wait(int(os.environ.get('CHO','420')))
        finally:subprocess.run(['taskkill','/PID',str(p.pid),'/T','/F'],capture_output=True)
    d=KQ[m][1];print(json.dumps(d,ensure_ascii=False) if d else f'{{"man":{m},"pha":"qua gio"}}',flush=True);return d
def lay1(p):                                     # tải sẵn cả bản trên mạng, tám file một lúc, rồi mới chơi
    for i in range(4):
        try:NHO[p]=urllib.request.urlopen(MANG+p,timeout=30).read();return
        except Exception:pass
if THAT:
    lay1('sw.js');ds=[x for x in NHO['sw.js'].decode().split('const FILE = [')[1].split('];')[0].replace("'",'').split(', ') if x!='./']
    with F.ThreadPoolExecutor(8) as e:list(e.map(lay1,ds))
    print('thieu',[x for x in ds if x not in NHO],'co',len(NHO),file=sys.stderr)
with F.ThreadPoolExecutor(int(os.environ.get('KEM','4'))) as e:list(e.map(mot,MAN))
