// ===== Cenários multicamadas =====
// Peças estáticas vão para cache (desenhadas uma vez por processo); o que se mexe (nuvens, folhas,
// água, carros, pessoas) é desenhado a cada quadro. Coordenadas de mundo: chão da calçada em y=0.

// ---------- céu, sol e nuvens ----------
function desenhaCeu(pal, sol) {
  X.setTransform(1, 0, 0, 1, 0, 0); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, pal.ceu[0]); g.addColorStop(.55, pal.ceu[1]); g.addColorStop(1, pal.ceu[2]); X.fillStyle = g; X.fillRect(0, 0, W, H);
  if (sol) { const [sx, sy, r = 70, a = 1] = sol; X.globalAlpha = a; const gg = X.createRadialGradient(sx, sy, r * .6, sx, sy, r * 5); gg.addColorStop(0, 'rgba(255,248,220,.75)'); gg.addColorStop(1, 'rgba(255,248,220,0)'); X.fillStyle = gg; X.fillRect(sx - r * 5, sy - r * 5, r * 10, r * 10); ci(sx, sy, r, '#fff6d8', 0); X.globalAlpha = 1 }
}
function spriteNuvem(i, cor = '#ffffff', somb = '#d5e3f3') {
  return cache('nuvem' + i + cor, 520, 260, () => { const r = rng(i * 31 + 7); const bs = []; for (let k = 0; k < 9; k++) bs.push([90 + r() * 340, 140 + (r() - .5) * 60 - Math.sin((k / 8) * PI) * 50, 50 + r() * 50]);
    X.fillStyle = somb; for (const [x, y, rr_] of bs) { X.beginPath(); X.arc(x, y + 14, rr_, 0, TAU); X.fill() } X.fillStyle = cor; for (const [x, y, rr_] of bs) { X.beginPath(); X.arc(x - 6, y, rr_ * .94, 0, TAU); X.fill() }
    X.globalCompositeOperation = 'destination-in'; const g = X.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#000'); g.addColorStop(.85, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, 520, 260); X.globalCompositeOperation = 'source-over' });
}
// nuvens que andam com o vento (vel px/s) — camadas p baixas
function nuvens(T, n, y0, faixa, vel, escala = 1, cor, somb, alpha = 1) {
  for (let i = 0; i < n; i++) { const sp = spriteNuvem(i % 6, cor, somb), s = escala * (.7 + hash(i * 3) * .6); const x = ((hash(i) * 3000 + T * vel * (.6 + hash(i + 9) * .5)) % 3400 + 3400) % 3400 - 1700, y = y0 + hash(i * 5) * faixa;
    X.globalAlpha = alpha; X.drawImage(sp, x, y, 520 * s, 260 * s); X.globalAlpha = 1 }
}
// ---------- Manaus ao fundo: prédios, cúpula de teatro (genérica), rio e ponte estaiada ----------
function horizonteManaus(neb = .35) {
  return cache('skyline' + neb, 3600, 900, () => {
    X.translate(1800, 700); const r = rng(5);
    // rio (faixa escura com brilho)
    const gr = X.createLinearGradient(0, 40, 0, 200); gr.addColorStop(0, '#3b4a52'); gr.addColorStop(1, '#25313a'); X.fillStyle = gr; X.fillRect(-1800, 40, 3600, 160);
    X.globalAlpha = .35; for (let i = 0; i < 60; i++) { const x = -1800 + r() * 3600; line(x, 60 + r() * 120, x + 40 + r() * 80, 60 + r() * 120, 3, '#cfe3ef') } X.globalAlpha = 1;
    // ponte estaiada (silhueta genérica)
    line(-1700, 34, 1700, 34, 10, '#6c7a8a'); for (const px of [-900, 300]) { line(px, 34, px, -260, 18, '#6c7a8a'); for (let k = -8; k <= 8; k++) if (k) line(px, -240 + Math.abs(k) * 14, px + k * 70, 34, 2, '#8794a3') }
    // prédios
    for (let i = 0; i < 46; i++) { const x = -1750 + i * 78 + r() * 30, w = 50 + r() * 70, h = 120 + r() * r() * 420, c = mixc('#8aa0b8', '#c7d3e0', r());
      rr(x, 40 - h, w, h, 3, c, 0); X.fillStyle = 'rgba(255,255,255,.35)'; for (let yy = 40 - h + 12; yy < 30; yy += 22) for (let xx = x + 8; xx < x + w - 10; xx += 16) if (r() > .35) X.fillRect(xx, yy, 7, 10) }
    // cúpula colorida (teatro) — forma genérica
    X.save(); X.translate(-200, 40); rr(-120, -110, 240, 110, 6, '#f1c9b6', 0); for (let k = -3; k <= 3; k++) rr(k * 32 - 8, -100, 14, 90, 4, '#ffffff', 0);
    X.beginPath(); X.arc(0, -110, 92, PI, TAU); X.closePath(); X.save(); X.clip(); const cs = ['#2f8fd0', '#f2c230', '#36a46a']; for (let k = 0; k < 14; k++) { X.fillStyle = cs[k % 3]; X.fillRect(-92 + k * 14, -210, 14, 110) } X.restore(); line(0, -202, 0, -236, 6, '#e8d7a4'); X.restore();
    // névoa atmosférica
    const g = X.createLinearGradient(0, -500, 0, 200); g.addColorStop(0, 'rgba(220,235,250,0)'); g.addColorStop(1, `rgba(220,235,250,${neb})`); X.fillStyle = g; X.fillRect(-1800, -500, 3600, 700);
  });
}
// ---------- casas da rua (destrutíveis por partes) ----------
const CASAS = [
  { x: -1500, w: 420, h: 330, cor: '#7fd0c4', placa: null }, { x: -1060, w: 380, h: 300, cor: '#f2a38f', placa: null },
  { x: -660, w: 460, h: 350, cor: '#ffd36b', placa: 'AÇAÍ DA ROSA' }, { x: -180, w: 400, h: 310, cor: '#a7c7f2', placa: null },
  { x: 240, w: 430, h: 340, cor: '#f6b6cf', placa: null }, { x: 690, w: 400, h: 320, cor: '#c8e39a', placa: 'MERCADINHO' }, { x: 1110, w: 440, h: 300, cor: '#f2c79a', placa: null }
];
function casaBase(c, i) {
  return cache('casa' + i, c.w + 60, c.h + 120, () => {
    X.translate(30, c.h + 100); const r = rng(i + 40); const wl = c.w, hl = c.h;
    // parede com sombra de cel e textura leve
    shaded(() => X.rect(0, -hl, wl, hl), c.cor, shade(c.cor, -.14), -26, 0, 5);
    X.globalAlpha = .08; for (let k = 0; k < 40; k++) { const x = r() * wl, y = -r() * hl; line(x, y, x + 20 + r() * 30, y, 2, '#000') } X.globalAlpha = 1;
    rr(-6, -hl - 14, wl + 12, 22, 4, shade(c.cor, -.25), 5);              // platibanda
    rr(-4, -18, wl + 8, 18, 3, shade(c.cor, -.3), 4);                       // rodapé
    // porta com batente
    const dx = wl * .16; rr(dx - 10, -232, 132, 236, 6, '#f4efe6', 5); rr(dx, -222, 112, 222, 4, ['#7b4a2e', '#3f6b8c', '#7a2f2f'][i % 3], 5);
    ci(dx + 92, -110, 6, '#f2c230', 3); for (let k = 0; k < 3; k++) rr(dx + 16, -206 + k * 66, 80, 50, 4, null, 3);
    // janelas com grade
    for (const wx of [wl * .52, wl * .52 + 130].filter(v => v + 110 < wl - 10)) { rr(wx - 8, -258, 126, 138, 5, '#f4efe6', 5); rr(wx, -250, 110, 122, 3, '#9fd3f2', 4);
      X.globalAlpha = .5; poly([[wx + 10, -246], [wx + 50, -246], [wx + 20, -134], [wx + 6, -134]], '#ffffff', 0); X.globalAlpha = 1;
      for (let k = 1; k < 5; k++) line(wx + k * 22, -250, wx + k * 22, -128, 4, '#f7f7f7'); line(wx, -190, wx + 110, -190, 4, '#f7f7f7') }
    // ar-condicionado e plantas
    rr(wl - 120, -300, 86, 52, 6, '#e9edf2', 4); for (let k = 0; k < 4; k++) line(wl - 110, -290 + k * 11, wl - 44, -290 + k * 11, 2, '#9aa6b2');
    rr(dx + 150, -60, 56, 60, 6, '#b5653d', 4); for (let k = 0; k < 6; k++) el(dx + 178 + (k - 3) * 9, -70 - (k % 2) * 16, 12, 24, '#3fa864', 3, (k - 3) * .3);
    if (c.placa) { rr(wl * .1, -hl + 20, wl * .8, 62, 10, '#ffffff', 5); txt(c.placa, wl * .5, -hl + 52, 36, '#7a2a8a') }
  });
}
// telhado/platibanda como peça separada (para voar no vento)
function telhado(c, i) { return cache('telha' + i, c.w + 40, 90, () => { X.translate(20, 70); poly([[0, 0], [c.w, 0], [c.w - 30, -54], [30, -54]], '#c4553a', 5); X.globalAlpha = .4; for (let k = 0; k < c.w / 30; k++) line(14 + k * 30, -2, 30 + k * 28, -52, 3, '#7c2f1f'); X.globalAlpha = 1 }) }
function desenhaCasa(c, i, estado) { // estado: {telhado: rigid|null, dano}
  const img = casaBase(c, i); X.drawImage(img, c.x - 30, -c.h - 100);
  if (!estado || !estado.semTelhado) X.drawImage(telhado(c, i), c.x - 20, -c.h - 14 - 70 + 4);
}
// ---------- rua, calçada, meio-fio ----------
function calcada(x0, x1) { rr(x0, 0, x1 - x0, 70, 0, '#d9d4cc', 0); X.globalAlpha = .25; for (let x = x0; x < x1; x += 90) line(x, 2, x - 20, 68, 3, '#9b948a'); X.globalAlpha = 1; rr(x0, 62, x1 - x0, 22, 0, '#f0c419', 0); line(x0, 62, x1, 62, 4, '#8f8a80') }
function asfalto(x0, x1, y = 84) { const g = X.createLinearGradient(0, y, 0, y + 420); g.addColorStop(0, '#5a5f68'); g.addColorStop(1, '#3a3e46'); X.fillStyle = g; X.fillRect(x0, y, x1 - x0, 420); for (let x = x0; x < x1; x += 260) rr(x, y + 200, 140, 16, 4, '#f4f1e6', 0) }
// ---------- árvore (mangueira) com balanço e flexão pelo vento ----------
function spriteCopa(i) { return cache('copa' + i, 560, 480, () => { const r = rng(i + 3); X.translate(280, 300); const bs = []; for (let k = 0; k < 16; k++) { const a = r() * TAU, d = r() * 150; bs.push([Math.cos(a) * d * 1.2, Math.sin(a) * d * .8 - 40, 70 + r() * 40]) }
  X.fillStyle = '#1f6b3e'; for (const [x, y, q] of bs) { X.beginPath(); X.arc(x, y + 12, q, 0, TAU); X.fill() } X.fillStyle = '#2f8f52'; for (const [x, y, q] of bs) { X.beginPath(); X.arc(x - 6, y, q * .9, 0, TAU); X.fill() }
  X.fillStyle = '#4fb46a'; for (const [x, y, q] of bs.slice(0, 8)) { X.beginPath(); X.arc(x - 18, y - 16, q * .45, 0, TAU); X.fill() }
  X.fillStyle = '#f2a33a'; for (let k = 0; k < 10; k++) { const [x, y] = bs[k]; el(x + 20, y + 30, 9, 13, '#f2a33a', 3) } }) }
// flex: ângulo de inclinação (rad) ; arranca: 0..1 (raízes saindo) ; ry, rot: árvore arrancada como corpo rígido
function arvore(x, y, s, flex, i = 0, T = 0, solta) {
  X.save(); X.translate(x, y); X.scale(s, s);
  if (solta) { X.translate(solta.x / s, solta.y / s); X.rotate(solta.a) }
  sombraChao(0, 0, 160, .25);
  // tronco curvado
  const k = flex, tx = Math.sin(k) * 260, ty = -Math.cos(k) * 260;
  X.beginPath(); X.moveTo(-26, 0); X.quadraticCurveTo(-20 + tx * .3, -150, tx - 16, ty); X.lineTo(tx + 16, ty); X.quadraticCurveTo(20 + tx * .35, -150, 26, 0); X.closePath(); fs('#6b4a32', 5);
  line(tx * .55, ty * .55, tx * .55 + 70 * Math.cos(k - .9), ty * .55 - 70 * Math.sin(.9 - k) , 12, '#6b4a32');
  X.translate(tx, ty); X.rotate(k * .6 + Math.sin(T * 2.3 + i) * .02); const c = spriteCopa(i % 4); X.drawImage(c, -280, -300); X.restore();
}
// ---------- carro, ônibus, moto (vista lateral) ----------
function carro(x, y, s, cor, rodaAng = 0, rot = 0, i = 0) {
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); if (!rot) sombraChao(0, 0, 170, .3);
  const corpo = () => { X.moveTo(-180, -40); X.lineTo(-176, -92); X.quadraticCurveTo(-170, -104, -150, -106); X.lineTo(-100, -108); X.lineTo(-60, -168); X.quadraticCurveTo(-50, -176, -30, -176); X.lineTo(70, -176); X.quadraticCurveTo(90, -176, 104, -160); X.lineTo(140, -110); X.lineTo(176, -102); X.quadraticCurveTo(190, -98, 190, -80); X.lineTo(190, -40); X.closePath() };
  shaded(corpo, cor, shade(cor, -.22), 0, 14, 5);
  poly([[-88, -112], [-52, -162], [-6, -162], [-6, -112]], '#bfe4f7', 4); poly([[6, -112], [6, -162], [70, -162], [96, -112]], '#bfe4f7', 4);
  X.globalAlpha = .55; poly([[-70, -116], [-46, -154], [-34, -154], [-56, -116]], '#ffffff', 0); X.globalAlpha = 1;
  line(-100, -88, 170, -86, 3, shade(cor, -.35)); rr(170, -92, 18, 14, 4, '#ffe9a6', 3); rr(-180, -88, 12, 16, 3, '#e8484a', 3); rr(-30, -96, 30, 8, 4, shade(cor, -.4), 0);
  for (const wx of [-110, 112]) { X.save(); X.translate(wx, -40); ci(0, 0, 40, '#25222b', 5); ci(0, 0, 22, '#b9bec6', 4); X.rotate(rodaAng); for (let k = 0; k < 5; k++) { X.rotate(TAU / 5); line(0, 0, 18, 0, 4, '#6a6f78') } X.restore() }
  X.restore();
}
function onibus(x, y, s, rodaAng = 0, rot = 0) {
  X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); if (!rot) sombraChao(0, 0, 360, .3);
  rr(-380, -300, 760, 270, 26, '#f4f4f0', 5); rr(-380, -110, 760, 34, 0, '#2f8fd0', 0); rr(-380, -78, 760, 16, 0, '#f2c230', 0);
  for (let k = 0; k < 7; k++) rr(-340 + k * 100, -270, 80, 100, 8, '#9cc9e6', 4); rr(300, -270, 66, 200, 8, '#9cc9e6', 4); txt('CENTRO', -200, -150, 30, '#2f8fd0');
  for (const wx of [-250, 250]) { X.save(); X.translate(wx, -30); ci(0, 0, 44, '#25222b', 5); ci(0, 0, 22, '#b9bec6', 4); X.rotate(rodaAng); line(0, 0, 18, 0, 4, '#6a6f78'); X.restore() }
  X.restore();
}
function moto(x, y, s, cor, rodaAng, T, piloto) {
  X.save(); X.translate(x, y); X.scale(s, s); sombraChao(0, 0, 110, .3);
  for (const wx of [-90, 90]) { X.save(); X.translate(wx, -42); ci(0, 0, 42, '#25222b', 5); ci(0, 0, 18, '#b9bec6', 4); X.rotate(rodaAng); line(0, 0, 18, 0, 4, '#555'); X.restore() }
  poly([[-90, -50], [-30, -100], [60, -100], [96, -52], [40, -60], [-20, -56]], cor, 5); line(60, -100, 84, -150, 8, '#333'); line(70, -150, 100, -150, 8, '#333');
  if (piloto) pessoa(piloto, { x: -10, y: -70, s: .62, yaw: 1, dir: 1, t: T, maos: [[90, -280], [80, -270]], formaMaos: ['punho', 'punho'], pes: [[40, -10], [20, 0]], semSombra: true, ex: EXP.neutro });
  X.restore();
}
// ---------- poste e fios (catenária que balança) ----------
function poste(x, y, s = 1) { X.save(); X.translate(x, y); X.scale(s, s); rr(-12, -620, 24, 620, 6, '#8d939c', 4); rr(-70, -600, 140, 14, 5, '#7b818a', 4); X.restore() }
function fio(x0, y0, x1, y1, flecha, vento, T, i) {
  const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16, sag = flecha * 4 * u * (1 - u); const w = vento * Math.sin(PI * u) * (40 + 25 * Math.sin(T * 6 + i + u * 4)); pts.push([lerp(x0, x1, u) + w * .3, lerp(y0, y1, u) + sag - w]) }
  curve(pts, 3, '#2a2530');
}
// ---------- pássaros ----------
function passaro(x, y, s, fase) { const b = Math.sin(fase) * 18; X.save(); X.translate(x, y); X.scale(s, s); X.beginPath(); X.moveTo(-30, b); X.quadraticCurveTo(-14, -6, 0, 0); X.quadraticCurveTo(14, -6, 30, b); X.lineWidth = 5; X.strokeStyle = '#2a2236'; X.lineCap = 'round'; X.stroke(); X.restore() }

// ---------- oceano / litoral ----------
// altura da superfície: ondas normais + tsunami (sech²) que anda para a direita (leste)
function alturaMar(x, T, ts) { let h = Math.sin(x * .012 + T * 1.6) * 10 + Math.sin(x * .031 - T * 2.3) * 5 + Math.sin(x * .005 + T * .7) * 14; if (ts) { const u = (x - ts.x) / ts.larg; h -= ts.alt / Math.pow(Math.cosh(u), 2) * (u > 0 ? 1 : .8) } return h }
function onda(T, nivel, ts) { // muralha d'água com lábio quebrando para a direita
  if (!ts) return; const x = ts.x, A = ts.alt, L = ts.larg;
  X.beginPath(); X.moveTo(x - L * 2.6, nivel + 30); X.bezierCurveTo(x - L * 1.4, nivel, x - L * .7, nivel - A * .7, x - L * .1, nivel - A);
  X.bezierCurveTo(x + L * .25, nivel - A * 1.08, x + L * .55, nivel - A * .9, x + L * .55, nivel - A * .62);
  X.bezierCurveTo(x + L * .35, nivel - A * .75, x + L * .18, nivel - A * .55, x + L * .25, nivel - A * .3); X.lineTo(x + L * .6, nivel + 30); X.closePath();
  const g = X.createLinearGradient(x - L, nivel - A, x + L * .4, nivel); g.addColorStop(0, '#1d5f96'); g.addColorStop(.6, '#2f86c4'); g.addColorStop(1, '#5fb2e6'); X.fillStyle = g; X.fill(); X.lineWidth = 5; X.strokeStyle = '#123f66'; X.stroke();
  X.globalAlpha = .55; for (let k = 0; k < 7; k++) { const u = k / 7; curve([[x - L * 2 + u * L, nivel - 10], [x - L * 1.2 + u * L * .8, nivel - A * (.3 + u * .4)], [x - L * .4 + u * L * .4, nivel - A * (.6 + u * .35)]], 5, '#8fd0ff') } X.globalAlpha = 1;
  for (let k = 0; k < 26; k++) { const a = k / 26 * PI * 1.2 - .2, rx = x + L * .18 + Math.cos(a) * L * .4, ry = nivel - A * .78 - Math.sin(a) * A * .28; ci(rx + Math.sin(T * 8 + k) * 6, ry, 16 + hash(k) * 22, 'rgba(240,250,255,.92)', 0) }
}
function mar(T, x0, x1, nivel, ts, cor1 = '#2a7bc0', cor2 = '#0f3d6e') {
  X.beginPath(); X.moveTo(x0, 1400); for (let x = x0; x <= x1; x += 12) X.lineTo(x, nivel + alturaMar(x, T, ts)); X.lineTo(x1, 1400); X.closePath();
  const g = X.createLinearGradient(0, nivel - (ts ? ts.alt : 0), 0, nivel + 600); g.addColorStop(0, cor1); g.addColorStop(1, cor2); X.fillStyle = g; X.fill();
  // espuma na crista e brilhos
  X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 6; X.beginPath(); let on = false;
  for (let x = x0; x <= x1; x += 8) { const h1 = alturaMar(x, T, ts), h2 = alturaMar(x + 8, T, ts), inc = (h2 - h1) / 8; const y = nivel + h1; if (inc < -.6 || (ts && Math.abs(x - ts.x) < ts.larg * .25 && h1 < -ts.alt * .6)) { on ? X.lineTo(x, y) : X.moveTo(x, y); on = true } else on = false } X.stroke();
  X.globalAlpha = .25; for (let k = 0; k < 40; k++) { const x = x0 + hash(k) * (x1 - x0), y = nivel + 40 + hash(k + 3) * 400; line(x + Math.sin(T + k) * 10, y, x + 50 + Math.sin(T + k) * 10, y, 3, '#cfe8ff') } X.globalAlpha = 1;
}
function cidadeLitoral(dano = 0) { return cache('litoral' + Math.round(dano * 4), 1600, 900, () => { X.translate(0, 700); const r = rng(77); rr(0, 0, 1600, 200, 0, '#e9d9a8', 0);
  for (let i = 0; i < 18; i++) { const x = 60 + i * 86 + r() * 20, w = 60 + r() * 50, h = 160 + r() * 360; rr(x, -h, w, h, 4, mixc('#e8eef4', '#9db4c9', r()), 4); X.fillStyle = 'rgba(80,110,140,.45)'; for (let yy = -h + 14; yy < -10; yy += 26) for (let xx = x + 8; xx < x + w - 8; xx += 18) X.fillRect(xx, yy, 9, 14) }
  for (let i = 0; i < 9; i++) { const x = 40 + i * 170; line(x, 0, x - 10, -150, 8, '#7a5a3a'); for (let k = 0; k < 5; k++) el(x - 10 + Math.cos(k * 1.3) * 40, -150 + Math.sin(k * 1.3) * 12, 46, 12, '#3fa864', 3, k * 1.3) } }) }
function barco(x, y, s, rot, cor = '#e8484a') { X.save(); X.translate(x, y); X.rotate(rot); X.scale(s, s); poly([[-120, -20], [120, -20], [90, 30], [-90, 30]], cor, 5); rr(-40, -80, 80, 60, 6, '#f4f4f0', 5); rr(-28, -70, 22, 18, 4, '#9cc9e6', 3); line(0, -80, 0, -150, 6, '#555'); X.restore() }

// ---------- planeta (globo ortográfico com lado noturno e luzes das cidades) ----------
const D2R = PI / 180;
const CONT = {
  sa: [[12, -72], [10, -62], [5, -52], [-2, -44], [-5, -35], [-9, -35], [-23, -42], [-34, -53], [-40, -62], [-55, -68], [-52, -75], [-40, -73], [-18, -70], [-5, -81], [2, -79], [8, -77]],
  na: [[70, -160], [72, -120], [70, -90], [60, -65], [47, -53], [44, -66], [30, -81], [25, -80], [29, -90], [20, -97], [15, -92], [9, -79], [15, -88], [20, -105], [32, -117], [40, -124], [50, -127], [60, -145], [60, -165]],
  af: [[35, -6], [37, 10], [31, 32], [12, 43], [11, 51], [-2, 41], [-15, 40], [-26, 33], [-34, 26], [-34, 18], [-17, 12], [-5, 12], [4, 8], [5, -5], [5, -10], [15, -17], [21, -17], [28, -12]],
  eu: [[36, -9], [43, -9], [48, -4], [54, 8], [58, 5], [70, 20], [70, 60], [75, 100], [72, 140], [66, 178], [60, 163], [52, 141], [40, 128], [35, 120], [22, 108], [10, 105], [1, 104], [8, 98], [16, 95], [22, 90], [20, 73], [25, 57], [13, 45], [30, 33], [36, 28], [40, 26], [38, 15], [44, 12], [43, 3]],
  au: [[-11, 131], [-12, 142], [-25, 153], [-38, 147], [-35, 138], [-32, 116], [-22, 114]], gr: [[60, -45], [70, -22], [82, -30], [80, -70], [70, -55]]
};
function gproj(lat, lon, g) { const f = lat * D2R, l = (lon - g.lon0) * D2R, f0 = (g.lat0 || 0) * D2R; return [Math.cos(f) * Math.sin(l), Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l), Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l)] }
function gpoly(pts, g, fill) {
  const P = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; for (let k = 0; k < 5; k++) { const u = k / 5; P.push(gproj(lerp(a[0], b[0], u), lerp(a[1], b[1], u), g)) } }
  const out = []; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], pin = p[2] >= 0, qin = q[2] >= 0; if (pin !== qin) { const t = p[2] / (p[2] - q[2]); let x = lerp(p[0], q[0], t), y = lerp(p[1], q[1], t); const d = Math.hypot(x, y) || 1; out.push({ x: x / d, y: y / d, lim: 1, sai: pin }) } if (qin) out.push({ x: q[0], y: q[1] }) }
  if (out.length < 3) return; X.beginPath();
  out.forEach((p, i) => { const sx = g.x + g.r * p.x, sy = g.y - g.r * p.y; i ? X.lineTo(sx, sy) : X.moveTo(sx, sy); const n = out[(i + 1) % out.length]; if (p.lim && p.sai && n.lim && !n.sai) { let a1 = Math.atan2(-p.y, p.x), a2 = Math.atan2(-n.y, n.x), d = a2 - a1; while (d > PI) d -= TAU; while (d < -PI) d += TAU; X.arc(g.x, g.y, g.r, a1, a1 + d, d < 0) } });
  X.closePath(); X.fillStyle = fill; X.fill();
}
// g: {x,y,r,lon0,lat0, sol:[dx,dy] (direção da luz na tela), faixa:0..1 (água nos polos), nuvemOff, terminador:true}
function planeta(g, T) {
  const ag = X.createRadialGradient(g.x, g.y, g.r * .95, g.x, g.y, g.r * 1.16); ag.addColorStop(0, 'rgba(110,180,255,.55)'); ag.addColorStop(1, 'rgba(110,180,255,0)'); X.fillStyle = ag; X.fillRect(g.x - g.r * 1.3, g.y - g.r * 1.3, g.r * 2.6, g.r * 2.6);
  X.save(); X.beginPath(); X.arc(g.x, g.y, g.r, 0, TAU); X.clip();
  const og = X.createLinearGradient(g.x, g.y - g.r, g.x, g.y + g.r); og.addColorStop(0, '#2d8de0'); og.addColorStop(1, '#1d5fae'); X.fillStyle = og; X.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
  const fx = g.faixa || 0;
  for (const k in CONT) gpoly(CONT[k], g, k === 'gr' ? '#eaf3f6' : mixc('#3fae6a', '#b99a5c', fx * .6));
  // calotas de água/gelo
  if (fx > 0) { // oceanos migram para os polos: azul cresce nos polos, terra seca no equador
    const B = fx * 32; X.globalAlpha = cl(fx * 1.4);
    for (const s of [1, -1]) { const pts = []; for (let l = 0; l < 360; l += 6) pts.push([s * (90 - (60 - B)), l]); gpolyCalota(pts, g, '#2a78cf') }
    const anel = []; for (let l = 0; l <= 360; l += 6) anel.push([B, l]); for (let l = 360; l >= 0; l -= 6) anel.push([-B, l]);
    const bg = X.createLinearGradient(0, g.y - g.r * .5, 0, g.y + g.r * .5); bg.addColorStop(0, '#a9a664'); bg.addColorStop(.5, '#c79a5a'); bg.addColorStop(1, '#a9a664');
    gpoly(anel, g, bg); X.globalAlpha = 1;
  } else { for (const s of [1, -1]) { const pts = []; for (let l = 0; l < 360; l += 6) pts.push([s * 74, l]); gpolyCalota(pts, g, '#f2f8fb') } }
  // nuvens em espiral
  for (let i = 0; i < 26; i++) { const la = lerp(-60, 62, hash(i * 3 + 1)), lo = hash(i * 5 + 2) * 360 + (g.nuvemOff || 0), p = gproj(la, lo, g); if (p[2] < .1) continue; X.globalAlpha = .7 * cl((p[2] - .1) * 3); const sx = g.x + g.r * p[0], sy = g.y - g.r * p[1], s = g.r * (.05 + hash(i * 7) * .06); el(sx, sy, s * (.5 + .5 * p[2]) * 1.6, s * .5 * (.5 + .5 * p[2]), '#ffffff', 0, hash(i) - .5) } X.globalAlpha = 1;
  // lado noturno com luzes de cidades
  const sd = g.sol || [-1, -.2], n = Math.hypot(sd[0], sd[1]); const lx = sd[0] / n, ly = sd[1] / n;
  const sg = X.createLinearGradient(g.x + lx * g.r, g.y + ly * g.r, g.x - lx * g.r, g.y - ly * g.r); sg.addColorStop(0, 'rgba(255,255,255,.10)'); sg.addColorStop(.48, 'rgba(8,12,40,0)'); sg.addColorStop(.62, 'rgba(8,12,40,.78)'); sg.addColorStop(1, 'rgba(4,6,24,.92)'); X.fillStyle = sg; X.fillRect(g.x - g.r, g.y - g.r, g.r * 2, g.r * 2);
  if (g.luzes !== false) { X.fillStyle = 'rgba(255,214,140,.9)'; for (let i = 0; i < 160; i++) { const la = lerp(-40, 60, hash(i * 11)), lo = hash(i * 13) * 360, p = gproj(la, lo, g); if (p[2] < .05) continue; const sx = p[0] * lx + -p[1] * ly; if (sx > -.15) continue; X.globalAlpha = cl(-sx * 2) * .8; X.fillRect(g.x + g.r * p[0], g.y - g.r * p[1], 3, 3) } X.globalAlpha = 1 }
  X.restore(); X.beginPath(); X.arc(g.x, g.y, g.r, 0, TAU); X.lineWidth = 3; X.strokeStyle = 'rgba(180,220,255,.6)'; X.stroke();
}
function gpolyCalota(pts, g, fill) { X.beginPath(); pts.forEach((pt, i) => { let p = gproj(pt[0], pt[1], g); if (p[2] < 0) { const d = Math.hypot(p[0], p[1]) || 1; p = [p[0] / d, p[1] / d] } const sx = g.x + g.r * p[0], sy = g.y - g.r * p[1]; i ? X.lineTo(sx, sy) : X.moveTo(sx, sy) }); X.closePath(); X.fillStyle = fill; X.fill() }
function estrelas(T, n = 220, sem = 1, deriva = 14) { X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#05060f'; X.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { const x = ((hash(i * sem) * W - T * deriva * (.4 + hash(i + 2))) % W + W) % W, y = hash(i * 7 + sem) * H, r = .8 + hash(i * 3) * 2.2; X.globalAlpha = .35 + .65 * (.5 + .5 * Math.sin(T * (.5 + hash(i)) + i)); ci(x, y, r, '#fff', 0) } X.globalAlpha = 1 }

// ---------- deserto queimado / cidade congelada / polo ----------
function chaoRachado(x0, x1, y, cor = '#c98a4a') { rr(x0, y, x1 - x0, 1400, 0, cor, 0); const r = rng(8); X.strokeStyle = shade(cor, -.35); X.lineWidth = 3; for (let i = 0; i < 120; i++) { let x = x0 + r() * (x1 - x0), yy = y + 20 + r() * 900; X.beginPath(); X.moveTo(x, yy); for (let k = 0; k < 4; k++) { x += (r() - .5) * 120; yy += (r() - .3) * 50; X.lineTo(x, yy) } X.stroke() } }
function predioCongelado(x, w, h, neve = 1) { rr(x, -h, w, h, 4, '#5b6d8a', 4); X.fillStyle = 'rgba(160,200,255,.25)'; for (let yy = -h + 16; yy < -20; yy += 34) for (let xx = x + 12; xx < x + w - 12; xx += 26) X.fillRect(xx, yy, 12, 18); rr(x - 6, -h - 22 * neve, w + 12, 26 * neve, 12, '#f4f8ff', 3); for (let k = 0; k < w / 30; k++) poly([[x + k * 30 + 4, -h + 2], [x + k * 30 + 14, -h + 2], [x + k * 30 + 9, -h + 30 + hash(k + x) * 30]], '#e3f1ff', 2) }
function aurora(T, y0, a = 1) { X.save(); X.globalCompositeOperation = 'screen'; for (let b = 0; b < 3; b++) { X.beginPath(); for (let x = -100; x <= W + 100; x += 20) { const y = y0 + b * 60 + Math.sin(x * .006 + T * .5 + b) * 80 + Math.sin(x * .013 - T * .3) * 40; x === -100 ? X.moveTo(x, y) : X.lineTo(x, y) } X.lineWidth = 90 - b * 20; X.strokeStyle = `rgba(${b === 1 ? '120,255,190' : '90,220,255'},${.16 * a})`; X.stroke() } X.restore() }

// ---------- camada intermediária: prédios de 2 a 6 andares, sacadas, letreiros e árvores ----------
function predioMeio() {
  return cache('meio', 4200, 1100, () => { X.translate(2100, 1000); const r = rng(12);
    for (let i = 0; i < 26; i++) { const x = -2050 + i * 160 + r() * 40, w = 130 + r() * 90, h = 260 + r() * 520, c = mixc(['#e7d7c1', '#c9d8e6', '#f0c6b4', '#d6e3c3', '#e9e1f0'][i % 5], '#ffffff', .1);
      shaded(() => X.rect(x, -h, w, h), c, shade(c, -.12), -14, 0, 4);
      X.fillStyle = shade(c, -.32); for (let yy = -h + 26; yy < -60; yy += 58) for (let xx = x + 16; xx < x + w - 24; xx += 38) { X.fillRect(xx, yy, 22, 32); if (r() > .7) { X.fillStyle = '#ffe9a8'; X.fillRect(xx + 3, yy + 3, 16, 26); X.fillStyle = shade(c, -.32) } }
      if (r() > .5) for (let yy = -h + 80; yy < -60; yy += 116) rr(x - 6, yy, w + 12, 10, 3, '#f4f4f4', 3);
      if (r() > .65) { rr(x + 10, -h - 40, 70, 40, 4, '#9aa6b2', 3) }
      if (i % 4 === 1) { rr(x + 8, -120, w - 16, 44, 8, ['#e8484a', '#2f8fd0', '#36a46a'][i % 3], 4) } }
    for (let i = 0; i < 14; i++) { const x = -2000 + i * 300 + r() * 80; X.save(); X.translate(x, 0); X.scale(.6, .6); X.drawImage(spriteCopa(i % 4), -280, -560); rr(-14, -260, 28, 260, 6, '#6b4a32', 4); X.restore() }
    const g = X.createLinearGradient(0, -800, 0, 0); g.addColorStop(0, 'rgba(225,236,248,0)'); g.addColorStop(1, 'rgba(225,236,248,.28)'); X.fillStyle = g; X.fillRect(-2100, -820, 4200, 820) });
}
// objetos de rua (calçada): lixeira, banco, carrinho de açaí, moto parada, placa
function objetosRua(T, dano = 0) {
  X.save(); X.translate(-1100, 40); rr(-34, -110, 68, 110, 10, '#36a46a', 4); rr(-40, -124, 80, 18, 6, '#2c8a50', 4); X.restore();
  X.save(); X.translate(150, 40); rr(-120, -64, 240, 16, 6, '#8a5a3a', 4); rr(-120, -110, 240, 14, 6, '#8a5a3a', 4); rr(-110, -50, 14, 50, 4, '#555', 3); rr(96, -50, 14, 50, 4, '#555', 3); X.restore();
  X.save(); X.translate(-820, 40); rr(-110, -150, 220, 120, 14, '#7a3a8a', 4); txt('AÇAÍ', 0, -92, 40, '#ffe08a'); rr(-130, -176, 260, 30, 10, '#ffd23f', 4); line(-100, -176, -100, -330, 6, '#ccc'); line(100, -176, 100, -330, 6, '#ccc');
  X.beginPath(); X.moveTo(-160, -320); X.quadraticCurveTo(0, -390, 160, -320); X.closePath(); fs('#e8484a', 4); for (let k = -1; k <= 1; k += 2) ci(k * 80, -30, 26, '#333', 4); X.restore();
  X.save(); X.translate(1000, 40); line(0, 0, 0, -320, 8, '#7a828c'); rr(-80, -380, 160, 70, 10, '#2f6fb0', 4); txt('R. DAS SAMAÚMAS', 0, -345, 20, '#fff'); X.restore();
}
// primeiro plano desfocado: folhagem e vaso que dão profundidade
function primeiroPlano(T, lado = 1, vento = 0) { const x = lado > 0 ? 900 : -900; X.save(); X.translate(x, 380); for (let k = 0; k < 9; k++) { const a = -PI / 2 + (k - 4) * .28 + Math.sin(T * 2 + k) * .04 + vento * .4; X.save(); X.rotate(a); el(0, -140, 34, 150, k % 2 ? '#2f8f52' : '#3fa864', 4); X.restore() } rr(-90, -10, 180, 150, 16, '#b5653d', 5); X.restore() }
