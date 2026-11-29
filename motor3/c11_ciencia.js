// ===== Cenas científicas do piloto "Earth Without a Moon" — Claude (parte paralela à C11 do ChatGPT) =====
// Três cenas em coordenadas de MUNDO (dentro de camada()), para a direção C8.1 enquadrar nos dois formatos:
//   cenaMares(T, o)        litoral em corte, com régua de maré; o.semLua 0→1 reduz a amplitude para ~1/3
//   forcaMares(T, o)       barras das forças geradoras de maré (Lua 1,00 · Sol ~0,46; sem a Lua sobra ~1/3 da soma)
//   cenaInclinacao(T, o)   Terra com eixo inclinado 23,4° e o Sol; o.semLua 0→1 faz o eixo "vagar" (ilustrativo); o.texturaId opcional (mapa real)
// Ciência (NOAA, "Tides and Water Levels — Variations"): a força geradora de maré do Sol é ~46% da da Lua.
// "Um terço" = 0,46 / (1 + 0,46) ≈ 0,32 da força combinada nas sizígias. É aproximação das forças, não previsão de
// altura de maré (que depende da costa). O texto na tela diz isso.
// Determinístico: tudo é função de T; ruído só por hash/noise1. Paleta da marca Beyond Reality.
const CIEN = { fundo: '#081321', azul: '#40C5E8', luz: '#F6B86A', texto: '#EAF2FF', sombra: '#283752', mar: '#1f6f9e', marEsc: '#0d3a5c', areia: '#c9a46a', rocha: '#6b6f7a' };

function cenaMares(T, o = {}) {
  const k = cl(o.semLua ?? 0), A = lerp(150, 150 * .32, k), per = o.periodo ?? 6;      // amplitude (mundo) e período ilustrativo
  const nivel = -260 - A * Math.sin(T / per * TAU);                                     // y da superfície média (negativo = alto)
  camada(.3, () => { const g = X.createLinearGradient(0, -1400, 0, -300); g.addColorStop(0, '#0b1a30'); g.addColorStop(1, '#2a4a6e'); X.fillStyle = g; X.fillRect(-6000, -4000, 12000, 6000) });   // céu cobre o quadro inteiro em qualquer zoom
  camada(1, () => {
    // fundo do mar e praia em rampa
    poly([[-2600, 2500], [-2600, -120], [-400, -120], [300, -460], [2600, -520], [2600, 2500]], CIEN.rocha, 0);
    poly([[-400, -120], [300, -460], [2600, -520], [2600, -470], [320, -410], [-380, -100]], CIEN.areia, 0);
    // água: superfície com ondas pequenas, cortada pela rampa (desenhada antes da areia da frente)
    X.save(); X.beginPath(); X.moveTo(-2600, 2500);
    for (let x = -2600; x <= 2600; x += 40) X.lineTo(x, nivel + Math.sin(x * .012 + T * 2.4) * 10 + noise1(x * .004 + T * .3) * 8);
    X.lineTo(2600, 2500); X.closePath(); const gm = X.createLinearGradient(0, nivel, 0, 1200); gm.addColorStop(0, CIEN.mar); gm.addColorStop(1, CIEN.marEsc); X.fillStyle = gm; X.globalAlpha = .92; X.fill(); X.restore();
    poly([[300, -460], [2600, -520], [2600, 2500], [900, 2500]], shade(CIEN.areia, -.15), 0);   // terra firme na frente
    // régua de maré (cais) com as marcas de maré alta/baixa de hoje e da hipótese
    const rx = -900; rr(rx - 14, -760, 28, 900, 6, '#d8d2c4', 3);
    for (let y = -740; y <= 120; y += 40) line(rx - 14, y, rx + (y % 200 === 0 ? 30 : 18), y, 3, '#2b2230');
    const marca = (y, cor, rot) => { line(rx - 70, y, rx + 70, y, 5, cor); txt(rot, rx + 90, y, 30, cor, { align: 'left', font: 'Inter,sans-serif', weight: '700' }) };
    marca(-260 - 150, CIEN.luz, 'HIGH (today)'); marca(-260 + 150, CIEN.luz, 'LOW (today)');
    if (k > .02) { X.save(); X.globalAlpha = k; marca(-260 - 48, CIEN.azul, 'HIGH (no Moon)'); marca(-260 + 48, CIEN.azul, 'LOW (no Moon)'); X.restore() }
    // boia na superfície (mostra o sobe e desce)
    const bx = -500, by = nivel + Math.sin(bx * .012 + T * 2.4) * 10; el(bx, by - 14, 34, 22, '#e8484a', 4); line(bx, by - 36, bx, by - 90, 4, '#2b2230'); poly([[bx, by - 90], [bx + 40, by - 78], [bx, by - 66]], CIEN.luz, 0);
  });
}

function forcaMares(T, o = {}) {           // barras em mundo: largura ~1200, altura ~700, centro (0, -350)
  const k = cl(o.semLua ?? 0), cresce = E.out(inv(o.t0 ?? 0, (o.t0 ?? 0) + 1.2, T));
  camada(1, () => {
    const base = 0, esc = 520 * cresce, barra = (x, v, cor, rot, val, a = 1) => { X.save(); X.globalAlpha = a; rr(x - 110, base - v * esc, 220, v * esc, 14, cor, 0);
      txt(rot, x, base + 50, 38, CIEN.texto, { font: 'Inter,sans-serif', weight: '700' }); txt(val, x, base - v * esc - 40, 40, cor, { font: 'Inter,sans-serif', weight: '800' }); X.restore() };
    line(-700, base, 700, base, 4, CIEN.sombra);
    barra(-420, 1, CIEN.texto, 'Moon', '1.00', 1 - k * .85);
    barra(-60, .46, CIEN.luz, 'Sun', '0.46');
    barra(320, lerp(1.46, .46, k) / 1.46, CIEN.azul, k > .5 ? 'Total (no Moon)' : 'Total (today)', k > .5 ? '≈ 1/3' : '1.46');
    txt('Tide-generating force (Moon = 1)', 0, -660, 40, CIEN.texto, { font: 'Inter,sans-serif', weight: '800' });
    txt('Approximate forces at alignment — not a tide-height forecast. Source: NOAA', 0, base + 110, 26, '#9fb6cf', { font: 'Inter,sans-serif', weight: '500' });
  });
}

function cenaInclinacao(T, o = {}) {        // Terra no centro (0,0) do mundo, Sol à esquerda; raio o.raio
  const k = cl(o.semLua ?? 0), R = o.raio ?? 230;
  const tilt = (23.4 + k * (Math.sin(T * .9) * 22 + noise1(T * .5 + 3) * 14)) * PI / 180;   // "vagar" ilustrativo
  camada(.6, () => { const sx = -900, g = X.createRadialGradient(sx, 0, 0, sx, 0, 260); g.addColorStop(0, '#fff3cf'); g.addColorStop(.3, CIEN.luz); g.addColorStop(1, 'rgba(246,184,106,0)'); X.fillStyle = g; X.beginPath(); X.arc(sx, 0, 260, 0, TAU); X.fill(); ci(sx, 0, 80, '#ffe7a8', 0) });
  camada(1, () => {
    X.save(); X.translate(0, 0); X.rotate(tilt);
    const spr = C111.sprite({ type: 'earth', seed: 37, time: T, ...(o.texturaId ? { texturaId: o.texturaId } : {}), resolution: Math.round(cl(2 * R * Math.pow(CAM.z, 1), 160, 900)), light: [-1, Math.sin(tilt) * .3, .25], rotationSpeed: .02 });
    X.drawImage(spr, -R, -R, 2 * R, 2 * R);
    X.setLineDash([14, 10]); line(0, -R * 1.55, 0, R * 1.55, 5, CIEN.azul); X.setLineDash([]);
    poly([[0, -R * 1.62], [-14, -R * 1.5], [14, -R * 1.5]], CIEN.azul, 0);
    X.restore();
    X.setLineDash([6, 10]); line(0, -R * 1.55, 0, R * 1.55, 2, 'rgba(234,242,255,.35)'); X.setLineDash([]);       // vertical de referência
    X.beginPath(); X.arc(0, 0, R * 1.25, -PI / 2, -PI / 2 + tilt, tilt < 0); X.strokeStyle = CIEN.luz; X.lineWidth = 4; X.stroke();
    txt((tilt * 180 / PI).toFixed(1) + '°', Math.sin(tilt / 2) * R * 1.45, -Math.cos(tilt / 2) * R * 1.45 - 10, 44, CIEN.luz, { font: 'Inter,sans-serif', weight: '800' });
    { const ls = k > .3 ? ['Without the Moon, the tilt could slowly vary', 'over millions of years — not overnight (illustrative)'] : ['Earth’s tilt: 23.4°', 'the reason we have seasons'];   // 2 linhas: cabe no vertical
      ls.forEach((l, i) => txt(l, 0, R * 1.85 + i * 40, 30, CIEN.texto, { font: 'Inter,sans-serif', weight: '600' })) }
  });
}
