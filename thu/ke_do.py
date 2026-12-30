# ghi bảng loài và bộ đồ từ js/tiemdo.js vào cau/js/luatcau.js, để hồ câu chung và máy chủ biết có những bộ nào. Chạy lại khi tiệm cá thêm loài hay thêm bộ
import re,json,os
G=os.path.dirname(os.path.abspath(__file__))+'/../';d=lambda f:open(G+f,encoding='utf8',newline='').read();s=d('js/tiemdo.js')
def goi(ten,s=s):
    i=s.index(ten)+len(ten);i=s.index('{',i);return json.JSONDecoder().raw_decode(s[i:])[0]
i0=s.index('LOAI:');LOAI={m:json.JSONDecoder().raw_decode(s[s.index('{',s.index('\n'+m+': ',i0)):])[0] for m in re.findall(r'\n(C\d\d): \{',s[i0:])};TRANG=goi('DoCa.TRANG');BONG=goi('DoCa.BONG')
TEN=dict(re.findall(r"(C\d\d): ?\{[^{}]*?ten: ?'([^']+)'",d('js/luat.js')+d('js/luatnuoi.js')))
CO=dict(C00=.66,C02=.78,C06=.76,C03=.95,C19=.64,C28=1.1,C05=.7,C18=.64,C10=.78,C01=.8,C17=.72,C27=.72,C25=.9,C24=.78,C29=.88,C26=1.02,C09=1.02,C15=.8,C31=.64,C32=.7,C33=.66,C34=.68,C35=.7,C36=.68)      # bề dài thân, 1 là 96 điểm trong cảnh hồ
KY={l:[float(a),float(b)] for l,a,b in re.findall(r"(C\d\d): \{ von:[^{}]*?ky: ([\d.]+), +lech: ([\d.]+)",d('js/luatnuoi.js'))}      # ký chuẩn và độ chênh, y như cá nuôi trong ao
# cá hô và cá anh vũ có bản hiếm riêng ở hồ câu nên không bơi chung với cá thường
r=[]
for l in CO:
    b=LOAI[l]['bac'];r.append([l,TEN[l][0].lower()+TEN[l][1:],CO[l],TRANG[l]['b'],BONG[l]['b'] if l in BONG else -1]+[' '.join(b[str(i)]) for i in(2,3,4,5)]+KY[l])
f='cau/js/luatcau.js';s=d(f);s2=re.sub(r"const CA = \[.*?\];\n",lambda m:'const CA = [\n  '+',\n  '.join(json.dumps(x,ensure_ascii=False) for x in r)+'];\n',s,count=1,flags=re.S);assert s2!=s or 'C00' in s;open(G+f,'w',encoding='utf8',newline='').write(s2);print(len(r),'loài')
