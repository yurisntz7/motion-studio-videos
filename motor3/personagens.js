// ===== Personagens articulados V3 =====
// Corpo com proporção ~1:4,5 (cabeça:corpo), esqueleto com IK nos braços e pernas, vistas contínuas
// (frente -> 3/4 -> perfil, e costas), olhos com piscada, respiração, 10 expressões, mãos com dedos,
// bocas por fonema (sincronização labial), cabelo e roupa que reagem ao vento (molas).
// Coordenadas locais: origem entre os pés, y negativo para cima, ~620 px de altura com s=1.
const CORPO = { cab: -558, R: 72, pesc: -476, omb: -446, cint: -324, quad: -304, coxa: 150, canela: 146, braco: 122, antebraco: 112 };

const DAVI = {
  nome: 'Davi', pele: '#c98d62', peleS: '#a26c47', cabelo: '#1a1320', cabeloL: '#3b3047', iris: '#4b2b1a',
  camisa: '#ffb238', camisaS: '#dd8e1f', gola: '#f0a12c', calca: '#4a78b8', calcaS: '#365c93', bermuda: true,
  calcado: 'chinelo', sapato: '#3fae6a', sapatoS: '#2c8a50', cachos: true, sobr: '#1a1320'
};
const DAVI_FRIO = { ...DAVI, nome: 'Davi', camisa: '#3d8fe0', camisaS: '#2b6db5', gola: '#e8eef7', mangaLonga: true, luva: '#1e3f7a', bermuda: false, calca: '#2b3557', calcaS: '#1f2742', calcado: 'bota', sapato: '#5b3d2e', sapatoS: '#452e22', gorro: '#e2453c', capuz: true };
const ROSA = {
  nome: 'Rosa', pele: '#e8b48f', peleS: '#c78e6a', cabelo: '#c9c3cf', cabeloL: '#eeebf2', iris: '#3d4a66', coque: true, oculos: true,
  camisa: '#7b5ea8', camisaS: '#5f4688', gola: '#ffffff', vestido: '#d8566f', vestidoS: '#b33e57', estampa: '#ffd6de',
  calcado: 'sapato', sapato: '#6b4636', sapatoS: '#523427', sobr: '#9a93a4', idosa: true, mangaLonga: true
};
const NPC = (nome, pele, cabelo, camisa, calca, extra = {}) => ({ nome, pele, peleS: shade(pele, -.18), cabelo, cabeloL: shade(cabelo, .2), iris: '#3a2a20', camisa, camisaS: shade(camisa, -.2), gola: shade(camisa, -.1), calca, calcaS: shade(calca, -.2), calcado: 'tenis', sapato: '#f2f2f2', sapatoS: '#c8c8c8', sobr: cabelo, ...extra });

// ---------- expressões ----------
// brow: + = sobrancelha interna sobe (preocupação/medo), - = desce (raiva/determinação)
const EXP = {
  neutro:     { brow: 0, browY: 0, lid: 1, pup: 1, sorri: .15, boca: 'fechada', abre: 0, rubor: .3 },
  alegria:    { brow: .15, browY: -6, lid: .9, pup: 1.05, sorri: 1, boca: 'sorriso', abre: .45, rubor: .6, olhoFeliz: 1 },
  surpresa:   { brow: .9, browY: -16, lid: 1.18, pup: .85, sorri: 0, boca: 'o', abre: .75, rubor: .2 },
  medo:       { brow: 1, browY: -10, lid: 1.15, pup: .7, sorri: -.6, boca: 'aberta', abre: .45, rubor: 0, suor: 1 },
  tristeza:   { brow: 1, browY: -4, lid: .78, pup: 1.1, sorri: -.8, boca: 'fechada', abre: 0, rubor: .1 },
  desespero:  { brow: 1.1, browY: -12, lid: 1.1, pup: .75, sorri: -1, boca: 'aberta', abre: .9, rubor: 0, suor: 1, lagrima: 1 },
  alivio:     { brow: .4, browY: -4, lid: .55, pup: 1.05, sorri: .8, boca: 'sorriso', abre: .15, rubor: .5 },
  curioso:    { brow: -.2, browY: -8, lid: .95, pup: 1.05, sorri: .2, boca: 'fechada', abre: 0, rubor: .3, assim: 1 },
  determinado:{ brow: -.6, browY: 4, lid: .85, pup: 1, sorri: -.1, boca: 'fechada', abre: 0, rubor: .2 },
  susto:      { brow: 1.2, browY: -20, lid: 1.25, pup: .6, sorri: -.3, boca: 'aberta', abre: 1, rubor: 0 }
};
function mixExp(a, b, k) { const r = {}; for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) { const va = a[key] ?? (typeof b[key] === 'number' ? 0 : b[key]), vb = b[key] ?? (typeof a[key] === 'number' ? 0 : a[key]); r[key] = typeof va === 'number' ? lerp(va, vb, k) : (k < .5 ? va : vb) } return r }
// sequência de expressões no tempo: [[t, 'nome'], ...] com transição de 0,25 s
function expEm(t, seq, tr = .25) { let cur = EXP[seq[0][1]]; for (let i = 1; i < seq.length; i++) { const [t0, n] = seq[i]; if (t >= t0) cur = mixExp(cur, EXP[n], cl((t - t0) / tr)) } return cur }

// ---------- bocas por fonema ----------
const VIS = { rest: [.5, 0, 0], A: [.72, .9, 0], E: [.8, .45, 0], I: [.84, .26, 0], O: [.46, .72, 1], U: [.34, .36, 1], M: [.56, 0, 0], F: [.62, .14, 0], C: [.62, .22, 0] };
function visemaDe(c) {
  if ('aæɐ'.includes(c)) return 'A'; if ('eɛA'.includes(c)) return 'E'; if ('iɪyjI'.includes(c)) return 'I'; if ('oɔOQ'.includes(c)) return 'O';
  if ('uʊwWY'.includes(c)) return 'U'; if ('mbp'.includes(c)) return 'M'; if ('fv'.includes(c)) return 'F';
  if (/[a-zA-Zʃʒʧʤɾʁŋɲʎθðçɡ]/.test(c)) return 'C'; return 'rest';
}
// fonemas [[c,ini,fim]] -> [largura, abertura, arredondado] no instante t (com coarticulação)
function bocaFala(t, fonemas) {
  if (!fonemas || !fonemas.length || t < fonemas[0][1] - .1 || t > fonemas[fonemas.length - 1][2] + .12) return null;
  let i = fonemas.findIndex(f => t < f[2]); if (i < 0) i = fonemas.length - 1;
  const f = fonemas[i], v = VIS[visemaDe(f[0])], p = i > 0 ? VIS[visemaDe(fonemas[i - 1][0])] : VIS.rest;
  const k = sm(cl((t - f[1]) / .06));
  return v.map((x, j) => lerp(p[j], x, k));
}

// ---------- ciclos de movimento (vista lateral) ----------
function cicloAndar(ph, passo = 70) {
  const feet = [], hands = [];
  for (let i = 0; i < 2; i++) { const u = ((ph + i * .5) % 1 + 1) % 1; let x, y; if (u < .5) { x = lerp(passo, -passo, u / .5); y = 0 } else { const v = (u - .5) / .5; x = lerp(-passo, passo, E.sine(v)); y = -Math.sin(PI * v) * 44 * (1 - .3 * v) } feet.push([x, y]) }
  for (let i = 0; i < 2; i++) { const u = ((ph + i * .5 - .06) % 1 + 1) % 1, sw = u < .5 ? lerp(1, -1, u / .5) : lerp(-1, 1, E.sine((u - .5) / .5)); hands.push([-sw * 52 + 8, -200 + Math.abs(sw) * -10]) }
  const hp = ((ph * 2) % 1 + 1) % 1, bob = kf(hp, [[0, 0], [.15, 10, 'outQ'], [.4, -8, 'inOut'], [.6, -5], [1, 0, 'inOut']]);
  return { feet, hands: [hands[1], hands[0]], bob, lean: .04 };
}
function cicloCorrer(ph) {
  const FOOT = [[0, [96, 0]], [.16, [10, 0], 'lin'], [.32, [-104, -6], 'lin'], [.46, [-132, -122], 'out'], [.62, [-24, -184], 'inOut'], [.8, [74, -116], 'inOut'], [.93, [108, -38], 'inOut'], [1, [96, 0], 'in']];
  const feet = []; for (let i = 0; i < 2; i++) feet.push(kf(((ph + i * .5) % 1 + 1) % 1, FOOT));
  const ARM = [[0, [-70, -222]], [.5, [64, -326], 'inOut'], [1, [-70, -222], 'inOut']]; const hands = []; for (let i = 0; i < 2; i++) hands.push(kf(((ph + i * .5 - .06) % 1 + 1) % 1, ARM));
  const hp = ((ph * 2) % 1 + 1) % 1; return { feet, hands: [hands[1], hands[0]], bob: kf(hp, [[0, 6], [.16, 18, 'outQ'], [.36, -4, 'out'], [.66, -30, 'out'], [1, 6, 'in']]), lean: .14 };
}
// piscada automática (determinística por personagem): devolve 0..1 de fechamento
function piscada(t, semente = 1) {
  let k = 0; for (let i = 0; i < 80; i++) { const t0 = i * 3.1 + hash(i * 7 + semente) * 2.4; const d = t - t0; if (d > -.05 && d < .2) k = Math.max(k, d < .07 ? inv(-.05, .07, d) : 1 - inv(.07, .2, d)) } return k;
}

// ---------- mão com dedos ----------
const MAOS = {
  relaxada: { dedos: [[.95, -.3], [1, -.1], [.95, .1], [.85, .3]], dobra: .55, pol: [.7, -1.1] },
  aberta:   { dedos: [[1.15, -.45], [1.25, -.15], [1.2, .15], [1.05, .45]], dobra: 0, pol: [.9, -1.3] },
  punho:    { dedos: [[.55, -.3], [.6, -.1], [.6, .1], [.55, .3]], dobra: 1, pol: [.5, -.6] },
  aponta:   { dedos: [[1.35, -.08], [.55, .05], [.52, .2], [.5, .35]], dobra: .9, pol: [.6, -.8] },
  segura:   { dedos: [[.8, -.25], [.85, -.05], [.82, .15], [.75, .32]], dobra: .75, pol: [.75, -.9] },
  joinha:   { dedos: [[.55, -.2], [.58, 0], [.56, .18], [.52, .34]], dobra: 1, pol: [1.2, -1.75] },
  celular:  { dedos: [[.7, -.15], [.74, .05], [.72, .22], [.66, .38]], dobra: .85, pol: [.95, -1.45] }
};
function mao(x, y, ang, forma, cor, s = 1) {
  const m = MAOS[forma] || MAOS.relaxada; X.save(); X.translate(x, y); X.rotate(ang); X.scale(s, s);
  const dedos = () => m.dedos.forEach(([l, a], i) => { const L = 26 * l, w = 11 - i * .7; const x1 = 10 + Math.cos(a) * 6, y1 = Math.sin(a) * 14, x2 = x1 + Math.cos(a * .5) * L * (1 - m.dobra * .4), y2 = y1 + Math.sin(a * .5) * L * .45 + m.dobra * 8; limb([[x1, y1], [x2, y2]], w, cor, 3.5) });
  const pol = () => { const [pl, pa] = m.pol; limb([[2, -8], [2 + Math.cos(pa) * 22 * pl, -8 + Math.sin(pa) * 22 * pl]], 11, cor, 3.5) };
  if (m.dobra > .6) { dedos(); el(4, 0, 18, 16, cor, 3.5); pol() } else { el(4, 0, 18, 16, cor, 3.5); dedos(); pol() }
  X.restore();
}
// ---------- cabeça ----------
function cabeca(C, o, ex, t) {
  const R = CORPO.R, yaw = o.yawCab ?? o.yaw ?? 0, phi = yaw * PI / 2, back = o.costas, dir = o.dir || 1;
  const vento = o.vento || 0, sx = 14 * dir;
  const feat = th => { const a = th + phi; return { x: R * .94 * Math.sin(a), v: Math.cos(a), f: cl(Math.cos(a), .25, 1) } };
  // cabelo de trás / coque
  if (C.coque && !back) { ci(-Math.sin(phi) * 30, -R * 1.02, 30, C.cabelo, 5) }
  // orelhas
  for (const th of [-PI / 2, PI / 2]) { const a = th + phi, x = R * .96 * Math.sin(a), vis = Math.cos(a); if (vis > -.3 || back) el(x, 10, 15 * cl(.4 + .6 * Math.abs(Math.sin(a))), 22, C.pele, 4) }
  // crânio com queixo levemente afinado
  const cr = () => { X.moveTo(0, -R * 1.02); X.bezierCurveTo(R * 1.02, -R * 1.02, R * 1.02, R * .42, R * .5, R * .84); X.quadraticCurveTo(0, R * 1.04, -R * .5, R * .84); X.bezierCurveTo(-R * 1.02, R * .42, -R * 1.02, -R * 1.02, 0, -R * 1.02) };
  shaded(cr, C.pele, C.peleS, sx, 10, 5);
  if (back) { cabelo(C, phi, true, vento, t); if (C.gorro) gorro(C, phi); return }
  X.save(); X.beginPath(); cr(); X.clip();
  // bochechas
  for (const th of [-.8, .8]) { const p = feat(th); if (p.v > .15) { X.globalAlpha = .28 * (ex.rubor ?? .3) + .05; el(p.x, 36, 17 * p.f, 10, '#ff7a86', 0); X.globalAlpha = 1 } }
  // olhos
  const fecha = cl(Math.max(o.piscar || 0, 0));
  for (const th of [-.39, .39]) {
    const p = feat(th); if (p.v < .1) continue;
    const ox = p.x, oy = 2, rx = 19 * p.f + 1, abre = ex.lid * (1 - fecha), ry = 23 * Math.max(.06, abre);
    const lado = Math.sign(th), inner = -lado;
    if ((ex.olhoFeliz || 0) > .5 && fecha < .5) { X.beginPath(); X.moveTo(ox - rx, oy + 6); X.quadraticCurveTo(ox, oy - 18, ox + rx, oy + 6); X.lineWidth = 7; X.strokeStyle = OL; X.lineCap = 'round'; X.stroke() }
    else if (abre < .18) { X.beginPath(); X.moveTo(ox - rx, oy + 2); X.quadraticCurveTo(ox, oy + 9, ox + rx, oy + 2); X.lineWidth = 6; X.strokeStyle = OL; X.stroke() }
    else {
      X.save(); el(ox, oy, rx, ry, '#fdfbf7', 4); X.beginPath(); X.ellipse(ox, oy, rx, ry, 0, 0, TAU); X.clip();
      const lx = ox + (o.olhar?.[0] || 0) * rx * .45, ly = oy + (o.olhar?.[1] || 0) * ry * .4;
      ci(lx, ly, 15.5 * p.f * ex.pup + 2, C.iris, 0); ci(lx, ly, 15.5 * p.f * ex.pup + 2, null, 0);
      X.globalAlpha = .35; ci(lx, ly + 5, 12 * p.f * ex.pup, '#000', 0); X.globalAlpha = 1;
      ci(lx, ly, 7.5 * ex.pup, '#120c18', 0); ci(lx - 5, ly - 6, 5, '#fff', 0); ci(lx + 4, ly + 5, 2, '#fff', 0);
      // pálpebra superior (raiva corta o canto interno; tristeza o externo)
      const cutIn = ex.brow < 0 ? -ex.brow * .5 : 0, cutOut = ex.brow > .6 && ex.sorri < 0 ? .25 : 0;
      X.fillStyle = C.pele; X.beginPath(); X.moveTo(ox - rx - 3, oy - ry + ry * 2 * (lado < 0 ? cutOut : cutIn) * .5 - 2); X.lineTo(ox + rx + 3, oy - ry + ry * 2 * (lado < 0 ? cutIn : cutOut) * .5 - 2); X.lineTo(ox + rx + 3, oy - ry - 6); X.lineTo(ox - rx - 3, oy - ry - 6); X.fill();
      X.restore(); X.beginPath(); X.ellipse(ox, oy, rx, ry, 0, PI * 1.05, PI * 1.95); X.lineWidth = 7; X.strokeStyle = OL; X.stroke();
    }
    // sobrancelha
    const by = oy - 23 * Math.max(.6, ex.lid) - 13 + ex.browY + (ex.assim && th > 0 ? -8 : 0), bw = 20 * p.f + 5;
    const yIn = by + (ex.brow < 0 ? 9 * -ex.brow : -12 * Math.max(0, ex.brow)), yOut = by + (ex.brow < 0 ? -6 * -ex.brow : 5 * Math.max(0, ex.brow));
    X.beginPath(); X.moveTo(ox + inner * bw * .9, yIn); X.quadraticCurveTo(ox, Math.min(yIn, yOut) - 5, ox - inner * bw, yOut); X.lineWidth = 9; X.strokeStyle = C.sobr || OL; X.lineCap = 'round'; X.stroke();
  }
  X.restore();
  if (C.oculos) { for (const th of [-.39, .39]) { const q = feat(th); if (q.v > .1) { X.beginPath(); X.ellipse(q.x, 2, 27 * q.f, 25, 0, 0, TAU); X.lineWidth = 4.5; X.strokeStyle = '#3a2f44'; X.stroke() } } }
  // nariz
  // nariz como parte do rosto: no perfil é um volume no contorno (sem costura); em 3/4 é um traço dentro do rosto
  { const p = feat(0), k = Math.sin(phi), sg = Math.sign(k) || 1;
    if (Math.abs(k) > .86) { const nx = sg * R * .9; el(nx + sg * 6, 20, 14, 12, C.pele, 4); X.fillStyle = C.pele; X.beginPath(); X.ellipse(nx - sg * 6, 20, 12, 15, 0, 0, TAU); X.fill() }
    else if (Math.abs(k) > .3) { const nx = cl(p.x, -R * .78, R * .78); X.beginPath(); X.moveTo(nx - sg * 2, 4); X.quadraticCurveTo(nx + sg * 13, 22, nx + sg * 1, 28); X.lineWidth = 4.5; X.strokeStyle = C.peleS; X.lineCap = 'round'; X.stroke() }
    else { X.beginPath(); X.arc(p.x, 22, 8, .15 * PI, .85 * PI); X.lineWidth = 4.5; X.strokeStyle = C.peleS; X.stroke() } }
  // boca: fala (fonemas) > expressão
  X.save(); X.beginPath(); cr(); X.clip();
  { const p = feat(0), fz = cl(Math.cos(phi), 0, 1), mx = cl(p.x * .92, -R * .62, R * .62), my = 42;
    let [lw, ab, rd] = o.boca || [ex.boca === 'o' ? .46 : ex.boca === 'sorriso' ? .8 : .55, ex.abre, ex.boca === 'o' ? 1 : 0];
    const mw = 26 * lw * (.32 + .68 * fz) + 3, sor = ex.sorri * (o.boca ? .4 : 1);
    if (ab < .06) { X.beginPath(); X.moveTo(mx - mw, my - sor * 6); X.quadraticCurveTo(mx, my + sor * 12, mx + mw, my - sor * 6); X.lineWidth = 5.5; X.strokeStyle = OL; X.lineCap = 'round'; X.stroke() }
    else { const h = 5 + ab * 17; X.beginPath();
      if (rd > .5) X.ellipse(mx, my + h * .3, mw * .8, h * .62, 0, 0, TAU);
      else { X.moveTo(mx - mw, my - sor * 5); X.quadraticCurveTo(mx, my - 4 + sor * 2, mx + mw, my - sor * 5); X.quadraticCurveTo(mx + mw * .6, my + h + sor * 8, mx, my + h + sor * 6); X.quadraticCurveTo(mx - mw * .6, my + h + sor * 8, mx - mw, my - sor * 5) }
      X.closePath(); X.fillStyle = '#5a1828'; X.fill(); X.save(); X.clip(); rr(mx - mw, my - 6, mw * 2, 8 + (ab > .3 ? 2 : 0), 3, '#fff', 0); el(mx, my + h + 2, mw * .55, h * .35, '#e2697a', 0); X.restore();
      X.lineWidth = 5; X.strokeStyle = OL; X.lineJoin = 'round'; X.stroke() } }
  X.restore();
  if (ex.suor) { const q = (t * .7) % 1; X.globalAlpha = cl(ex.suor) * (1 - q * .6); el(R * .74, -36 + q * 34, 7, 11, '#9fe0ff', 3); X.globalAlpha = 1 }
  if (ex.lagrima) { for (const th of [-.39, .39]) { const p = feat(th); if (p.v < .1) continue; const q = (t * .8 + (th > 0 ? .5 : 0)) % 1; X.globalAlpha = 1 - q * .7; el(p.x + (th < 0 ? -4 : 4), 26 + q * 50, 6, 9, '#9fe0ff', 3); X.globalAlpha = 1 } }
  cabelo(C, phi, false, vento, t);
  if (C.gorro) gorro(C, phi);
}
function gorro(C, phi) { const off = -Math.sin(phi) * 12; X.beginPath(); X.arc(off, -42, 84, PI * 1.02, TAU - .02); X.closePath(); fs(C.gorro, 5); rr(-86 + off, -58, 172, 32, 14, '#f4f4f4', 5); ci(off * 1.3, -134, 18, '#f4f4f4', 5) }
function cabelo(C, phi, back, vento, t) {
  const R = CORPO.R, k = Math.sin(phi), off = -k * 22, vx = vento * 34 + Math.sin(t * 9) * vento * 8;
  if (C.gorro) return;
  if (C.coque) { // cabelo curto preso (Rosa)
    X.beginPath(); X.moveTo(-R * .98, -2); X.bezierCurveTo(-R * 1.08, -R * 1.22, R * 1.08, -R * 1.22, R * .98, -2); X.quadraticCurveTo(R * .7, -R * .55 , off * .4, -R * .62); X.quadraticCurveTo(-R * .7, -R * .55, -R * .98, -2); X.closePath(); fs(C.cabelo, 5);
    X.strokeStyle = C.cabeloL; X.lineWidth = 5; X.beginPath(); X.arc(off - 22, -R * .78, 20, PI * 1.1, PI * 1.6); X.stroke(); return }
  // cachos (Davi): nuvem de círculos com volume e mola do vento
  const base = back ? [[-74, -18], [-66, -56], [-42, -82], [-8, -94], [28, -90], [58, -74], [78, -42], [80, -10], [58, 14], [28, 24], [-6, 26], [-38, 20], [-64, 8]]
    : [[-80, -26], [-76, -60], [-54, -88], [-20, -102], [16, -104], [50, -92], [74, -66], [84, -32]];
  const pts = base.map(([x, y], i) => { let xx = x; if (!back && k * x > 0) xx = x * (1 - .55 * Math.abs(k)); const sway = (y < -40 ? 1 : .4) * (vx + Math.sin(t * 7 + i) * vento * 6); return [xx + off * (back ? 0 : (y < -40 ? 1 : .6)) + sway, y - (!back && k * x > 0 ? Math.abs(k) * 6 : 0) - 6] });
  X.lineWidth = 10; X.strokeStyle = OL; for (const p of pts) { X.beginPath(); X.arc(p[0], p[1], 27, 0, TAU); X.stroke() }
  if (!back) { X.beginPath(); X.ellipse(off * .6 + vx * .5, -80, 74, 22, 0, 0, TAU); X.stroke() }
  X.fillStyle = C.cabelo; for (const p of pts) { X.beginPath(); X.arc(p[0], p[1], 27, 0, TAU); X.fill() }
  if (!back) { X.beginPath(); X.ellipse(off * .6 + vx * .5, -80, 74, 22, 0, 0, TAU); X.fill() } else { X.beginPath(); X.ellipse(0, -36, 84, 64, 0, 0, TAU); X.fill() }
  X.strokeStyle = C.cabeloL; X.lineWidth = 6; X.lineCap = 'round'; for (const p of pts.slice(2, 6)) { X.beginPath(); X.arc(p[0] - 5, p[1] - 10, 11, PI * 1.1, PI * 1.6); X.stroke() }
}

// ---------- corpo inteiro (com física corporal) ----------
// Os pés vivem no referencial do chão (y = 0 é o piso sob o personagem; valores > 0 descem, ex.: cama
// mais baixa que a câmera; < 0 sobem, ex.: degrau). O quadril se move SOBRE os pés (o.pelve e o.bob);
// o tronco gira no quadril (o.inclina + o.inclTronco) sem arrastar as pernas. As mãos podem ser dadas no
// referencial do tronco (o.maos) ou presas a pontos do mundo (o.maosMundo), ex.: colchão, joelho, maçaneta.
// o.estado: 'em_pe' | 'andando' | 'correndo' | 'sentado' | 'deitado' | 'agachado' | 'levantando' |
// 'subindo' | 'voando' | 'caindo' | 'sonho' — usado pelo auditor de física corporal.
// o.apoios: alturas de apoio extra no referencial local (ex.: {assento: -170} para cadeira/cama).
const LEG = CORPO.coxa + CORPO.canela - 14;          // alcance útil da perna (quadril -> alvo do pé)
REG.corpo = [];
function pessoa(C, o) {
  const t = o.t || 0, yaw = cl(o.yaw || 0), back = !!o.costas, dir = o.dir || 1, s = o.s || 1, ex = o.ex || EXP.neutro;
  REG.personagens[C.nome] = REG.personagens[C.nome] || {}; REG.personagens[C.nome][C.pele + '|' + C.cabelo + '|' + C.iris] = 1;
  const pv = o.pelve || [0, 0], hipXc = pv[0], hipY = CORPO.quad + (o.bob || 0) + pv[1];
  const lean = (o.inclina || 0) + (o.inclTronco || 0), estado = o.estado || (o.rot ? 'voando' : 'em_pe');
  X.save(); X.translate(o.x, o.y);
  if (!o.semSombra && !(o.apoios && o.apoios.cama !== undefined && (o.estado === 'deitado' || o.estado === 'sentado'))) sombraChao(hipXc * s * dir, 0, 105 * s, .3, o.alt || 0);
  X.translate(0, -(o.alt || 0));
  if (o.rot) { X.translate(hipXc * s * dir, hipY * s); X.rotate(o.rot); X.translate(-hipXc * s * dir, -hipY * s) }
  X.scale(s * dir, s);
  const br = Math.sin(t * TAU * .28) * (o.respira ?? 1);
  const ombL = lerp(80, 16, yaw), quadL = lerp(54, 40, yaw), hipX = lerp(30, 8, yaw), vento = o.vento || 0;
  // referencial do tronco: origem no quadril, girado por lean, coordenadas-padrão (quadril em y = CORPO.quad)
  const cs_ = Math.cos(lean), sn_ = Math.sin(lean);
  const paraTronco = ([x, y]) => { const dx = x - hipXc, dy = y - hipY; return [cs_ * dx + sn_ * dy, -sn_ * dx + cs_ * dy + CORPO.quad] };
  const doTronco = ([x, y]) => { const dy = y - CORPO.quad; return [hipXc + cs_ * x - sn_ * dy, hipY + sn_ * x + cs_ * dy] };
  const emTronco = f => { X.save(); X.translate(hipXc, hipY); X.rotate(lean); X.translate(0, -CORPO.quad); f(); X.restore() };
  // pernas (IK no referencial do chão)
  const pes = o.pes || [[hipXc + hipX * 1.15, 0], [hipXc - hipX * 1.15, 0]];
  const quadris = [0, 1].map(i => doTronco([i === 0 ? hipX : -hipX, CORPO.quad]));
  const pernas = [0, 1].map(i => { const [hx, hy] = quadris[i], f = pes[i]; const c = ik(hx, hy, f[0], f[1] - 14, CORPO.coxa, CORPO.canela, [yaw > .35 ? 1 : 0.05 * (i ? -1 : 1), yaw > .35 ? 0 : -.02]);
    const gap = Math.hypot(c[2][0] - f[0], c[2][1] - (f[1] - 14)); const kx = c[1][0], ex_ = (c[0][0] + c[2][0]) / 2;
    return { c, f, gap, joelhoFrente: yaw > .35 ? kx >= ex_ - 2 : true } });
  // registro para o auditor (coordenadas do mundo da camada)
  const W_ = ([x, y]) => [o.x + x * s * dir, o.y - (o.alt || 0) + y * s];
  const com = doTronco([0, CORPO.quad - 170]);                  // centro de massa aproximado (tronco + cabeça)
  REG.corpo.push({ nome: C.nome, estado, pes: pes.map(W_), gap: pernas.map(l => +(l.gap * s).toFixed(1)), contato: pes.map(f => f[1]),
    apoios: o.apoios || {}, com: W_(com), quadril: W_([hipXc, hipY]), joelhos: pernas.map(l => l.joelhoFrente), rot: o.rot || 0, s });
  const perna = (L, longe) => {
    const sk = longe ? C.peleS : C.pele, cal = longe ? C.calcaS : C.calca;
    if (C.vestido) { limb(L.c, 34, longe ? C.peleS : C.pele, 5, 28) }
    else if (C.bermuda) { limb(L.c, 40, sk, 5, 32); const h = L.c[0], k = L.c[1]; limb([h, [lerp(h[0], k[0], 1.12), lerp(h[1], k[1], 1.12)]], 54, cal, 5) }
    else limb(L.c, 50, cal, 5, 44);
    const f = L.c[2], len = lerp(62, 92, yaw), fw = lerp(0, 22, yaw); X.save(); X.translate(f[0] + fw, f[1] + 2);
    if (C.calcado === 'chinelo') { rr(-len / 2 - 4, 2, len + 8, 12, 6, longe ? C.sapatoS : C.sapato, 4); el(lerp(0, len * .16, yaw), -6, len * .3, 12, sk, 4); X.beginPath(); X.moveTo(-len * .1, 4); X.lineTo(lerp(0, len * .2, yaw), -8); X.lineTo(len * .18, 4); X.lineWidth = 5; X.strokeStyle = longe ? C.sapatoS : C.sapato; X.stroke() }
    else if (C.calcado === 'bota') { rr(-len / 2, -34, len, 48, 14, longe ? C.sapatoS : C.sapato, 5); rr(-len / 2, 6, len, 10, 4, '#2a1d17', 4) }
    else if (C.calcado === 'descalco') { el(lerp(0, len * .2, yaw), 4, len * .42, 13, sk, 4) }
    else { rr(-len / 2, -18, len, 32, 14, longe ? C.sapatoS : C.sapato, 5); if (C.calcado === 'tenis') rr(-len / 2, 4, len, 9, 4, '#ffffff', 4) }
    X.restore();
  };
  // braços (IK no referencial do tronco); mãos presas ao mundo são convertidas
  const shX = lerp(ombL * .86, 6, yaw), shY = CORPO.omb + 6 - br * 2;
  const maosBase = o.maos || [[shX + 14, -203], [-shX - 14, -203]], formas = o.formaMaos || ['relaxada', 'relaxada'];
  const maos = maosBase.map((m, i) => (o.maosMundo && o.maosMundo[i]) ? paraTronco(o.maosMundo[i]) : (m || [i ? -shX - 14 : shX + 14, -203]));
  const bracos = [0, 1].map(i => { const sx = i === 0 ? shX : -shX, h = maos[i]; const pref = (o.cotovelo && o.cotovelo[i]) || [yaw > .5 ? -.7 : (i === 0 ? .35 : -.35), yaw > .5 ? .1 : .05]; return { c: ik(sx, shY, h[0], h[1], CORPO.braco, CORPO.antebraco, pref), i } });
  const braco = (A, longe) => {
    const c = A.c, cs = longe ? C.camisaS : C.camisa;
    const fl = vento * Math.sin(t * 15 + A.i) * 6;
    // braço contínuo (curva suave pelo cotovelo, afinando até o pulso) em vez de segmentos retos
    const cot = c[1], meio1 = [lerp(c[0][0], cot[0], .82), lerp(c[0][1], cot[1], .82)], meio2 = [lerp(cot[0], c[2][0], .18), lerp(cot[1], c[2][1], .18)];
    const curva = (w0, w1, cor) => { X.lineCap = 'round'; for (const [ww, cc] of [[w0 + 10, OL], [w0, cor]]) { X.beginPath(); X.moveTo(c[0][0], c[0][1]); X.lineTo(meio1[0], meio1[1]); X.quadraticCurveTo(cot[0], cot[1], meio2[0], meio2[1]); X.lineTo(c[2][0], c[2][1]); X.strokeStyle = cc; X.lineWidth = ww; X.stroke() } };
    curva(27, 22, longe ? C.peleS : C.pele);
    if (C.mangaLonga) limb(c, 40, cs, 5, 32);
    else { const m = [lerp(c[0][0], c[1][0], .6), lerp(c[0][1], c[1][1], .6) + fl]; limb([c[0], m], 46, cs, 5);
      const dobra = Math.abs(Math.atan2(c[2][1] - c[1][1], c[2][0] - c[1][0]) - Math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]));
      if (dobra > .6) { X.beginPath(); X.moveTo(m[0] - 10, m[1] - 4); X.quadraticCurveTo(m[0], m[1] + 6, m[0] + 10, m[1] - 2); X.lineWidth = 3; X.strokeStyle = longe ? shade(cs, -.15) : C.camisaS; X.stroke() } }
    const ang = Math.atan2(c[2][1] - c[1][1], c[2][0] - c[1][0]);
    mao(c[2][0], c[2][1], ang, formas[A.i], C.luva || (longe ? C.peleS : C.pele), .95);
    if (o.item && o.item[A.i]) { X.save(); X.translate(c[2][0], c[2][1]); X.scale(dir, 1); o.item[A.i](); X.restore() }
  };
  const longeAntes = yaw > .3 && !back;
  if (longeAntes) emTronco(() => braco(bracos[1], true));
  perna(pernas[1], yaw > .3); perna(pernas[0], false);
  emTronco(() => {
    const tronco = () => {
      const sw = ombL * (1 + br * .012), hw = quadL; const y0 = CORPO.omb - 6 - br * 2.5, y1 = C.vestido ? CORPO.cint + 10 : CORPO.quad + 18;
      X.moveTo(-sw + 18, y0); X.lineTo(sw - 18, y0); X.quadraticCurveTo(sw, y0, sw + 2, y0 + 26); X.lineTo(hw + 6, y1 - 14); X.quadraticCurveTo(hw + 6, y1, hw - 10, y1);
      X.lineTo(-hw + 10, y1); X.quadraticCurveTo(-hw - 6, y1, -hw - 6, y1 - 14); X.lineTo(-sw - 2, y0 + 26); X.quadraticCurveTo(-sw, y0, -sw + 18, y0);
    };
    if (C.vestido) {
      const sk = () => { X.moveTo(-quadL - 4, CORPO.cint + 4); X.lineTo(quadL + 4, CORPO.cint + 4); X.lineTo(quadL + 30 + vento * 14, -150 + Math.sin(t * 12) * vento * 6); X.quadraticCurveTo(0, -136, -quadL - 30 + vento * 14, -150); X.closePath() };
      shaded(sk, C.vestido, C.vestidoS, 12 * dir, 0, 5);
      X.save(); X.beginPath(); sk(); X.clip(); for (let i = 0; i < 9; i++) ci(-60 + (i % 3) * 52 + (i > 2 ? 18 : 0), CORPO.cint + 40 + Math.floor(i / 3) * 40, 6, C.estampa, 0); X.restore();
    } else { rr(-quadL, CORPO.quad - 26, quadL * 2, 46, 18, C.calca, 5) }
    shaded(tronco, C.camisa, C.camisaS, 14 * dir, 0, 5);
    if (!back && vento > .05) { X.strokeStyle = C.camisaS; X.lineWidth = 4; for (let i = 0; i < 3; i++) { const yy = -350 + i * 26; X.beginPath(); X.moveTo(-30 + Math.sin(t * 11 + i) * 6, yy); X.quadraticCurveTo(0, yy + 10, 34, yy - 4); X.stroke() } }
    const cx = back ? 0 : Math.sin(yaw * PI / 2) * ombL * .5;
    if (!back) { if (C.capuz) { el(cx, CORPO.omb + 4, 44, 16, C.gola, 5) } else { X.beginPath(); X.moveTo(cx - 30, CORPO.omb - 4); X.quadraticCurveTo(cx, CORPO.omb + 26, cx + 30, CORPO.omb - 4); X.lineWidth = 9; X.strokeStyle = C.gola; X.stroke(); X.lineWidth = 3; X.strokeStyle = OL; X.stroke() } }
    X.save(); X.translate(0, CORPO.pesc + 8); rr(-19, -30, 38, 40, 10, C.peleS, 4); X.restore();
    X.save(); X.translate(0, CORPO.cab - br * 3); X.rotate(o.incCab || 0);
    regRosto(0, 0, CORPO.R * 1.35, C.nome);
    cabeca(C, { ...o, yaw, costas: back, dir }, ex, t); X.restore();
    if (!longeAntes) braco(bracos[1], false);
    braco(bracos[0], false);
  });
  X.restore();
}
// objetos de mão
function copoAcai(nivel = 1) { X.save(); X.translate(10, -6); poly([[-24, -78], [24, -78], [18, 0], [-18, 0]], '#f6f2fb', 4); X.save(); X.beginPath(); X.rect(-30, -78 + (1 - nivel) * 60, 60, 80); X.clip(); poly([[-22, -72], [22, -72], [17, -2], [-17, -2]], '#5e2a6e', 0); X.restore(); rr(-27, -88, 54, 13, 6, '#6e3a86', 4); line(8, -88, 18, -130, 6, '#e8484a'); X.restore() }
function regador() { X.save(); rr(-10, -40, 64, 46, 10, '#4cc38a', 4); line(50, -30, 90, -60, 8, '#4cc38a'); line(-4, -36, -4, -66, 6, '#3a9c6c'); X.restore() }

// celular segurado de verdade: aparelho com a tela virada para o rosto, polegar por cima da borda (desenhar como item da mão)
function celularNaMao(ang = -1.15, texto = true) { X.save(); X.rotate(ang); X.translate(14, -20);
  rr(-26, -48, 52, 96, 9, '#1d1428', 3); rr(-21, -42, 42, 82, 6, texto ? '#e9e4f5' : '#2a2340', 0);
  if (texto) { rr(-17, -36, 34, 22, 4, '#ffffff', 0); rr(-14, -33, 8, 8, 2, '#7a3fb0', 0); X.fillStyle = '#1d1428'; X.fillRect(-4, -32, 18, 3); X.fillRect(-14, -21, 26, 3) }
  X.restore() }
// chinelos no chão (objeto independente até o pé encostar)
function chinelosChao(x, y, cor = '#3fae6a') { for (const dx of [0, 46]) { X.save(); X.translate(x + dx, y); X.globalAlpha = .25; el(0, 4, 34, 6, '#000', 0); X.globalAlpha = 1; rr(-30, -6, 60, 12, 6, cor, 4); X.beginPath(); X.moveTo(-8, -4); X.lineTo(4, -16); X.lineTo(14, -4); X.lineWidth = 5; X.strokeStyle = shade(cor, -.25); X.stroke(); X.restore() } }
