/* Ao Nhà - cá khối. Thổi phồng hình cá nhìn ngang thành khối có bụng, có lưng, rồi quay và uốn trong không gian bằng WebGL.
   Mỗi khung hình vẽ hết cá lên một tấm riêng (Ca3D.canvas), ve.js chép tấm đó vào ao. Máy không có WebGL thì ve.js vẽ cá kiểu cũ. */
(function () {
'use strict';
const N = 40, THUA = 2, GAN = 190, DO = 64;                                 // lưới N x N ô mỗi bên thân; con vẽ nhỏ hơn GAN thì dùng lưới thưa, gộp THUA x THUA ô làm một, để ao đông nhẹ máy; bản đồ độ dày DO x DO điểm
let gl = null, cv = null, P = null, U = {}, khoi = {}, W = 1600, H = 900, hong = false, lop = 0;
const anh = {};

const DINH = `
attribute vec3 a; attribute vec3 n;                    // a: x (đuôi -.5, đầu .5), y (xuống là dương), z; n: hướng mặt
uniform vec2 khung; uniform vec3 cho;                  // cỡ ao; chỗ đứng x, y và bề dài cá
uniform vec4 boi;                                      // pha vẫy, độ vẫy, độ cong khi quẹo, độ phồng khi nhai
uniform float lop; uniform vec2 goc;                                      // góc quay đầu, góc chúi
uniform vec4 vung[6]; uniform vec4 khop[6]; uniform vec4 than;   // khớp: vùng bị kéo theo; chỗ xoay và góc. than: giãn ngang, giãn dọc, lượn, có khớp hay không
uniform vec4 lac;                                      // món đồ treo: điểm treo x, y; góc lắc ở gốc; góc thêm theo chiều dài, để ngọn đi trễ hơn gốc
uniform vec4 cat;                                      // tấm hình chỉ là một góc của khung: mép trái, mép trên, và phóng ngang, phóng dọc
varying vec2 uv; varying vec3 huong; varying vec2 noi;
void main() {
  vec3 p = a; vec3 m = n; uv = a.xy + .5;
  if (than.w > .5) {
    for (int i = 0; i < 6; i++) {
      float w = khop[i].z * (1. - smoothstep(.5, 1.1, length((uv - vung[i].xy) / vung[i].zw))), e = cos(w), f = sin(w); vec2 g = khop[i].xy - .5, r = p.xy - g;
      p.xy = g + vec2(r.x * e - r.y * f, r.x * f + r.y * e); if (khop[i].z != 0. || khop[i].w != 0.) p.x += khop[i].w * (1. - smoothstep(.5, 1.1, length((uv - vung[i].xy) / vung[i].zw)));
    }
    p.y += sin(boi.x - (.5 - a.x) * 6.) * than.z * (.5 - a.x);
    p.x *= than.x; p.y = .5 - (.5 - p.y) * than.y;
  }
  if (lac.x > 0.) { vec2 t = lac.xy - .5, r = p.xy - t; float o = lac.z + lac.w * length(r), e = cos(o), f = sin(o); p.xy = t + vec2(r.x * e - r.y * f, r.x * f + r.y * e); }
  uv = (uv - cat.xy) * cat.zw;
  float s = clamp(.5 - a.x, 0., 1.), k = 5.2;          // s: 0 ở mõm, 1 ở chót đuôi
  float bien = boi.y * (.1 + 1.15 * s * s), pha = boi.x - s * k;
  p.z += sin(pha) * bien + boi.z * s * s;
  float doc = -(boi.y * 2.3 * s * sin(pha) - k * bien * cos(pha) + 2. * boi.z * s);   // độ dốc của thân sau khi uốn
  m = normalize(vec3(m.x - doc * m.z, m.y, m.z + doc * m.x * .5));
  p.x += (1. - cos(doc)) * .1 * s;                     // thân uốn thì ngắn lại chút
  p.y += sin(pha * 1.0 + a.y * 7.) * .012 * s;         // vây đuôi gợn
  p.z *= 1. + boi.w * .25; p.y *= 1. + boi.w * .06;
  float c = cos(goc.y), d = sin(goc.y);
  p = vec3(p.x * c - p.y * d, p.x * d + p.y * c, p.z); m = vec3(m.x * c - m.y * d, m.x * d + m.y * c, m.z);
  c = cos(goc.x); d = sin(goc.x);
  p = vec3(p.x * c - p.z * d, p.y, p.x * d + p.z * c); m = vec3(m.x * c - m.z * d, m.y, m.x * d + m.z * c);
  huong = m; float gan = 1. / (1. - p.z * .42);        // phần gần mắt thì to hơn
  vec2 q = cho.xy + p.xy * gan * cho.z; noi = q;
  gl_Position = vec4(q.x / khung.x * 2. - 1., 1. - q.y / khung.y * 2., 1. - (lop + clamp(p.z * .7 + .5 + (lac.x > 0. ? .2 * sign(a.z) * cos(goc.x) : 0.), 0., .99)) / 64., 1.);   // mỗi con một lớp sâu riêng, tối đa 124 con
}`;
const MAU = `
precision mediump float;
uniform sampler2D hinh; uniform vec4 sac; uniform vec2 xa; uniform float gio; uniform float mo;   // mo: độ trong suốt; sac: màu phủ và độ phủ; xa: độ mờ vì ở xa, độ trong nước
varying vec2 uv; varying vec3 huong; varying vec2 noi;
void main() {
  vec4 t = texture2D(hinh, uv); if (t.a < .01) discard;
  vec3 m = normalize(huong);
  float moi = mix(t.a, min(1., t.a * 6.), smoothstep(.55, .2, m.z)); t *= moi / t.a;   // nhìn thẳng mặt: bịt đường nối giữa hai nửa thân
  float sang = .80 + .30 * max(0., dot(m, normalize(vec3(.12, -.62, .77)))) - .16 * max(0., m.y);
  float vanh = pow(1. - clamp(m.z, 0., 1.), 3.) * max(0., -m.y);                // viền sáng trên lưng
  float g = sin(noi.x * .034 + gio * 1.3 + sin(noi.y * .03 + gio)) * sin(noi.x * .021 - gio * .9 + noi.y * .026);
  float nang = smoothstep(.45, .95, abs(g)) * max(0., -m.y) * xa.y;             // ánh nước lướt trên lưng
  vec3 c = t.rgb * sang + t.a * (vec3(.30, .34, .22) * vanh + vec3(.42, .46, .30) * nang * .55);
  c = mix(c, sac.rgb * t.a, sac.a);
  c = mix(c, vec3(.30, .53, .45) * t.a, xa.x);
  gl_FragColor = vec4(c, t.a) * mo;
}`;

function dungMay() {
  cv = document.createElement('canvas');
  // máy thu hồi bộ vẽ khi chuyển ứng dụng: tạm vẽ kiểu cũ, có lại thì dựng lại hết
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); khoi = {}; });
  cv.addEventListener('webglcontextrestored', () => { try { caiMay(); for (const [t, a] of Object.entries(anh)) if (typeof a === 'function') a(); else dungKhoi(t, ...a); } catch (e) { hong = true; } });
  const o = { alpha: true, premultipliedAlpha: true, antialias: Math.min(innerWidth, innerHeight) >= 460, depth: true, stencil: false, preserveDrawingBuffer: false };
  gl = cv.getContext('webgl2', o) || cv.getContext('webgl', o); if (!gl) return false;
  // gắn vào trang nhưng giấu đi: có bản Safari chép tấm vẽ nằm ngoài trang rất chậm. Điện thoại thì bỏ làm mịn viền (antialias ở trên), đỡ gần nửa công vẽ
  cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:1px;visibility:hidden;pointer-events:none'; (document.getElementById('khung') || document.body).prepend(cv);
  caiMay(); return true;
}
function caiMay() {
  const dich = (loai, ma) => { const s = gl.createShader(loai); gl.shaderSource(s, ma); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  P = gl.createProgram(); gl.attachShader(P, dich(gl.VERTEX_SHADER, DINH)); gl.attachShader(P, dich(gl.FRAGMENT_SHADER, MAU));
  gl.bindAttribLocation(P, 0, 'a'); gl.bindAttribLocation(P, 1, 'n'); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
  for (const u of ['khung', 'cho', 'boi', 'goc', 'hinh', 'sac', 'xa', 'gio', 'lop', 'mo', 'vung', 'khop', 'than', 'lac', 'cat']) U[u] = gl.getUniformLocation(P, u);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.CULL_FACE); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
}

/* độ dày tại mỗi điểm: càng sâu trong thân càng dày; đuôi và vây thì mỏng dần */
function doDay(im, deu) {
  const k = document.createElement('canvas'); k.width = k.height = DO; const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, DO, DO);
  const d = x.getImageData(0, 0, DO, DO).data, v = new Float32Array(DO * DO), o = (i, j) => i < 0 || j < 0 || i >= DO || j >= DO ? 0 : v[j * DO + i];
  for (let i = 0; i < v.length; i++) v[i] = d[i * 4 + 3] > 110 ? 1e3 : 0;
  for (let j = 0; j < DO; j++) for (let i = 0; i < DO; i++) if (v[j * DO + i]) v[j * DO + i] = Math.min(v[j * DO + i], o(i - 1, j) + 1, o(i, j - 1) + 1, o(i - 1, j - 1) + 1.41, o(i + 1, j - 1) + 1.41);
  for (let j = DO - 1; j >= 0; j--) for (let i = DO - 1; i >= 0; i--) if (v[j * DO + i]) v[j * DO + i] = Math.min(v[j * DO + i], o(i + 1, j) + 1, o(i, j + 1) + 1, o(i + 1, j + 1) + 1.41, o(i - 1, j + 1) + 1.41);
  let day = 1; for (let j = 0; j < DO; j++) for (let i = deu ? 0 : DO >> 1; i < DO; i++) day = Math.max(day, v[j * DO + i]); day -= 2;   // chỗ dày nhất ở nửa đầu; lùi vào 2 điểm để hai nửa thân khép kín ở mép
  let z = v.map((q, i) => { const u = (i % DO) / DO, t = Math.min(1, Math.max(0, q - 2) / day), em = deu ? 1 : Math.min(1, Math.max(0, (u - .2) / .34)); return Math.sqrt(1 - (1 - t) * (1 - t)) * (.1 + .9 * em * em * (3 - 2 * em)); });
  for (let l = 0; l < 3; l++) z = z.map((q, i) => { const a = i % DO, b = (i / DO) | 0, g = (p, r) => p < 0 || r < 0 || p >= DO || r >= DO ? 0 : z[r * DO + p]; return (q * 2 + g(a - 1, b) + g(a + 1, b) + g(a, b - 1) + g(a, b + 1)) / 6; });   // vuốt cho êm
  z = z.map((q, i) => q * Math.min(1, Math.max(0, v[i] - 1) / 3));
  const day2 = Math.min(.2, day / DO * .68);
  return (u, w) => { const a = Math.min(DO - 1.001, Math.max(0, u * DO - .5)), b = Math.min(DO - 1.001, Math.max(0, w * DO - .5)), i = a | 0, j = b | 0, f = a - i, h = b - j, g = (p, r) => z[Math.min(DO - 1, r) * DO + Math.min(DO - 1, p)];
    return day2 * ((g(i, j) * (1 - f) + g(i + 1, j) * f) * (1 - h) + (g(i, j + 1) * (1 - f) + g(i + 1, j + 1) * f) * h); };
}

/* deu: thân dày đều, không thuôn về phía đuôi như cá (ếch, trai, rô-bốt...) */
/* che: tấm hình chỉ giữ lại một phần của im (cái vây, cái càng), vẽ đè lên thân đúng chỗ cũ vì vẫn dùng độ dày của im */
/* D: cỡ hình dán lên thân, con vẽ nhỏ thì 256 là đủ. noi: món đồ treo, nổi hơn thân một chút; hình dán chỉ cắt vừa khổ món đồ cho đỡ tốn bộ nhớ */
let dayIm = null, dayDeu, dayCu; const layDay = (im, deu) => { if (dayIm !== im || dayDeu !== deu) { dayCu = doDay(im, deu); dayIm = im; dayDeu = deu; setTimeout(() => { dayIm = dayCu = null; }); } return dayCu; };
function dungKhoi(ten, im, deu, che, D = 512, noi = 0) {
  if (hong || !im || !im.width) return;
  try {
    if (!gl && !dungMay()) { hong = true; return; }
    anh[ten] = [im, deu, che, D, noi]; if (gl.isContextLost()) return;
    const z = layDay(im, deu), dinh = [], tam = [], thua = [], e = 1 / N;
    let k = document.createElement('canvas'); k.width = k.height = D; const x = k.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(che || im, 0, 0, D, D);
    const d = x.getImageData(0, 0, D, D).data, co = new Uint8Array(N * N);                 // chỉ giữ ô có hình
    for (let j = 0; j < D; j += 2) for (let i = 0; i < D; i += 2) if (d[(j * D + i) * 4 + 3] > 4) co[((j * N / D) | 0) * N + ((i * N / D) | 0)] = 1;
    let cat = CA_KHUNG;
    if (noi) {
      let a = N, b = N, f = -1, g = -1; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (co[j * N + i]) { a = Math.min(a, i); b = Math.min(b, j); f = Math.max(f, i); g = Math.max(g, j); } if (f < 0) return;
      a = Math.max(0, a - 1) / N; b = Math.max(0, b - 1) / N; f = Math.min(N, f + 2) / N - a; g = Math.min(N, g + 2) / N - b; const mu = v => { let n = 32; while (n < v * D * .8) n *= 2; return n; };
      const h = document.createElement('canvas'); h.width = mu(f); h.height = mu(g); const y = h.getContext('2d'); y.imageSmoothingQuality = 'high'; y.drawImage(k, a * D, b * D, f * D, g * D, 0, 0, h.width, h.height); k = h; cat = [a, b, 1 / f, 1 / g];
    }
    for (const ben of [1, -1]) {
      const dau = dinh.length / 6;
      for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
        const u = i * e, w = j * e, h = z(u, w), gx = (z(u + e, w) - z(u - e, w)) / (2 * e), gy = (z(u, w + e) - z(u, w - e)) / (2 * e), l = Math.hypot(gx, gy, 1);
        dinh.push(u - .5, w - .5, ben * (h + noi), -gx / l, -gy / l, ben / l);
      }
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (co[j * N + i]) { const a = dau + j * (N + 1) + i, b = a + 1, c = a + N + 1, f = c + 1; if (ben > 0) tam.push(a, c, b, b, c, f); else tam.push(a, b, c, b, f, c); }
      for (let j = 0; j < N; j += THUA) for (let i = 0; i < N; i += THUA) { let day = 0; for (let y = 0; y < THUA; y++) for (let x = 0; x < THUA; x++) day |= co[(j + y) * N + i + x]; if (day) { const a = dau + j * (N + 1) + i, b = a + THUA, c = a + THUA * (N + 1), f = c + THUA; if (ben > 0) thua.push(a, c, b, b, c, f); else thua.push(a, b, c, b, f, c); } }
    }
    const q = { v: gl.createBuffer(), i: gl.createBuffer(), n: tam.length, i2: gl.createBuffer(), n2: thua.length, t: gl.createTexture(), cat };
    gl.bindBuffer(gl.ARRAY_BUFFER, q.v); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dinh), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tam), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, q.i2); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(thua), gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, q.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, k); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    khoi[ten] = q;
  } catch (e) { hong = true; if (window.console) console.warn('Ao Nhà: vẽ cá kiểu cũ vì', e.message); }
}

function moKhung(rong, cao, pxRong, pxCao, gio) {
  if (cv.width !== pxRong || cv.height !== pxCao) { cv.width = pxRong; cv.height = pxCao; }
  W = rong; H = cao; gl.viewport(0, 0, pxRong, pxCao); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P); lop = 0;
  gl.uniform2f(U.khung, W, H); gl.uniform1i(U.hinh, 0); gl.uniform1f(U.gio, gio % 1000);
}
/* q: x, y, co, quay, chui, pha, bien, cong, nhai, xa, trong, sac, mo; con có khớp thì thêm khop, nx, ny, luon */
const KO_LAC = new Float32Array(4), CA_KHUNG = [0, 0, 1, 1], VUNG = new Float32Array(24), GOC = new Float32Array(24);
function ve(ten, q) {
  const k = khoi[ten]; if (!k) return; const nho = !q.khop && q.co < GAN, s = q.sac || [0, 0, 0, 0];
  gl.bindBuffer(gl.ARRAY_BUFFER, k.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, nho ? k.i2 : k.i); gl.bindTexture(gl.TEXTURE_2D, k.t);
  gl.uniform1f(U.lop, lop = Math.min(124, lop + (q.chung ? 0 : 1))); gl.uniform4fv(U.lac, q.lac || KO_LAC); gl.uniform4fv(U.cat, k.cat); gl.uniform3f(U.cho, q.x, q.y, q.co); gl.uniform4f(U.boi, q.pha, q.bien, q.cong || 0, q.nhai || 0); gl.uniform2f(U.goc, q.quay, q.chui || 0);
  if (q.khop) {
    for (let i = 0; i < 6; i++) { const j = q.khop[i], o = i * 4; if (j) { VUNG[o] = j[0]; VUNG[o + 1] = j[1]; VUNG[o + 2] = j[2]; VUNG[o + 3] = j[3]; GOC[o] = j[4]; GOC[o + 1] = j[5]; GOC[o + 2] = j[6]; GOC[o + 3] = j[7] || 0; } else { VUNG[o] = VUNG[o + 1] = 9; VUNG[o + 2] = VUNG[o + 3] = 1; GOC[o + 2] = GOC[o + 3] = 0; } }
    gl.uniform4fv(U.vung, VUNG); gl.uniform4fv(U.khop, GOC); gl.uniform4f(U.than, q.nx, q.ny, q.luon, 1);
  } else gl.uniform4f(U.than, 1, 1, 0, 0);
  gl.uniform1f(U.mo, q.mo === undefined ? 1 : q.mo);
  gl.uniform4f(U.sac, s[0], s[1], s[2], s[3]); gl.uniform2f(U.xa, q.xa || 0, q.trong === undefined ? 1 : q.trong);
  gl.drawElements(gl.TRIANGLES, nho ? k.n2 : k.n, gl.UNSIGNED_SHORT, 0);
}
/* đổi hình dán của con đã dựng khối, giữ nguyên khối */
function thay(ten, im) { const k = khoi[ten]; if (hong || !k || !gl || gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, k.t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); }
/* bỏ một khối không còn vẽ nữa, trả lại bộ nhớ */
function bo(ten) { const k = khoi[ten]; delete khoi[ten]; delete anh[ten]; if (!k || !gl || gl.isContextLost()) return; gl.deleteTexture(k.t); for (const b of [k.v, k.i, k.i2]) gl.deleteBuffer(b); }
/* nho: máy thu hồi bộ vẽ rồi trả lại thì gọi f để dựng khối này, khỏi giữ sẵn tấm hình đã cắt */
function nho(ten, f) { if (f) anh[ten] = f; else delete anh[ten]; }
window.Ca3D = { dungKhoi, nho, bo, thay, moKhung, ve, co: t => !hong && !!khoi[t] && !gl.isContextLost(), get canvas() { return cv; } };
})();
