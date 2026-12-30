/* Ao Nhà - hình cá hiếm của ao riêng. Từ hình cá thường, dựng thêm bản đổi màu, vây dài, đuôi to, bụng tròn; dùng chung cho cá bơi trong ao và hình trên thẻ. */
(function () {
'use strict';
/* mỗi loài, đo trên hình cá lớn (0..1): cuống đuôi (x, y), nửa bề cao thân, mắt (x, y, bán kính) */
const DO = {
  C00: [.37, .44, .2, .84, .48, .1], C01: [.23, .45, .17, .82, .47, .08], C02: [.24, .43, .19, .845, .46, .09], C03: [.24, .46, .15, .83, .49, .07], C05: [.23, .44, .22, .786, .47, .085], C06: [.43, .48, .19, .83, .49, .085],
  C09: [.42, .46, .19, .82, .45, .09], C10: [.18, .48, .19, .845, .505, .08], C15: [.25, .49, .17, .845, .477, .08], C17: [.25, .43, .2, .8, .486, .09], C18: [.2, .4, .24, .836, .39, .09], C19: [.41, .43, .17, .86, .477, .08], C21: [.2, .477, .24, .8, .5, .08], C24: [.245, .37, .24, .804, .35, .075],
  C25: [.18, .5, .215, .81, .47, .08], C26: [.19, .505, .15, .803, .497, .06], C27: [.19, .485, .24, .83, .456, .08], C28: [.16, .53, .14, .838, .49, .07], C29: [.22, .5, .2, .806, .5, .08], C30: [.2, .485, .165, .81, .49, .07],
  C31: [.19, .5, .225, .843, .485, .05], C32: [.17, .5, .24, .792, .472, .055], C33: [.19, .515, .125, .826, .45, .047], C34: [.17, .475, .225, .823, .478, .057], C35: [.19, .5, .29, .835, .488, .053], C36: [.235, .505, .125, .786, .506, .046],
};
const MAU = [[1, .77, .18], [.24, .86, .58], [.9, .42, .95], [1, .98, .94], [.3, .62, 1]];   // vàng kim, lục ngọc, tím hồng, trắng ngọc, lam ngọc
const RONG = 1.4, TRAI = .36, TREN = .2, PX = 448;       // khung hình rộng thêm để chứa đuôi và vây dài
const em = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, tron = (a, b, k) => a + (b - a) * k;
/* trả về hàm làm tiếp: mỗi lần gọi làm trong chừng ms mili giây, xong thì đưa ra hình */
function dungDan(im, loai, h, m) {
  const D = DO[loai]; if (!D || !im || !im.width) return null; const [px, py, ry, ex, ey, er] = D, n = 340, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n);
  const a = x.getImageData(0, 0, n, n).data, o = document.createElement('canvas'); o.width = o.height = PX; const y = o.getContext('2d'), ra = y.createImageData(PX, PX), b = ra.data, cx = (px + .93) / 2, rx = (.93 - px) / 2, t = MAU[m] || MAU[0];
  const hang = j => { for (let i = 0; i < PX; i++) {
    let u = (i + .5) / PX * RONG - TRAI, v = (j + .5) / PX * RONG - TREN, ngoai = 0;
    if (h === 3 && u < px) { const d = px - u, q = em(0, .16, d), y0 = v; v = py + (y0 - py) / (1 + .5 * em(0, .3, d)); u = px - d / (1 + .5 * q); }
    else if (h === 2) { const dx = (u - cx) / rx, dy = (v - py) / ry, r = Math.hypot(dx, dy); if (r > 1) { const truoc = em(.25, .7, dx / r), song = 1 + .05 * Math.sin(Math.atan2(dy, dx) * 9) * em(1.3, 2.4, r), g = (1 + (r - 1) / tron(1.75 * song, 1, truoc)) / r; u = cx + (u - cx) * g; v = py + (v - py) * g; ngoai = em(1.05, 1.9, r * g) * (1 - truoc); } }
    else if (h === 5 && v > py) { const w = Math.exp(-Math.pow((u - cx + .04) / (rx * .8), 2)); v = py + (v - py) / (1 + .34 * w); }
    const fx = u * n - .5, fy = v * n - .5, ix = Math.floor(fx), iy = Math.floor(fy); if (ix < 0 || iy < 0 || ix >= n - 1 || iy >= n - 1) continue;
    const p = fx - ix, q = fy - iy, w = [(1 - p) * (1 - q), p * (1 - q), (1 - p) * q, p * q], s = [(iy * n + ix) * 4, (iy * n + ix + 1) * 4, ((iy + 1) * n + ix) * 4, ((iy + 1) * n + ix + 1) * 4]; let R = 0, G = 0, B = 0, A = 0;
    for (let c = 0; c < 4; c++) { const z = a[s[c] + 3] * w[c]; R += a[s[c]] * z; G += a[s[c] + 1] * z; B += a[s[c] + 2] * z; A += z; } if (A < 1) continue; R /= A; G /= A; B /= A;
    const mat = em(er * 1.5, er * 1.05, Math.hypot(u - ex, v - ey));
    if (h === 1) { const l = Math.pow((R * .3 + G * .55 + B * .15) / 255, .8), g = Math.min(1.25, l * 1.4), bong = em(.72, 1, l) * .45, f = .88 * (1 - mat); R = tron(R, 255 * Math.min(1, t[0] * g + bong), f); G = tron(G, 255 * Math.min(1, t[1] * g + bong), f); B = tron(B, 255 * Math.min(1, t[2] * g + bong), f); }
    if (ngoai) { const g = .5 + .5 * Math.sin(u * 9 + v * 7), f = ngoai * .5, l = .55 + .45 * (R + G + B) / 765; R = tron(R, 255 * l * tron(1, .72, g), f); G = tron(G, 255 * l * tron(.8, .9, g), f); B = tron(B, 255 * l * tron(.55, 1, g), f); }   // đầu vây ánh ngũ sắc
    const c = (j * PX + i) * 4; b[c] = R; b[c + 1] = G; b[c + 2] = B; b[c + 3] = A;
  } };
  let j = 0; return ms => { const het = performance.now() + ms; while (j < PX) { hang(j++); if (!(j & 3) && performance.now() > het) return null; } y.putImageData(ra, 0, 0); return o; };
}
const hinh = (im, loai, h, m) => { const f = dungDan(im, loai, h, m); return f && f(1e9); };
window.CaHiem = { hinh, dungDan, DO, RONG, LECH: (TRAI + .5) / RONG - .5, can: h => h === 1 || h === 2 || h === 3 || h === 5 };
})();
