"""Ghi danh sách file của game vào sw.js để chơi được khi mất mạng. Chạy ở thư mục gốc: python thu/ke_file.py"""
import glob, re
ds = ['./', 'index.html', 'manifest.webmanifest'] + sorted(f.replace('\\', '/') for d in ('js', 'font', 'hinh') for f in glob.glob(d + '/*') if not f.endswith('.txt'))
s = open('sw.js', encoding='utf8').read()
s = re.sub(r"const FILE = \[.*?\];", lambda m: 'const FILE = [' + ', '.join(f"'{f}'" for f in ds) + '];', s, flags=re.S)
open('sw.js', 'w', encoding='utf8', newline='').write(s)
print(len(ds), 'file')
