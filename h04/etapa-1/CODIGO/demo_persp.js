// Demonstração do contrato persp(): quarto com rodapé, cama, criado-mudo e escrivaninha como caixas + Davi na mesma cena
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#3b3550'; X.fillRect(0, 0, W, H);
  X.save(); X.translate(W / 2, 1450); X.scale(.62, .62);
  perspDef({ hz: -560, fx: 0, d: 1600 });
  // chão e parede do fundo (z = 900)
  const F = 900; poliPersp([[-1700, 0, 0], [1700, 0, 0], [1700, 0, F], [-1700, 0, F]], '#5a4636', 0); rodapePersp(-1700, 1700, F);
  poliPersp([[-1700, 0, F], [1700, 0, F], [1700, -1400, F], [-1700, -1400, F]], '#3b3550', 0);
  // horizonte e ponto de fuga (guias)
  X.setLineDash([12, 10]); line(-1700, PERSP.hz, 1700, PERSP.hz, 3, '#ffd23f'); X.setLineDash([]); ci(PERSP.fx, PERSP.hz, 10, '#ffd23f', 0);
  sombraPersp(-1100, 300, 800, 420); caixaPersp(-1100, 300, 800, 150, 420, { frente: '#6b4a32', tampo: '#efe9df' });
  sombraPersp(-180, 520, 180, 160); caixaPersp(-180, 520, 180, 230, 160, { frente: '#6b4a32' });
  sombraPersp(500, 600, 700, 260); caixaPersp(500, 600, 700, 330, 260, { frente: '#7a5a3a' });
  pessoa(DAVI_CASA, { x: 250, y: 0, s: 1, yaw: .3, t: 1, ex: EXP.curioso });
  X.restore();
  txt('persp(): horizonte (linha amarela) e ponto de fuga (círculo)', W / 2, 80, 30, '#ffffff');
}
window.STUDIO = { renderAt, duration: () => 1 };
