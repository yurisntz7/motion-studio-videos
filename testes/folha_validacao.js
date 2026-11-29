// Folha de validação do personagem: rosto em 3 vistas x 3 expressões + 4 poses (deitado, sentado, celular, chinelos)
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H);
  txt('Folha de validação · Davi', W / 2, 50, 40, '#2b2240');
  const vistas = [['frente', 0], ['três quartos', .5], ['perfil', 1]], exps = [['neutro', 'neutro'], ['surpresa', 'surpresa'], ['choque', 'susto']];
  vistas.forEach(([nv, yaw], i) => exps.forEach(([ne, ek], j) => { const cx = 190 + i * 350, cy = 250 + j * 330;
    X.save(); X.translate(cx, cy); X.scale(1.05, 1.05); cabeca(DAVI_CASA, { yaw, dir: 1, piscar: 0, olhar: [0, 0] }, EXP[ek] || EXP.neutro, 1); X.restore();
    txt(nv + ' · ' + ne, cx, cy + 118, 22, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) }));
  const poses = [['deitado', .3], ['sentado', 4.2], ['segurando o celular', 4.2], ['colocando os chinelos', 3.75]];
  poses.forEach(([nome, t], i) => { const cx = 20 + (i % 2) * 530, cy = 1260 + Math.floor(i / 2) * 330; X.save(); X.translate(cx + 340, cy + 200); X.scale(.42, .42);
    X.fillStyle = '#d8cfc0'; X.fillRect(-800, 0, 1600, 10); camaV2(0, 0, {}); criadoMudo(330, 0);
    const p = acordarLevantar(t), cel = nome.startsWith('segurando');
    if (cel) { p.maosMundo = [[104, -232], p.maosMundo ? p.maosMundo[1] : null] }
    if (nome.startsWith('colocando')) chinelosChao(150, 0, DAVI_CASA.sapato);
    pessoa({ ...DAVI_CASA, calcado: t < 3.8 ? 'descalco' : 'chinelo' }, { x: 0, y: 0, s: 1, yaw: t < 2.9 ? .85 : .5, dir: 1, t, ...p, ex: cel ? EXP.surpresa : (EXP[p.ex] || EXP.neutro), piscar: p.piscar || 0,
      cotovelo: cel ? [[-.2, 1], null] : undefined, formaMaos: cel ? ['celular', 'aberta'] : p.formaMaos, item: [cel ? () => celularNaMao(-1.1, true, DAVI_CASA.pele) : null, null], olhar: cel ? [.35, .6] : [0, 0] });
    if (t < 2.9) { travesseiroFrente(0, 0, 1); cobertor(0, 0, 1, {}) }
    X.restore(); txt(nome, cx + 260, cy + 240, 24, '#3a2f4a', { font: 'Inter,sans-serif', weight: '800' }) });
}
window.STUDIO = { renderAt, duration: () => 1 };
