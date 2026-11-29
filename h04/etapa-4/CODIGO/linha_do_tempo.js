// ===== Linha do tempo: planos ancorados na narração real =====
// A narração é gerada antes; TEMPOS (linhas e palavras com início/fim reais) é injetado no HTML.
// Cada plano começa/termina em função das falas (LI/LF/PW), então o tempo da animação = tempo do áudio,
// sem esticar nada. Os planos também declaram sons (cues) e trechos de música para o gerador de áudio.
const LT = id => { const l = TEMPOS.linhas.find(x => x.id === id); if (!l) throw new Error('linha ' + id); return l };
const LI = id => LT(id).ini, LF = id => LT(id).fim;
const PW = (id, k) => { const li = TEMPOS.linhas.indexOf(LT(id)); const ws = TEMPOS.palavras.filter(p => p.linha === li); return ws[Math.min(k, ws.length - 1)].ini };
const PWF = (id, k) => { const li = TEMPOS.linhas.indexOf(LT(id)); const ws = TEMPOS.palavras.filter(p => p.linha === li); return ws[Math.min(k, ws.length - 1)].fim };
const PLANOS = [], CUES = [], MUSICA = [], PAUSAS = [];
function plano(p) { PLANOS.push(Object.assign({ leg: { y: 1300, alt: 560 }, trans: null }, p)); return p }
function cue(t, tipo, p = {}) { CUES.push({ t: +t.toFixed(3), tipo, ...p }) }
function musica(a, b, clima, intens = .5) { MUSICA.push({ a: +a.toFixed(3), b: +b.toFixed(3), clima, intens }) }
const _ta = tela(W, H);
function _desenhaPlano(p, T) {
  X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  camSet({}); posReset(); REG.rostos = []; REG.corpo = []; REG.areas = []; LUZ.dx = -1; LUZ.dy = -1;
  X.save(); p.desenha(T, T - p.a); X.restore(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1;
  posProcessar(T);
}
function renderAt(T, o = {}) {
  const i = PLANOS.findIndex(p => T >= p.a && T < p.b), idx = i < 0 ? PLANOS.length - 1 : i, p = PLANOS[idx], nx = PLANOS[idx + 1];
  let mix = null;
  if (nx && nx.trans && T > nx.a - nx.trans.d / 2) mix = { de: p, para: nx, k: inv(nx.a - nx.trans.d / 2, nx.a + nx.trans.d / 2, T), tipo: nx.trans.tipo };
  else if (p.trans && idx > 0 && T < p.a + p.trans.d / 2) mix = { de: PLANOS[idx - 1], para: p, k: inv(p.a - p.trans.d / 2, p.a + p.trans.d / 2, T), tipo: p.trans.tipo };
  let ativo = p;
  if (mix) {
    const tr = TRANS[mix.tipo](mix.k) || { alpha: 1 };
    _desenhaPlano(mix.de, T); const c = _ta.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(CV, 0, 0);
    const rostosDe = REG.rostos; _desenhaPlano(mix.para, T);
    X = G0; X.setTransform(1, 0, 0, 1, 0, 0);
    if (tr.blurX) { X.globalAlpha = 1 - tr.alpha; for (let k = -2; k <= 2; k++) { X.globalAlpha = (1 - tr.alpha) * .25; X.drawImage(_ta, k * tr.blurX, 0) } X.globalAlpha = 1 }
    else { X.globalAlpha = 1 - tr.alpha; X.drawImage(_ta, 0, 0); X.globalAlpha = 1 }
    if (tr.flash) { X.fillStyle = `rgba(255,250,235,${tr.flash})`; X.fillRect(0, 0, W, H) }
    if (tr.preto) { X.fillStyle = `rgba(0,0,0,${tr.preto})`; X.fillRect(0, 0, W, H) }
    if (tr.alpha < .5) REG.rostos = rostosDe; ativo = tr.alpha < .5 ? mix.de : mix.para;
  } else _desenhaPlano(p, T);
  if (o.captions !== false && ativo.leg) legenda(T, ativo.leg.y, ativo.leg.alt);
  else LEG_CAIXA = null;
}
const DURACAO = () => TEMPOS.duracao;
window.STUDIO = {
  width: W, height: H, duration: DURACAO, renderAt(t, o) { window.__render = true; renderAt(t, o || {}) },
  words: () => PAL_LEG.map(p => [p.w, +p.s.toFixed(3), +p.e.toFixed(3)]),
  cues: () => CUES.slice().sort((a, b) => a.t - b.t), musica: () => MUSICA.slice(), pausas: () => PAUSAS.slice(),
  planos: () => PLANOS.map(p => ({ id: p.id, a: +p.a.toFixed(3), b: +p.b.toFixed(3), trans: p.trans })),
  layout: t => { renderAt(t); return { legenda: LEG_CAIXA, rostos: REG.rostos.map(r => ({ ...r })), segura: SEGURA } },
  corpo: t => { renderAt(t); return REG.corpo.map(c => ({ ...c })) },
  personagens: () => Object.fromEntries(Object.entries(REG.personagens).map(([k, v]) => [k, Object.keys(v)]))
};
