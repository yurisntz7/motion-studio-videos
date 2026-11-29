// Demo (Claude): poças de maré (cheias → rasas) e recife à noite (com luar e desova → sem luar).
window.STUDIO = { width: W, height: H, duration: () => 12, renderAt(T) {
  T = cl(T, 0, 12); X = G0; camSet({}); posReset(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (T < 6) { tomadasC81(T, 0, 6, [{ t: 0, tipo: 'medio', alvo: { x: -100, y: 200, largura: 1100, altura: 700 } }]); pocasMare(T, { nivel: 1 - sm(inv(2, 4.5, T)) * .85 }) }
  else { tomadasC81(T, 6, 12, [{ t: 6, tipo: 'geral', alvo: { x: 0, y: -250, largura: 1500, altura: 700 } }]); recifeNoite(T, { lua: 1 - sm(inv(9, 11, T)), desova: sm(inv(6.3, 7.5, T)) }) }
  POS.bloom = .08; POS.vinheta = .2; POS.grao = .015; posProcessar(T);
} };
