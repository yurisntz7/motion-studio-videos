// C4 (ChatGPT): 8 expressões x 3 vistas
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  txt('C4 expressões (ChatGPT) · frente / 3/4 / perfil', W / 2, 44, 30, '#2b2240');
  ['surpresa', 'susto', 'choque', 'preocupado', 'medo', 'desespero', 'tristeza', 'alegria'].forEach((e, j) => {
    const cy = 150 + j * 222; txt(e, 110, cy + 10, 26, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' });
    [0, .5, 1].forEach((yaw, i) => { X.save(); X.translate(380 + i * 270, cy); X.scale(.8, .8); cabeca(DAVI_CASA, { yaw, dir: 1, piscar: 0, olhar: [0, 0] }, EXP[e], 1); X.restore() }) });
}
window.STUDIO = { renderAt, duration: () => 1 };
