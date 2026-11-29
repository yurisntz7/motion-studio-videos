// ===== Iluminação e acabamento de imagem =====
// LUZ: direção do sol (para sombras e cel shading), cor da luz, ambiente; e pós-processamento:
// gradação de cor, bloom, raios de luz, vinheta e grão de filme sutil.
const LUZ = { dx: -1, dy: -1, cor: '#fff3d6', amb: '#3a2d5c', hora: 10, sat: 1 };
const PALETAS = {
  manha: { ceu: ['#6fb7ff', '#a9d8ff', '#fde7c2'], luz: '#fff1cf', amb: '#41528a', sombra: '#32406e', tinta: [255, 236, 200, .06] },
  tensao: { ceu: ['#47607f', '#7d8fa3', '#c9b89a'], luz: '#ffe3b8', amb: '#2c3550', sombra: '#26304a', tinta: [255, 190, 140, .08] },
  tempestade: { ceu: ['#2d3340', '#4e5563', '#8a7f6e'], luz: '#d9d2c4', amb: '#1e2230', sombra: '#1b1f2b', tinta: [190, 170, 140, .14] },
  tarde: { ceu: ['#3b4f9c', '#e98a5b', '#ffd18a'], luz: '#ffc58a', amb: '#4a3a6a', sombra: '#3b2c55', tinta: [255, 170, 110, .1] },
  noite: { ceu: ['#070a1c', '#141a3a', '#26305a'], luz: '#a9c4ff', amb: '#10142a', sombra: '#0b0e1e', tinta: [120, 150, 255, .1] },
  gelo: { ceu: ['#9fc3e8', '#cfe3f5', '#f3f8ff'], luz: '#f4f9ff', amb: '#6f8cb5', sombra: '#5d7aa3', tinta: [200, 225, 255, .08] },
  deserto: { ceu: ['#e0a35b', '#f2c27a', '#fff0c9'], luz: '#fff0c0', amb: '#8a5a3a', sombra: '#7a4a32', tinta: [255, 190, 120, .12] }
};
function ceu(pal, k = 0) { // degradê vertical do céu
  const g = X.createLinearGradient(0, -H, 0, H * .3); g.addColorStop(0, pal.ceu[0]); g.addColorStop(.6, pal.ceu[1]); g.addColorStop(1, pal.ceu[2]); return g;
}
// sombra projetada no chão (elipse achatada, deslocada contra a luz)
function sombraChao(x, y, rx, a = .32, alt = 0) {
  const s = 1 / (1 + alt / 400); X.save(); X.globalAlpha = a * s; X.fillStyle = '#140c24';
  X.beginPath(); X.ellipse(x - LUZ.dx * alt * .15, y, rx * (1 + alt / 900), rx * .18 * (1 + alt / 900), 0, 0, TAU); X.fill(); X.restore();
}
// ---------- pós-processamento (tela inteira) ----------
const POS = { bloom: .22, vinheta: .35, grao: .035, tinta: null, sat: 1, contraste: 1, raios: null, flash: 0, preto: 0, desat: 0, aberr: 0 };
const _bl = tela(W / 8, H / 8), _tmp = tela(W, H);
const _grao = (() => { const c = tela(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256), r = rng(99); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - .5) * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } x.putImageData(d, 0, 0); return c })();
function posProcessar(T) {
  X = G0; X.setTransform(1, 0, 0, 1, 0, 0);
  // gradação: saturação/contraste/dessaturação (congelamento) num único filtro
  const sat = POS.sat * (1 - POS.desat * .85), con = POS.contraste;
  if (Math.abs(sat - 1) > .02 || Math.abs(con - 1) > .02) {
    const t = _tmp.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, W, H); t.drawImage(CV, 0, 0);
    X.filter = `saturate(${sat.toFixed(3)}) contrast(${con.toFixed(3)})`; X.drawImage(_tmp, 0, 0); X.filter = 'none';
  }
  if (POS.tinta) { const [r, g, b, a] = POS.tinta; X.globalCompositeOperation = 'soft-light'; X.fillStyle = `rgba(${r},${g},${b},${a * 4})`; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over' }
  if (POS.raios) { const [x, y, a, cor] = POS.raios; X.globalCompositeOperation = 'screen'; const g = X.createRadialGradient(x, y, 20, x, y, H * .9); g.addColorStop(0, rgba(cor || '#fff1c8', a)); g.addColorStop(.35, rgba(cor || '#fff1c8', a * .25)); g.addColorStop(1, rgba(cor || '#fff1c8', 0)); X.fillStyle = g; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over' }
  if (POS.bloom > 0) { // brilho difuso: reduz, desfoca, soma
    const b = _bl.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, _bl.width, _bl.height); b.filter = 'blur(3px) brightness(1.1)'; b.drawImage(CV, 0, 0, W / 8, H / 8); b.filter = 'none';
    X.globalCompositeOperation = 'screen'; X.globalAlpha = POS.bloom; X.imageSmoothingQuality = 'high'; X.drawImage(_bl, 0, 0, W, H); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  }
  if (POS.aberr > 0) { const o = POS.aberr; const t = _tmp.getContext('2d'); t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, W, H); t.drawImage(CV, 0, 0); X.globalCompositeOperation = 'screen'; X.globalAlpha = .35; X.drawImage(_tmp, o, 0); X.drawImage(_tmp, -o, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over' }
  if (POS.vinheta > 0) { const g = X.createRadialGradient(W / 2, H * .46, H * .32, W / 2, H * .5, H * .78); g.addColorStop(0, 'rgba(10,6,20,0)'); g.addColorStop(1, `rgba(10,6,20,${POS.vinheta})`); X.fillStyle = g; X.fillRect(0, 0, W, H) }
  if (POS.grao > 0) { X.globalAlpha = POS.grao; X.globalCompositeOperation = 'overlay'; const ox = Math.floor(hash(Math.floor(T * 60)) * 256), oy = Math.floor(hash(Math.floor(T * 60) + 7) * 256); X.fillStyle = X.createPattern(_grao, 'repeat'); X.translate(-ox, -oy); X.fillRect(ox, oy, W, H); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over' }
  if (POS.flash > 0) { X.fillStyle = `rgba(255,250,235,${cl(POS.flash)})`; X.fillRect(0, 0, W, H) }
  if (POS.preto > 0) { X.fillStyle = `rgba(0,0,0,${cl(POS.preto)})`; X.fillRect(0, 0, W, H) }
}
function posReset() { Object.assign(POS, { bloom: .2, vinheta: .32, grao: .03, tinta: null, sat: 1, contraste: 1, raios: null, flash: 0, preto: 0, desat: 0, aberr: 0 }) }
