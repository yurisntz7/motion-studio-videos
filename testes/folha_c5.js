// C5 (ChatGPT): 6 expressões x 3 vistas + transições do expEm + visemas sobre expressão tensa
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function cab(cx, cy, s, o, ex, rot) { X.save(); X.translate(cx, cy); X.scale(s, s); cabeca(DAVI_CASA, { dir: 1, piscar: 0, olhar: [0, 0], ...o }, ex, 1); X.restore(); if (rot) txt(rot, cx, cy + 96 * s + 16, 16, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) }
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  txt('C5 boca tensa (ChatGPT)', W / 2, 40, 30, '#2b2240');
  ['surpresa', 'susto', 'choque', 'medo', 'desespero', 'alegria'].forEach((e, j) => { const cy = 130 + j * 170;
    txt(e, 120, cy + 8, 24, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }); [0, .5, 1].forEach((yaw, i) => cab(390 + i * 240, cy, .62, { yaw }, EXP[e])) });
  const tr = [['surpresa', 'susto'], ['susto', 'choque'], ['choque', 'preocupado'], ['medo', 'desespero']];
  tr.forEach(([a, b], j) => { const cy = 1180 + j * 150; txt(a + '→' + b, 130, cy + 6, 18, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' });
    [0, .2, .4, .5, .6, .8, 1].forEach((t, i) => cab(330 + i * 118, cy, .5, { yaw: .3 }, expEm(t, [[0, a], [0, b]], 1), i === 3 ? 'meio' : '')) });
  ['A', 'E', 'O', 'M'].forEach((v, i) => cab(200 + i * 230, 1820, .55, { boca: VIS[v] }, EXP.choque, 'choque + visema ' + v));
}
window.STUDIO = { renderAt, duration: () => 1 };
