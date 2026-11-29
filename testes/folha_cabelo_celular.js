// Validação C2 (cabelo) e C3 (polegar/celular) do ChatGPT: yaw 0→1 em passos de 0,1, vento ±, deitado, Rosa, costas, gorro, pegada
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function cab(cx, cy, s, C, o, ex, rot) { X.save(); X.translate(cx, cy); X.scale(s, s); cabeca(C, { dir: 1, piscar: 0, olhar: [0, 0], ...o }, ex || EXP.neutro, 1); X.restore(); if (rot) txt(rot, cx, cy + 96 * s + 18, 17, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) }
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  txt('C2 cabelo + C3 celular (ChatGPT)', W / 2, 44, 32, '#2b2240');
  for (let i = 0; i <= 10; i++) cab(70 + (i % 6) * 188, 170 + Math.floor(i / 6) * 230, .82, DAVI_CASA, { yaw: i / 10 }, null, 'yaw ' + (i / 10).toFixed(1));
  cab(70 + 5 * 188, 400, .82, DAVI_CASA, { yaw: .5 }, EXP.surpresa, 'sobrancelha alta');
  cab(110, 690, .9, DAVI_CASA, { yaw: .5, vento: -1 }, null, 'vento −1'); cab(330, 690, .9, DAVI_CASA, { yaw: .5, vento: 1 }, null, 'vento +1');
  X.save(); X.translate(620, 700); X.rotate(-1.52); X.scale(.9, .9); cabeca(DAVI_CASA, { yaw: .85, dir: 1, piscar: 1, estado: 'deitado' }, EXP.neutro, 1); X.restore(); txt('deitado (achatado)', 620, 800, 17, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' });
  X.save(); X.translate(900, 700); X.rotate(-1.52); X.scale(.9, .9); cabeca(DAVI_CASA, { yaw: .85, dir: 1, piscar: 1 }, EXP.neutro, 1); X.restore(); txt('deitado (normal)', 900, 800, 17, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' });
  [['Rosa frente', ROSA, {}], ['Rosa 3/4', ROSA, { yaw: .5 }], ['Rosa perfil', ROSA, { yaw: 1 }], ['Rosa costas', ROSA, { costas: true }], ['Davi costas', DAVI_CASA, { costas: true }], ['gorro 3/4', DAVI_FRIO, { yaw: .5 }]]
    .forEach(([r, C, o], i) => cab(95 + i * 178, 960, .78, C, o, null, r));
  // pegada do celular: corpo sentado (recorte do tronco) em 3 ângulos + aparelho isolado ampliado
  [[-1.1, 'ângulo −1,1 (episódio)'], [-.8, 'ângulo −0,8'], [-1.4, 'ângulo −1,4']].forEach(([ang, r], i) => {
    const cx = 190 + i * 350, cy = 1560; X.save(); X.beginPath(); X.rect(cx - 170, cy - 330, 340, 420); X.clip(); X.translate(cx - 20, cy + 230); X.scale(.95, .95);
    const p = acordarLevantar(4.2); p.maosMundo = [[104, -232], p.maosMundo ? p.maosMundo[1] : null];
    pessoa({ ...DAVI_CASA, calcado: 'chinelo' }, { x: 0, y: 0, s: 1, yaw: .5, dir: 1, t: 1, ...p, ex: EXP.surpresa, cotovelo: [[-.2, 1], null], formaMaos: ['celular', 'aberta'], item: [() => celularNaMao(ang, true, DAVI_CASA.pele), null], olhar: [.35, .6] });
    X.restore(); txt(r, cx, cy + 115, 18, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) });
  X.save(); X.translate(940, 1800); X.scale(1.6, 1.6); celularNaMao(-.2, true, DAVI_CASA.pele); X.restore(); txt('aparelho + polegar (2x)', 900, 1890, 17, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' });
}
window.STUDIO = { renderAt, duration: () => 1 };
