// ===== Oceano e litoral cinematográficos (semirrealistas) — Claude =====
// oceanoLitoral(T, o): mar em perspectiva até o horizonte, ondas em camadas, reflexo do Sol ou da Lua, espuma na
// linha d'água e praia molhada. É o CENÁRIO cinematográfico; o diagrama de marés (c11_ciencia.js) continua separado.
// Coordenadas de mundo (y = 0 é a linha da praia na profundidade z = 0; o horizonte fica em PERSP.hz), dentro de camada(),
// então a direção C8.1 enquadra nos dois formatos. Determinístico: só T, hash() e noise1().
// Opções:
//   o.luz:   'dia' | 'por_do_sol' | 'noite_lua' | 'noite_sem_lua'  (noite sem Lua = só estrelas e brilho fraco do céu)
//   o.mare:  -1..1 (nível do mar: -1 maré baixa, 1 maré alta) → a linha d'água avança ou recua na praia
//   o.astroX: x do Sol ou da Lua no mundo (padrão 420); o.ondas: 0..1 intensidade (padrão .6)
const OCEANO_LUZ = {
  dia:           { ceu: ['#5fa8e6', '#b9dcf5'], mar: ['#1f6f9e', '#0b3352'], astro: '#fff6dc', astroR: 70, astroY: -900, reflexo: .55, areia: '#d8b682', espuma: .9 },
  por_do_sol:    { ceu: ['#2a3a6e', '#f29a5c'], mar: ['#3a4e7a', '#121c36'], astro: '#ffd08a', astroR: 95, astroY: -600, reflexo: .85, areia: '#b98b62', espuma: .75 },
  noite_lua:     { ceu: ['#06101f', '#1c3150'], mar: ['#163552', '#050d1a'], astro: '#e9eef7', astroR: 55, astroY: -980, reflexo: .6, areia: '#5d5f6c', espuma: .45 },
  noite_sem_lua: { ceu: ['#02060d', '#0b1626'], mar: ['#0a1828', '#02060d'], astro: null, astroR: 0, astroY: 0, reflexo: 0, areia: '#2a2c34', espuma: .18 }
};

function oceanoLitoral(T, o = {}) {
  const L = OCEANO_LUZ[o.luz || 'por_do_sol'], intens = o.ondas ?? .6, ax = o.astroX ?? 420;
  perspDef({ hz: -560, fx: CAM.x, d: 1600 });
  const hzY = PERSP.hz, linha = lerp(110, 10, (cl(o.mare ?? 0, -1, 1) + 1) / 2);   // y da linha d'água na praia (maré alta = mais alto na tela)
  // céu e estrelas em coordenadas de TELA, ancorados no horizonte projetado pela câmera (sem buraco entre céu e mar)
  const hzTela = camTela(0, hzY, 1)[1];
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const g = X.createLinearGradient(0, 0, 0, hzTela); g.addColorStop(0, L.ceu[0]); g.addColorStop(1, L.ceu[1]);
  X.fillStyle = g; X.fillRect(0, 0, W, Math.max(0, hzTela) + 4);
  if (o.luz === 'noite_lua' || o.luz === 'noite_sem_lua') for (let i = 0; i < 220; i++) {
    const x = hash(i * 3.1) * W, y = hash(i * 7.7) * (hzTela - 30), b = hash(i * 1.3);
    X.globalAlpha = (o.luz === 'noite_sem_lua' ? .35 : .18) + b * .55; ci(x, y, .8 + b * b * 2.2, '#eaf2ff', 0) }
  X.restore();
  camada(1, () => {
    if (L.astro) {                                                                 // Sol/Lua com halo (acima do horizonte)
      const g2 = X.createRadialGradient(ax, L.astroY, 0, ax, L.astroY, L.astroR * 5); g2.addColorStop(0, rgba(L.astro, .55)); g2.addColorStop(1, rgba(L.astro, 0));
      X.fillStyle = g2; X.beginPath(); X.arc(ax, L.astroY, L.astroR * 5, 0, TAU); X.fill(); ci(ax, L.astroY, L.astroR, L.astro, 0);
      if (o.luz === 'noite_lua') { X.globalAlpha = .18; ci(ax - L.astroR * .3, L.astroY - L.astroR * .2, L.astroR * .35, '#9aa3b4', 0); ci(ax + L.astroR * .35, L.astroY + L.astroR * .25, L.astroR * .22, '#9aa3b4', 0); X.globalAlpha = 1 }
    }
    X.fillStyle = shade(L.areia, -.55); X.beginPath(); X.moveTo(-5000, hzY + 2);      // falésias no horizonte (à esquerda)
    for (let x = -5000; x <= -600; x += 80) X.lineTo(x, hzY - 50 - 90 * noise1(x * .002 + 4) - (x > -1500 ? (x + 1500) * -.06 : 0));
    X.lineTo(-600, hzY + 2); X.closePath(); X.fill();
  });
  camada(1, () => {
    // mar: faixas em perspectiva do horizonte (z grande) até a praia (z = 0)
    const zs = [9000, 6000, 4200, 3000, 2200, 1600, 1150, 820, 560, 360, 200, 80, 0];
    for (let i = 0; i < zs.length - 1; i++) {
      const y0 = i === 0 ? hzY : persp(0, 0, zs[i])[1], y1 = i === zs.length - 2 ? linha : Math.min(persp(0, 0, zs[i + 1])[1], linha), k = i / (zs.length - 1);   // última faixa vai até a linha d'água
      if (y0 >= y1) continue;
      X.fillStyle = mixc(mixc(L.mar[0], L.ceu[1], .3), L.mar[1], k * .85); X.fillRect(-9000, y0, 18000, y1 - y0 + 1);   // longe: mar reflete o céu; perto: mais escuro
    }
    // cristas das ondas: linhas finas que ficam mais espessas e espaçadas perto da câmera, deslizando para a praia
    X.save(); X.lineCap = 'round';
    for (let j = 0; j < 46; j++) {
      const z = 7000 * Math.pow(1 - ((j / 46 + T * .025) % 1), 2.2), y = persp(0, 0, z)[1], s = perspEsc(z);
      if (y > linha - 4) continue;
      X.globalAlpha = (.08 + .25 * s) * intens; X.strokeStyle = shade(L.mar[0], .45); X.lineWidth = .8 + 3.2 * s;
      X.beginPath(); for (let x = -3200; x <= 3200; x += 60) { const px = PERSP.fx + (x - PERSP.fx) * s * 1.6; X.lineTo(px, y + Math.sin(x * .01 + j * 1.7 + T * 1.3) * 4 * s) } X.stroke();
    }
    X.restore();
    // reflexo do astro: coluna de cintilações do horizonte até a praia
    if (L.reflexo > 0) { X.save(); X.globalCompositeOperation = 'screen';
      for (let j = 0; j < 90; j++) { const z = 8000 * Math.pow(hash(j * 5.3), 1.8), y = persp(0, 0, z)[1], s = perspEsc(z); if (y > linha - 6) continue;
        const px = PERSP.fx + (ax - PERSP.fx) * s + (hash(j * 2.1) - .5) * 260 * s * (1 + 1.5 * (1 - s));
        X.globalAlpha = L.reflexo * (.25 + .75 * (.5 + .5 * Math.sin(T * 6 + j * 2.3))) * (.4 + .6 * s);
        rr(px - 28 * s * 3, y - 1.5 * s, 56 * s * 3, 3 * s + 1, 2, L.astro, 0) }
      X.restore() }
    // praia: areia seca, faixa molhada (brilha refletindo o céu) e espuma na linha d'água
    const g = X.createLinearGradient(0, linha, 0, 900); g.addColorStop(0, shade(L.areia, -.18)); g.addColorStop(.25, L.areia); g.addColorStop(1, shade(L.areia, -.25));
    X.fillStyle = g; X.fillRect(-9000, linha, 18000, 3000);
    X.save(); X.globalAlpha = .35; X.fillStyle = mixc(L.areia, L.ceu[1], .45); X.fillRect(-9000, linha, 18000, 46 + 20 * Math.sin(T * .8)); X.restore();
    X.save(); X.globalAlpha = L.espuma; X.strokeStyle = '#f2f7fb';
    for (let f = 0; f < 3; f++) { const avanco = (Math.sin(T * 1.1 - f * 1.4) * .5 + .5) * 26; X.lineWidth = 5 - f * 1.3; X.globalAlpha = L.espuma * (1 - f * .3);
      X.beginPath(); for (let x = -3200; x <= 3200; x += 40) X.lineTo(x, linha + avanco + f * 10 + noise1(x * .006 + T * .4 + f * 9) * 9); X.stroke() }
    X.restore();
  });
}
