// Demo das texturas reais da NASA (Claude): Terra (Blue Marble NG, com nuvens procedurais) e Lua (CGI Moon Kit).
// Montar com: python motor3/montar.py testes/nasa_demo.js <tempos> saida.html --texturas <pasta da branch recursos> [--formato 1920x1080]
window.STUDIO = { width: W, height: H, duration: () => 12, renderAt(T) {
  T = cl(T, 0, 12); X = G0; camSet({}); posReset();
  const S = Math.min(W, H), R = S * (H > W ? .40 : .36);
  CAM.z = kf(T, [[0, 1], [12, 1.12, 'inOut']]); CAM.x = 0; CAM.y = 0; CAM.f = 1; CAM.ab = 0;
  if (T < 7) C111.drawWorld({ time: T, seed: 37, light: [-.7, -.35, .62], objects: [
      { type: 'earth', x: 0, y: 0, p: 1, radius: R, texturaId: 'terra_bmng_jan', rotation: -.02, rotationSpeed: .012 },
      { type: 'moon', x: R * 1.35, y: -R * 1.05, p: .85, radius: R * .27, texturaId: 'lua_cgimoonkit_2k', clouds: false, rotationSpeed: 0 }] });
  else C111.drawWorld({ time: T, seed: 37, light: [-.8, -.2, .55], objects: [{ type: 'moon', x: 0, y: 0, p: 1, radius: R * 1.05, texturaId: 'lua_cgimoonkit_2k', clouds: false, rotation: .0, rotationSpeed: .004 }] });
  POS.bloom = .06; POS.vinheta = .14; POS.grao = .01; posProcessar(T);
  X = G0; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); txt('Imagery: NASA Earth Observatory (Blue Marble NG) · NASA SVS (CGI Moon Kit)', W / 2, SEGURA.y1 - 30, S * .02, '#C1D3E8', { font: 'Inter,sans-serif', weight: '500' }); X.restore();
} };
