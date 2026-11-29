// Demo das cenas científicas do piloto (Claude): marés → forças → inclinação, com direção C8.1 nos dois formatos.
window.STUDIO = { width: W, height: H, duration: () => 12, renderAt(T) {
  T = cl(T, 0, 12); X = G0; camSet({}); posReset(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = CIEN.fundo; X.fillRect(0, 0, W, H);
  if (T < 4) { tomadasC81(T, 0, 4, [{ t: 0, tipo: 'geral', alvo: W > H ? { x: -300, y: -330, largura: 2000, altura: 900 } : { x: -560, y: -300, largura: 1050, altura: 900 } }], { ambiente: 'rua' }); cenaMares(T, { semLua: sm(inv(1.5, 3.5, T)), periodo: 3 }) }
  else if (T < 8) { tomadasC81(T, 4, 8, [{ t: 4, tipo: 'geral', alvo: { x: -50, y: -300, largura: 1150, altura: 900 } }]); forcaMares(T, { t0: 4.1, semLua: sm(inv(5.8, 6.8, T)) }) }
  else { tomadasC81(T, 8, 12, [{ t: 8, tipo: 'medio', alvo: { x: -150, y: 0, largura: 1300, altura: 900 } }]); cenaInclinacao(T, { semLua: sm(inv(9.5, 10.5, T)) }) }
  POS.bloom = .06; POS.vinheta = .14; POS.grao = .01; posProcessar(T);
  X = G0; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); txt('ILLUSTRATION · NOT TO SCALE', W / 2, SEGURA.y0 + 30, Math.min(W, H) * .025, '#D5E5F5', { font: 'Inter,sans-serif', weight: '600' }); X.restore();
} };
