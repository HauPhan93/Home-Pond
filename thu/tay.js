/* Bé chơi thử: mở đúng trang game, bấm vào màn hình và nút thật như tay người (xem choi_tay.py). Giờ trong game chạy nhanh, mỗi nhịp 1/20 giây. */
(() => {
const { MAN, KIEU } = window.THU, loi = []; addEventListener('error', e => loi.push((e.message || 'tai hinh ' + (e.target && e.target.src)) + ' ' + (e.filename || '').split('/').pop() + ':' + e.lineno), true); addEventListener('unhandledrejection', e => loi.push('hua: ' + (e.reason && e.reason.stack || e.reason)));
const L_ = (k, v) => localStorage.setItem('aonha.' + k, JSON.stringify(v)); localStorage.clear(); L_('daHoi', 1); L_('ten', 'Bé Na'); L_('man', 16); L_('vi', 0); L_('doi', ['E03', 'E06', 'E08']); L_('song', { man: MAN > 12 ? 13 : MAN, sao: {}, kyLuc: {}, tim: {}, ban: [], vo: 0, thuong: {}, doi: ['E03', 'E06', 'E08'], bao: 1 });
delete Navigator.prototype.serviceWorker; Object.defineProperty(document, 'hidden', { get: () => false });
let ra = [], T = 1000; window.requestAnimationFrame = f => { ra.push(f); return ra.length; }; const nhip = () => { const q = ra; ra = []; T += 50; for (const f of q) f(T); };
const ms = t => new Promise(r => setTimeout(r, t)), $ = i => document.getElementById(i), kenh = new MessageChannel(); let tha = null; kenh.port1.onmessage = () => tha && tha(); const nghiTi = () => new Promise(r => { tha = r; kenh.port2.postMessage(0); });
const dem = { cham: 0, nut: 0 }, sk = {}, gui = o => fetch('/kq', { method: 'POST', body: JSON.stringify(Object.assign({ man: MAN, loi: loi.slice(0, 6), dem, sk }, o)) });
addEventListener('load', async () => { try {
  const L = Luat, S = L.song, y = KIEU === 'nhanh' ? 3 : KIEU === 'kha' ? 2 : 1, mot = [0, .65, .5, .28][y], hai = [0, .33, .22, .17][y]; const giay = setInterval(nhip, 16);
  for (let i = 0; i < 600 && $('nChoi').disabled; i++) await ms(50); const b = i => $(i).click(); b('nChoi'); b('nGiu'); await ms(200); b('tSong'); await ms(200);
  if (MAN > 12) b('tVo'); else $('oMan').children[MAN - 1].click(); await ms(100); b('cVao'); for (let i = 0; i < 400 && !(window.VAN && VAN.song === MAN && $('bNut').firstChild && !$('phu').hidden); i++) await ms(50); $('bNut').firstChild.click(); clearInterval(giay);
  const ao = document.querySelector('canvas'), ve0 = Ve.ve; let vt = 0, vn = 0; Ve.ve = (g, d) => { vt += d; if (++vn % 8) return; ve0(g, vt); vt = 0; };
  let g = VAN, id = 1; const px = (x, yy) => { const r = ao.getBoundingClientRect(); return [r.left + x / g.W * r.width, r.top + yy / 900 * r.height]; }, su = (t, x, yy, i) => { const [a, c] = px(x, yy), d = document.elementFromPoint(a, c); if (t === 'pointerdown' && d !== ao) { dem.che = (dem.che || 0) + 1; const k = d && (d.closest('[id]') || d).id || '?'; (dem.cheBoi = dem.cheBoi || {})[k] = (dem.cheBoi[k] || 0) + 1; } ((t === 'pointerdown' ? d : 0) || ao).dispatchEvent(new PointerEvent(t, { clientX: a, clientY: c, pointerId: i, bubbles: true, isPrimary: true, pointerType: 'touch' })); };
  const cham = (x, yy) => { dem.cham++; const i = id++; su('pointerdown', x, yy, i); su('pointerup', x, yy, i); }, nut = q => { const e = document.querySelector(q); if (!e || e.disabled) return 0; dem.nut++; e.click(); return 1; }, cam = k => { if (!document.querySelector(`#moi [data-k=${k}].chon`)) nut(`#moi [data-k=${k}]`); };
  const mua = m => nut(`#hang [data-ma=${m}]`), nang = m => { nut('#nNang'); const o = [...document.querySelectorAll('#nDs .oNang')][m === 'moi' ? 0 : 1], n = o && o.querySelector('.mua'); let kq = 0; if (n && !n.disabled) { n.click(); kq = 1; } b('nDong'); return kq; };
  const bao0 = L.buoc; L.buoc = (g, d) => { const r = bao0(g, d); for (const e of g.sk) sk[e.loai] = (sk[e.loai] || 0) + 1; return r; }; const R = Math.random;
  let tb = 0, tn = 0, tm = 0, n = 0, treo = 0, tCu = 0; const batDau = performance.now(); const hetGio = MAN > 12 ? 900 : g.dai + 90, chup = {};
  while (g.t < hetGio && g.pha !== 'thang' && g.pha !== 'thua') {
    nhip(); if (++n % 40 === 0) await nghiTi(); if (g.t === tCu) { if (++treo > 60) { if (!$('phu').hidden && $('bNut').firstChild) $('bNut').firstChild.click(); if (treo > 400) { loi.push('dung yen ' + g.pha + ' ' + $('bTua')?.textContent); break; } } continue; } treo = 0; tCu = g.t; if (g !== VAN) { loi.push('doi van'); break; }
    for (const q of [...g.ca, ...g.quai]) if (!Number.isFinite(q.x + q.y)) { loi.push('so hong ' + q.loai); q.x = q.y = 500; }
    tb += .05; tn += .05; tm += .05; if (g.hop.length) cham(g.hop[0].x, g.hop[0].y); if (tn > [0, 1, .7, .45][y] && g.bot.length) { tn = 0; cham(g.bot[0].x, g.bot[0].y); }
    const san = g.quai.filter(q => q.tt === 'san'), tap = san.length > 1 ? hai : mot;
    if (tb > tap) { const xo = g.quai.find(q => q.tt === 'cua' && q.cua === 'xoay' && !q.choang && !q.thu);
      if (xo && R() < .25) { tb = 0; cham(xo.xx, S.XOAY_Y); }
      else if (san.length) { const d = q => q.bung.length * 10 + (q.loai === 'saoBien' ? 40 : 0) - (q.ph > 0 ? 60 : 0) + (q.loai === 'dua' ? 8 : 0), k = san.sort((a, c) => d(c) - d(a))[0]; tb = Math.min(.05, tb - tap);
        if (k.loai === 'dua') { tb = -tap; const [a, c] = S.ongY(k), m = (a + c) / 2, i = id++; su('pointerdown', k.x - 110, m, i); for (let j = -80; j <= 110; j += 30) su('pointermove', k.x + j, m, i); su('pointerup', k.x + 110, m, i); }
        else if (R() < [0, .85, .92, .95][y]) cham(k.x, k.y); else cham(k.x + 150, k.y - 90); } else { const an = g.quai.find(q => q.tt === 'giau'); if (an && R() < .06) { tb = 0; cham(an.x, an.y); } } }
    if (tm < [0, 1.25, .95, .7][y]) continue; tm = 0;
    if (g.cuuLong && g.long.length && R() < .7) { const o = S.longO(g); cham(o.x, o.y); continue; }
    const v = g.quai.find(q => q.tt === 'cua' && q.cua === 'lo'), i = v ? v.lo : g.quai.length ? -1 : g.de.findIndex(d => d); if (i >= 0 && g.tien > (v ? 150 : 260) && R() < .5) { cham(S.loX(g), S.LO_Y[i]); continue; }
    const om = g.ca.find(f => f.benh); if (om && g.tien > 150 && R() < .5) { cham(om.x, om.y); continue; }
    if (g.trong < 62 && g.tien > L.giaChoi(g) + 60) { cam('choi'); cham((g.trai + g.W - g.le) / 2, 600); cam('moi'); continue; }
    const doi = g.ca.filter(f => !(f.loai === 'C15' && f.co === 2) && f.doi > (f.co === 2 ? 45 : 28)).sort((a, c) => c.doi - a.doi); if (doi.length > g.cam.filter(c => c.y < 700).length) { cam('moi'); cham(doi[0].x, Math.max(330, doi[0].y - 95)); }
    if (y > 1 && g.ca.length >= 8) for (const k of ['tien', 'no']) if (!g.thuoc[k] && g.tien > L.giaThuoc(g, k) * 3) nut(`#moi [data-k=${k}]`);
    if (g.tien < 60) continue; const co = l => g.ca.filter(f => f.loai === l).length, m = (ma, giu) => { const p = L.gia(g, ma); return p !== null && g.mo[ma] && g.tien >= p + (giu || 45) && (ma === 'tia' || ma === 'moi' ? nang(ma) : mua(ma)); };
    if (g.ca.some(f => f.loai === 'C15' && f.co === 2 && f.doi > 50) && !g.ca.some(f => f.loai === 'C00' && f.co < 2)) { m('C00', 5); continue; } if (co('C00') < 3) { m('C00'); continue; }
    const thieu = L.LOAI.find(c => g.mo[c] && L.conThieu(g, c)); if (thieu) { m(thieu); continue; } if (g.tiaLv < Math.min(4, g.luot) && g.mo.tia && g.ca.length >= 6 + g.tiaLv * 3) { m('tia'); continue; }
    let xong = 0; for (const [c, k] of [['C02', 1], ['C01', 1], ['C19', 1], ['C18', 1], ['C10', 1], ['C17', 1], ['C03', 1], ['C24', 1], ['C21', 1], ['C15', 1], ['C02', 3], ['C01', 3], ['C10', 2], ['C24', 3], ['C21', 3], ['C03', 4], ['C06', 4], ['C18', 4], ['C01', 5], ['C17', 5], ['C24', 5], ['C03', 9], ['C21', 9]]) if (g.mo[c] && co(c) < k && g.ca.length < 26) { m(c); xong = 1; break; } if (!xong) { m('moi', 200) || m('tia', 200); }
  }
  const lap = setInterval(nhip, 16), bangChu = []; for (let i = 0; i < 6; i++) { await ms(i ? 500 : 1500); if ($('phu').hidden) break; const t = $('bTua').textContent + ' | ' + $('bNoi').textContent; bangChu.push(t); const n = $('bNut').firstChild; if (!n || n.textContent !== Dich('Rủ về ao')) break; n.click(); }
  clearInterval(lap); await gui({ pha: g.pha, vo: g.vo, luot: g.luot, t: Math.round(g.t), dai: g.dai, giay: Math.round((performance.now() - batDau) / 1000), ca: g.ca.length, tien: Math.round(g.tien), sung: g.tiaLv + 1, sao: g.sao, de: g.de.join(''), ha: g.dem.ha, long: g.dem.long, bang: bangChu, luu: localStorage['aonha.song'], van: !!localStorage['aonha.vanSong'], vi: localStorage['aonha.vi'], aoCo: localStorage['aonha.aoCo'], W: g.W });
} catch (e) { loi.push(e.stack); await gui({ pha: 'hong' }); } });
})();
