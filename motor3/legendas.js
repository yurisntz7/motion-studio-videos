// ===== Legendas palavra por palavra =====
// Tempos vêm da narração (TEMPOS.palavras). Blocos de até 3 palavras, quebrando na pontuação.
// Área segura para Reels/TikTok/Shorts: x entre 90 e 900 (botões à direita), y entre 260 e 1480
// (topo com perfil/abas e rodapé com legenda/música da plataforma). Fonte grossa, caixa clara com
// contorno, destaque só na palavra falada e cor apenas em palavras-chave escolhidas.
const SEGURA = HORIZ ? { x0: 160, x1: 1760, y0: 90, y1: 990 } : { x0: 90, x1: 900, y0: 260, y1: 1480 };   // 16:9: margens de título/ação do YouTube
const LEG_PADRAO = HORIZ ? { y: 900, alt: 170 } : { y: 1300, alt: 560 };
let PAL_LEG = [], BLOCOS = [], CHAVES = {};
function prepararLegendas(tempos, chaves = {}) {
  PAL_LEG = tempos.palavras.map(p => ({ w: p.texto, s: p.ini, e: p.fim, li: p.linha, brk: /[.,:?!…]$/.test(p.texto) }));
  CHAVES = chaves; BLOCOS = [];
  let cur = []; PAL_LEG.forEach((p, i) => { cur.push(i); const nx = PAL_LEG[i + 1]; if (cur.length >= 3 || p.brk || !nx || nx.li !== p.li || nx.s - p.e > .5) { BLOCOS.push(cur); cur = [] } });
  BLOCOS = BLOCOS.map((ix, k) => { const f = PAL_LEG[ix[0]], l = PAL_LEG[ix[ix.length - 1]], nx = BLOCOS[k + 1] ? PAL_LEG[BLOCOS[k + 1][0]] : null; return { ix, a: f.s - .05, b: nx && nx.s - l.e < .6 ? nx.s - .05 : l.e + .45 } });
}
const chaveDe = w => w.toLowerCase().replace(/[.,:?!…]/g, '');
let LEG_CAIXA = null;
// y preferido; se a caixa cobrir um rosto registrado neste quadro, troca para a posição alternativa
function legenda(T, yPref = LEG_PADRAO.y, yAlt = LEG_PADRAO.alt) {
  LEG_CAIXA = null; const bl = BLOCOS.find(b => T >= b.a && T < b.b); if (!bl) return;
  X.setTransform(1, 0, 0, 1, 0, 0); const tam = 66, esp = 26; X.font = `${tam}px "Archivo Black"`;
  const ws = bl.ix.map(i => PAL_LEG[i].w), wd = ws.map(w => X.measureText(w).width), tot = wd.reduce((a, b) => a + b, 0) + esp * (ws.length - 1);
  const maxW = SEGURA.x1 - SEGURA.x0 - 100, sc = Math.min(1, maxW / tot), bw = (tot + 80) * sc, bh = 112 * sc, cx = (SEGURA.x0 + SEGURA.x1) / 2;
  const cobre = y => REG.rostos.some(r => Math.abs(r.y - y) < r.r + bh / 2 + 10 && Math.abs(r.x - cx) < r.r + bw / 2) ||
    (REG.areas || []).some(a => y + bh / 2 > a.y0 && y - bh / 2 < a.y1 && cx + bw / 2 > a.x0 && cx - bw / 2 < a.x1);
  let y = yPref; if (cobre(y)) y = cobre(yAlt) ? yPref : yAlt;
  y = cl(y, SEGURA.y0 + bh / 2, SEGURA.y1 - bh / 2);
  const k = E.back(inv(bl.a, bl.a + .12, T));
  LEG_CAIXA = { x0: cx - bw / 2, x1: cx + bw / 2, y0: y - bh / 2, y1: y + bh / 2, texto: ws.join(' ') };
  X.save(); X.translate(cx, y); X.scale(k * sc, k * sc);
  X.shadowColor = 'rgba(10,6,20,.45)'; X.shadowBlur = 26; X.shadowOffsetY = 10; rr(-tot / 2 - 40, -56, tot + 80, 112, 36, 'rgba(255,255,255,.96)', 0); X.shadowColor = 'transparent';
  rr(-tot / 2 - 40, -56, tot + 80, 112, 36, null, 5);
  let x = -tot / 2; bl.ix.forEach((wi, j) => { const p = PAL_LEG[wi], on = T >= p.s - .02, atual = on && (j === bl.ix.length - 1 || T < PAL_LEG[bl.ix[j + 1]].s - .02); const kc = CHAVES[chaveDe(p.w)];
    X.save(); X.translate(x + wd[j] / 2, 4); if (atual) X.scale(1.05, 1.05); X.globalAlpha = on ? 1 : .68;
    txt(p.w, 0, 0, tam, atual ? '#ffd23f' : (on ? (kc || '#1d1428') : '#3a3150'), atual ? { lw: 11, stroke: '#1d1428' } : {}); X.restore(); x += wd[j] + esp });
  X.restore();
}
