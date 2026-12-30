"""Soát bản dịch: câu nào trong game chưa có tiếng Anh, chỗ điền số có khớp không. Chạy ở thư mục gốc: python -X utf8 thu/kiem_dich.py"""
import re, html
VN = re.compile(r"[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]", re.I)
doc = lambda p: open(p, encoding='utf8').read()

def quet(s):
    ks = []
    def chuoi(i):
        c = s[i]; j = i + 1; t = ''
        while s[j] != c:
            if s[j] == '\\': j += 1
            t += s[j]; j += 1
        return t, j + 1
    def mau(i):
        j = i + 1; t = ''; n = 0
        while s[j] != '`':
            if s.startswith('${', j): j = bo(j + 2); t += '{%d}' % n; n += 1; continue
            t += s[j]; j += 1
        return t, j + 1
    def bo(j):
        d = 0
        while True:
            c = s[j]
            if c in "'\"": j = chuoi(j)[1]; continue
            if c == '`': j = mau(j)[1]; continue
            if c == '{': d += 1
            if c == '}':
                if d == 0: return j + 1
                d -= 1
            j += 1
    for m in re.finditer(r"\bDich(\(?)(['`])", s):
        i = m.end() - 1; ks.append(chuoi(i)[0] if s[i] == "'" else mau(i)[0])
    return ks

t = doc('js/tieng.js'); t = t[t.index('const EN = {'):t.index('\nlet ma')]
EN = {}
for m in re.finditer(r"""'((?:[^'\\]|\\.)*)': (?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""", t): EN[m[1]] = m[2] if m[2] is not None else m[3]
can = {}
for f in ('choi', 'nuoi', 'caidat', 'huongdan', 've', 'luat', 'luatsong', 'vesong', 'tiemca', 'giocau', '../cau/js/vecau', '../cau/js/doca'):
    for k in quet(doc(f'js/{f}.js')): can.setdefault(k, f)
for f in ('luat', 'luatnuoi', 'luatsong'):
    for m in re.finditer(r"\b(?:ten|sp|nut|rieng): '([^']*)'", doc(f'js/{f}.js')): can.setdefault(m[1], f)
for m in re.finditer(r"\b(?:ten|chuyen): '([^']*)'", doc('js/caho.js')): can.setdefault(m[1], 'caho')
for k in re.findall(r"'([^']*)'", re.search(r'NOI = \[(.*?)\]', doc('cau/js/luatcau.js'))[1]): can.setdefault(k, 'luatcau')
h = doc('index.html') + doc('cau/index.html'); h = re.sub(r'<head>.*?</head>|<!--.*?-->|<script.*?</script>', '', h, flags=re.S)
for x in re.findall(r'>([^<>]+)<', h) + re.findall(r'(?:aria-label|placeholder)="([^"]+)"', h):
    x = html.unescape(x).strip()
    if (VN.search(x) or x in EN) and x != 'Tiếng Việt': can.setdefault(x, 'index')
# chữ Việt không dấu (xu, Mua...) mà quên bọc Dich
for f in ('choi', 'nuoi', 'caidat', 'huongdan', 've', 'tiemca'):
    for i, l in enumerate(doc(f'js/{f}.js').split('\n'), 1):
        for m in re.finditer(r"(\bDich\(?)?(`[^`]*\b(?:xu|Mua|quái)\b[^`]*`|'(?:Mua |[^'`]* xu\b)[^'`]*')", l):
            if not m[1]: print('CHƯA BỌC', f, i, m[2][:60])
thieu = [(f, k) for k, f in can.items() if k and k not in EN]
lech = [k for k in EN if sorted(re.findall(r'\{\d\}', k)) != sorted(re.findall(r'\{\d\}', EN[k]))]
print('câu trong game:', len(can), '| câu đã dịch:', len(EN))
for f, k in thieu: print('THIẾU', f, repr(k))
for k in lech: print('LỆCH CHỖ ĐIỀN', repr(k))
for k in EN:
    if k not in can: print('thừa', repr(k))
