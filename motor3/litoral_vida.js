// ===== Poças de maré e recife noturno (piloto "Earth Without a Moon") — Claude =====
// pocasMare(T, o)   close de rochas com poças d'água, estrelas-do-mar, anêmonas e um caranguejo; o.nivel 0..1 = quanto a
//                   maré enche as poças (maré pequena sem a Lua → poças rasas, quase secas); o.luz 'dia' | 'por_do_sol'
// recifeNoite(T, o) embaixo d'água à noite: corais, peixes em silhueta, raios de luar (o.lua 0..1) e desova (o.desova 0..1:
//                   pacotes de ovos subindo — com luar sincronizados, sem luar poucos e dispersos)
// Coordenadas de mundo dentro de camada(); chão em y = 0. Determinístico (hash/noise1). Paleta da marca Beyond Reality.
function _rocha(cx, cy, w, h, cor, seed) {
  X.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, r = 1 + .18 * (noise1(seed + i * .37) - .5) * 2;
    const x = cx + Math.cos(a) * w * r, y = cy + Math.sin(a) * h * r * (Math.sin(a) > 0 ? .55 : 1); i ? X.lineTo(x, y) : X.moveTo(x, y) }
  X.closePath(); const g = X.createLinearGradient(0, cy - h, 0, cy + h * .6); g.addColorStop(0, shade(cor, .18)); g.addColorStop(1, shade(cor, -.35)); X.fillStyle = g; X.fill();
  X.strokeStyle = shade(cor, -.5); X.lineWidth = 3; X.stroke() }
function _estrela(x, y, r, a, cor) { X.save(); X.translate(x, y); X.rotate(a); X.beginPath();
  for (let i = 0; i < 10; i++) { const rr_ = i % 2 ? r * .42 : r, t = i / 10 * TAU - PI / 2; X.lineTo(Math.cos(t) * rr_, Math.sin(t) * rr_) }
  X.closePath(); X.fillStyle = cor; X.fill(); X.strokeStyle = shade(cor, -.35); X.lineWidth = 2; X.stroke(); X.restore() }
function _anemona(x, y, r, T, cor) { X.save(); X.lineCap = 'round';
  for (let i = 0; i < 14; i++) { const a = -PI + i / 13 * PI, bal = Math.sin(T * 1.6 + i) * .12;
    line(x, y, x + Math.cos(a + bal) * r, y + Math.sin(a + bal) * r * .9, 6, shade(cor, (i % 3) * .08)) }
  el(x, y + 4, r * .45, r * .22, shade(cor, -.3), 0); X.restore() }

function pocasMare(T, o = {}) {
  const nv = cl(o.nivel ?? 1), luz = o.luz || 'dia', ceu = luz === 'dia' ? ['#7fb8e6', '#cfe6f5'] : ['#3a4e7a', '#f2a066'];
  camada(.2, () => { const g = X.createLinearGradient(0, -2000, 0, -300); g.addColorStop(0, ceu[0]); g.addColorStop(1, ceu[1]); X.fillStyle = g; X.fillRect(-6000, -4000, 12000, 4400) });
  camada(.55, () => { X.fillStyle = '#2f6f94'; X.fillRect(-6000, -420, 12000, 300);                  // mar ao fundo
    X.globalAlpha = .35; for (let i = 0; i < 18; i++) line(-3000, -400 + i * 16, 3000, -400 + i * 16 + Math.sin(T + i) * 3, 2, '#bfe2f5'); X.globalAlpha = 1 });
  camada(1, () => {
    { const g = X.createLinearGradient(0, -200, 0, 1200); g.addColorStop(0, '#5a5862'); g.addColorStop(1, '#2f2e35'); X.fillStyle = g; X.fillRect(-6000, -200, 12000, 4000) }   // plataforma rochosa
    X.save(); for (let i = 0; i < 160; i++) { const x = -1800 + hash(i * 1.7) * 3600, y = -180 + hash(i * 2.9) * 1300, r = 6 + hash(i * 4.1) * 26;   // textura: manchas, cracas e algas
      X.globalAlpha = .25 + hash(i) * .3; el(x, y, r * 1.6, r, i % 5 === 0 ? '#3f6b4a' : i % 3 ? '#3c3a42' : '#77737d', 0) } X.restore();
    const pocas = [[-520, 60, 360, 120, 11], [260, 150, 300, 95, 23], [-60, 330, 420, 130, 37]];
    for (const [px, py, pw, ph, sd] of pocas) {
      _rocha(px, py, pw * 1.18, ph * 1.35, '#6d6a72', sd);                                          // borda da poça
      const prof = lerp(.12, 1, nv), wy = py + (1 - prof) * ph * .55;                                // nível da água na poça
      X.save(); X.beginPath(); X.ellipse(px, py, pw, ph, 0, 0, TAU); X.clip();
      X.fillStyle = '#3d3a40'; X.fillRect(px - pw, py - ph, pw * 2, ph * 2);                         // fundo seco/úmido
      _estrela(px - pw * .35, py + ph * .2, 34, sd, '#e8743b'); _anemona(px + pw * .3, py + ph * .35, 42, T, '#4fb88a');
      if (prof > .15) { const g = X.createLinearGradient(0, wy, 0, py + ph); g.addColorStop(0, rgba('#9fd4ee', .55 * prof)); g.addColorStop(1, rgba('#1f5f86', .75 * prof));
        X.fillStyle = g; X.fillRect(px - pw, wy, pw * 2, ph * 2);                                    // água (transparente, mostra o fundo)
        X.globalAlpha = .55 * prof; for (let k = 0; k < 4; k++) line(px - pw * .6, wy + 8 + k * 12, px + pw * .6, wy + 8 + k * 12 + Math.sin(T * 2 + k + sd) * 2, 2, '#e9f6ff'); X.globalAlpha = 1 }
      X.restore();
      X.beginPath(); X.ellipse(px, py, pw, ph, 0, 0, TAU); X.strokeStyle = '#2c2a31'; X.lineWidth = 4; X.stroke();
    }
    for (let i = 0; i < 9; i++) _rocha(-1200 + i * 330 + hash(i) * 80, 560 + hash(i * 3) * 80, 120 + hash(i * 5) * 60, 70, '#5a5860', 50 + i);   // rochas da frente
    const cx = 120 + Math.sin(T * .7) * 140, cy = 470;                                              // caranguejo andando de lado
    X.save(); X.translate(cx, cy); el(0, 0, 38, 24, '#c9473b', 3); for (const s of [-1, 1]) { for (let k = 0; k < 3; k++) line(s * 30, 4, s * (52 + k * 6), 20 + k * 6 + Math.sin(T * 9 + k) * 3, 4, '#8f2f27');
      ci(s * 46, -18, 10, '#c9473b', 2); ci(s * 10, -22, 4, '#1d1428', 0) } X.restore();
  });
}

function recifeNoite(T, o = {}) {
  const lua = cl(o.lua ?? 1), desova = cl(o.desova ?? 0);
  camada(.15, () => { const g = X.createLinearGradient(0, -2200, 0, 400); g.addColorStop(0, mixc('#061528', '#1b4a70', lua)); g.addColorStop(1, '#01060d'); X.fillStyle = g; X.fillRect(-6000, -5000, 12000, 7000) });
  if (lua > .02) camada(.3, () => { X.save(); X.globalCompositeOperation = 'screen';                // raios de luar vindos da superfície
    for (let i = 0; i < 7; i++) { const x = -900 + i * 320 + Math.sin(T * .3 + i) * 40, w = 60 + hash(i) * 90; X.globalAlpha = lua * (.07 + .05 * Math.sin(T * .8 + i * 1.3));
      poly([[x - w, -2000], [x + w, -2000], [x + w * 2.6 + 300, 400], [x - w * 1.4 + 300, 400]], '#bcd8ff', 0) } X.restore() });
  camada(.6, () => { X.fillStyle = '#071a2c'; X.beginPath(); X.moveTo(-5000, 120);                   // recife distante em silhueta
    for (let x = -5000; x <= 5000; x += 70) X.lineTo(x, -80 - 140 * noise1(x * .003 + 7)); X.lineTo(5000, 400); X.lineTo(-5000, 400); X.closePath(); X.fill() });
  camada(1, () => {
    const tom = c => mixc(shade(c, -.75), c, .25 + .55 * lua);                                     // cor some sem luar
    { const g = X.createLinearGradient(0, -20, 0, 900); g.addColorStop(0, tom('#4a5a6a')); g.addColorStop(1, '#02070e'); X.fillStyle = g; X.fillRect(-6000, -20, 12000, 3000) }   // areia do fundo, escurecendo
    for (let i = 0; i < 40; i++) { const x = -1800 + hash(i * 3.3) * 3600, y = 20 + hash(i * 5.1) * 500; el(x, y, 20 + hash(i) * 40, 10 + hash(i * 2) * 14, tom('#2c3946'), 0) }   // cascalho
    for (let i = 0; i < 6; i++) { const x = -1100 + i * 440, r = 90 + hash(i * 9) * 60; el(x, -r * .4, r, r * .7, tom(['#c86b8a', '#d9a14a', '#7a8fd0'][i % 3]), 0);   // corais-cérebro
      X.globalAlpha = .35; for (let k = 0; k < 6; k++) { X.beginPath(); X.ellipse(x, -r * .4, r * (1 - k * .15), r * .7 * (1 - k * .15), 0, PI, TAU); X.strokeStyle = tom('#1d1428'); X.lineWidth = 3; X.stroke() } X.globalAlpha = 1 }
    const galho = (x, y, a, len, w, n, cor) => { if (n === 0 || len < 8) return; const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; line(x, y, x2, y2, w, cor);
      galho(x2, y2, a - .45 + noise1(x * .01 + n) * .3, len * .74, w * .72, n - 1, cor); galho(x2, y2, a + .4 + noise1(y * .01 + n) * .3, len * .7, w * .72, n - 1, cor) };
    for (let i = 0; i < 5; i++) galho(-900 + i * 450 + 200, 0, -PI / 2 + (hash(i) - .5) * .4, 120 + hash(i * 2) * 60, 22, 6, tom(['#e2825d', '#f0c66e', '#b56fd1'][i % 3]));   // corais ramificados
    if (desova > 0) { X.save();                                                                     // desova: pacotes de ovos subindo
      const n = Math.round(lerp(14, 160, lua) * desova);
      for (let i = 0; i < n; i++) { const sub = ((T * (30 + hash(i) * 40) + hash(i * 7) * 1600) % 1600), x = -1300 + hash(i * 3) * 2600 + Math.sin(T + i) * 20;
        X.globalAlpha = .55 + .4 * hash(i * 5); ci(x, -sub, 4 + hash(i * 11) * 4, lua > .3 ? '#ffd1dc' : '#e8c9d0', 0) } X.restore() }
    for (let i = 0; i < 9; i++) { const v = 60 + hash(i) * 90, x = ((hash(i * 2) * 3400 + T * v) % 3400) - 1700, y = -300 - hash(i * 4) * 700 + Math.sin(T * 1.5 + i) * 15, s = .6 + hash(i * 6) * .7;   // peixes
      X.save(); X.translate(x, y); X.scale(s, s); el(0, 0, 40, 16, tom('#9fb7c9'), 0); poly([[-36, 0], [-62, -16], [-62, 16]], tom('#9fb7c9'), 0); X.restore() }
  });
}
