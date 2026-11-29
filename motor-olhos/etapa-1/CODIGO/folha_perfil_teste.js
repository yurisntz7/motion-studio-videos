const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
window.STUDIO = { renderAt(t) { X.setTransform(1,0,0,1,0,0); X.fillStyle = '#efe8f6'; X.fillRect(0,0,W,H);
  const ys = [.3, .42, .5, .58, .7, .85];
  ys.forEach((yaw, i) => { const cx = 270 + (i % 2) * 540, cy = 330 + Math.floor(i / 2) * 620;
    X.save(); X.translate(cx, cy); X.scale(2.2, 2.2); cabeca(DAVI_CASA, { yaw, dir: 1, piscar: 0, olhar: [0, 0], t: 0 }, EXP.neutro, 1); X.restore();
    txt('yaw ' + yaw, cx, cy + 260, 34, '#2b2240'); }); } };
