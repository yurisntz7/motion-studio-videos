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
// C4 — expressões emocionais escritas pelo ChatGPT (etapa 5); integradas pelo Claude sem alterações.
EXP.surpresa = { brow: .75, browY: -13, lid: 1.12, pup: .88, sorri: 0, boca: 'o', abre: .48, rubor: .12 };
EXP.susto = { brow: 1.15, browY: -19, lid: 1.25, pup: .62, sorri: 0, boca: 'o', abre: .95, rubor: 0 };
EXP.choque = { brow: 1.18, browY: -12, lid: 1.17, pup: .68, sorri: 0, boca: 'o', abre: .72, rubor: 0 };
EXP.preocupado = { brow: .95, browY: -5, lid: .91, pup: .94, sorri: -.85, boca: 'fechada', abre: 0, rubor: .08, assim: .18 };
EXP.medo = { brow: 1.1, browY: -10, lid: 1.09, pup: .74, sorri: 0, boca: 'o', abre: .38, rubor: 0, suor: .45 };
EXP.desespero = { brow: 1.2, browY: -13, lid: 1.10, pup: .72, sorri: 0, boca: 'o', abre: .98, rubor: .10, suor: .6, lagrima: 1 };
EXP.tristeza = { brow: 1.05, browY: -3, lid: .72, pup: 1.02, sorri: -.90, boca: 'fechada', abre: 0, rubor: .08 };
// C5 — ajustes de expressão (ChatGPT, etapa 6)
Object.assign(EXP.susto, { boca: 'o', abre: .95, sorri: 0, brow: 1.15, browY: -19, lid: 1.25, pup: .62 });
Object.assign(EXP.choque, { boca: 'tensa', abre: .38, sorri: -.9, brow: 1.18, browY: -12, lid: 1.17, pup: .68, tensao: .85, larguraTensa: .82, dentes: .12 });
Object.assign(EXP.medo, { boca: 'tensa', abre: .22, sorri: -1, brow: 1.1, browY: -10, lid: 1.09, pup: .74, tensao: 1, larguraTensa: 1, dentes: .75, suor: .45 });
Object.assign(EXP.desespero, { boca: 'tensa', abre: .93, sorri: -1, brow: 1.2, browY: -13, lid: 1.10, pup: .72, tensao: .9, larguraTensa: .95, dentes: .35, suor: .6, lagrima: 1 });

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
// C6 — mãos e dedos escritos pelo ChatGPT (fase do episódio); integrados pelo Claude sem alterações.
const MAOS = {
  relaxada: { dedos: [[24, -.12, .35], [29, -.03, .30], [26, .09, .38], [20, .22, .46]], polegar: [20, -1.05, .45], palma: 1, dobra: .35 },
  aberta: { dedos: [[27, -.33, .02], [32, -.08, .02], [29, .15, .04], [23, .38, .08]], polegar: [23, -1.05, .05], palma: 1.06, dobra: 0 },
  punho: { dedos: [[25, -.08, .96], [30, 0, 1], [27, .06, 1], [21, .14, .95]], polegar: [20, -.62, .90], palma: 1.03, dobra: 1 },
  aponta: { dedos: [[31, -.08, 0], [29, .02, .95], [26, .08, .98], [20, .16, 1]], polegar: [19, -.65, .80], palma: 1, dobra: .85 },
  segura: { dedos: [[26, -.12, .72], [30, -.03, .82], [27, .10, .86], [21, .23, .86]], polegar: [22, -.66, .80], palma: 1, dobra: .8 },
  celular: { dedos: [[25, -.06, .72], [29, .03, .82], [26, .13, .88], [20, .25, .92]], polegar: [22, -.85, .75], palma: 1, dobra: .85 },
  joinha: { dedos: [[25, -.05, .98], [29, .03, 1], [26, .12, 1], [20, .20, 1]], polegar: [29, -1.48, .04], palma: 1, dobra: 1 }
};

function pontosDedoMao(bx, by, comprimento, angulo, flexao) {
  const f = cl(flexao);
  const partes = [comprimento * .44, comprimento * .33, comprimento * .23];
  const angulos = [angulo, angulo + f * .13, angulo + f * .22];
  const projecoes = [lerp(1, .43, f), lerp(1, .22, f), lerp(1, .15, f)];
  const pontos = [[bx, by]];
  let x = bx;
  let y = by;
  for (let i = 0; i < 3; i++) {
    const d = partes[i] * projecoes[i];
    x += Math.cos(angulos[i]) * d;
    y += Math.sin(angulos[i]) * d;
    pontos.push([x, y]);
  }
  return pontos;
}

function caminhoDedoMao(pontos, larguras) {
  const esquerda = [];
  const direita = [];
  for (let i = 0; i < pontos.length; i++) {
    const anterior = pontos[Math.max(0, i - 1)];
    const seguinte = pontos[Math.min(pontos.length - 1, i + 1)];
    const dx = seguinte[0] - anterior[0];
    const dy = seguinte[1] - anterior[1];
    const d = Math.hypot(dx, dy) || 1;
    const nx = -dy / d;
    const ny = dx / d;
    const r = larguras[i] / 2;
    esquerda.push([pontos[i][0] + nx * r, pontos[i][1] + ny * r]);
    direita.push([pontos[i][0] - nx * r, pontos[i][1] - ny * r]);
  }
  const n = pontos.length - 1;
  X.moveTo(esquerda[0][0], esquerda[0][1]);
  for (let i = 1; i < n; i++) {
    X.quadraticCurveTo(esquerda[i][0], esquerda[i][1], (esquerda[i][0] + esquerda[i + 1][0]) / 2, (esquerda[i][1] + esquerda[i + 1][1]) / 2);
  }
  X.lineTo(esquerda[n][0], esquerda[n][1]);
  const dx = pontos[n][0] - pontos[n - 1][0];
  const dy = pontos[n][1] - pontos[n - 1][1];
  const d = Math.hypot(dx, dy) || 1;
  const r = larguras[n] / 2;
  X.quadraticCurveTo(pontos[n][0] + dx / d * r * 1.4, pontos[n][1] + dy / d * r * 1.4, direita[n][0], direita[n][1]);
  for (let i = n - 1; i > 0; i--) {
    X.quadraticCurveTo(direita[i][0], direita[i][1], (direita[i][0] + direita[i - 1][0]) / 2, (direita[i][1] + direita[i - 1][1]) / 2);
  }
  X.lineTo(direita[0][0], direita[0][1]);
  X.closePath();
}

function desenharDedoMao(pontos, largura, cor, flexao = 0) {
  const f = cl(flexao);
  const larguras = [largura, largura * .91, largura * .80, largura * .70];
  X.save();
  X.lineCap = 'round';
  X.lineJoin = 'round';
  X.beginPath();
  caminhoDedoMao(pontos, larguras);
  X.fillStyle = cor;
  X.fill();
  X.strokeStyle = OL;
  X.lineWidth = 2.4;
  X.stroke();
  X.save();
  X.beginPath();
  caminhoDedoMao(pontos, larguras);
  X.clip();
  X.globalAlpha *= .32;
  X.beginPath();
  X.moveTo(pontos[0][0], pontos[0][1] + largura * .28);
  for (let i = 1; i < pontos.length; i++) {
    X.lineTo(pontos[i][0], pontos[i][1] + largura * .26);
  }
  X.strokeStyle = shade(cor, -.24);
  X.lineWidth = largura * .28;
  X.stroke();
  X.restore();
  if (f < .68) {
    for (let i = 1; i <= 2; i++) {
      const a = pontos[i - 1];
      const b = pontos[i];
      const c = pontos[i + 1];
      const dx = c[0] - a[0];
      const dy = c[1] - a[1];
      const d = Math.hypot(dx, dy) || 1;
      const nx = -dy / d;
      const ny = dx / d;
      const r = larguras[i] * .25;
      X.beginPath();
      X.moveTo(b[0] - nx * r, b[1] - ny * r);
      X.quadraticCurveTo(b[0] + .6, b[1] + .4, b[0] + nx * r, b[1] + ny * r);
      X.strokeStyle = shade(cor, -.20);
      X.lineWidth = 1.15;
      X.stroke();
    }
  }
  X.restore();
}

function mao(x, y, ang, forma, cor, s = 1, opcoes = {}) {
  const m = MAOS[forma] || MAOS.relaxada;
  const lado = opcoes.lado === -1 ? -1 : 1;
  const sombra = shade(cor, -.17);
  const luz = shade(cor, .10);
  X.save();
  X.translate(x, y);
  X.rotate(ang);
  X.scale(s, s * lado);
  X.lineCap = 'round';
  X.lineJoin = 'round';
  const bases = [[13, -10.5], [16, -3.5], [15, 3.8], [12, 10.5]];
  const larguras = [8.8, 9.2, 8.6, 7.1];
  const dedos = m.dedos.map(([L, a, f], i) => {
    const base = bases[i];
    return { pontos: pontosDedoMao(base[0], base[1] * m.palma, L, a, f), largura: larguras[i], flexao: f };
  });
  for (let i = 3; i >= 0; i--) {
    const d = dedos[i];
    desenharDedoMao(d.pontos, d.largura, cor, d.flexao);
  }
  const p = m.palma;
  function formaPalma() {
    X.moveTo(-11, -9);
    X.quadraticCurveTo(-3, -11, 0, -13 * p);
    X.bezierCurveTo(6, -16 * p, 14, -15 * p, 19, -11 * p);
    X.quadraticCurveTo(22, -5 * p, 21, 3 * p);
    X.quadraticCurveTo(21, 12 * p, 13, 15 * p);
    X.bezierCurveTo(6, 16 * p, 0, 11 * p, -11, 9);
    X.closePath();
  }
  X.beginPath();
  formaPalma();
  X.fillStyle = cor;
  X.fill();
  X.strokeStyle = OL;
  X.lineWidth = 3;
  X.stroke();
  X.save();
  X.beginPath();
  formaPalma();
  X.clip();
  X.globalAlpha *= .52;
  el(7, 11, 16, 6, sombra, 0);
  X.restore();
  X.save();
  X.globalAlpha *= .32;
  el(5, -7, 9, 5, luz, 0);
  X.restore();
  const [Lp, ap, fp] = m.polegar;
  const bx = 2;
  const by = -10 * p;
  const l1 = Lp * .56 * lerp(1, .85, fp);
  const l2 = Lp * .44 * lerp(1, .60, fp);
  const x1 = bx + Math.cos(ap) * l1;
  const y1 = by + Math.sin(ap) * l1;
  const ap2 = ap + fp * 1.05;
  const x2 = x1 + Math.cos(ap2) * l2;
  const y2 = y1 + Math.sin(ap2) * l2;
  const polegar = [[bx, by], [x1, y1], [x2, y2]];
  if (forma === 'celular') {
    X.beginPath();
    caminhoDedoMao([[bx, by], [lerp(bx, x1, .60), lerp(by, y1, .60)]], [11, 9]);
    X.fillStyle = cor;
    X.fill();
    X.strokeStyle = OL;
    X.lineWidth = 2.4;
    X.stroke();
  } else {
    X.beginPath();
    caminhoDedoMao(polegar, [11.5, 10, 8]);
    X.fillStyle = cor;
    X.fill();
    X.strokeStyle = OL;
    X.lineWidth = 2.5;
    X.stroke();
  }
  X.beginPath();
  X.moveTo(3, -7);
  X.quadraticCurveTo(11, -3, 8, 6);
  X.strokeStyle = sombra;
  X.lineWidth = 1.65;
  X.stroke();
  if (m.dobra < .6) {
    X.beginPath();
    X.moveTo(2, 7);
    X.quadraticCurveTo(8, 9, 14, 5);
    X.strokeStyle = sombra;
    X.lineWidth = 1.3;
    X.stroke();
  }
  X.restore();
}
// C5 — boca tensa escrita pelo ChatGPT (etapa 6); integrada pelo Claude sem alterações.
function desenharBocaTensa(C, yaw, ex, mx, my) {
  const abertura = cl(ex.abre ?? .35);
  const tensao = cl(ex.tensao ?? .8);
  const largura = cl(ex.larguraTensa ?? .85, .45, 1.1);
  const dentes = cl(ex.dentes ?? .2);
  const perspectiva = yaw <= .5 ? lerp(1, .78, yaw * 2) : lerp(.78, .48, (yaw - .5) * 2);
  const mw = (10 + largura * 13) * perspectiva;
  const mh = 2.5 + abertura * 15;
  const queda = 3 + tensao * 6;
  const assimetria = (ex.assim || 0) * 1.8;
  const esquerda = mx - mw;
  const direita = mx + mw;
  X.save();
  X.lineCap = 'round';
  X.lineJoin = 'round';
  function formaTensa() {
    X.moveTo(esquerda, my + queda + assimetria);
    X.bezierCurveTo(mx - mw * .68, my - 2, mx + mw * .52, my - 4, direita, my + queda - assimetria);
    X.quadraticCurveTo(direita - mw * .12, my + queda + mh * .4, mx + mw * .63, my + mh);
    X.bezierCurveTo(mx + mw * .23, my + mh * .73, mx - mw * .31, my + mh * .76, mx - mw * .66, my + mh);
    X.quadraticCurveTo(esquerda + mw * .10, my + queda + mh * .42, esquerda, my + queda + assimetria);
    X.closePath();
  }
  X.beginPath(); formaTensa(); X.fillStyle = '#43202c'; X.fill();
  X.save(); X.beginPath(); formaTensa(); X.clip();
  if (dentes > .05) {
    const alturaDentes = 2 + dentes * 4;
    X.beginPath(); X.moveTo(esquerda, my - 5); X.lineTo(direita, my - 5); X.lineTo(direita, my + queda + alturaDentes);
    X.quadraticCurveTo(mx, my + alturaDentes - 1, esquerda, my + queda + alturaDentes); X.closePath(); X.fillStyle = '#f5eee8'; X.fill();
  }
  if (abertura > .55) { el(mx, my + mh * .87, mw * .37, mh * .23, '#b95e72', 0) }
  if (dentes > .55 && abertura < .45) {
    X.beginPath(); X.moveTo(esquerda, my + mh + 2); X.quadraticCurveTo(mx, my + mh - 2, direita, my + mh + 2); X.lineTo(direita, my + mh + 8); X.lineTo(esquerda, my + mh + 8); X.closePath(); X.fillStyle = '#f5eee8'; X.fill();
  }
  X.restore();
  X.beginPath(); formaTensa(); X.strokeStyle = OL; X.lineWidth = 3; X.stroke();
  const corTensao = C.peleS || shade(C.pele, -.18);
  if (tensao > .5) {
    X.save(); X.globalAlpha *= tensao * .65;
    X.beginPath(); X.moveTo(esquerda - 3, my + queda - 2); X.quadraticCurveTo(esquerda - 5, my + queda + 2, esquerda - 2, my + queda + 6); X.strokeStyle = corTensao; X.lineWidth = 2.2; X.stroke();
    if (yaw < .65) { X.beginPath(); X.moveTo(direita + 2, my + queda - 2); X.quadraticCurveTo(direita + 4, my + queda + 2, direita + 1, my + queda + 6); X.strokeStyle = corTensao; X.lineWidth = 2.2; X.stroke() }
    X.restore();
  }
  X.restore();
}

// ---------- cabeça ----------
// C1 — escrita pelo ChatGPT (etapa 3, desenvolvimento compartilhado); integrada pelo Claude sem alterações.
function cabeca(C, o = {}, ex = EXP.neutro, t = 0) {
  const R = CORPO.R;
  const yaw = cl(o.yawCab ?? o.yaw ?? 0);
  const phi = yaw * PI / 2;
  const back = !!o.costas;
  const k = Math.sin(phi);

  const vento = cl(o.vento || 0, -1, 1);
  const deitado = o.deitado === true || o.estado === 'deitado';

  const pele = C.pele;
  const sombra = C.peleS || shade(pele, -.18);
  const sobr = C.sobr || C.cabelo || OL;

  ex = { ...EXP.neutro, ...ex };

  X.save();
  X.scale(R / 72, R / 72);
  X.lineCap = 'round';
  X.lineJoin = 'round';

  // Interpolação contínua entre as três vistas.
  function vista(frente, diagonal, perfil) {
    if (yaw <= .5) {
      return lerp(frente, diagonal, yaw * 2);
    }
    return lerp(diagonal, perfil, (yaw - .5) * 2);
  }

  function traço(cor, largura, desenhar) {
    X.beginPath();
    desenhar();
    X.strokeStyle = cor;
    X.lineWidth = largura;
    X.stroke();
  }

  // Contorno anatômico.
  // A saliência do nariz pertence ao mesmo caminho da face.
  function contorno() {
    const testa = vista(61, 63, 51);
    const ponte = vista(64, 66, 52);
    const nariz = vista(65, 72, 77);
    const abaixoNariz = vista(64, 63, 55);
    const labio = vista(63, 60, 56);
    const queixo = vista(27, 37, 38);

    X.moveTo(vista(0, -6, -12), -75);

    X.bezierCurveTo(
      testa - 8, -78,
      testa, -50,
      testa, -25
    );

    X.quadraticCurveTo(
      ponte - 1, -11,
      ponte, 0
    );

    // Ponte, ponta e base do nariz integradas.
    X.bezierCurveTo(
      ponte + vista(0, 1, 3), 8,
      nariz, 13,
      nariz, 19
    );

    X.quadraticCurveTo(
      nariz, 26,
      abaixoNariz, 27
    );

    // Região entre nariz e boca.
    X.quadraticCurveTo(
      abaixoNariz - 3, 32,
      labio, 38
    );

    X.quadraticCurveTo(
      labio + vista(0, 0, 1), 43,
      labio - 3, 48
    );

    X.bezierCurveTo(
      labio - 5, 60,
      queixo + 10, 70,
      queixo, 73
    );

    X.quadraticCurveTo(
      vista(0, 7, 10), 79,
      -22, 69
    );

    X.bezierCurveTo(
      -57, 58,
      -70, 31,
      -70, -5
    );

    X.bezierCurveTo(
      -73, -45,
      -49, -75,
      vista(0, -6, -12), -75
    );

    X.closePath();
  }

  // Coque posterior da Rosa.
  if (C.coque && !C.gorro) {
    ci(-22 - k * 19, -69, 28, C.cabelo, 4);
  }

  // Orelhas coerentes com a perspectiva.
  const orelhaX = vista(-66, -57, -41);

  function orelha(x, y, rx, ry) {
    el(x, y, rx, ry, pele, 3.6);

    traço(sombra, 2.8, () => {
      X.moveTo(x + rx * .15, y - ry * .48);
      X.quadraticCurveTo(
        x - rx * .58, y - ry * .15,
        x + rx * .12, y + ry * .48
      );
    });
  }

  orelha(orelhaX, 12, 13, 19);

  if (yaw < .65 || back) {
    const vis = back ? 1 : 1 - sm(cl(yaw / .3));   // Claude: a orelha de trás some antes (aparecia como mancha fora do rosto em 3/4)

    X.save();
    X.globalAlpha *= vis;
    orelha(65 - k * 9, 12, 12, 18);
    X.restore();
  }

  // Cabeça vista de costas.
  if (back) {
    shaded(contorno, pele, sombra, 10, 8, 4.5);

    X.restore();

    cabelo(C, phi, true, vento, t, {
      deitado
    });

    if (C.gorro) gorro(C, phi);

    return;
  }

  // Volume facial em duas tonalidades.
  shaded(contorno, pele, sombra, 9, 9, 4.5);

  X.save();
  X.beginPath();
  contorno();
  X.clip();

  // Rubor discreto.
  if (ex.rubor > 0) {
    X.save();
    X.globalAlpha *= cl(ex.rubor) * .19;

    el(
      vista(-38, -16, 12),
      30,
      15,
      9,
      '#df7880',
      0
    );

    if (yaw < .55) {
      el(
        vista(38, 49, 51),
        29,
        10,
        7,
        '#df7880',
        0
      );
    }

    X.restore();
  }

  // Geometria dos olhos.
  const olhos = [
    {
      x: vista(-27, -1, 30),
      y: -1,
      rx: vista(18, 17, 12),
      vis: 1,
      lado: -1
    },
    {
      x: vista(27, 50, 84),
      y: vista(-1, -3, -3),
      rx: vista(18, 10, 6),
      vis: 1 - sm(cl((yaw - .6) / .07)),   // Claude: o olho de trás fica opaco e é escondido pelo contorno do rosto ao girar (antes ficava transparente, "fantasma")
      lado: 1
    }
  ];

  const piscar = cl(o.piscar || 0);
  const olharX = cl(o.olhar?.[0] || 0, -1, 1);
  const olharY = cl(o.olhar?.[1] || 0, -1, 1);
  const lid = cl(ex.lid ?? 1, .15, 1.3);

  olhos.forEach((p, i) => {
    if (p.vis < .025) return;

    X.save();
    X.globalAlpha *= p.vis;
    if (i === 1 && !back) { X.beginPath(); contorno(); X.closePath(); X.clip() }   // Claude: o olho de trás nunca passa do contorno do rosto

    const ox = p.x;
    const oy = p.y;
    const rx = p.rx;
    const abertura = lid * (1 - piscar);
    const ry = 19 * Math.max(.045, abertura);

    // Olho fechado ou piscada.
    if (abertura < .15) {
      traço(OL, 3.8, () => {
        X.moveTo(ox - rx, oy + 1);

        X.quadraticCurveTo(
          ox, oy + 5,
          ox + rx, oy + 1
        );
      });
    }

    // Expressão feliz.
    else if ((ex.olhoFeliz || 0) > .65) {
      traço(OL, 4, () => {
        X.moveTo(ox - rx, oy + 4);

        X.quadraticCurveTo(
          ox, oy - 12,
          ox + rx, oy + 4
        );
      });
    }

    // Olho aberto.
    else {
      function formaOlho() {
        X.moveTo(ox - rx, oy);

        X.bezierCurveTo(
          ox - rx, oy - ry * .95,
          ox + rx * .65, oy - ry * 1.25,
          ox + rx, oy
        );

        X.bezierCurveTo(
          ox + rx * .68, oy + ry,
          ox - rx * .75, oy + ry,
          ox - rx, oy
        );

        X.closePath();
      }

      X.beginPath();
      formaOlho();
      X.fillStyle = '#fffaf3';
      X.fill();

      X.save();
      X.beginPath();
      formaOlho();
      X.clip();

      const ir = Math.max(
        2,
        Math.min(
          rx * .72,
          12 * cl(ex.pup ?? 1, .55, 1.2)
        )
      );

      const ix = ox + olharX * rx * .38;
      const iy = oy + olharY * ry * .38;

      ci(ix, iy, ir, C.iris || '#493226', 0);
      ci(ix, iy, ir * .53, '#171019', 0);

      // Reflexos proporcionais, sem exagero.
      ci(
        ix - ir * .24,
        iy - ir * .32,
        Math.max(.7, ir * .24),
        '#ffffff',
        0
      );

      ci(
        ix + ir * .23,
        iy + ir * .23,
        Math.max(.4, ir * .10),
        '#ffffff',
        0
      );

      X.restore();

      // Reconstruir o caminho antes do contorno.
      X.beginPath();
      formaOlho();
      X.strokeStyle = OL;
      X.lineWidth = 3.5;
      X.stroke();

      // Pálpebra superior com peso visual.
      traço(OL, 4.1, () => {
        X.moveTo(ox - rx, oy);

        X.bezierCurveTo(
          ox - rx, oy - ry * .95,
          ox + rx * .65, oy - ry * 1.25,
          ox + rx, oy
        );
      });
    }

    // Sobrancelhas expressivas e dentro da testa.
    const by = cl(
      -28 + (ex.browY || 0) * .5
      - (i === 1 ? (ex.assim || 0) * 5 : 0),
      -43,
      -19
    );

    const bw = rx * .93;
    const inclinacao = cl(ex.brow || 0, -1.2, 1.2) * 5;
    const sentido = i === 0 ? 1 : -1;

    traço(sobr, 5.4, () => {
      X.moveTo(
        ox - bw,
        by + sentido * inclinacao
      );

      X.quadraticCurveTo(
        ox,
        by - 4,
        ox + bw,
        by - sentido * inclinacao
      );
    });

    // Pequena dobra sob o olho para personagens idosos.
    if (C.idosa && abertura > .25) {
      traço(sombra, 2, () => {
        X.moveTo(ox - rx * .65, oy + ry + 4);

        X.quadraticCurveTo(
          ox, oy + ry + 7,
          ox + rx * .55, oy + ry + 4
        );
      });
    }

    X.restore();
  });

  // Nariz frontal e diagonal.
  // No perfil, o contorno já contém todo o nariz.
  if (yaw < .52) {
    const nx = vista(0, 34, 58);
    const vis = 1 - sm(cl((yaw - .3) / .22));   // Claude: o nariz frontal some quando o nariz do contorno aparece (antes eram "dois narizes")

    X.save();
    X.globalAlpha *= vis;

    traço(sombra, 3, () => {
      X.moveTo(nx - 2, 7);

      X.quadraticCurveTo(
        nx + vista(0, 8, 10), 16,
        nx + vista(2, 7, 8), 23
      );

      X.quadraticCurveTo(
        nx + 1, 28,
        nx - vista(6, 4, 2), 23
      );
    });

    X.restore();
  }

  // Narina de perfil, dentro da face.
  if (yaw > .65) {
    X.save();
    X.globalAlpha *= sm(cl((yaw - .65) / .35));

    traço(sombra, 2.5, () => {
      X.moveTo(57, 23);
      X.quadraticCurveTo(62, 21, 65, 23);
    });

    X.restore();
  }

  // Boca: fonema tem prioridade sobre expressão.
  const padraoBoca = [
    ex.boca === 'o' ? .46 :
      ex.boca === 'sorriso' ? .8 : .55,
    ex.abre || 0,
    ex.boca === 'o' ? 1 : 0
  ];

  const b = o.boca || padraoBoca;

  const largura = cl(b[0] ?? .55, .2, 1);
  const abertura = cl(b[1] ?? 0);
  const redondo = cl(b[2] ?? 0);

  const mx = vista(0, 30, 41);
  const my = vista(44, 43, 42);

  const mw = Math.max(
    4,
    (8 + largura * 15) *
      vista(1, .76, .55)
  );

  const sorri = cl(
    (ex.sorri || 0) * (o.boca ? .4 : 1),
    -1,
    1
  );

  if (!o.boca && ex.boca === 'tensa') {
    desenharBocaTensa(C, yaw, ex, mx, my);
  } else if (abertura < .055) {
    traço(OL, 3.5, () => {
      X.moveTo(
        mx - mw,
        my - sorri * 4
      );

      X.quadraticCurveTo(
        mx,
        my + sorri * 7,
        mx + mw,
        my - sorri * 4
      );
    });
  } else {
    const mh = 3 + abertura * 14;

    function formaBoca() {
      if (redondo > .5) {
        X.ellipse(
          mx,
          my + mh * .22,
          mw * .72,
          mh * .72,
          0,
          0,
          TAU
        );
      } else {
        X.moveTo(
          mx - mw,
          my - sorri * 3
        );

        X.quadraticCurveTo(
          mx,
          my - 3,
          mx + mw,
          my - sorri * 3
        );

        X.quadraticCurveTo(
          mx + mw * .70,
          my + mh,
          mx,
          my + mh
        );

        X.quadraticCurveTo(
          mx - mw * .70,
          my + mh,
          mx - mw,
          my - sorri * 3
        );
      }

      X.closePath();
    }

    X.beginPath();
    formaBoca();

    X.fillStyle = '#49202c';
    X.fill();

    X.save();
    X.beginPath();
    formaBoca();
    X.clip();

    // Dentes dentro da cavidade oral.
    if (redondo < .65 && abertura > .16) {
      rr(
        mx - mw,
        my - 5,
        mw * 2,
        6,
        2,
        '#fffaf2',
        0
      );
    }

    // Língua sempre recortada pela boca.
    el(
      mx,
      my + mh * .83,
      mw * .46,
      mh * .29,
      '#d66e7e',
      0
    );

    X.restore();

    // IMPORTANTE:
    // rr() e el() alteram o caminho atual.
    // É obrigatório redesenhar a boca antes do stroke.
    X.beginPath();
    formaBoca();

    X.strokeStyle = OL;
    X.lineWidth = 3.2;
    X.stroke();
  }

  // Lágrimas dentro da região facial.
  if ((ex.lagrima || 0) > 0) {
    olhos.forEach((p, i) => {
      if (p.vis < .15) return;

      const q = (
        t * .65 + i * .42
      ) % 1;

      X.save();

      X.globalAlpha *=
        cl(ex.lagrima) *
        p.vis *
        (1 - q * .55);

      el(
        p.x,
        17 + q * 42,
        3.3,
        7,
        '#a2dcef',
        0
      );

      X.restore();
    });
  }

  X.restore();

  // Óculos da Rosa e outros personagens.
  if (C.oculos) {
    olhos.forEach(p => {
      if (p.vis < .1) return;

      X.save();
      X.globalAlpha *= p.vis;

      X.beginPath();

      X.ellipse(
        p.x,
        p.y,
        p.rx + 5,
        25,
        0,
        0,
        TAU
      );

      X.strokeStyle = '#3a2f44';
      X.lineWidth = 3.8;
      X.stroke();

      X.restore();
    });

    if (yaw < .65) {
      traço('#3a2f44', 3, () => {
        X.moveTo(
          olhos[0].x + olhos[0].rx + 4,
          -4
        );

        X.quadraticCurveTo(
          vista(0, 28, 40),
          -9,
          olhos[1].x - olhos[1].rx - 4,
          -4
        );
      });
    }
  }

  // Suor junto à região temporal.
  if ((ex.suor || 0) > 0) {
    const q = (t * .65) % 1;

    X.save();
    X.globalAlpha *= cl(ex.suor) * (1 - q * .6);

    el(
      vista(48, -40, -32),
      -12 + q * 30,
      4,
      7,
      '#a5dcea',
      1.5
    );

    X.restore();
  }

  X.restore();

  // O cabelo recebe a informação da pose
  // sem depender de estado global.
  cabelo(C, phi, false, vento, t, {
    deitado
  });

  if (C.gorro) gorro(C, phi);
}

function gorro(C, phi) { const off = -Math.sin(phi) * 12; X.beginPath(); X.arc(off, -42, 84, PI * 1.02, TAU - .02); X.closePath(); fs(C.gorro, 5); rr(-86 + off, -58, 172, 32, 14, '#f4f4f4', 5); ci(off * 1.3, -134, 18, '#f4f4f4', 5) }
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

// chinelos no chão (objeto independente até o pé encostar)
function chinelosChao(x, y, cor = '#3fae6a') { for (const dx of [0, 46]) { X.save(); X.translate(x + dx, y); X.globalAlpha = .25; el(0, 4, 34, 6, '#000', 0); X.globalAlpha = 1; rr(-30, -6, 60, 12, 6, cor, 4); X.beginPath(); X.moveTo(-8, -4); X.lineTo(4, -16); X.lineTo(14, -4); X.lineWidth = 5; X.strokeStyle = shade(cor, -.25); X.stroke(); X.restore() } }

// C2 e C3 — escritas pelo ChatGPT (etapa 4, desenvolvimento compartilhado); integradas pelo Claude sem alterações.
function cabelo(
  C,
  phi,
  back,
  vento = 0,
  t = 0,
  opcoes = {}
) {
  if (C.gorro) return;

  const R = CORPO.R;
  const yaw = cl(phi / (PI / 2));
  const cor = C.cabelo || '#1a1320';
  const luz = C.cabeloL || shade(cor, .16);
  const sombra = shade(cor, -.22);

  const deitado = !!opcoes.deitado;
  const v = cl(vento, -1, 1);

  X.save();
  X.scale(R / 72, R / 72);

  X.lineCap = 'round';
  X.lineJoin = 'round';

  function vista(a, b, c) {
    return yaw <= .5
      ? lerp(a, b, yaw * 2)
      : lerp(b, c, (yaw - .5) * 2);
  }

  function ponto(x, y) {
    const altura = cl((-y - 48) / 65);

    const movimento =
      altura * v *
      (7 + Math.sin(t * 7 + x * .035) * 3);

    let px = x + movimento;
    let py = y;

    if (deitado) {
      const excesso = Math.max(0, -y - 55);
      py += excesso * .22;

      if (x < -52) {
        px += (-52 - x) * .20;
      }
    }

    return [px, py];
  }

  function M(x, y) {
    X.moveTo(...ponto(x, y));
  }

  function L(x, y) {
    X.lineTo(...ponto(x, y));
  }

  function Q(x1, y1, x2, y2) {
    X.quadraticCurveTo(
      ...ponto(x1, y1),
      ...ponto(x2, y2)
    );
  }

  function B(x1, y1, x2, y2, x3, y3) {
    X.bezierCurveTo(
      ...ponto(x1, y1),
      ...ponto(x2, y2),
      ...ponto(x3, y3)
    );
  }

  function preencher(forma, largura = 4.5) {
    X.beginPath();
    forma();

    X.fillStyle = cor;
    X.fill();

    X.strokeStyle = OL;
    X.lineWidth = largura;
    X.stroke();
  }

  function detalhe(forma, corLinha, largura) {
    X.beginPath();
    forma();

    X.strokeStyle = corLinha;
    X.lineWidth = largura;
    X.stroke();
  }

  if (C.coque) {

    function formaRosa() {

      if (back) {
        M(-66, 12);

        B(-79, -22, -74, -67, -43, -82);
        B(-18, -97, 28, -91, 53, -73);
        B(77, -49, 76, -7, 63, 17);
        Q(40, 39, 0, 40);
        Q(-45, 35, -66, 12);

        X.closePath();
        return;
      }

      const frente = vista(65, 66, 53);
      const topo = vista(0, -7, -14);

      M(vista(-68, -67, -61), 2);

      B(
        -81, -30,
        -69, -72,
        -40, -82
      );

      B(
        -20, -94,
        topo + 30, -91,
        frente - 9, -64
      );

      Q(
        frente + 5, -51,
        frente, -36
      );

      B(
        frente - 15, -53,
        topo + 16, -66,
        topo - 6, -60
      );

      B(
        -39, -56,
        -53, -32,
        vista(-68, -67, -61), 2
      );

      X.closePath();
    }

    preencher(formaRosa, 4);

    X.save();
    X.beginPath();
    formaRosa();
    X.clip();

    for (let i = 0; i < 5; i++) {
      const inicio = vista(46, 42, 31) - i * 17;

      detalhe(() => {
        M(inicio, -54 - i * 2);

        B(
          inicio - 12, -72,
          -32, -79,
          -54, -42 + i * 6
        );
      }, i % 2 ? luz : sombra, 2.5);
    }

    X.restore();

    if (back) {
      const bx = -Math.sin(phi) * 12;
      const by = -74;

      el(bx, by, 28, 25, cor, 4);

      detalhe(() => {
        M(bx - 15, by - 8);

        Q(
          bx + 1, by - 21,
          bx + 16, by - 5
        );
      }, luz, 3);
    }

    X.restore();
    return;
  }

  function formaCachos() {

    if (back) {

      M(-72, 5);

      Q(-94, -12, -79, -34);
      Q(-94, -56, -69, -69);
      Q(-68, -91, -41, -91);
      Q(-24, -114, 0, -102);
      Q(23, -115, 40, -94);
      Q(67, -99, 72, -71);
      Q(96, -61, 82, -35);
      Q(95, -12, 72, 8);

      Q(56, 29, 33, 25);
      Q(12, 38, -8, 28);
      Q(-33, 35, -48, 19);
      Q(-67, 22, -72, 5);

      X.closePath();
      return;
    }

    const esquerda = vista(-72, -77, -78);
    const direita = vista(72, 62, 49);

    M(esquerda + 9, -12);

    Q(
      esquerda - 19, -12,
      esquerda - 12, -39
    );

    Q(
      esquerda - 23, -58,
      esquerda + 1, -69
    );

    Q(
      vista(-78, -83, -88), -92,
      vista(-52, -65, -70), -91
    );

    Q(
      vista(-47, -59, -66), -111,
      vista(-23, -37, -49), -104
    );

    Q(
      vista(-6, -21, -35), -124,
      vista(11, -4, -18), -111
    );

    Q(
      vista(36, 20, 4), -123,
      vista(47, 30, 15), -101
    );

    Q(
      direita + 7, -105,
      direita - 1, -80
    );

    Q(
      direita + 17, -72,
      direita, -52
    );

    Q(
      direita + 5,
      vista(-23, -54, -56),

      vista(57, 49, 34),
      vista(-19, -57, -59)
    );

    Q(
      vista(52, 42, 30), -47,
      vista(35, 25, 17), -53
    );

    Q(
      vista(20, 10, 1), -45,
      vista(3, -10, -20), -54
    );

    Q(
      vista(-14, -27, -38), -46,
      vista(-32, -45, -54), -51
    );

    Q(
      vista(-43, -51, -59), -39,
      vista(-49, -59, -66), -24
    );

    Q(
      esquerda + 9, 3,
      esquerda + 9, -12
    );

    X.closePath();
  }

  preencher(formaCachos, 4.6);

  X.save();

  X.beginPath();
  formaCachos();
  X.clip();

  const cachos = back
    ? [
        [-58, -45, 21],
        [-37, -72, 23],
        [-9, -87, 25],
        [23, -84, 22],
        [53, -64, 21],
        [57, -31, 22],
        [-25, -40, 23],
        [10, -42, 24],
        [-37, -7, 21],
        [20, -8, 24]
      ]
    : [
        [vista(-59, -68, -70), -48, 21],
        [vista(-40, -55, -63), -77, 23],
        [vista(-14, -29, -43), -91, 24],
        [vista(16, -3, -21), -92, 24],
        [vista(43, 25, 9), -78, 23],
        [vista(60, 44, 28), -61, 18],
        [vista(-24, -40, -50), -64, 21],
        [vista(8, -12, -29), -65, 20]
      ];

  cachos.forEach(([x, y, r], i) => {
    const [px, py] = ponto(x, y);

    X.save();
    X.globalAlpha *= .70;

    el(
      px,
      py,
      r,
      r * (deitado ? .78 : .94),
      shade(cor, .035 + (i % 3) * .018),
      0
    );

    X.restore();

    X.beginPath();

    X.ellipse(
      px,
      py,
      r * .78,
      r * .74,
      0,
      PI * .94,
      PI * 1.76
    );

    X.strokeStyle = sombra;
    X.lineWidth = 2.3;
    X.stroke();

    if (i % 2 === 0 || i === 3) {
      X.beginPath();

      X.ellipse(
        px - 3,
        py - 4,
        r * .53,
        r * .49,
        0,
        PI * 1.08,
        PI * 1.55
      );

      X.strokeStyle = luz;
      X.lineWidth = 3.2;
      X.stroke();
    }
  });

  X.restore();
  X.restore();
}

function polegarCelular(cor, lado = 1) {

  if (!cor) return;

  X.save();

  X.scale(lado, 1);

  X.beginPath();

  MapaPolegar();

  function MapaPolegar() {
    X.moveTo(-28, 25);

    X.quadraticCurveTo(
      -24, 15,
      -17, 11
    );

    X.lineTo(-11, 6);

    X.quadraticCurveTo(
      -6, 3,
      -3, 8
    );

    X.quadraticCurveTo(
      0, 13,
      -7, 18
    );

    X.lineTo(-17, 28);

    X.quadraticCurveTo(
      -22, 33,
      -28, 25
    );

    X.closePath();
  }

  X.fillStyle = cor;
  X.fill();

  X.strokeStyle = OL;
  X.lineWidth = 2.6;
  X.lineJoin = 'round';
  X.stroke();

  X.beginPath();

  X.moveTo(-19, 18);
  X.quadraticCurveTo(-16, 20, -14, 24);

  X.strokeStyle = shade(cor, -.18);
  X.lineWidth = 1.5;
  X.stroke();

  X.restore();
}

function celularNaMao(
  ang = -1.15,
  texto = true,
  corMao = null,
  ladoPolegar = 1
) {
  X.save();

  X.rotate(ang);
  X.translate(14, -20);

  rr(
    -26, -48,
    52, 96,
    9,
    '#1d1428',
    3
  );

  rr(
    -21, -42,
    42, 82,
    6,
    texto ? '#e9e4f5' : '#2a2340',
    0
  );

  ci(0, -45, 1.5, '#70677d', 0);

  if (texto) {

    rr(
      -17, -36,
      34, 22,
      4,
      '#ffffff',
      0
    );

    rr(
      -14, -33,
      8, 8,
      2,
      '#7a3fb0',
      0
    );

    X.fillStyle = '#1d1428';

    X.fillRect(-4, -32, 18, 3);
    X.fillRect(-14, -21, 26, 3);
  }

  rr(
    -8, 35,
    16, 2,
    1,
    '#958da2',
    0
  );

  if (corMao) {
    polegarCelular(corMao, ladoPolegar);
  }

  X.restore();
}
