// Checagens pedidas pelo ChatGPT: piscada, visemas, olhar, Rosa (óculos/coque), de costas, gorro; e 5 expressões a mais
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function cel(cx, cy, rot, C, o, ex) { X.save(); X.translate(cx, cy); X.scale(.9, .9); cabeca(C, { dir: 1, piscar: 0, olhar: [0, 0], ...o }, ex || EXP.neutro, 1); X.restore(); txt(rot, cx, cy + 108, 20, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) }
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  txt('Checagens extras · rosto C1 (ChatGPT)', W / 2, 46, 34, '#2b2240');
  const L = [
    ['piscando 50%', DAVI_CASA, { piscar: .5 }], ['olhos fechados', DAVI_CASA, { piscar: 1 }], ['olhar à esquerda', DAVI_CASA, { olhar: [-1, 0] }],
    ['olhar para baixo', DAVI_CASA, { yaw: .5, olhar: [.4, .8] }], ['visema A', DAVI_CASA, { boca: VIS.A }], ['visema O', DAVI_CASA, { boca: VIS.O }],
    ['visema E', DAVI_CASA, { boca: VIS.E }], ['visema M', DAVI_CASA, { boca: VIS.M || VIS.rest }], ['visema 3/4 (A)', DAVI_CASA, { yaw: .5, boca: VIS.A }],
    ['Rosa frente', ROSA, {}], ['Rosa 3/4', ROSA, { yaw: .5 }], ['Rosa perfil', ROSA, { yaw: 1 }],
    ['de costas', DAVI_CASA, { costas: true }], ['gorro frente', DAVI_FRIO, {}], ['gorro 3/4', DAVI_FRIO, { yaw: .5 }],
  ];
  L.forEach(([r, C, o], i) => cel(180 + (i % 3) * 360, 190 + Math.floor(i / 3) * 270, r, C, o));
  const E2 = ['curioso', 'tristeza', 'desespero', 'alegria', 'determinado', 'alivio'];
  E2.forEach((e, i) => cel(120 + i * 168, 1640, e, DAVI_CASA, { yaw: i % 2 ? .5 : 0 }, EXP[e] || EXP.neutro));
}
window.STUDIO = { renderAt, duration: () => 1 };
