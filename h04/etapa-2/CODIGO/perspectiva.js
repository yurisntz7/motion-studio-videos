// ===== Perspectiva de um ponto para cenários 2.5D (contrato para a C7) =====
// Mundo do plano: x para a direita, y para baixo (o chão é y = 0; alturas são negativas), z = profundidade
// a partir do plano da frente (z = 0 é a "parede de vidro" da câmera; z positivo entra na cena).
// persp(x, y, z) devolve o ponto 2D no MESMO referencial em que o resto do plano é desenhado (o da camada),
// então móveis em perspectiva convivem com personagens e objetos atuais sem conversão.
//
// PERSP é definido por plano com perspDef({ hz, fx, d }):
//   hz = altura da linha do horizonte (y no mundo; ex.: -560 ≈ altura dos olhos de um adulto em pé)
//   fx = x do ponto de fuga (normalmente o centro do enquadramento do plano)
//   d  = distância da câmera ao plano z = 0 (maior = perspectiva mais suave). Padrão 1600.
const PERSP = { hz: -560, fx: 0, d: 1600 };
function perspDef(o = {}) { PERSP.hz = o.hz ?? -560; PERSP.fx = o.fx ?? 0; PERSP.d = o.d ?? 1600; return PERSP }
// escala aparente de algo na profundidade z (1 no plano da frente)
function perspEsc(z) { return PERSP.d / (PERSP.d + Math.max(-PERSP.d * .8, z)) }
function persp(x, y, z = 0) { const k = perspEsc(z); return [PERSP.fx + (x - PERSP.fx) * k, PERSP.hz + (y - PERSP.hz) * k] }
// polígono a partir de pontos 3D [[x,y,z], ...]
function poliPersp(pts, cor, lw = 4) { poly(pts.map(p => persp(p[0], p[1], p[2])), cor, lw) }
// Caixa (móvel) com frente, tampo e lateral visíveis conforme o ponto de fuga.
// x, z = canto frontal-esquerdo no chão; w = largura (x), h = altura (para cima, positivo), p = profundidade (z).
// cores = { frente, tampo, lado } (padrões derivados de cores.frente). Desenha na ordem correta (fundo → frente).
function caixaPersp(x, z, w, h, p, cores = {}, lw = 4) {
  const f = cores.frente || '#6b4a32', t = cores.tampo || shade(f, .18), l = cores.lado || shade(f, -.2);
  const A = [x, 0, z], B = [x + w, 0, z], C_ = [x + w, -h, z], D = [x, -h, z];
  const A2 = [x, 0, z + p], B2 = [x + w, 0, z + p], C2 = [x + w, -h, z + p], D2 = [x, -h, z + p];
  const topoVisivel = -h > PERSP.hz;                 // o tampo aparece se estiver abaixo do horizonte
  if (x + w < PERSP.fx) poliPersp([B, B2, C2, C_], l, lw);      // lateral direita visível (móvel à esquerda do ponto de fuga)
  if (x > PERSP.fx) poliPersp([A, A2, D2, D], l, lw);           // lateral esquerda visível (móvel à direita)
  if (topoVisivel) poliPersp([D, C_, C2, D2], t, lw); else poliPersp([A, B, B2, A2], shade(f, -.35), lw);
  poliPersp([A, B, C_, D], f, lw);
}
// sombra de contato no chão sob um retângulo (x, z, w, p)
function sombraPersp(x, z, w, p, a = .22) { X.save(); X.globalAlpha *= a; poliPersp([[x - 10, 0, z - 6], [x + w + 10, 0, z - 6], [x + w + 10, 0, z + p + 10], [x - 10, 0, z + p + 10]], '#000', 0); X.restore() }
// linha do chão (rodapé) da parede do fundo em z = zFundo, para conferir a perspectiva
function rodapePersp(x0, x1, zFundo, cor = '#4a3f5e') { const a = persp(x0, 0, zFundo), b = persp(x1, 0, zFundo); line(a[0], a[1], b[0], b[1], 6, cor) }
// onde desenhar um personagem/objeto que está no chão na profundidade z: devolve [x2d, y2d, escala]
// uso: const [px, py, k] = posPersp(x, z); pessoa(C, { x: px, y: py, s: k, ... })
function posPersp(x, z) { const [px, py] = persp(x, 0, z); return [px, py, perspEsc(z)] }
