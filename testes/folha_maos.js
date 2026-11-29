// C6 (ChatGPT): 7 gestos x (ângulo 0, PI/2, espelhado) + mãos no corpo (Davi e Rosa)
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  txt('C6 mãos (ChatGPT) · ângulo 0 / PI/2 / espelhada', W / 2, 40, 28, '#2b2240');
  ['relaxada', 'aberta', 'punho', 'aponta', 'segura', 'celular', 'joinha'].forEach((f, j) => { const cy = 130 + j * 160;
    txt(f, 130, cy + 6, 24, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' });
    [[0, {}], [PI / 2, {}], [0, { lado: -1 }]].forEach(([a, o], i) => { const cx = 380 + i * 250; limb([[cx - 70, cy], [cx, cy]], 24, DAVI.pele, 5); mao(cx, cy, a, f, DAVI.pele, 2.2, o);
      if (f === 'celular' && i === 0) { X.save(); X.translate(cx, cy); X.scale(2.2, 2.2); celularNaMao(-.2, true, DAVI.pele); X.restore() } }) });
  const poses = [['Davi aponta', DAVI_CASA, ['aponta', 'relaxada']], ['Davi joinha', DAVI_CASA, ['joinha', 'punho']], ['Rosa segura', ROSA, ['segura', 'aberta']]];
  poses.forEach(([r, C, fm], i) => { X.save(); X.translate(220 + i * 330, 1890); X.scale(.62, .62); pessoa(C, { x: 0, y: 0, s: 1, yaw: .2, t: 1, maos: [[150, -560], [-120, -260]], formaMaos: fm, ex: EXP.alegria }); X.restore(); txt(r, 220 + i * 330, 1910, 18, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) });
}
window.STUDIO = { renderAt, duration: () => 1 };
