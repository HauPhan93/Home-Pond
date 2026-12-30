"""Ghi danh sách file của game vào sw.js để chơi được khi mất mạng. Chạy ở thư mục gốc: python thu/ke_file.py"""
import glob, os, re
ds = ['./', 'index.html', 'manifest.webmanifest'] + sorted(f.replace('\\', '/') for d in ('js', 'font', 'hinh', 'hinh/the', 'cau', 'cau/js', 'cau/hinh') for f in glob.glob(d + '/*') if os.path.isfile(f) and not f.endswith('.txt'))   # hinh/skin không kê: hơn nghìn hình, dùng tới hình nào mới tải hình đó
s = open('sw.js', encoding='utf8').read()
s = re.sub(r"const FILE = \[.*?\];", lambda m: 'const FILE = [' + ', '.join(f"'{f}'" for f in ds) + '];', s, flags=re.S)
open('sw.js', 'w', encoding='utf8', newline='').write(s)
print(len(ds), 'file')
