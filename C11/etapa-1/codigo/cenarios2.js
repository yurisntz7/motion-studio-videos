// ===== Cenários e objetos (biblioteca 2): interiores, robôs, trabalho, economia, praça =====
// Design próprio (sem marcas ou personagens existentes).

// ---------- quarto do Davi ----------
function quarto(T, luz = 1) {
  return cache('quarto' + luz, 2400, 1400, () => { X.translate(1200, 1100);
    rr(-1200, -1100, 2400, 1100, 0, mixc('#f2d9b8', '#9a8aa8', 1 - luz), 0); rr(-1200, 0, 2400, 300, 0, '#b98a5c', 0); X.globalAlpha = .25; for (let x = -1200; x < 1200; x += 140) line(x, 0, x + 40, 300, 4, '#7a5a3a'); X.globalAlpha = 1;
    rr(-1200, -40, 2400, 40, 0, '#e6c79c', 3);
    // janela com cortina e luz da manhã
    rr(150, -900, 520, 560, 12, '#f7f2ea', 6); const g = X.createLinearGradient(0, -880, 0, -360); g.addColorStop(0, '#9fd3ff'); g.addColorStop(1, '#ffe7b8'); rr(175, -875, 470, 510, 6, g, 4);
    line(410, -875, 410, -365, 8, '#f7f2ea'); line(175, -620, 645, -620, 8, '#f7f2ea');
    X.beginPath(); X.moveTo(110, -940); X.quadraticCurveTo(170, -600, 120, -300); X.lineTo(60, -300); X.quadraticCurveTo(90, -620, 40, -940); X.closePath(); fs('#5a8fd0', 5);
    // estante, pôster abstrato, planta
    rr(-1050, -820, 360, 30, 6, '#8a5a3a', 4); for (let i = 0; i < 7; i++) rr(-1030 + i * 46, -930, 36, 110, 4, ['#e8484a', '#2f8fd0', '#f2c230', '#36a46a'][i % 4], 3);
    rr(-560, -880, 300, 380, 8, '#2b2440', 6); ci(-410, -740, 90, '#ff7a3d', 0); poly([[-540, -520], [-410, -650], [-280, -520]], '#ffd23f', 0);
    rr(820, -150, 120, 150, 14, '#b5653d', 5); for (let k = 0; k < 7; k++) el(880 + (k - 3) * 16, -200 - (k % 2) * 30, 22, 60, '#3fa864', 4, (k - 3) * .3);
  });
}
function cama(x, y, s = 1) { X.save(); X.translate(x, y); X.scale(s, s); rr(-420, -170, 840, 170, 20, '#7a5a3a', 5); rr(-400, -230, 800, 90, 30, '#f4f1ea', 5); rr(-380, -300, 220, 90, 40, '#ffffff', 5); rr(-140, -250, 520, 110, 40, '#5a8fd0', 5); X.restore() }
// celular com notificação genérica (app inventado)
function celular(x, y, s, ang, texto, k = 1) {
  X.save(); X.translate(x, y); X.rotate(ang); X.scale(s, s); rr(-60, -110, 120, 220, 18, '#1d1428', 4); rr(-52, -98, 104, 196, 12, mixc('#2a3348', '#e9f2ff', k), 0);
  if (k > .3) { X.globalAlpha = cl((k - .3) / .7); rr(-48, -70, 96, 60, 10, '#ffffff', 0); ci(-30, -50, 9, '#7a3fb0', 0); X.fillStyle = '#1d1428'; X.fillRect(-14, -58, 52, 7); X.fillRect(-14, -44, 40, 6); X.globalAlpha = 1 }
  X.restore();
  if (texto && k > .5) { X.setTransform(1, 0, 0, 1, 0, 0); }
}
// bolha de notificação grande (legível), ancorada na tela
function notificacao(T, a, texto, sub, y = 420) { const k = E.back(inv(a, a + .3, T)); if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.translate(W / 2, y); X.scale(k, k);
  X.shadowColor = 'rgba(10,6,20,.4)'; X.shadowBlur = 30; rr(-400, -90, 800, 180, 34, 'rgba(255,255,255,.97)', 0); X.shadowColor = 'transparent';
  rr(-370, -60, 90, 90, 22, '#7a3fb0', 0); txt('IA', -325, -15, 38, '#fff'); txt(texto, 40, -30, 36, '#1d1428'); txt(sub, 40, 22, 28, '#6a5f80', { font: 'Inter,sans-serif', weight: '700' }); X.restore() }

// ---------- robô (design próprio: corpo branco arredondado, visor azul, antena) ----------
function robo(x, y, s, t, o = {}) {
  const yaw = o.yaw || 0, dir = o.dir || 1, br = Math.sin(t * 3) * 3, bra = o.bracos || [[60, -200], [-60, -200]];
  X.save(); X.translate(x, y); sombraChao(0, 0, 90 * s, .3); X.scale(s * dir, s); X.translate(0, br);
  // pernas
  for (const k of [-1, 1]) { rr(k * 34 - 18, -150, 36, 150, 16, '#dfe5ee', 4); rr(k * 34 - 26, -16, 52, 22, 10, '#8a94a6', 4) }
  // braços (IK simples)
  for (let i = 0; i < 2; i++) { const sx = i ? -78 : 78, c = ik(sx, -330, bra[i][0], bra[i][1], 90, 90, [i ? -.4 : .4, .1]); limb(c, 26, '#dfe5ee', 4); ci(c[2][0], c[2][1], 20, '#8a94a6', 4) }
  // tronco
  shaded(() => X.roundRect(-90, -380, 180, 240, 50), '#f4f7fb', '#cdd5e1', 16 * dir, 0, 5);
  rr(-40, -310, 80, 50, 14, '#2a3348', 3); ci(-14, -285, 8, o.cor || '#3dd6ff', 0); ci(14, -285, 8, '#7fe0a8', 0);
  // cabeça
  X.save(); X.translate(0, -460 + Math.sin(t * 2) * 2); shaded(() => X.roundRect(-80, -70, 160, 130, 46), '#f4f7fb', '#cdd5e1', 14 * dir, 0, 5);
  rr(-62 + yaw * 20, -40, 124 - yaw * 40, 56, 26, '#1b2236', 3); const pis = (Math.sin(t * 1.7) > .97) ? .2 : 1;
  for (const k of [-1, 1]) el(k * 26 + yaw * 20, -12, 12, 12 * pis, o.cor || '#3dd6ff', 0);
  line(0, -70, 0, -110, 6, '#8a94a6'); ci(0, -116, 10, o.cor || '#3dd6ff', 3); X.restore();
  if (o.item) { X.save(); o.item(); X.restore() }
  X.restore();
}
// carro autônomo (sem motorista, sensor no teto)
function carroAutonomo(x, y, s, roda, cor = '#f4f7fb') { carro(x, y, s, cor, roda); X.save(); X.translate(x, y); X.scale(s, s); rr(-30, -196, 60, 22, 8, '#2a3348', 4); ci(0, -200, 10, '#3dd6ff', 0); X.restore() }
// caixa de supermercado
function caixaMercado(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s); rr(-300, -240, 600, 240, 14, '#e9edf2', 5); rr(-300, -260, 600, 26, 8, '#9aa6b2', 4); rr(120, -400, 140, 120, 10, '#2a3348', 4); rr(132, -388, 116, 80, 6, '#7fe0a8', 0); txt('R$', 190, -348, 30, '#1d1428'); for (let i = 0; i < 4; i++) rr(-260 + i * 80, -300, 60, 40, 8, ['#e8484a', '#f2c230', '#36a46a', '#2f8fd0'][i], 3); X.restore() }
// notebook que programa sozinho
function notebook(x, y, s, T, cor = '#3dd6ff') { X.save(); X.translate(x, y); X.scale(s, s); poly([[-260, 0], [260, 0], [300, 40], [-300, 40]], '#9aa6b2', 4); rr(-240, -330, 480, 320, 14, '#2a3348', 5); rr(-220, -310, 440, 280, 6, '#101626', 0);
  X.save(); X.beginPath(); X.rect(-220, -310, 440, 280); X.clip(); for (let i = 0; i < 14; i++) { const yy = -300 + i * 22 - ((T * 60) % 22), w = 80 + hash(i + Math.floor(T * 3)) * 260; X.fillStyle = [cor, '#7fe0a8', '#ffd23f', '#ff7a9a'][i % 4]; X.globalAlpha = .85; X.fillRect(-200 + (i % 3) * 20, yy, w, 8) } X.restore(); X.globalAlpha = 1; X.restore() }
// consultório: maca e cruz verde (genérica)
function consultorio() { return cache('consultorio', 2400, 1400, () => { X.translate(1200, 1100); rr(-1200, -1100, 2400, 1100, 0, '#e8f3f2', 0); rr(-1200, 0, 2400, 300, 0, '#bfd4d2', 0); rr(-900, -820, 260, 260, 20, '#ffffff', 5); rr(-805, -790, 70, 200, 10, '#36a46a', 0); rr(-870, -725, 200, 70, 10, '#36a46a', 0);
  rr(200, -200, 700, 60, 20, '#ffffff', 5); rr(240, -140, 30, 140, 6, '#9aa6b2', 3); rr(830, -140, 30, 140, 6, '#9aa6b2', 3); rr(-300, -760, 360, 240, 10, '#2a3348', 5); X.strokeStyle = '#7fe0a8'; X.lineWidth = 6; X.beginPath(); for (let x = -280; x < 40; x += 10) X.lineTo(x, -640 + (Math.abs(x % 80) < 10 ? -60 : 0)); X.stroke() }) }
// Paredes do fundo dos interiores em perspectiva (C7.2): só a parede; prateleiras, maca e mesas são móveis 3D.
function mercadoParede() { return cache('mercadoParede', 2400, 1400, () => { X.translate(1200, 1100); rr(-1200, -1100, 2400, 1100, 0, '#f4efe6', 0); rr(-1200, -1100, 2400, 160, 0, '#e8e0d2', 0);
  rr(-1200, -300, 2400, 300, 0, '#e9e2d6', 0); line(-1200, -300, 1200, -300, 6, '#d6cdbd');
  rr(-260, -1040, 520, 110, 18, '#36a46a', 5); txt('OFERTAS', 0, -985, 62, '#ffffff');
  for (const x of [-900, 700]) { rr(x, -1060, 200, 70, 10, '#f2c230', 4); txt('PROMO', x + 100, -1025, 32, '#1d1428') } }) }
function consultorioParede() { return cache('consultorioParede', 2400, 1400, () => { X.translate(1200, 1100); rr(-1200, -1100, 2400, 1100, 0, '#e8f3f2', 0); rr(-1200, -260, 2400, 260, 0, '#d6e8e6', 0); line(-1200, -260, 1200, -260, 6, '#bcd3d1');
  rr(-900, -820, 260, 260, 20, '#ffffff', 5); rr(-805, -790, 70, 200, 10, '#36a46a', 0); rr(-870, -725, 200, 70, 10, '#36a46a', 0);
  rr(-300, -760, 360, 240, 10, '#2a3348', 5); X.strokeStyle = '#7fe0a8'; X.lineWidth = 6; X.beginPath(); for (let x = -280; x < 40; x += 10) X.lineTo(x, -640 + (Math.abs(x % 80) < 10 ? -60 : 0)); X.stroke() }) }
function mercado() { return cache('mercado', 2400, 1400, () => { X.translate(1200, 1100); rr(-1200, -1100, 2400, 1100, 0, '#f4efe6', 0); rr(-1200, 0, 2400, 300, 0, '#d9d4cc', 0);
  for (let p = 0; p < 4; p++) { const y = -780 + p * 180; rr(-1150, y, 2300, 20, 4, '#9aa6b2', 3); for (let i = 0; i < 26; i++) { const x = -1120 + i * 88, h = 60 + hash(i + p * 30) * 70; rr(x, y - h, 64, h, 8, ['#e8484a', '#f2c230', '#36a46a', '#2f8fd0', '#ff7a3d', '#7a3fb0'][(i + p) % 6], 3) } } }) }
// etiqueta de preço que cai/troca
function etiqueta(x, y, de, para, k, s = 1) { X.save(); X.translate(x, y); X.scale(s, s); X.rotate(Math.sin(k * PI) * .2); rr(-90, -40, 180, 80, 12, '#ffd23f', 4); if (k < .5) { txt(de, 0, 2, 40, '#1d1428'); X.globalAlpha = cl(k * 2); line(-70, 0, 70, 0, 6, '#e8484a'); X.globalAlpha = 1 } else txt(para, 0, 2, 40, '#1f7a3e'); X.restore() }

// ---------- economia: fábrica, moedas, data center, energia, prédio do governo ----------
function fabricaRobos(T) { return cache('fabrica', 2600, 1400, () => { X.translate(1300, 1100); rr(-1300, -1100, 2600, 1100, 0, '#3a4256', 0); rr(-1300, 0, 2600, 300, 0, '#2a3040', 0);
  for (let i = 0; i < 8; i++) { const x = -1200 + i * 320; rr(x, -900, 220, 360, 10, '#4b5570', 4); rr(x + 20, -880, 180, 200, 6, '#ffd98a', 0) }
  rr(-1300, -180, 2600, 50, 10, '#20242f', 4); for (let x = -1280; x < 1300; x += 60) ci(x, -155, 18, '#555c70', 3) }) }
function moeda(x, y, a, s = 1) { X.save(); X.translate(x, y); X.rotate(a); X.scale(s * Math.abs(Math.cos(a * 1.7)) * .7 + .3 * s, s); ci(0, 0, 26, '#ffcf3a', 4); ci(0, 0, 17, null, 3); txt('$', 0, 2, 22, '#b8860b'); X.restore() }
function predioGoverno(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s); poly([[-260, -380], [260, -380], [0, -520]], '#f4efe6', 5); rr(-260, -380, 520, 40, 4, '#e6dccb', 4); for (let i = 0; i < 6; i++) rr(-230 + i * 88, -340, 40, 320, 8, '#f4efe6', 4); rr(-280, -20, 560, 30, 4, '#e6dccb', 4); txt('IMPOSTOS', 0, -440, 30, '#7a6a4a'); X.restore() }
function dataCenter(T) { return cache('datacenter', 2600, 1400, () => { X.translate(1300, 1100); rr(-1300, -1100, 2600, 1100, 0, '#0d1224', 0); rr(-1300, 0, 2600, 300, 0, '#151b30', 0);
  for (let i = 0; i < 9; i++) { const x = -1240 + i * 280; rr(x, -900, 200, 880, 10, '#1d2440', 4); for (let k = 0; k < 30; k++) rr(x + 20, -870 + k * 28, 160, 14, 3, '#273055', 0) } }) }
function luzesServidor(T) { for (let i = 0; i < 9; i++) for (let k = 0; k < 30; k++) { const on = hash(i * 31 + k + Math.floor(T * 6 + i)) > .55; if (!on) continue; X.fillStyle = hash(i + k) > .5 ? '#3dd6ff' : '#7fe0a8'; X.fillRect(-1080 + i * 280 + 130, -870 + k * 28 + 3, 22, 8) } }
function turbina(x, y, s, T) { X.save(); X.translate(x, y); X.scale(s, s); poly([[-14, 0], [14, 0], [6, -520], [-6, -520]], '#f4f7fb', 4); X.translate(0, -520); X.rotate(T * 1.6 + x); for (let k = 0; k < 3; k++) { X.rotate(TAU / 3); poly([[0, -10], [260, -6], [270, 4], [0, 12]], '#f4f7fb', 4) } ci(0, 0, 18, '#cdd5e1', 4); X.restore() }
function painelSolar(x, y, s) { X.save(); X.translate(x, y); X.scale(s, s); poly([[-120, -60], [120, -60], [150, 0], [-150, 0]], '#2b4f8a', 4); for (let k = -2; k <= 2; k++) line(k * 50, -60, k * 62, 0, 2, '#9fc3ff'); line(0, 0, 0, 60, 8, '#8a94a6'); X.restore() }
function torreVidro(x, y, s, h = 1400) { X.save(); X.translate(x, y); X.scale(s, s); const g = X.createLinearGradient(-200, 0, 200, 0); g.addColorStop(0, '#3a6ea8'); g.addColorStop(.5, '#9fd3ff'); g.addColorStop(1, '#2b5588'); rr(-200, -h, 400, h, 6, g, 5); for (let yy = -h + 30; yy < 0; yy += 50) line(-200, yy, 200, yy, 2, 'rgba(255,255,255,.35)'); for (let xx = -150; xx < 200; xx += 100) line(xx, -h, xx, 0, 2, 'rgba(255,255,255,.25)'); X.restore() }
// ---------- praça (tempo livre) ----------
function cavalete(x, y, s, cor) { X.save(); X.translate(x, y); X.scale(s, s); line(-60, 0, 0, -300, 8, '#8a5a3a'); line(60, 0, 0, -300, 8, '#8a5a3a'); rr(-90, -280, 180, 140, 6, '#ffffff', 4); ci(-30, -220, 30, cor, 0); poly([[-70, -160], [0, -230], [70, -160]], '#36a46a', 0); X.restore() }
function violao(s = 1) { X.save(); X.scale(s, s);   // corpo em oito com cintura, boca com roseta, cavalete, braço com trastes, mão com tarraxas e cordas
  X.beginPath(); X.moveTo(0, 46); X.bezierCurveTo(-62, 46, -64, -6, -30, -18); X.bezierCurveTo(-46, -40, -40, -86, 0, -86); X.bezierCurveTo(40, -86, 46, -40, 30, -18); X.bezierCurveTo(64, -6, 62, 46, 0, 46); X.closePath(); fs('#d58a45', 4);
  X.save(); X.globalAlpha *= .35; el(-14, 14, 22, 18, '#f2b878', 0); X.restore(); ci(0, -22, 15, '#3a2414', 3); X.beginPath(); X.arc(0, -22, 20, 0, TAU); X.strokeStyle = '#8a5428'; X.lineWidth = 2.5; X.stroke();
  rr(-16, 14, 32, 8, 3, '#3a2414', 2); rr(-7, -210, 14, 176, 3, '#5a3a24', 3); for (let k = 0; k < 7; k++) line(-7, -194 + k * 22, 7, -194 + k * 22, 1.5, '#c9c3cf');
  rr(-11, -244, 22, 38, 5, '#3a2414', 3); for (const k of [-1, 1]) for (let m = 0; m < 3; m++) ci(k * 14, -238 + m * 11, 3, '#c9c3cf', 1);
  X.globalAlpha *= .8; for (const k of [-4, -1.5, 1.5, 4]) line(k, -206, k, 18, 1, '#f4efe6'); X.restore() }
// fábrica vista de fora (telhado em serra, chaminés, braço robótico no letreiro)
function fabricaFora(x, y, s, T) { X.save(); X.translate(x, y); X.scale(s, s);
  shaded(() => X.rect(-420, -360, 840, 360), '#c9d3df', '#9aa6b2', -20, 0, 5);
  for (let i = 0; i < 4; i++) poly([[-420 + i * 210, -360], [-420 + i * 210, -470], [-210 + i * 210, -360]], '#8a94a6', 5);
  for (const cx of [-300, 260]) { rr(cx - 30, -640, 60, 280, 6, '#7a828c', 4); for (let k = 0; k < 4; k++) { const u = ((T * .4 + k * .25) % 1); X.globalAlpha = (1 - u) * .7; ci(cx + u * 80, -660 - u * 260, 30 + u * 50, '#e6e9ee', 0) } X.globalAlpha = 1 }
  for (let i = 0; i < 5; i++) rr(-380 + i * 160, -280, 110, 120, 6, '#ffe39a', 4);
  rr(-120, -140, 240, 140, 6, '#5a6478', 4); rr(-200, -440, 400, 70, 12, '#2a3348', 4); txt('FÁBRICA', 0, -405, 40, '#3dd6ff'); X.restore() }
// cobertura do dono: janela panorâmica, mesa e pilha de moedas
function cobertura(T) { return cache('cobertura', 2400, 1400, () => { X.translate(1200, 1100); rr(-1200, -1100, 2400, 1100, 0, '#2b2f3a', 0);
  const g = X.createLinearGradient(0, -1000, 0, -150); g.addColorStop(0, '#3b4f9c'); g.addColorStop(.6, '#e98a5b'); g.addColorStop(1, '#ffd18a'); rr(-1100, -1000, 2200, 850, 10, g, 6);
  X.save(); X.beginPath(); X.rect(-1100, -1000, 2200, 850); X.clip(); X.globalAlpha = .9; X.drawImage(predioMeio(), -2100, -1300, 4200, 1100); X.restore(); X.globalAlpha = 1;
  for (let k = -1; k <= 1; k++) line(k * 550, -1000, k * 550, -150, 14, '#1d2028'); rr(-1200, -150, 2400, 40, 4, '#1d2028', 0); rr(-1200, 0, 2400, 300, 0, '#3a2f2a', 0) }) }
function pilhaMoedas(x, y, n) { for (let i = 0; i < n; i++) { el(x + Math.sin(i) * 3, y - i * 9, 34, 10, '#ffcf3a', 3) } }
function fazenda(T) { return cache('fazenda', 3000, 1400, () => { X.translate(1500, 1100); rr(-1500, -100, 3000, 1400, 0, '#9cc35a', 0);
  for (let r = 0; r < 14; r++) { const y = -60 + r * 60; for (let x = -1500; x < 1500; x += 60) el(x + (r % 2) * 30, y, 20, 12, '#5f9a3a', 0) }
  for (let x = -1450; x < 1500; x += 140) { line(x, -120, x, -40, 8, '#f4f4f4') } line(-1500, -100, 1500, -100, 6, '#f4f4f4'); line(-1500, -70, 1500, -70, 6, '#f4f4f4');
  rr(500, -330, 260, 80, 10, '#f4efe6', 5); line(630, -250, 630, -110, 10, '#8a5a3a'); txt('PROPRIEDADE', 630, -290, 30, '#6b4a2a');
  rr(-900, -380, 360, 240, 8, '#c4553a', 5); poly([[-930, -380], [-720, -520], [-510, -380]], '#9a3f2a', 5); rr(-760, -260, 80, 120, 6, '#f4efe6', 4) }) }

// ---------- quarto detalhado (abertura cinematográfica) ----------
// origem: piso; cama de x -560 a 60 (beira em 0 no referencial do personagem, deslocada por ox no episódio)
// Parede do fundo do quarto (desenhada no plano z = QUARTO_ZF pelo episódio; os móveis vêm da C7.1).
function quartoDetalhado() {
  return cache('quarto3', 3000, 1500, () => { X.translate(1500, 1200);
    rr(-1500, -1200, 3000, 1200, 0, '#3b3550', 0);                          // parede (escura: a luz vem da janela)
    X.globalAlpha = .12; for (let x = -1500; x < 1500; x += 70) line(x, -1200, x, 0, 3, '#000'); X.globalAlpha = 1;
    rr(-1500, 0, 3000, 300, 0, '#5a4636', 0); X.globalAlpha = .3; for (let x = -1500; x < 1500; x += 150) line(x, 0, x + 60, 300, 4, '#2e2219'); X.globalAlpha = 1;
    rr(-1500, -36, 3000, 36, 0, '#4a3f5e', 3);
    // janela com persiana (a luz é desenhada por cima, dinâmica)
    rr(-1080, -1000, 520, 600, 10, '#2b2540', 6); rr(-1060, -980, 480, 560, 4, '#ffd9a0', 0);
    for (let i = 0; i < 14; i++) rr(-1062, -976 + i * 40, 484, 22, 3, '#c9b8a0', 2);
    // pôster, foto com a dona Rosa, calendário
    rr(-420, -940, 240, 320, 8, '#1d1830', 5); ci(-300, -830, 60, '#ff7a3d', 0); poly([[-400, -660], [-300, -760], [-200, -660]], '#ffd23f', 0);
    rr(-120, -860, 150, 120, 8, '#f4efe6', 5); rr(-108, -848, 126, 96, 4, '#9fd3f2', 0); ci(-70, -805, 18, '#c98d62', 0); ci(-20, -800, 16, '#e8b48f', 0); ci(-70, -828, 18, '#1a1320', 0); ci(-20, -820, 14, '#c9c3cf', 0);
    rr(-140, -700, 150, 170, 8, '#ffffff', 5); rr(-140, -700, 150, 46, 8, '#e8484a', 0); txt('SEG', -65, -677, 28, '#fff'); txt('30', -65, -592, 62, '#2b2240');
    // TV, escrivaninha, notebook, cadeira e uniforme agora são móveis em perspectiva (C7.1, moveis_persp.js)
    rr(-1300, -120, 160, 120, 12, '#7a3a8a', 4); rr(-1280, -150, 120, 40, 14, '#5e2a6e', 4);   // mochila
  });
}
function copoVazio(x, y) { X.save(); X.translate(x, y); poly([[-22, -70], [22, -70], [16, 0], [-16, 0]], '#f6f2fb', 4); rr(-24, -80, 48, 12, 5, '#6e3a86', 4); line(6, -80, 16, -118, 5, '#e8484a'); X.restore() }
// Cama em partes separadas e legíveis: cabeceira (atrás), estrado com pés, colchão grosso, lençol e travesseiro.
// CAMA_TOPO = altura do topo do colchão (o corpo apoia aqui). o.afunda = [[x, peso 0..1], ...] afunda o colchão
// sob o quadril/mãos; o.cabeca = x da cabeça para amassar o travesseiro. Nada atravessa: a pessoa é desenhada
// depois da cama e o cobertor depois da pessoa (ordem de oclusão).
const CAMA_TOPO = 150, CAMA_X0 = -700, CAMA_X1 = 90;
function topoColchao(x, afunda) { let y = -CAMA_TOPO; for (const [ax, p] of afunda || []) y += 22 * p * Math.exp(-(((x - ax) / 110) ** 2)); return y }
function camaV2(x, y, o = {}) { X.save(); X.translate(x, y);
  rr(CAMA_X0 - 40, -380, 46, 380, 12, '#5a3f28', 5); rr(CAMA_X0 - 30, -370, 26, 120, 8, '#6e4e34', 0);                  // cabeceira
  rr(CAMA_X0, -96, CAMA_X1 - CAMA_X0, 70, 12, '#6b4a32', 5);                                                              // estrado
  for (const px of [CAMA_X0 + 20, CAMA_X1 - 40]) rr(px, -30, 22, 30, 4, '#4a3220', 3);                                    // pés
  const af = o.afunda || [];
  X.beginPath(); X.moveTo(CAMA_X0 + 6, -92);                                                                              // colchão (topo deformável)
  for (let px = CAMA_X0 + 6; px <= CAMA_X1 - 6; px += 12) X.lineTo(px, topoColchao(px, af));
  X.lineTo(CAMA_X1 - 6, -92); X.closePath(); fs('#efe9df', 5);
  X.globalAlpha = .18; rr(CAMA_X0 + 10, -110, CAMA_X1 - CAMA_X0 - 20, 14, 6, '#8a7f72', 0); X.globalAlpha = 1;            // sombra lateral do colchão
  X.beginPath(); X.moveTo(CAMA_X0 + 6, topoColchao(CAMA_X0 + 6, af) + 2);                                                  // lençol
  for (let px = CAMA_X0 + 6; px <= CAMA_X1 - 6; px += 12) X.lineTo(px, topoColchao(px, af) + 2);
  X.lineTo(CAMA_X1 - 6, -118); X.lineTo(CAMA_X0 + 6, -118); X.closePath(); fs('#d9e4f2', 0);
  const amassa = o.cabeca !== undefined ? 1 : 0, cx = CAMA_X0 + 110;                                                       // travesseiro
  X.beginPath(); X.moveTo(cx - 95, -CAMA_TOPO - 4); X.quadraticCurveTo(cx - 100, -CAMA_TOPO - 62, cx - 60, -CAMA_TOPO - 60);
  X.quadraticCurveTo(cx, -CAMA_TOPO - 60 + 26 * amassa, cx + 60, -CAMA_TOPO - 60); X.quadraticCurveTo(cx + 100, -CAMA_TOPO - 62, cx + 95, -CAMA_TOPO - 4); X.closePath(); fs('#ffffff', 4);
  X.restore() }
// Cobertor como tecido: k=1 cobre até os ombros; ao sentar, a borda desce até o quadril e o pano se amontoa sobre
// as pernas, com dobras sobre os joelhos (o.joelho). Desenhado DEPOIS da pessoa (oclusão correta).
function cobertor(x, y, k, o = {}) {
  const t = -CAMA_TOPO, xi = lerp(o.xQuadril ?? -310, o.xOmbro ?? -470, k), xf = CAMA_X1 + 14, jx = o.joelho ?? -60, alto = (1 - k) * 46;
  X.save(); X.translate(x, y); X.beginPath(); X.moveTo(xi, t + 30);
  X.quadraticCurveTo(xi - 6, t - 34 - alto * .4, xi + 40, t - 40 - alto * .5);                          // borda dobrada
  X.quadraticCurveTo(lerp(xi, jx, .5), t - 52 - alto, jx - 30, t - 58 - alto * 1.4);                    // sobe para o joelho
  X.quadraticCurveTo(jx, t - 72 - alto * 1.8, jx + 40, t - 56 - alto);                                 // joelho
  X.quadraticCurveTo(lerp(jx, xf, .6), t - 44, xf, t - 34); X.lineTo(xf + 6, t + 46); X.lineTo(xi, t + 46); X.closePath(); fs('#5a8fd0', 5);
  X.globalAlpha = .3; X.strokeStyle = '#2f5f9e'; X.lineWidth = 5;
  for (const d of [0, 1]) { X.beginPath(); X.moveTo(jx - 50 + d * 70, t - 30 - alto * .6); X.quadraticCurveTo(jx - 10 + d * 70, t - 50 - alto * (1.2 - d * .5), jx + 20 + d * 70, t - 26); X.stroke() }
  X.beginPath(); X.moveTo(xi + 30, t - 30 - alto * .4); X.lineTo(xi + 34, t + 30); X.stroke(); X.globalAlpha = 1; X.restore() }
// beirada da frente do travesseiro, desenhada por cima da nuca: o cabelo parece afundado no travesseiro
function travesseiroFrente(x, y, amassa = 1) { const cx = CAMA_X0 + 110 + x, t = -CAMA_TOPO + y; X.save(); X.beginPath(); X.moveTo(cx - 98, t - 2); X.quadraticCurveTo(cx - 80, t - 26 * amassa - 8, cx - 52, t - 20); X.quadraticCurveTo(cx - 40, t - 8, cx - 36, t - 2); X.closePath(); fs('#ffffff', 4); X.restore() }  // só atrás da nuca (não cruza o rosto)
function criadoMudo(x, y) { X.save(); X.translate(x, y); X.globalAlpha = .22; el(10, 4, 120, 12, '#000', 0); X.globalAlpha = 1; poly([[-90, -230], [90, -230], [110, -250], [-70, -250]], '#8a6446', 4); poly([[90, -230], [110, -250], [110, -18], [90, 0]], '#4f3824', 4); rr(-90, -230, 180, 230, 6, '#6b4a32', 5); rr(-80, -150, 160, 50, 6, '#5a3f28', 3); ci(0, -125, 6, '#f2c230', 2); X.restore() }
function relogio(x, y, T, pisca) { X.save(); X.translate(x, y); rr(-70, -70, 140, 70, 14, '#1d1428', 4); const on = !pisca || Math.floor(T * 2) % 2 === 0; if (on) txt('07:00', 0, -34, 40, '#ff5a5a', { font: '"Archivo Black",monospace' }); X.restore() }
function celularMesa(x, y, T, vibra, brilho) { const dx = vibra ? Math.sin(T * 90) * 4 : 0; X.save(); X.translate(x + dx, y); X.rotate(-.04); rr(-46, -16, 92, 16, 6, '#1d1428', 3);
  if (brilho > 0) { X.globalAlpha = brilho; rr(-40, -14, 80, 10, 4, '#bfe4ff', 0); X.globalAlpha = 1 }
  if (vibra) { X.strokeStyle = 'rgba(255,255,255,.7)'; X.lineWidth = 3; for (const s of [-1, 1]) { X.beginPath(); X.arc(0, -10, 60 + Math.sin(T * 30) * 4, s > 0 ? -.5 : PI - .5, s > 0 ? .5 - .9 : PI + .5 - .9, false); X.stroke() } } X.restore() }
function telaTV(x, y, T, k) { // telejornal genérico com faixa de urgente
  rr(x - 320, y - 190, 640, 380, 14, '#15121d', 6); X.save(); X.translate(x, y); X.beginPath(); X.rect(-300, -170, 600, 340); X.clip();
  const g = X.createLinearGradient(0, -170, 0, 170); g.addColorStop(0, '#1f3a6e'); g.addColorStop(1, '#0d1a36'); X.fillStyle = g; X.fillRect(-300, -170, 600, 340);
  robo(120, 150, .45, T, { dir: -1 }); rr(-270, -140, 230, 150, 10, '#2a4f8e', 0); txt('IA', -155, -64, 70, '#7fe0a8');
  rr(-300, 70, 600, 60, 0, '#e8484a', 0); txt('URGENTE', -230, 100, 26, '#ffffff'); X.save(); X.beginPath(); X.rect(-150, 70, 450, 60); X.clip();
  txt('IA ASSUME EMPREGOS EM TODO O PAÍS · EMPRESAS DISPENSAM EQUIPES · ', 200 - ((T * 140) % 1300), 101, 24, '#ffffff', { align: 'left' }); X.restore();
  rr(-300, 130, 600, 40, 0, '#0b1020', 0); txt('TV NOTÍCIAS · 07:00', -150, 150, 20, '#cfd8ff'); X.restore();
  X.globalAlpha = .12 * k; X.globalCompositeOperation = 'screen'; ci(x, y, 520, '#6fa8ff', 0); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1 }
function telaNotebook(x, y, T) { X.save(); X.translate(x, y); rr(-110, -100, 220, 200, 6, '#eef3fb', 0); rr(-110, -100, 220, 34, 6, '#7a3fb0', 0); txt('E-mail', -50, -82, 18, '#fff');
  for (let i = 0; i < 4; i++) { rr(-96, -54 + i * 38, 192, 30, 5, i === 0 ? '#ffe2e2' : '#ffffff', 2); X.fillStyle = '#2b2240'; X.fillRect(-84, -46 + i * 38, 90 - i * 10, 6) } X.restore() }
// feixes de luz pela persiana + poeira suspensa (iluminação marcante)
function luzPersiana(T, ox, oy, k = 1) {
  X.save(); X.globalCompositeOperation = 'screen';
  for (let i = 0; i < 12; i++) { const y0 = oy + i * 40; X.globalAlpha = .13 * k; poly([[ox, y0], [ox + 480, y0], [ox + 1380, y0 + 1000], [ox + 900, y0 + 1000]], '#ffcf8a', 0) }
  X.globalAlpha = .28 * k; for (let i = 0; i < 40; i++) { const x = ox + 300 + ((hash(i) * 900 + T * 14 * (hash(i + 3) - .5)) % 900), y = oy + 200 + ((hash(i + 7) * 700 + T * 10) % 700); ci(x, y, 2 + hash(i) * 2.5, '#fff1cf', 0) }
  X.restore();
}

// celular em pé, encostado no relógio: a tela fica visível (o acontecimento acontece DENTRO do cenário)
function celularEmPe(x, y, T, vibra, texto, cor = '#7a3fb0', esc = .62) { const dx = vibra ? Math.sin(T * 90) * 3 : 0; X.save(); X.translate(x, y); X.scale(esc, esc); X.globalAlpha = .3; el(0, 2, 90, 9, '#000', 0); X.globalAlpha = 1; poly([[-40, 0], [40, 0], [30, -26], [-10, -150], [-22, -150], [-30, -26]], '#9aa6b2', 4); X.restore(); X.save(); X.translate(x + dx, y - 14 * esc); X.rotate(-.12); X.scale(esc, esc);
  rr(-62, -230, 124, 230, 18, '#1d1428', 4); rr(-54, -218, 108, 206, 12, texto ? '#e9e4f5' : '#2a2340', 0);
  if (texto) { rr(-50, -200, 100, 112, 10, '#ffffff', 0); rr(-44, -194, 20, 20, 6, cor, 0); txt('RH', 10, -184, 15, '#6a5f80'); txt('Sua vaga', 0, -156, 19, '#1d1428'); txt('agora é', 0, -133, 19, '#1d1428'); txt('de uma IA', 0, -110, 19, '#7a3fb0');
    if (vibra) { X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 4; for (const s of [-1, 1]) { X.beginPath(); X.arc(0, -115, 92 + Math.sin(T * 30) * 5, s > 0 ? -.45 : PI - .45, s > 0 ? .45 : PI + .45); X.stroke() } } }
  X.restore() }
