// Demo do oceano/litoral cinematográfico (Claude): dia → pôr do sol → noite com Lua → noite sem Lua, maré oscilando.
window.STUDIO = { width: W, height: H, duration: () => 12, renderAt(T) {
  T = cl(T, 0, 12); X = G0; camSet({}); posReset(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  const luz = ['dia', 'por_do_sol', 'noite_lua', 'noite_sem_lua'][Math.min(3, Math.floor(T / 3))];
  tomadasC81(T, 0, 12, [{ t: 0, tipo: 'geral', alvo: { x: 150, y: -420, largura: 2000, altura: 900 } }, { t: 6, tipo: 'geral', alvo: { x: 300, y: -500, largura: 1900, altura: 1000 } }], { ambiente: 'praca' });
  oceanoLitoral(T, { luz, mare: Math.sin(T * .9), astroX: 420 });
  POS.bloom = luz.startsWith('noite') ? .12 : .08; POS.vinheta = .2; POS.grao = .015; posProcessar(T);
} };
