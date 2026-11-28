// Folha de movimentos: cada linha é uma ação em quadros sucessivos (tira de filme)
function chao(y) { X.fillStyle = '#d8cfc0'; X.fillRect(0, y, W, 6) }
function tira(y, n, f) { for (let i = 0; i < n; i++) { X.save(); X.translate(70 + i * (W - 100) / n, y); X.scale(.24, .24); f(i / (n - 1)); X.restore() } }
function renderAt(T) { X = G0; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f3efe8'; X.fillRect(0, 0, W, H); REG.corpo = [];
  const rot = (y, s) => txt(s, 20, y - 150, 22, '#3a2f4a', { align: 'left', font: 'Inter,sans-serif', weight: '800' });
  // 1 acordar e levantar da cama
  rot(250, 'acordar e levantar (0–6,4 s)'); chao(250); tira(250, 9, k => { const t = k * 6.4; rr(-460, -170, 520, 170, 16, '#7a5a3a', 0); rr(-460, -190, 520, 30, 12, '#f4f1ea', 0); const p = acordarLevantar(t); pessoa(DAVI, { x: 0, y: 0, s: 1, yaw: .85, dir: 1, t, ...p, ex: EXP[p.ex] || EXP.neutro }) });
  // 2 andar
  rot(520, 'andar (pé de apoio fixo)'); chao(520); tira(520, 9, k => { const p = andarFisico(k * .9, 0, 260); X.translate(-p.x, 0); line(-200, 8, 600, 8, 2, '#999'); pessoa(DAVI, { y: 0, s: 1, t: k, ...p }) });
  // 3 correr
  rot(790, 'correr (fase aérea)'); chao(790); tira(790, 9, k => { const p = correrFisico(k * .55, 0, 700); X.translate(-p.x, 0); pessoa(DAVI, { y: 0, s: 1, t: k, ...p }) });
  // 4 sentar e levantar de uma cadeira
  rot(1060, 'levantar da cadeira'); chao(1060); tira(1060, 9, k => { rr(-70, -170, 140, 22, 6, '#8a5a3a', 0); rr(-60, -160, 14, 160, 4, '#6b4a32', 0); rr(46, -160, 14, 160, 4, '#6b4a32', 0); rr(-70, -420, 22, 260, 6, '#8a5a3a', 0); pessoa(DAVI, { x: 0, y: 0, s: 1, yaw: .85, t: k, ...levantar(k, { assento: 170 }) }) });
  // 5 pegar objeto do chão
  rot(1330, 'pegar objeto do chão'); chao(1330); tira(1330, 9, k => { const p = pegarObjeto(k, { obj: [150, -20] }); pessoa(DAVI, { x: 0, y: 0, s: 1, yaw: .85, t: k, ...p, item: [p.segurando ? () => { rr(-24, -10, 48, 40, 6, '#c8a06a', 3) } : null, null] }); if (!p.segurando) rr(126, -40, 48, 40, 6, '#c8a06a', 3) });
  // 6 abrir porta
  rot(1600, 'abrir porta'); chao(1600); tira(1600, 9, k => { const p = abrirPorta(k, { macaneta: [210, -330], dobradica: 40, largura: 200 }); porta(40, 0, 200, 620, p.angPorta); pessoa(DAVI, { x: 0, y: 0, s: 1, yaw: .85, t: k, ...p }) });
  // 7 subir escada
  rot(1880, 'subir escada'); chao(1880); tira(1880, 9, k => { escada(0, 0, 110, 70, 7); const p = subirEscada(k * 3.6, { x0: 0 }); pessoa(DAVI, { y: 0, s: 1, t: k, ...p }) });
}
window.STUDIO = { renderAt, duration: () => 1 };
