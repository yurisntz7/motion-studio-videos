// ===== Efeitos especiais =====
// linhas de velocidade, onda de choque (estrondo sônico), rastro de movimento, faíscas, distorção de calor,
// efeito de "pausar a simulação" e de rebobinar.
function linhasVelocidade(T, k, dir = 1, cor = 'rgba(255,255,255,.7)') { if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = cor; X.lineCap = 'round'; for (let i = 0; i < 46; i++) { const y = hash(i * 9) * H, l = (200 + hash(i) * 500) * k, x = ((hash(i * 3) * W * 2 + T * 3800 * dir) % (W * 2)) - W * .5; X.lineWidth = 2 + hash(i + 4) * 5; X.globalAlpha = .25 + .5 * hash(i + 2); X.beginPath(); X.moveTo(x, y); X.lineTo(x - l * dir, y); X.stroke() } X.globalAlpha = 1 }
function ondaChoque(x, y, d, cor = '255,255,255') { if (d < 0 || d > 1.4) return; const r = 40 + d * 1500, a = cl(1 - d / 1.4); X.lineWidth = 30 * a + 4; X.strokeStyle = `rgba(${cor},${a * .7})`; X.beginPath(); X.ellipse(x, y, r, r * .55, 0, 0, TAU); X.stroke(); X.lineWidth = 6; X.strokeStyle = `rgba(${cor},${a})`; X.beginPath(); X.ellipse(x, y, r * .92, r * .5, 0, 0, TAU); X.stroke() }
// rastro: desenha a função f(dt) algumas vezes no passado, com transparência crescente
function rastro(f, n = 4, passo = .018) { for (let i = n; i >= 1; i--) { X.save(); X.globalAlpha = .12 * (n - i + 1) / n; f(-i * passo); X.restore() } f(0) }
function calor(T, y0, y1, a = .25) { X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = `rgba(255,240,210,${a})`; X.lineWidth = 3; for (let i = 0; i < 30; i++) { const y = lerp(y0, y1, hash(i)); X.beginPath(); for (let x = 0; x <= W; x += 30) { const yy = y + Math.sin(x * .03 + T * 4 + i) * 6 - ((T * 60 + i * 37) % 200); x ? X.lineTo(x, yy) : X.moveTo(x, yy) } X.stroke() } }
// moldura de "simulação pausada": bordas, ícone de pausa e linhas de varredura
function interfacePausa(T, k) { if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = k; X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 6; const m = 70, L = 90;
  const yT = HORIZ ? 110 : 300, yB = HORIZ ? H - 110 : H - 520;
  for (const [x, y, sx, sy] of [[m, yT, 1, 1], [W - m, yT, -1, 1], [m, yB, 1, -1], [W - m, yB, -1, -1]]) { X.beginPath(); X.moveTo(x, y + sy * L); X.lineTo(x, y); X.lineTo(x + sx * L, y); X.stroke() }
  rr(W / 2 - 46, 330, 30, 90, 8, 'rgba(255,255,255,.9)', 0); rr(W / 2 + 16, 330, 30, 90, 8, 'rgba(255,255,255,.9)', 0);
  X.globalAlpha = k * .08; for (let y = (T * 120) % 8; y < H; y += 8) { X.fillStyle = '#fff'; X.fillRect(0, y, W, 2) } X.globalAlpha = 1 }
function rebobinar(T, k) { if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = k * .5; for (let i = 0; i < 6; i++) { const y = ((hash(i) * H + T * 900) % H); X.fillStyle = 'rgba(255,255,255,.18)'; X.fillRect(0, y, W, 10 + hash(i + 3) * 30) } X.globalAlpha = k;
  poly([[W / 2 + 40, 360], [W / 2 - 20, 400], [W / 2 + 40, 440]], 'rgba(255,255,255,.9)', 0); poly([[W / 2 - 20, 360], [W / 2 - 80, 400], [W / 2 - 20, 440]], 'rgba(255,255,255,.9)', 0); X.globalAlpha = 1 }
// cartão de texto cinematográfico (títulos curtos, não diagramas)
// linhas: 'TEXTO', ['TEXTO'] ou [['parte', cor], ...] (antes ['TEXTO'] desenhava só a 1ª letra: "A" de "A VIRADA")
function titulo(T, a, b, linhas, y, tam = 64, cor = '#ffffff') { const k = inv(a, a + .35, T) * (1 - inv(b - .35, b, T)); if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = k;
  linhas.forEach((l, i) => { const partes = (Array.isArray(l) ? l : [[l, cor]]).map(q => typeof q === 'string' ? [q, cor] : q); X.font = `${tam}px "Archivo Black"`; const ws = partes.map(p => X.measureText(p[0]).width), tw = ws.reduce((s, v) => s + v, 0); let x = W / 2 - tw / 2 + (1 - E.out(k)) * 30;
    partes.forEach((p, j) => { txt(p[0], x + ws[j] / 2, y + i * tam * 1.15, tam, p[1], { lw: 12, stroke: 'rgba(15,10,25,.85)' }); x += ws[j] }) }); X.globalAlpha = 1 }
// selo pequeno (hipótese, local) no canto superior esquerdo, dentro da área segura
function selo(T, a, b, texto, cor = '#ffffff', fundo = 'rgba(20,14,34,.72)') { const k = inv(a, a + .3, T) * (1 - inv(b - .3, b, T)); if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = k; X.font = '34px "Archivo Black"'; const w = X.measureText(texto).width + 60; const sx = HORIZ ? SEGURA.x0 : 80, sy = HORIZ ? SEGURA.y0 : 300; rr(sx, sy, w, 70, 20, fundo, 0); txt(texto, sx + w / 2, sy + 37, 34, cor); X.globalAlpha = 1 }

// Notificações de celular na tela: texto medido (encolhe e corta com "…" se precisar), cartões que nunca se
// sobrepõem (posição fixa por índice), entrada progressiva e registro em REG.areas (a legenda desvia delas).
function pilhaNotificacoes(T, itens, o = {}) {
  const x0 = o.x ?? W / 2, larg = o.largura ?? 900, esc = o.escala ?? 1, gap = 18, maxVis = o.max ?? 2;
  // só as últimas `maxVis` notificações ficam na tela; as anteriores saem (a reação do personagem tem prioridade)
  const vis = itens.filter(it => T >= it.t && (!it.fim || T < it.fim)).slice(-maxVis);
  const altura = vis.reduce((a, it) => a + 116 * (it.escala ?? esc) + gap, 0);
  let y0 = o.y ?? 300;
  const rosto = (REG.rostos || []).find(r => r.y - r.r * 1.25 < y0 + altura && r.y + r.r > y0 && Math.abs(r.x - x0) < larg / 2 + r.r);
  if (rosto) y0 = Math.max(SEGURA.y0 - 40, rosto.y - r_(rosto) - altura - 10);
  X.setTransform(1, 0, 0, 1, 0, 0); let y = y0;
  for (const it of vis) {
    const k = E.back(inv(it.t, it.t + .3, T)) * (it.fim ? 1 - inv(it.fim - .25, it.fim, T) : 1); const s = (it.escala ?? esc);
    const h = 116 * s, w = larg * s, pad = 24 * s, ic = 76 * s;
    let tamT = 44 * s, tamS = 30 * s, maxT = w - ic - pad * 3;
    X.font = `${tamT}px "Archivo Black"`; let tt = it.titulo; while (X.measureText(tt).width > maxT && tamT > 30 * s) { tamT -= 2; X.font = `${tamT}px "Archivo Black"` }
    while (X.measureText(tt).width > maxT && tt.length > 4) tt = tt.slice(0, -2).trimEnd() + '…';
    if (k > 0) { X.save(); X.globalAlpha = cl(k); X.translate(x0, y + h / 2); X.scale(.94 + .06 * k, .94 + .06 * k);
      X.shadowColor = 'rgba(10,6,20,.45)'; X.shadowBlur = 24; rr(-w / 2, -h / 2, w, h, 26 * s, 'rgba(255,255,255,.97)', 0); X.shadowColor = 'transparent';
      rr(-w / 2 + pad, -ic / 2, ic, ic, 18 * s, it.cor || '#7a3fb0', 0);
      const tx = -w / 2 + pad * 2 + ic; txt(it.sub || '', tx, -h * .2, tamS, '#6a5f80', { font: 'Inter,sans-serif', weight: '800', align: 'left' });
      txt(tt, tx, h * .17, tamT, '#1d1428', { align: 'left' }); X.restore();
      REG.areas = REG.areas || []; REG.areas.push({ x0: x0 - w / 2, x1: x0 + w / 2, y0: y, y1: y + h }) }
    y += h + gap;
  }
}

function r_(r) { return r.r * 1.25 }  // raio do rosto incluindo o cabelo
