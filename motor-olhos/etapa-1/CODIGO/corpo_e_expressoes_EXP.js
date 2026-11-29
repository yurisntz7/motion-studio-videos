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
