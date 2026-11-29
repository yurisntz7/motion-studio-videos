// ===== Ações corporais com física (válidas para todos os episódios) =====
// Cada função devolve opções para pessoa(): pelve (deslocamento do quadril em relação ao quadril em pé),
// pes (no referencial do chão), inclTronco, maos/maosMundo, formaMaos, estado e apoios.
// Regras físicas aplicadas:
//  - pé de apoio não desliza (andar/correr: fase pela distância percorrida);
//  - o quadril é sustentado pela perna de apoio (pêndulo invertido), sem "boiar";
//  - para levantar, o tronco inclina até o centro de massa ficar sobre os pés ANTES de o quadril subir,
//    com as mãos empurrando os joelhos/colchão; para sentar, o quadril desce controlado até o assento;
//  - mãos que empurram, seguram ou puxam ficam presas no ponto do mundo (maosMundo).
const PASSO = 70;
const quadrilEm = y => y - CORPO.quad;                      // deslocamento vertical do quadril para ficar na altura y
function bobPendulo(d) { return LEG - Math.sqrt(Math.max(LEG * LEG - d * d, 0)) }

// ---------- andar / correr ----------
function andarFisico(t, x0, vel, o = {}) {
  const passo = o.passo || PASSO, dist = Math.abs(vel * t), ph = dist / (4 * passo), g = cicloAndar(ph, passo);
  const apoio = g.feet.reduce((a, f) => f[1] > a[1] ? f : a, g.feet[0]);
  return { x: x0 + vel * t, dir: Math.sign(vel) || 1, pes: g.feet, maos: g.hands, bob: bobPendulo(Math.abs(apoio[0])), inclina: .03, estado: 'andando', yaw: o.yaw ?? .85 };
}
function correrFisico(t, x0, vel) {
  const ph = Math.abs(vel * t) / 420, g = cicloCorrer(ph), noAr = g.feet.every(f => f[1] < -4);
  return { x: x0 + vel * t, dir: Math.sign(vel) || 1, pes: g.feet, maos: g.hands, bob: g.bob, inclina: .14, estado: noAr ? 'correndo' : 'andando', yaw: .85, formaMaos: ['punho', 'punho'] };
}

// ---------- sentar / levantar de um assento (cadeira, banco, beira da cama) ----------
// cfg.assento: altura da superfície do assento acima do piso; cfg.pesX: pés à frente do quadril sentado.
// Ao final de levantar(), o personagem está em pé com o quadril em x = pesX - 10 (relativo à origem).
function levantar(k, cfg = {}) {
  const h = cfg.assento ?? 170, px = cfg.pesX ?? 150, yS = quadrilEm(-h - 12);
  const pes = [[px + 10, 0], [px - 22, 0]], joelho = [px - 8, -h - 6];
  let lean = 0, pelve = [0, yS], maosMundo = [null, null], formas = ['relaxada', 'relaxada'], estado = 'sentado';
  if (k <= 0) { maosMundo = [[60, -h - 4], [20, -h - 4]]; formas = ['aberta', 'aberta'] }
  else if (k < .32) {                                         // inclina o tronco, mãos vão aos joelhos
    const u = E.inOut(k / .32); lean = lerp(0, .66, u); pelve = [lerp(0, 22, u), yS];
    maosMundo = [[lerp(60, joelho[0], u), lerp(-h - 4, joelho[1] - 8, u)], [lerp(20, joelho[0] - 26, u), lerp(-h - 4, joelho[1] - 8, u)]]; formas = ['aberta', 'aberta'];
  } else if (k < .82) {                                       // empurra: quadril sobe e avança sobre os pés
    const u = (k - .32) / .5, ux = E.out(u), uy = E.inOut(u); lean = lerp(.66, .1, E.inOut(u)); estado = 'levantando';
    pelve = [lerp(22, px - 10, ux), lerp(yS, 0, uy)];
    if (u < .5) { const hy = lerp(joelho[1] - 8, joelho[1] - 60, u * 2); maosMundo = [[joelho[0], hy], [joelho[0] - 26, hy]]; formas = ['aberta', 'aberta'] }
  } else {                                                    // assenta o peso e endireita
    const u = (k - .82) / .18; lean = .1 * (1 - E.out(u)) - Math.sin(u * PI) * .025; pelve = [px - 10, Math.sin(u * PI) * 4]; estado = k >= 1 ? 'em_pe' : 'levantando';
  }
  return { pelve, pes, inclTronco: lean, maosMundo, formaMaos: formas, estado, apoios: { assento: -h } };
}
function sentar(k, cfg = {}) { const p = levantar(1 - k, cfg); p.estado = k >= 1 ? 'sentado' : (k <= 0 ? 'em_pe' : 'levantando'); return p }

// ---------- acordar e sair da cama ----------
// Origem no piso, ao lado da cama; o colchão ocupa x < 60 na altura h. Etapas (s):
// dormindo 0–.9 · desperta e se espreguiça .9–1.7 · senta com apoio da mão 1.7–2.9 · gira as pernas para fora
// 2.9–3.9 · pés no chão 3.9–4.4 · levanta (fases de levantar) 4.4–6.0 · equilíbrio 6.0–6.4
const ETAPAS_CAMA = { dormir: 0, desperta: .9, sentaIni: 1.7, giraIni: 2.9, pesChao: 3.9, levantaIni: 4.4, levantaFim: 6.0, fim: 6.4 };
function acordarLevantar(t, cfg = {}) {
  const h = cfg.colchao ?? (typeof CAMA_TOPO !== 'undefined' ? CAMA_TOPO : 170), E_ = ETAPAS_CAMA, yL = quadrilEm(-h - 30), yS = quadrilEm(-h - 10), xL = cfg.xDeitado ?? -330;
  const deitPes = [[xL + 300, -h - 8], [xL + 290, -h - 2]], pernasFora = [[150, 0], [118, 0]];
  const sono = cl(1 - (t - E_.desperta) / .3);
  if (t < E_.sentaIni) {                                       // deitado de costas sobre o colchão; desperta e se espreguiça
    const est = inv(E_.desperta + .2, E_.desperta + .55, t) * (1 - inv(E_.sentaIni - .3, E_.sentaIni, t));
    const resp = Math.sin(t * 2.1) * (1 - est), reage = Math.exp(-((((t % 2.6) - .4) / .25) ** 2)) * (t < E_.desperta ? 1 : 0); // respira; se mexe com a vibração
    return { pelve: [xL, yL + resp * 3], pes: deitPes, inclTronco: -1.52 + est * .05 + resp * .012 + reage * .03, estado: 'deitado', apoios: { cama: -h }, afunda: [[xL, 1], [xL - 150, .5]], cabecaX: xL - 260,
      // dormindo: braços ao longo do corpo, mãos apoiadas no colchão (antes as mãos no referencial do tronco
      // deitado faziam o cotovelo apontar para cima e o braço parecia levantado)
      // ao despertar ele se espreguiça com os braços AO LONGO do corpo (antes os braços subiam e cobriam o rosto)
      maosMundo: [[xL + 60 + 30 * est, -h - 14 - 26 * est], [xL - 30 + 20 * est, -h - 8 - 18 * est]],
      formaMaos: est > .5 ? ['aberta', 'aberta'] : ['relaxada', 'relaxada'], piscar: sono, incCab: -.12 * (1 - est) + reage * .06 + Math.sin(t * .9) * .015, ex: est > .3 ? 'alivio' : 'neutro' };
  }
  if (t < E_.giraIni) {                                        // abdominal: o tronco sobe; a mão de trás empurra o colchão
    const u = E.inOut((t - E_.sentaIni) / (E_.giraIni - E_.sentaIni)), push = Math.sin(Math.min(1, u * 1.2) * PI);
    return { pelve: [xL, lerp(yL, yS, u)], pes: deitPes, inclTronco: lerp(-1.52, -.05, u), estado: 'sentado', apoios: { cama: -h }, afunda: [[xL, 1], [xL - 150, .4 * push]],
      // as duas mãos no colchão (no referencial do mundo): a de trás empurra; a da frente apoia ao lado do quadril
      maosMundo: [[xL + 95, -h - 8 - push * 10], [xL + lerp(-150, -60, u), -h - 6]], formaMaos: ['aberta', 'aberta'], ex: 'neutro' };
  }
  if (t < E_.pesChao) {                                        // desliza até a beira com as mãos apoiadas e passa as pernas para fora
    const u = E.inOut((t - E_.giraIni) / (E_.pesChao - E_.giraIni)), px = lerp(xL, 0, u);
    const pes = deitPes.map((p, i) => { const q = pernasFora[i]; const arco = Math.sin(u * PI) * 30; return [lerp(p[0], q[0], u), lerp(p[1], q[1], E.in(u)) - arco] });
    return { pelve: [px, yS], pes, inclTronco: lerp(-.05, .08, u), estado: 'sentado', apoios: { cama: -h }, afunda: [[px, 1], [px + 50, .4], [px - 50, .4]], maosMundo: [[px + 50, -h - 4], [px - 50, -h - 4]], formaMaos: ['aberta', 'aberta'], ex: 'neutro' };
  }
  if (t < E_.levantaIni) return { pelve: [0, yS + Math.sin(t * 2.1) * 2], pes: pernasFora, inclTronco: .06 + Math.sin(t * 2.1) * .01, estado: 'sentado', apoios: { cama: -h }, afunda: [[0, 1]], maosMundo: [[50, -h - 4], [-50, -h - 4]], formaMaos: ['aberta', 'aberta'], ex: 'neutro' };
  const k = cl((t - E_.levantaIni) / (E_.fim - E_.levantaIni));
  const p = levantar(k, { assento: h, pesX: 150 }); p.pes = pernasFora; p.apoios = { cama: -h }; p.afunda = [[0, Math.max(0, 1 - k * 2)]];
  return p;
}

// ---------- pegar objeto (agacha com joelhos, alcança, levanta segurando) ----------
// cfg.obj: [x, y] do objeto no referencial do chão (y negativo = acima do piso)
function pegarObjeto(k, cfg) {
  const [ox, oy] = cfg.obj, pes = [[34, 0], [-52, 0]];
  const hipNec = cl(oy - 118, CORPO.quad, -120), desce = hipNec - CORPO.quad, lean = cl((desce / 180) * .55 + .15, .1, .7);
  let u, segurando = false, maosMundo = [null, null];
  if (k < .45) { u = E.inOut(k / .45); maosMundo = [[lerp(70, ox, u), lerp(-210, oy, u)], null] }
  else if (k < .55) { u = 1; maosMundo = [[ox, oy], null]; segurando = k > .5 }
  else { u = 1 - E.inOut((k - .55) / .45); segurando = true; maosMundo = [[lerp(70, ox, u), lerp(-330, oy, u)], null] }
  return { pelve: [lerp(0, -40, u), desce * u], pes, inclTronco: lean * u, maosMundo, formaMaos: [segurando ? 'segura' : (u > .8 ? 'aberta' : 'relaxada'), 'relaxada'], estado: u > .1 ? 'agachado' : 'em_pe', segurando };
}

// ---------- abrir porta (alcança a maçaneta, gira, puxa; a porta gira na dobradiça) ----------
// cfg: {macaneta: [x,y], dobradica: x, largura}. Devolve também angPorta (0 fechada .. 1.25 aberta).
function abrirPorta(k, cfg) {
  const [mx, my] = cfg.macaneta, dob = cfg.dobradica, larg = cfg.largura || 180;
  let ang = 0, hand;
  if (k < .3) { const u = E.inOut(k / .3); hand = [lerp(70, mx, u), lerp(-210, my, u)] }
  else if (k < .45) hand = [mx, my + Math.sin((k - .3) / .15 * PI) * 6];
  else { const u = E.inOut((k - .45) / .55); ang = u * 1.25; hand = [dob + (mx - dob) * Math.cos(ang), my] }
  const puxa = k > .45 ? Math.sin(cl((k - .45) / .55) * PI) * .1 : 0;
  return { pes: [[30 - puxa * 120, 0], [-40 - puxa * 160, 0]], pelve: [-puxa * 120, 0], inclTronco: -puxa, maosMundo: [k < .95 ? hand : null, null], formaMaos: [k > .25 && k < .95 ? 'segura' : 'aberta', 'relaxada'], estado: 'em_pe', angPorta: ang };
}
function porta(x, y, larg, alt, ang, cor = '#7b4a2e') { // vista de frente: a folha encurta pelo cosseno do ângulo
  const w = larg * Math.cos(ang), lado = Math.sin(ang);
  rr(x - 10, y - alt - 10, larg + 20, alt + 10, 4, '#f4efe6', 5); rr(x, y - alt, larg, alt, 2, '#2a2236', 0);
  X.save(); X.translate(x, y); X.beginPath(); X.moveTo(0, 0); X.lineTo(w, -lado * 18); X.lineTo(w, -alt - lado * 30); X.lineTo(0, -alt); X.closePath(); fs(cor, 5);
  ci(w - 20 * Math.sign(w || 1), -alt * .48, 7, '#f2c230', 3); X.restore();
}

// ---------- subir escada (pé em cada degrau, quadril sobe com a perna de apoio) ----------
// cfg: {x0, L (profundidade do degrau), A (altura), n}; t em segundos; vel em degraus por segundo
function subirEscada(t, cfg) {
  const L = cfg.L || 110, A = cfg.A || 70, n = cfg.n || 8, vel = cfg.vel || 1.6, prog = cl(t * vel, 0, n - 1), i = Math.floor(prog), u = prog - i;
  const topo = j => -A * cl(j, 0, n), xd = j => L * j + L * .5;
  // pé de apoio no degrau i (fixo), pé livre vai do degrau i-1 ao i+1 com elevação do joelho
  const fA = [xd(i), topo(i)], ini = [xd(i - 1), topo(i - 1)], fim = [xd(i + 1), topo(i + 1)], su = E.inOut(u);
  const fL = [lerp(ini[0], fim[0], su), lerp(ini[1], fim[1], su) - Math.sin(u * PI) * (A + 50)];
  const hipX = lerp(xd(i), xd(i + 1), E.inOut(u)) - 20, hipY = lerp(topo(i), topo(i + 1), E.inOut(cl((u - .35) / .65))) + CORPO.quad;
  const ox = hipX, pes = (i % 2 ? [fA, fL] : [fL, fA]).map(([x, y]) => [x - ox, y]);
  return { x: (cfg.x0 || 0) + ox, pelve: [0, hipY - CORPO.quad], pes, inclTronco: .12, estado: 'subindo', yaw: .85, maos: [[50, -230 + Math.sin(u * PI) * 20], [-40, -220]] };
}
function escada(x0, y0, L, A, n, cor = '#c9b49a') { for (let j = 0; j < n; j++) { rr(x0 + j * L, y0 - A * (j + 1), L * (n - j) + 4, A, 2, j % 2 ? cor : shade(cor, -.06), 4) } }

// caminho de mão em arco passando por pontos (ex.: repouso → objeto → frente do peito), sem cruzar o rosto
function caminhoMao(k, pts) { const n = pts.length - 1, u = cl(k) * n, i = Math.min(n - 1, Math.floor(u)), f = E.inOut(u - i);
  return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f) - Math.sin(f * PI) * 30] }
