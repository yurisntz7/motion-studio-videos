// ===== Motor Cinematográfico V3 — núcleo =====
// Canvas 2D nativo, vertical 1080x1920 (padrão) ou horizontal 1920x1080 (window.FORMATO, injetado pelo montar.py).
// Tudo é função do tempo t (determinístico): o quadro n
// sempre sai igual em qualquer processo de render.
const FORMATO = (typeof window !== 'undefined' && window.FORMATO) || { w: 1080, h: 1920 };
const W = FORMATO.w, H = FORMATO.h, HORIZ = W > H;   // HORIZ: 16:9 (YouTube longo)
const CV = document.getElementById('c'), G0 = CV.getContext('2d');
let X = G0;
const PI = Math.PI, TAU = PI * 2;
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, k) => a + (b - a) * k;
const inv = (a, b, v) => cl((v - a) / (b - a));
const sm = k => k * k * (3 - 2 * k);
const E = {
  lin: k => k, inOut: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
  out: k => 1 - Math.pow(1 - k, 3), in: k => k * k * k, outQ: k => 1 - (1 - k) * (1 - k),
  sine: k => -(Math.cos(PI * k) - 1) / 2, back: k => { const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2) },
  expo: k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * k), elastic: k => k <= 0 ? 0 : k >= 1 ? 1 : Math.pow(2, -10 * k) * Math.sin((k * 10 - .75) * TAU / 3) + 1
};
// quadros-chave: [[t, valor, easing], ...] — valor número ou array
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i - 1], b = keys[i];
    if (t <= b[0]) {
      const u = E[b[2] || 'inOut'](inv(a[0], b[0], t));
      return Array.isArray(a[1]) ? a[1].map((v, j) => lerp(v, b[1][j], u)) : lerp(a[1], b[1], u);
    }
  }
  return keys[keys.length - 1][1];
}
// mola amortecida para reações (impulsos [[t0, amplitude]])
function spring(t, imps, w = 12, z = .25) { let s = 0; for (const [t0, a] of imps) { const d = t - t0; if (d > 0) s += a * Math.exp(-z * w * d) * Math.sin(w * d) } return s }
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) };
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }
// ruído de valor suave 1D/2D e fbm
function noise1(x) { const i = Math.floor(x), f = x - i; return lerp(hash(i), hash(i + 1), sm(f)) * 2 - 1 }
function noise2(x, y) {
  const i = Math.floor(x), j = Math.floor(y), fx = sm(x - i), fy = sm(y - j);
  const h = (a, b) => hash(a * 157.31 + b * 311.7);
  return lerp(lerp(h(i, j), h(i + 1, j), fx), lerp(h(i, j + 1), h(i + 1, j + 1), fx), fy) * 2 - 1;
}
function fbm1(x, o = 4) { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise1(x * f + i * 17.3); a *= .5; f *= 2 } return s }

// ---------- cor ----------
function hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255] }
function rgb2hex(r) { return '#' + r.map(v => Math.round(cl(v, 0, 255)).toString(16).padStart(2, '0')).join('') }
function mixc(a, b, k) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => lerp(v, B[i], k))) }
function shade(c, k) { return k < 0 ? mixc(c, '#1a1028', -k) : mixc(c, '#ffffff', k) }
function rgba(c, a) { const r = hex2rgb(c); return `rgba(${r[0]},${r[1]},${r[2]},${a})` }

// ---------- desenho ----------
let OL = '#1d1428';
function fs(fill, lw = 5, stroke = OL) { if (fill) { X.fillStyle = fill; X.fill() } if (lw) { X.lineWidth = lw; X.strokeStyle = stroke; X.lineJoin = 'round'; X.lineCap = 'round'; X.stroke() } }
function rr(x, y, w, h, r, fill, lw = 5) { X.beginPath(); X.roundRect(x, y, w, h, Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2))); fs(fill, lw) }
function el(x, y, rx, ry, fill, lw = 5, rot = 0) { X.beginPath(); X.ellipse(x, y, Math.max(.1, Math.abs(rx)), Math.max(.1, Math.abs(ry)), rot, 0, TAU); fs(fill, lw) }
function ci(x, y, r, fill, lw = 5) { el(x, y, r, r, fill, lw) }
function poly(pts, fill, lw = 5) { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); fs(fill, lw) }
function line(x1, y1, x2, y2, w, c) { X.beginPath(); X.moveTo(x1, y1); X.lineTo(x2, y2); X.lineWidth = w; X.strokeStyle = c; X.lineCap = 'round'; X.stroke() }
function curve(pts, w, c) { X.beginPath(); X.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; X.quadraticCurveTo(pts[i][0], pts[i][1], mx, my) } const l = pts[pts.length - 1]; X.lineTo(l[0], l[1]); X.lineWidth = w; X.strokeStyle = c; X.lineCap = 'round'; X.lineJoin = 'round'; X.stroke() }
function txt(s, x, y, size, fill, o = {}) {
  X.save(); X.font = `${o.weight || ''} ${size}px ${o.font || '"Archivo Black",sans-serif'}`; X.textAlign = o.align || 'center'; X.textBaseline = 'middle';
  if (o.lw) { X.lineJoin = 'round'; X.lineWidth = o.lw; X.strokeStyle = o.stroke || OL; X.strokeText(s, x, y) } X.fillStyle = fill; X.fillText(s, x, y); X.restore()
}
// membro afinado com contorno (pontos -> traço grosso)
function limb(pts, w, col, lw = 5, w2) {
  X.lineCap = 'round'; X.lineJoin = 'round';
  const draw = (ww, c) => { if (w2 === undefined) { X.beginPath(); pts.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.strokeStyle = c; X.lineWidth = ww; X.stroke(); return }
    for (let i = 0; i < pts.length - 1; i++) { const k = i / (pts.length - 1); X.beginPath(); X.moveTo(pts[i][0], pts[i][1]); X.lineTo(pts[i + 1][0], pts[i + 1][1]); X.strokeStyle = c; X.lineWidth = lerp(ww, ww - (w - w2), (i + .5) / (pts.length - 1)); X.stroke() } };
  if (lw) draw(w + lw * 2, OL); draw(w, col);
}
// sombreamento em duas tonalidades (cel shading): sombra do lado oposto à luz
function shaded(pf, base, sh, dx, dy, lw = 5, hi) {
  X.save(); X.beginPath(); pf(); X.clip(); X.fillStyle = sh; X.fillRect(-5000, -5000, 10000, 10000);
  X.translate(-dx, -dy); X.beginPath(); pf(); X.fillStyle = base; X.fill();
  if (hi) { X.translate(-dx * .9, -dy * .9); X.globalAlpha = .55; X.beginPath(); pf(); X.clip(); X.translate(dx * 1.8, dy * 1.8); X.beginPath(); pf(); X.fillStyle = hi; X.fill() }
  X.restore(); if (lw) { X.beginPath(); pf(); X.lineWidth = lw; X.strokeStyle = OL; X.lineJoin = 'round'; X.stroke() }
}
// IK de dois segmentos (cotovelo/joelho) com preferência de dobra
function ik(x0, y0, tx, ty, l1, l2, pref) {
  let dx = tx - x0, dy = ty - y0, d = Math.hypot(dx, dy) || .01; const m = l1 + l2 - .5;
  if (d > m) { dx *= m / d; dy *= m / d; d = m }
  const a = Math.atan2(dy, dx), b = Math.acos(cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  let best = null;
  for (const s of [-1, 1]) { const ex = x0 + Math.cos(a + s * b) * l1, ey = y0 + Math.sin(a + s * b) * l1, sc = pref[0] * (ex - x0) + pref[1] * (ey - y0); if (!best || sc > best[2]) best = [ex, ey, sc] }
  return [[x0, y0], [best[0], best[1]], [x0 + dx, y0 + dy]];
}

// ---------- telas auxiliares ----------
function tela(w = W, h = H) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }
function noCtx(ctx, fn) { const k = X; X = ctx; try { fn() } finally { X = k } }
const CACHE = new Map();
function cache(chave, w, h, fn) { let c = CACHE.get(chave); if (!c) { c = tela(w, h); noCtx(c.getContext('2d'), () => fn(c)); CACHE.set(chave, c) } return c }
// sprite de fumaça/poeira (gradiente radial suave) em cache
function blob(cor, a = 1) { return cache('blob' + cor + a, 128, 128, () => { const g = X.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, rgba(cor, a)); g.addColorStop(.6, rgba(cor, a * .45)); g.addColorStop(1, rgba(cor, 0)); X.fillStyle = g; X.fillRect(0, 0, 128, 128) }) }

// registro para o auditor: personagens desenhados e áreas de rosto por quadro
const REG = { rostos: [], personagens: {}, quadro: -1 };
function regRosto(x, y, r, nome) { const m = X.getTransform(); const p = m.transformPoint(new DOMPoint(x, y)); const s = Math.hypot(m.a, m.b); REG.rostos.push({ x: p.x, y: p.y, r: r * s, nome }) }
