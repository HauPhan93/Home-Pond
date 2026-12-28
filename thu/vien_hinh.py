"""Đo phần có hình thật trong các file cá, bạn còn viền trống rồi ghi vào bảng VIEN của js/huongdan.js. Chạy ở thư mục gốc, sau khi thêm hay đổi hình: python -X utf8 thu/vien_hinh.py"""
import re, json, os
from PIL import Image
t = ''.join(open(f'js/{f}.js', encoding='utf8').read() for f in ('luat', 'luatsong', 'luatnuoi'))
V = {}
for m in sorted(set(re.findall(r"^  ([A-Z]\d\d[a-z]?): \{ (?:ten|von):", t, re.M))):
    for d in ('', '_lon', '_con', '_giong') + (('_quy',) if m == 'C02' else ()):   # C02_quy: hình minh hoạ cá hiếm
        p = f'hinh/{m}{d}.webp'
        if not os.path.exists(p): continue
        i = Image.open(p).convert('RGBA'); x, y, r, b = i.getchannel('A').point(lambda v: 255 * (v > 20)).getbbox()
        if (r - x) * (b - y) < i.width * i.height * .97: V[m + d] = [x, y, r - x, b - y, i.width, i.height]
s = open('js/huongdan.js', encoding='utf8', newline='').read()
s, n = re.subn(r'const VIEN = \{.*?\};', 'const VIEN = ' + json.dumps(V, separators=(',', ':')).replace('"', '') + ';', s, count=1); assert n == 1
open('js/huongdan.js', 'w', encoding='utf8', newline='').write(s); print(len(V), 'hình')
