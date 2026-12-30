/* Đường dây tới máy chủ. MAY_CHU để trống thì câu thử một mình: máy chủ nằm ngay trong trang, 11 người kia là máy giả lập, tin đi về chậm như mạng thật.
   Có địa chỉ (wss://...) thì nối máy chủ thật ở kho ao-nha-cau-chung, câu cùng người thật.
   Cả hai cách đều giữ một tấm gương của hồ (LuatCau.taoGuong) và bảng người đang đứng câu: ds: số người > { cho, dang, ten } */
(function () {
'use strict';
const L = LuatCau, TRE = 60;
const Thu = o => {
  const b = L.taoBuoi({ con: o.dai || L.DAI_BUOI }), may = [], g = L.taoGuong(), ds = new Map(), so = o.so || L.TOI_DA; let dong = false, t0 = performance.now(), gui = 0; const con = [...Array(12).keys()].filter(i => i !== o.dang), sau = f => setTimeout(() => { if (!dong) f(); }, TRE);
  for (let i = 1; i <= so; i++) { const d = i === 1 ? o.dang : con[(i - 2) % 11], ten = i === 1 ? o.ten : L.TEN[d + (Math.random() < .5 ? 12 : 0)]; L.vao(b, i, ten, d); ds.set(i, { cho: i - 1, dang: d, ten }); if (i > 1) may.push(L.taoMay(Math.random, i, .15 + Math.random() * .85)); }
  const tin = () => ({ ...L.tinChung(b), y: L.tinMinh(b, 1) }), dau = L.canhHo(b); sau(() => { g.canh(dau); o.khiVao(); o.khiTin(tin()); });
  const h = setInterval(() => { const t = performance.now(), n = Math.min(40, Math.floor((t - t0) / 50)); if (!n) return; t0 += n * 50; for (let i = 0; i < n && b.pha !== 'xong'; i++) { for (const m of may) L.buocMay(b, m, .05); L.buoc(b, .05); }
    const sk = structuredClone(b.tin.splice(0)); if (sk.length) sau(() => sk.forEach(o.khiSuKien)); if ((gui += n * 50) >= (b.chung ? 200 : 500) || sk.some(x => x.k === 'pha' || x.k === 'chung')) { gui = 0; const m = tin(); sau(() => o.khiTin(m)); } if (b.pha === 'xong') clearInterval(h); }, 50);
  return { g, ds, toi: 1, b, gui(m) { sau(() => L.nhan(b, 1, m)); }, dong() { dong = true; clearInterval(h); } };
};
/* người đứng chỗ nào gần mình trước: chỗ 6 kế bên phải, 5 kế bên trái, rồi xa dần */
const GHE = [6, 5, 7, 4, 8, 3, 9, 2, 10, 1, 11], IM = 7000;
const That = o => {
  const g = L.taoGuong(), ds = new Map(), doi = [], ra = { g, ds, toi: 0, gui, dong: thoi }; let ws = null, dong = false, xong = false, lan = 0, nghe = 0, hen = 0, choToi = 0, the = '', phong = '';
  const hong = (vi, con) => { if (dong || xong) return; dong = true; clearInterval(dh); clearTimeout(hen); const w = ws; ws = null; if (w) w.close(); o.khiMang(vi, con); };
  const rot = () => { if (dong || xong) return; ws = null; if (++lan > (the ? 9 : 3)) return hong(the ? 'mat' : 'khong'); if (the && lan === 2) o.khiMang('doi'); clearTimeout(hen); hen = setTimeout(noi, Math.min(4000, 250 * 2 ** lan)); };
  const nhan = { vao(m) { const lai = !!the; lan = 0; ra.toi = m.id; choToi = m.cho; the = m.the; phong = m.phong; g.canh(m.ho); o.khiVao(lai); for (const x of doi.splice(0)) gui(x); },
    ds(m) { ds.clear(); for (const [id, cho, dang, ten] of m.ds) ds.set(id, { cho: id === ra.toi ? 0 : GHE[(cho < choToi ? cho : cho - 1) - 1], dang, ten }); },
    sk(m) { for (const e of m.sk) o.khiSuKien(e); }, tin(m) { o.khiTin(m); if (m.p === 'xong') { xong = true; clearInterval(dh); } }, het() { hong(the ? 'het' : 'khong'); }, day() { the = ''; }, dong(m) { hong('dong', m.con); } };
  function noi() { nghe = performance.now(); let w; try { w = ws = new WebSocket(o.may + '/cau' + (the ? '?phong=' + phong : o.dai ? '?thu=' + o.dai : '')); } catch (e) { return rot(); }
    w.onopen = () => w.send(JSON.stringify(the ? { k: 'lai', the } : { k: 'vao', ten: o.ten, dang: o.dang })); w.onclose = () => { if (w === ws) rot(); };
    w.onmessage = e => { if (w !== ws || dong) return; nghe = performance.now(); let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (Object.hasOwn(nhan, m.v)) nhan[m.v](m); }; }
  /* con cá kéo xong lúc đang rớt mạng thì giữ lại, nối được thì báo sau */
  function gui(m) { if (ws && ws.readyState === 1 && ra.toi) ws.send(JSON.stringify(m)); else if ((m.k === 'duoc' || m.k === 'hut') && doi.length < 3) doi.push(m); }
  function thoi() { if (dong) return; gui({ k: 'ra' }); dong = true; clearInterval(dh); clearTimeout(hen); const w = ws; ws = null; if (w) w.close(); }
  const dh = setInterval(() => { if (ws && !xong && performance.now() - nghe > (ra.toi ? IM : IM * 2)) { const w = ws; ws = null; w.close(); rot(); } }, 1000); noi(); return ra;
};
window.Mang = { vao: o => (o.may ? That : Thu)(o) };
})();
