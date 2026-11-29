// ===== Câmera narrativa 2.5D =====
// Cada camada tem profundidade p (0 = horizonte, 1 = plano do personagem, >1 = primeiro plano).
// A câmera tem posição (x,y), zoom z, rotação r, foco f (profundidade nítida) e abertura (quanto desfoca).
// Dolly: camadas próximas crescem mais que as distantes (z^p) -> perspectiva real, não só zoom.
const CAM = { x: 0, y: 0, z: 1, r: 0, f: 1, ab: 0, shk: [0, 0], trauma: 0 };
function camSet(c) { Object.assign(CAM, { x: 0, y: 0, z: 1, r: 0, f: 1, ab: 0, trauma: 0 }, c); CAM.shk = [0, 0] }
// tremor por "trauma" (impactos justificados): amplitude cai com o tempo
function camShake(T, impactos, forca = 1) {
  let tr = 0; for (const [t0, a, dec = 2.2] of impactos) { const d = T - t0; if (d >= 0) tr += a * Math.exp(-dec * d) }
  tr = cl(tr * forca, 0, 1.2); const k = tr * tr;
  CAM.shk = [noise1(T * 31 + 5) * 46 * k, noise1(T * 29 + 91) * 40 * k]; CAM.r += noise1(T * 23 + 13) * .022 * k; CAM.trauma = tr;
}
function camLayer(p) {
  const s = Math.pow(CAM.z, p);
  X.setTransform(1, 0, 0, 1, 0, 0); X.translate(W / 2 + CAM.shk[0] * Math.min(p, 1.5), H / 2 + CAM.shk[1] * Math.min(p, 1.5));
  X.rotate(CAM.r * Math.min(1, p)); X.scale(s, s); X.translate(-CAM.x * p, -CAM.y * p);
}
// desfoque por profundidade: desenha a camada numa tela reduzida e amplia (barato e suave)
const DOF = [tela(W / 4, H / 4), tela(W / 4, H / 4), tela(W, H)];
function camada(p, fn, extraBlur = 0) {
  const b = Math.abs(p - CAM.f) * CAM.ab + extraBlur;
  if (b < 1.2) { camLayer(p); fn(); X.setTransform(1, 0, 0, 1, 0, 0); return }
  const full = DOF[2], fc = full.getContext('2d'); fc.setTransform(1, 0, 0, 1, 0, 0); fc.clearRect(0, 0, W, H);
  noCtx(fc, () => { camLayer(p); fn() });
  const sc = b > 10 ? 4 : 2, small = DOF[sc === 4 ? 0 : 1], w = W / sc, h = H / sc;
  if (small.width !== w) { small.width = w; small.height = h }
  const sx = small.getContext('2d'); sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, w, h); sx.filter = `blur(${(b / sc).toFixed(2)}px)`; sx.drawImage(full, 0, 0, w, h); sx.filter = 'none';
  X.setTransform(1, 0, 0, 1, 0, 0); X.imageSmoothingEnabled = true; X.imageSmoothingQuality = 'high'; X.drawImage(small, 0, 0, W, H);
}
// ponto do mundo (na profundidade p) -> tela
function camTela(x, y, p = 1) { const s = Math.pow(CAM.z, p), c = Math.cos(CAM.r * Math.min(1, p)), n = Math.sin(CAM.r * Math.min(1, p)); const dx = (x - CAM.x * p) * s, dy = (y - CAM.y * p) * s; return [W / 2 + CAM.shk[0] * Math.min(p, 1.5) + dx * c - dy * n, H / 2 + CAM.shk[1] * Math.min(p, 1.5) + dx * n + dy * c] }

// ---------- transições ----------
// devolve {a: peso do plano que sai, tipo} ; o roteiro de planos decide quando misturar
const TRANS = {
  corte: () => null,
  fusao: k => ({ alpha: k }),
  chicote: k => ({ alpha: sm(inv(.35, .65, k)), blurX: Math.sin(PI * k) * 60 }),   // whip-pan
  flash: k => ({ alpha: k < .5 ? 0 : 1, flash: Math.sin(PI * k) }),
  preto: k => ({ alpha: k < .5 ? 0 : 1, preto: Math.sin(PI * k) })
};
