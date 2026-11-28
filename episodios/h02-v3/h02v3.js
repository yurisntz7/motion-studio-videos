// ===== h02 V3 — E se a Terra parasse de girar em um segundo? =====
// Reconstrução cinematográfica: acontecimentos físicos em vez de diagramas. Hipótese explícita na tela.
// Todos os planos são ancorados nas falas reais (LI/LF/PW) — nada é esticado.
const CH = { '1.670': '#e8622c', '465': '#e8622c', '1.600': '#d93a3a', '345': '#e8622c', 'som.': '#2f7fd0', 'leste,': '#e8622c', 'oeste,': '#e8622c', 'polos.': '#2f9a63', 'polos,': '#2f9a63', 'ano.': '#e8622c', 'hipótese:': '#7a3fb0', 'seguro.': '#2f9a63', 'cidade.': '#e8622c' };
prepararLegendas(TEMPOS, Object.fromEntries(Object.entries(CH).map(([k, v]) => [chaveDe(k), v])));
const FIM = TEMPOS.duracao;
const T_PARA = PW('parada', 2);                // instante em que o chão para ("para")
const fonDavi = id => LT(id).fonemas;

// ---------- rua de Manaus: cena reutilizável ----------
const PAL_MANHA = PALETAS.manha;
function palMix(a, b, k) { return { ceu: a.ceu.map((c, i) => mixc(c, b.ceu[i], k)) } }
function cenaRua(T, o = {}) {
  const pal = o.pal || PAL_MANHA, vento = o.vento || 0;
  desenhaCeu(pal, o.sol === false ? null : (o.sol || [820 - CAM.x * .02, 330 - CAM.y * .03, 70]));
  camada(.08, () => nuvens(T, 7, -1300, 700, 22 + vento * 900, 1.3, o.nuvemCor, o.nuvemSomb, o.nuvemA ?? .95));
  camada(.25, () => { const sk = horizonteManaus(); X.drawImage(sk, -1800, -820, 3600, 900) });
  camada(.62, () => { X.drawImage(predioMeio(), -2100, -1010) });
  camada(.55, () => { for (let i = 0; i < 6; i++) passaro(-600 + ((i * 260 + T * 90) % 1800), -900 + Math.sin(i) * 80 + Math.sin(T * 2 + i) * 10, .9, T * 14 + i) }, 0);
  camada(.92, () => {
    CASAS.forEach((c, i) => { const est = o.casas && o.casas[i]; if (!(est && est.oculta)) desenhaCasa(c, i, est) });
    if (o.telhados) o.telhados();
    for (const tx of [-1150, 520]) { const fl = (o.flex ? o.flex(tx) : 0); if (!(o.arvSolta && o.arvSolta[tx])) arvore(tx, 0, 1.15, fl, tx > 0 ? 1 : 0, T); }
    if (o.arvoreSolta) o.arvoreSolta();
  });
  camada(1, () => {
    calcada(-2600, 2600); if (o.objetos !== false) objetosRua(T);
    poste(-1250, 30, 1); poste(1300, 30, 1);
    fio(-1250, -580, 1300, -580, 90, vento, T, 1); fio(-1250, -560, 1300, -560, 110, vento, T, 2); fio(-3300, -580, -1250, -580, 70, vento, T, 3);
    if (o.p1) o.p1();
  });
  camada(1.08, () => { asfalto(-2800, 2800); if (o.rua) o.rua() });
  if (o.fg) camada(1.55, o.fg); else if (o.planta) camada(1.6, () => primeiroPlano(T, o.planta, vento));
}
// pedestres ao fundo (NPCs consistentes)
const NPCS = [NPC('Caio', '#8d5a3b', '#2a1d16', '#3a8fd8', '#2d2d3a'), NPC('Lia', '#e2b08a', '#6b3f22', '#e05a7a', '#3a3f6a', { coque: true }), NPC('Seu Zé', '#b98060', '#cfcfcf', '#f2f2f2', '#6b5a3a', { idosa: true })];

// ================= P1 — abertura congelada (cold open) =================
plano({ id: 'abertura', a: 0, b: LF('cena_abertura') + .55, desenha(T) {
  const k = T / 5; CAM.x = lerp(40, 140, E.sine(k)); CAM.y = lerp(-560, -600, k); CAM.z = lerp(1.0, 1.12, E.sine(k)); CAM.f = 1; CAM.ab = 12;
  cenaRua(T * .02 + 40, { pal: palMix(PAL_MANHA, PALETAS.tensao, .6), vento: .9, flex: () => .32,
    p1: () => { davVoando(.0, 60, -300, 0, true); objetosVoando(.2, 0) },
    fg: () => { for (let i = 0; i < 14; i++) { X.save(); X.translate(-500 + i * 110, -500 + hash(i) * 600); X.rotate(i); el(0, 0, 18, 8, '#3fa864', 3); X.restore() } } });
  POS.desat = .35; POS.tinta = [150, 190, 255, .07]; POS.vinheta = .5;
  interfacePausa(T, .55 * inv(.2, .8, T));
  rebobinar(T, inv(LF('cena_abertura') + .05, LF('cena_abertura') + .5, T));
} });
musica(0, LF('cena_abertura') + .5, 'suspense', .45);
cue(.05, 'drone_suspense', { dur: 4.6 }); cue(LF('cena_abertura') + .1, 'rebobinar');

// ================= P2 — Manaus, sábado de manhã =================
const P2a = LF('cena_abertura') + .55;
plano({ id: 'cidade', a: P2a, b: LI('cumprimento') - .25, trans: { tipo: 'flash', d: .35 }, desenha(T, tl) {
  const d = this.b - this.a, k = tl / d;
  CAM.x = kf(tl, [[0, -900], [d, -120, 'inOut']]); CAM.y = kf(tl, [[0, -1050], [2.2, -1050], [d, -330, 'inOut']]); CAM.z = kf(tl, [[0, .82], [d, 1.0, 'inOut']]); CAM.f = 1; CAM.ab = 5;
  const dv = davAndando(T, -760 + tl * 95);
  cenaRua(T, { vento: .08, flex: x => Math.sin(T * 1.3 + x) * .02,
    p1: () => { pedestre(NPCS[1], T, -1500 + tl * 60, 1, .78); pedestre(NPCS[2], T, 400 - tl * 40, -1, .8); dv() },
    rua: () => { onibus(-2200 + tl * 520, 330, .72, tl * 9); moto(1700 - tl * 600, 420, .78, '#e8484a', -tl * 14, T, NPCS[0]); carro(-1400 + tl * 380, 470, .95, '#e8484a', tl * 8) } });
  selo(T, PW('cidade', 6), this.b, 'MANAUS · 3° S');
  POS.raios = [820, 330, .35]; POS.tinta = PAL_MANHA.tinta;
} });
musica(P2a, LI('cumprimento'), 'manha', .4); cue(P2a, 'ambiente_cidade', { dur: LI('cumprimento') - P2a + 2 }); cue(P2a + .4, 'onibus_passa'); cue(P2a + 2.6, 'moto_passa'); cue(P2a + 1, 'passaros', { dur: 4 });
for (let t = P2a + .5; t < LI('cumprimento'); t += .53) cue(t, 'passo', { forca: .5 });

// ================= P3 — "Bom dia, dona Rosa!" =================
plano({ id: 'cumprimento', a: LI('cumprimento') - .25, b: LF('cumprimento') + .4, trans: { tipo: 'corte', d: 0 }, leg: { y: 1330, alt: 520 }, desenha(T, tl) {
  CAM.x = kf(tl, [[0, -190], [2.3, -160]]); CAM.y = -380; CAM.z = 1.32; CAM.f = 1; CAM.ab = 14;
  cenaRua(T, { vento: .08, planta: 1, flex: x => Math.sin(T * 1.3 + x) * .02,
    p1: () => {
      const tw = tl < .2 ? 0 : 1, onda = Math.sin(T * 12) * 22;
      pessoa(ROSA, { x: 170, y: 20, s: .92, yaw: .35, dir: -1, t: T, ex: expEm(tl, [[0, 'neutro'], [.9, 'alegria']]), piscar: piscada(T, 4),
        maos: [[tl > .9 ? 245 + onda : 46, tl > .9 ? -680 : -230], [-86, -203]], formaMaos: [tl > .9 ? 'aberta' : 'relaxada', 'relaxada'], item: [null, null] });
      pessoa(DAVI, { x: -470, y: 40, s: 1, yaw: .45, dir: 1, t: T, ex: expEm(tl, [[0, 'alegria']]), piscar: piscada(T, 1), boca: bocaFala(T, fonDavi('cumprimento')), yawCab: .35,
        maos: [[lerp(70, 250 + onda, tw), lerp(-230, -690, tw)], [-50, -392]], formaMaos: ['aberta', 'segura'], item: [null, () => copoAcai(.8)] });
    } });
  POS.raios = [820, 330, .3]; POS.tinta = PAL_MANHA.tinta;
} });
cue(LI('cumprimento') + 1.5, 'regador'); musica(LI('cumprimento') - .25, LF('cumprimento') + .4, 'manha', .35);

// ================= P4 — subindo até o espaço: a Terra girando =================
const P4a = LF('cumprimento') + .4, P4b = PW('rotacao', 6) - .1;
plano({ id: 'subida', a: P4a, b: P4b, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const d = this.b - this.a; CAM.x = -300; CAM.y = kf(tl, [[0, -360], [d, -2600, 'in']]); CAM.z = kf(tl, [[0, 1.2], [d, .7, 'in']]); CAM.ab = 4;
  cenaRua(T, { vento: .08, p1: () => { pessoa(DAVI, { x: -300, y: 40, s: 1, yaw: 0, t: T, ex: EXP.neutro, piscar: piscada(T, 1), olhar: [0, -.6], maos: [[44, -392], [-60, -250]], formaMaos: ['segura', 'relaxada'], item: [() => copoAcai(.7), null] }) } });
  linhasVelocidade(T, inv(d * .4, d, tl) * .6, 1);
  POS.flash = inv(d - .15, d, tl) * .8;
} });
plano({ id: 'terra_gira', a: P4b, b: LF('rotacao') + .2, trans: { tipo: 'fusao', d: .3 }, leg: { y: 1420, alt: 1420 }, desenha(T, tl) {
  estrelas(T, 240, 3, 40); const g = { x: 540 + Math.sin(tl * .6) * 30, y: 900, r: lerp(320, 430, E.sine(cl(tl / 5))), lon0: 30 - T * 22, lat0: 8 + Math.sin(tl * .5) * 4, sol: [-1, -.3], nuvemOff: T * 9 };
  planeta(g, T);
  // marcador discreto de Manaus e velocidade (pequeno, não domina a imagem)
  const p = gproj(-3.1, -60, g); if (p[2] > .15) { const sx = g.x + g.r * p[0], sy = g.y - g.r * p[1]; X.globalAlpha = cl(p[2] * 2); ci(sx, sy, 10, '#ff7a3d', 3); ci(sx, sy, 18 + Math.sin(T * 5) * 4, null, 3); X.globalAlpha = 1;
    if (T > PW('rotacao', 16) - .1) titulo(T, PW('rotacao', 16) - .1, this.b + .3, [[['1.670 km/h', '#ffb36b']]], sy - 90, 52) }
  POS.bloom = .35;
} });
musica(P4a, LF('rotacao') + .2, 'maravilha', .45); cue(P4a, 'subida', { dur: P4b - P4a }); cue(P4b, 'espaco', { dur: LF('rotacao') - P4b + .4 });

// ================= P5 — tudo gira junto (montagem por palavra) =================
const P5a = LF('rotacao') + .2;
plano({ id: 'tudo_gira', a: P5a, b: LF('tudo_gira') + .35, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  const w1 = PW('tudo_gira', 2) - .05, w2 = PW('tudo_gira', 5) - .05, w3 = PW('tudo_gira', 7) - .05, w4 = PW('tudo_gira', 11) - .05;
  if (T < w1) { CAM.x = -200 + tl * 60; CAM.y = -500; CAM.z = .9; cenaRua(T, { vento: .1, rua: () => { carro(-900 + tl * 500, 470, .95, '#3a8fd8', tl * 9); carro(900 - tl * 450, 330, .8, '#f2c230', -tl * 8) } }) }
  else if (T < w2) { const u = T - w1; CAM.x = -260 + u * 1700; CAM.y = 180; CAM.z = 1.55; CAM.f = 1.08; CAM.ab = 18;
    cenaRua(T, { vento: .1, rua: () => rastro(dt => carro(-200 + (u + dt) * 1700, 470, 1, '#e8484a', (u + dt) * 30), 4, .02) }) }
  else if (T < w3) { const u = T - w2; CAM.x = 520; CAM.y = -900 + u * 40; CAM.z = 1.5; CAM.f = .92; CAM.ab = 10;
    cenaRua(T, { vento: .35, flex: x => Math.sin(T * 2.2 + x) * .05 }) ; }
  else if (T < w4) { const u = T - w3; desenhaCeu(PAL_MANHA, [880, 300, 60]); CAM.x = -150 + u * 220; CAM.z = 1 + u * .06; CAM.y = 0; camada(.1, () => nuvens(T, 6, -900, 500, 30, 1.4));
    camada(.6, () => { X.drawImage(horizonteManaus(.15), -1800, -700, 3600, 900) });
    camada(1, () => { mar(T, -2000, 2000, 240, null, '#3b5560', '#1f2c33'); barco(-300 + u * 260, 250 + alturaMar(-300 + u * 260, T), 1.1, Math.sin(T * 2.5) * .06, '#f2c230'); for (let i = 0; i < 5; i++) passaro(-400 + i * 160 + u * 300, -500 - i * 30 + Math.sin(T * 3 + i) * 12, .8, T * 14 + i) }) }
  else { const u = T - w4; CAM.x = -330; CAM.y = -420; CAM.z = lerp(1.35, 1.45, u / 2); CAM.ab = 12;
    cenaRua(T, { vento: .08, p1: () => pessoa(DAVI, { x: -330, y: 40, s: 1, yaw: .2, t: T, ex: EXP.alivio, piscar: piscada(T, 1), maos: [[44, -392], [-86, -203]], formaMaos: ['segura', 'relaxada'], item: [() => copoAcai(.55), null] }) }) }
  POS.tinta = PAL_MANHA.tinta;
} });
cue(PW('tudo_gira', 2), 'carro_passa', { perto: 1 }); cue(PW('tudo_gira', 5), 'vento_folhas', { dur: 1.2 }); cue(PW('tudo_gira', 7), 'rio', { dur: 2 }); cue(P5a, 'whoosh');
musica(P5a, LF('tudo_gira') + .35, 'manha', .45);

// ================= P6 — a hipótese =================
const P6a = LF('tudo_gira') + .35;
plano({ id: 'hipotese', a: P6a, b: T_PARA - .02, leg: { y: 1330, alt: 1330 }, desenha(T, tl) {
  const d = this.b - this.a, k = cl(tl / d);
  CAM.x = -330; CAM.y = kf(tl, [[0, -470], [d, -545]]); CAM.z = kf(tl, [[0, 1.6], [d, 2.25, 'inOut']]); CAM.f = 1; CAM.ab = 22;
  cenaRua(T, { pal: palMix(PAL_MANHA, PALETAS.tensao, E.inOut(k)), vento: .08 * (1 - k), sol: [820, 330, 70, 1 - k * .5],
    p1: () => pessoa(DAVI, { x: -330, y: 40, s: 1, yaw: .1, t: T, ex: expEm(tl, [[0, 'alivio'], [1.2, 'curioso'], [d - 1.6, 'medo']]), piscar: piscada(T, 2), olhar: [lerp(0, .3, k), lerp(0, -.7, k)], incCab: -.08 * k,
      maos: [[44, kf(tl, [[0, -470], [1.2, -420], [2, -392]])], [-86, -203]], formaMaos: ['segura', 'relaxada'], item: [() => copoAcai(.5), null] }) });
  selo(T, PW('hipotese', 1), this.b, 'HIPÓTESE: freia em 1 s e fica parada', '#ffe08a');
  POS.tinta = PALETAS.tensao.tinta; POS.vinheta = lerp(.32, .55, k);
} });
musica(P6a, T_PARA, 'tensao', .55); cue(P6a + .3, 'riser', { dur: T_PARA - P6a - .2 }); cue(P6a, 'vento_para', { dur: 2 });

// ================= P7 — "O chão para." (impacto) =================
function davVoando(tl, x, y, giro, congelado) { // Davi arremessado para o leste, de lado
  const r = congelado ? .95 : .95 + Math.sin(tl * 2) * .08, fl = congelado ? 0 : tl;
  pessoa(DAVI, { x, y, s: 1, yaw: .85, dir: 1, t: congelado ? 3 : tl + 3, rot: r + giro, alt: 0, semSombra: true, ex: EXP.susto, piscar: 0, vento: 1, olhar: [.6, 0],
    maos: [[120 + Math.sin(fl * 6) * 20, -520], [-40, -560 + Math.cos(fl * 6) * 30]], formaMaos: ['aberta', 'aberta'], pes: [[90, -40], [-60, -10]], item: [null, null] });
}
function objetosVoando(tl, seed) { // copo, açaí, cadeira, bola, folhas
  X.save(); X.translate(330 + tl * 30, -520); X.rotate(.6 + tl * 1.5); copoAcai(.6); X.restore();
  for (let i = 0; i < 16; i++) { ci(260 + i * 22 + hash(i) * 40 + tl * 40, -470 + hash(i + 3) * 80, 6 + hash(i) * 6, '#5e2a6e', 2.5) }
  X.save(); X.translate(-420 + tl * 20, -260); X.rotate(-.5 + tl); chairPlast(); X.restore();
  X.save(); X.translate(640 + tl * 25, -180); X.rotate(tl * 3); ci(0, 0, 42, '#ffffff', 5); for (let k = 0; k < 5; k++) ci(Math.cos(k * 1.26) * 24, Math.sin(k * 1.26) * 24, 9, '#1d1428', 0); X.restore();
}
function chairPlast() { rr(-60, -14, 120, 22, 8, '#f4f4f0', 4); rr(36, -150, 22, 140, 9, '#f4f4f0', 4); rr(-52, 0, 14, 120, 6, '#e2e2dc', 4); rr(40, 0, 14, 120, 6, '#e2e2dc', 4) }
let MP7 = null;
plano({ id: 'parada', a: T_PARA - .02, b: LI('inercia') - .2, trans: { tipo: 'corte', d: 0 }, leg: { y: 1330, alt: 520 }, desenha(T, tl) {
  // físicas do instante: folhas arrancadas e poeira
  if (!MP7) { MP7 = new Mundo({ t0: T_PARA - .1, dur: 4, chao: 40, vento: campoVento(() => 2600, .4, 5), semente: 7 });
    MP7.emissor({ t0: T_PARA, t1: T_PARA + .5, taxa: 220, semente: 3, nasce: (r, t) => ({ x: (r() < .5 ? -1150 : 520) + (r() - .5) * 360, y: -560 + (r() - .5) * 260, vx: 800 + r() * 900, vy: -200 + r() * 300, vida: 2.5, tam: 12 + r() * 8, cor: ['#3fa864', '#2f8f52', '#5cc27a'][r() * 3 | 0], tipo: 'folha', giro: (r() - .5) * 20, arrasto: 2.5, peso: .05 }) });
    MP7.emissor({ t0: T_PARA, t1: T_PARA + .35, taxa: 260, semente: 4, nasce: (r, t) => ({ x: -1500 + r() * 3000, y: 30, vx: 400 + r() * 700, vy: -100 - r() * 200, vida: 3, tam: 40 + r() * 50, cor: '#d9c8a8', tipo: 'poeira', arrasto: 1.6, peso: -.02, op: .55, cresce: 3 }) }) }
  const d = T - T_PARA; camShake(T, [[T_PARA, 1.2, 2.6]]);
  CAM.x = -260 + Math.max(0, d) * 120; CAM.y = -420; CAM.z = 1.25; CAM.ab = 8;
  const lan = E.out(cl(d / .6));   // Davi é lançado para o leste
  cenaRua(T, { pal: PALETAS.tensao, vento: d > 0 ? .9 : 0, flex: () => d > 0 ? .3 * E.out(cl(d * 3)) + spring(T, [[T_PARA, .08]]) : 0,
    p1: () => {
      if (d < 0) pessoa(DAVI, { x: -330, y: 40, s: 1, yaw: .1, t: T, ex: EXP.medo, piscar: 0, olhar: [.3, -.7], maos: [[44, -392], [-86, -203]], formaMaos: ['segura', 'relaxada'], item: [() => copoAcai(.5), null] });
      else { const x = -330 + lan * 260, y = 40 - lan * 300; pessoa(DAVI, { x, y, s: 1, yaw: lerp(.1, .85, lan), dir: 1, t: T, rot: lerp(0, .95, lan), alt: 0, semSombra: lan > .2, ex: EXP.susto, piscar: 0, vento: 1, olhar: [.6, 0], maos: [[lerp(50, 120, lan), lerp(-300, -520, lan)], [-40, lerp(-250, -560, lan)]], formaMaos: ['aberta', 'aberta'], pes: [[lerp(30, 90, lan), lerp(0, -40, lan)], [lerp(-30, -60, lan), lerp(0, -10, lan)]] });
        X.save(); X.translate(-280 + d * 900, -460 - d * 120); X.rotate(d * 8); copoAcai(.5); X.restore() }
      MP7.particulas(T);
    },
    rua: () => { const s = d > 0 ? E.out(cl(d / 1.2)) * 420 : 0; carro(-900 + s, 470, .95, '#3a8fd8', s / 40, d > 0 ? -.05 * E.out(cl(d * 4)) : 0) } });
  POS.flash = d > 0 ? Math.exp(-d * 9) * .9 : 0; POS.aberr = d > 0 ? 8 * Math.exp(-d * 4) : 0;
} });
cue(T_PARA, 'impacto_parada'); cue(T_PARA, 'sub_boom'); cue(T_PARA + .05, 'vidro', { forca: .6 }); cue(T_PARA + .1, 'vento_rajada', { dur: 2.5, forca: .8 });
musica(T_PARA - .02, LI('inercia') - .2, 'silencio', 0);

// ================= P8 — câmera lenta: tudo segue para o leste =================
const P8a = LI('inercia') - .2;
plano({ id: 'inercia', a: P8a, b: LF('inercia') + .2, trans: { tipo: 'flash', d: .25 }, desenha(T, tl) {
  // câmera viaja junto dos objetos; o fundo passa veloz para a esquerda
  CAM.x = 60; CAM.y = -500; CAM.z = 1.22; CAM.f = 1; CAM.ab = 14; const sp = 520;
  desenhaCeu(PALETAS.tensao, null);
  camada(.25, () => { X.drawImage(horizonteManaus(), -1800 - ((tl * 60) % 900), -820, 3600, 900) });
  camada(.62, () => { X.drawImage(predioMeio(), -2100 - ((tl * 200) % 1400), -1010) });
  camada(.92, () => { const off = -(tl * sp) % 3100; for (let rep = -1; rep <= 1; rep++) { X.save(); X.translate(off + rep * 3100, 0); CASAS.forEach((c, i) => desenhaCasa(c, i)); X.restore() } });
  camada(1, () => { calcada(-2600, 2600); X.save(); X.translate(-(tl * sp * 1.1) % 1600, 0); for (let k = -2; k <= 2; k++) poste(k * 1600, 30) ; X.restore();
    davVoando(tl, -40 + Math.sin(tl * .8) * 30, -200 + Math.sin(tl * 1.1) * 20, tl * .05, false); objetosVoando(tl, 1);
    for (let i = 0; i < 30; i++) { X.save(); X.translate(-600 + ((i * 97 + tl * 80) % 1500), -800 + hash(i) * 900); X.rotate(tl * (2 + hash(i) * 4) + i); el(0, 0, 14, 6, '#3fa864', 3); X.restore() } });
  camada(1.08, () => { asfalto(-2800, 2800); X.save(); X.translate(-(tl * sp * 1.25) % 600, 0); carro(-500, 400 - 30, 1, '#3a8fd8', tl * 2, -.08); X.restore() });
  linhasVelocidade(T, .65, -1, 'rgba(255,255,255,.55)');
  if (T > PW('inercia', 12) - .1) titulo(T, PW('inercia', 12) - .1, this.b, [[['465 metros', '#ffb36b'], [' por segundo', '#ffffff']]], 420, 56);
  POS.tinta = [180, 200, 255, .06]; POS.vinheta = .45;
} });
cue(P8a, 'camera_lenta', { dur: LF('inercia') - P8a + .2 }); musica(P8a, LF('inercia') + .2, 'tensao', .5);

// ================= P9 — estrondo sônico =================
const P9a = LF('inercia') + .2;
plano({ id: 'som', a: P9a, b: LF('som') + .25, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const tb = PW('som', 2) - P9a; camShake(T, [[P9a + tb, .9, 3]]);
  CAM.x = 200; CAM.y = -900; CAM.z = .72; CAM.ab = 3;
  cenaRua(T, { pal: PALETAS.tensao, vento: .5, flex: () => .2,
    telhados: () => { if (tl > tb) { X.globalAlpha = cl(1 - (tl - tb) * 1.4); for (let i = 0; i < 60; i++) { const x = -1500 + hash(i) * 3000, y = -300 + hash(i + 4) * 200 - (tl - tb) * 500 * hash(i + 2); line(x, y, x + 8, y + 12, 4, '#cdeaff') } X.globalAlpha = 1 } } });
  X.setTransform(1, 0, 0, 1, 0, 0); ondaChoque(220, 900, (tl - tb) * 1.3); ondaChoque(220, 900, (tl - tb) * 1.3 - .25, '255,230,190');
  POS.flash = tl > tb ? Math.exp(-(tl - tb) * 8) * .7 : 0; POS.aberr = tl > tb ? 6 * Math.exp(-(tl - tb) * 3) : 0;
} });
cue(PW('som', 2), 'estrondo_sonico'); cue(PW('som', 2) + .02, 'vidro', { forca: 1 }); musica(P9a, LF('som') + .25, 'impacto', .6);

// ================= P10 — congelado: "o tempo para aqui" =================
const P10a = LF('som') + .25;
PAUSAS.push([P10a, LF('congela') + .5]);
plano({ id: 'congela', a: P10a, b: LF('congela') + .5, trans: { tipo: 'flash', d: .3 }, desenha(T, tl) {
  const d = this.b - this.a, k = tl / d;
  CAM.x = lerp(-80, 220, E.inOut(k)); CAM.y = lerp(-600, -560, k); CAM.z = lerp(1.05, 1.25, E.inOut(k)); CAM.f = 1; CAM.ab = 16;
  cenaRua(40, { pal: PALETAS.tensao, vento: .9, flex: () => .3, nuvemA: .9,
    p1: () => { davVoando(0, 60, -300, 0, true); objetosVoando(.25, 0) },
    fg: () => { for (let i = 0; i < 10; i++) { X.save(); X.translate(-500 + i * 130, -620 + hash(i) * 600); X.rotate(i); el(0, 0, 18, 8, '#3fa864', 3); X.restore() } } });
  POS.desat = E.out(cl(tl / .4)) * .8; POS.tinta = [150, 190, 255, .08]; POS.vinheta = .55;
  interfacePausa(T, E.out(cl(tl / .4)));
} });
cue(P10a, 'pausa'); cue(P10a + .1, 'tom_congelado', { dur: LF('congela') - P10a + .3 }); musica(P10a, LF('congela') + .5, 'suspense', .3);

// ================= P11-P14 — o vento (sem pessoas em cena) =================
const P11a = LF('congela') + .5, T_VENTO = PW('vento', 4);
const vBase = t => t < P11a + .6 ? 60 : t < T_VENTO ? lerp(60, 1000, E.inOut(inv(P11a + .6, T_VENTO, t))) : 1000 + (t - T_VENTO) * 150;
let MV = null;
function mundoVento() {
  if (MV) return MV; MV = new Mundo({ t0: P11a, dur: LF('destruicao') + 2 - P11a, chao: 400, vento: campoVento(vBase, .45, 9), semente: 21, g: 1600 });
  MV.telhas = CASAS.map((c, i) => MV.corpo({ x: c.x + c.w / 2, y: -c.h - 40, w: c.w / 2, h: 26, m: 6 + i, cd: 3.2, solto: PW('destruicao', 0) - .2 + i * .18, r: .2, mu: .5, lim: 3200 }));
  MV.carroC = MV.corpo({ x: -700, y: 470 - 95, w: 185, h: 70, m: 10, cd: 1.6, solto: PW('destruicao', 4) - .1, r: .25, mu: .45, lim: 2600 });
  MV.arv = MV.corpo({ x: 520, y: -150, w: 120, h: 150, m: 9, cd: 2.4, solto: PW('destruicao', 2) - .1, r: .2, mu: .5, lim: 2600 });
  MV.emissor({ t0: P11a + 1.5, t1: LF('destruicao') + 1, taxa: t => 40 + vBase(t) * .25, semente: 8, nasce: (r, t) => ({ x: -1900 - r() * 400, y: -900 + r() * 1300, vx: vBase(t), vy: 0, vida: 3, tam: 40 + r() * 60, cor: '#cdbb98', tipo: 'poeira', arrasto: 3, peso: 0, op: .28, cresce: 2 }) });
  MV.emissor({ t0: P11a + 1.2, t1: LF('destruicao') + 1, taxa: t => 20 + vBase(t) * .35, semente: 9, nasce: (r, t) => ({ x: -1500 - r() * 300, y: -700 + r() * 1100, vx: vBase(t) * 1.2, vy: (r() - .5) * 200, vida: 2.4, tam: 16 + r() * 14, cor: ['#3fa864', '#8a6a4a', '#c9c3b8', '#e8484a'][r() * 4 | 0], tipo: r() < .5 ? 'folha' : 'detrito', giro: (r() - .5) * 18, arrasto: 3, peso: .1 }) });
  return MV;
}
function ruaVento(T, o = {}) {
  const m = mundoVento(), vb = vBase(T), flex = cl(vb / 1800, 0, .9) * .7 + Math.sin(T * 9) * cl(vb / 2000) * .05;
  const tempestade = cl(inv(P11a, T_VENTO + 1, T));
  cenaRua(T, { pal: palMix(PALETAS.tensao, PALETAS.tempestade, tempestade), vento: cl(vb / 900), sol: false, flex: () => flex, nuvemCor: '#c9c3b8', nuvemSomb: '#8d877c',
    casas: CASAS.map((c, i) => ({ semTelhado: T > m.telhas[i].solto })),
    telhados: () => m.telhas.forEach((b, i) => { if (T <= b.solto) return; const [x, y, a] = m.estado(b, T); X.save(); X.translate(x, y); X.rotate(a); X.drawImage(telhado(CASAS[i], i), -CASAS[i].w / 2 - 20, -70 + 26); X.restore() }),
    arvSolta: { 520: T > m.arv.solto },
    arvoreSolta: () => { if (T <= m.arv.solto) return; const [x, y, a] = m.estado(m.arv, T); arvore(x, y + 150, 1.15, .4, 1, T, { x: 0, y: 0, a }) },
    p1: () => { m.particulas(T, p => p.tipo !== 'poeira'); if (o.p1) o.p1() },
    rua: () => { if (T > m.carroC.solto) { const [x, y, a] = m.estado(m.carroC, T); carro(x, y + 95, .95, '#3a8fd8', 0, a) } else carro(-700, 470, .95, '#3a8fd8', 0, Math.sin(T * 14) * .01 * cl(vb / 900)) },
    fg: () => { m.particulas(T, p => p.tipo === 'poeira') } });
  X.setTransform(1, 0, 0, 1, 0, 0); const nev = cl((vb - 600) / 2400) * .2; if (nev > 0) { X.fillStyle = `rgba(205,190,160,${nev})`; X.fillRect(0, 0, W, H) }
  POS.tinta = PALETAS.tempestade.tinta; POS.vinheta = .5; POS.contraste = 1.06;
}
plano({ id: 'ar', a: P11a, b: LI('vento') - .1, trans: { tipo: 'preto', d: .5 }, desenha(T, tl) { CAM.x = kf(tl, [[0, -900], [3, -600]]); CAM.y = -1200; CAM.z = .62; CAM.ab = 2; ruaVento(T); } });
plano({ id: 'vento', a: LI('vento') - .1, b: LI('furacao') - .1, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) { camShake(T, [[T_VENTO, .35, .5]]); CAM.x = -100 + tl * 30; CAM.y = -560; CAM.z = .95; CAM.ab = 4; ruaVento(T); if (T > PW('vento', 9) - .1) titulo(T, PW('vento', 9) - .1, this.b, [[['1.600+ km/h', '#ffb36b']]], 420, 64) } });
cue(P11a, 'vento_crescente', { dur: LI('furacao') - P11a }); musica(P11a, LI('furacao'), 'tensao', .6); cue(T_VENTO, 'rajada_forte');

// P13 — furacão x vento da Terra parada: coqueiros na orla
const P13a = LI('furacao') - .1, T345 = PW('furacao', 7), T5x = PW('furacao', 13);
plano({ id: 'furacao', a: P13a, b: LF('furacao') + .2, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  const fase2 = T > T5x - .1, vel = fase2 ? 1600 : T > T345 - .3 ? 345 : 120, k2 = cl((T - T5x + .1) / 1.2);
  CAM.x = 0; CAM.y = -500; CAM.z = .9; CAM.ab = 4; camShake(T, fase2 ? [[T5x, .6, .6]] : []);
  desenhaCeu(fase2 ? PALETAS.tempestade : palMix(PALETAS.tensao, PALETAS.tempestade, .5), null);
  camada(.1, () => nuvens(T, 7, -1300, 700, vel * 1.4, 1.4, '#b7b0a3', '#7f796e'));
  camada(.4, () => { mar(T * (1 + vel / 400), -2400, 2400, -240, null, '#4a6b80', '#22384a') });
  camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#e2cf9e', 0);
    for (let i = 0; i < 6; i++) { const x = -1250 + i * 500, bend = cl(vel / 900, 0, .75) + Math.sin(T * 7 + i) * .05 * cl(vel / 400); const solto = fase2 && hash(i) < .7 ? k2 : 0;
      X.save(); X.translate(x + solto * 1800 * hash(i + 2) * E.in(solto), -solto * 600 * hash(i)); X.rotate(solto * 3 * hash(i + 5)); coqueiro(0, 0, bend * (1 - solto)); X.restore() }
    for (let i = 0; i < 40 * cl(vel / 600); i++) { const x = ((hash(i) * 3000 + T * vel * 1.4) % 3400) - 1700, y = -100 - hash(i + 3) * 900; X.globalAlpha = .6; el(x, y, 16, 6, '#c7b07a', 0, .2); X.globalAlpha = 1 } });
  X.setTransform(1, 0, 0, 1, 0, 0);
  // comparação mínima no canto (dois números), sem gráfico dominante
  const a1 = inv(T345 - .3, T345, T), a2 = inv(T5x - .3, T5x, T);
  if (a1 > 0) { X.globalAlpha = a1; rr(80, 300, 420, 84, 22, 'rgba(20,14,34,.72)', 0); txt('furacão recorde', 290, 326, 26, '#c9c0dc', { font: 'Inter,sans-serif', weight: '800' }); txt('345 km/h', 290, 360, 34, '#ffb36b'); X.globalAlpha = 1 }
  if (a2 > 0) { X.globalAlpha = a2; rr(80, 400, 420, 84, 22, 'rgba(120,20,20,.8)', 0); txt('Terra parada', 290, 426, 26, '#ffd6d6', { font: 'Inter,sans-serif', weight: '800' }); txt('≈ 4,6× mais', 290, 460, 34, '#ffffff'); X.globalAlpha = 1 }
  X.fillStyle = `rgba(205,190,160,${fase2 ? .35 * k2 : 0})`; X.fillRect(0, 0, W, H); POS.tinta = PALETAS.tempestade.tinta; POS.vinheta = .45;
} });
function coqueiro(x, y, bend) { const tx = Math.sin(bend) * 360, ty = -Math.cos(bend) * 380; X.beginPath(); X.moveTo(x - 18, y); X.quadraticCurveTo(x + tx * .2, y - 200, x + tx - 8, y + ty); X.lineTo(x + tx + 8, y + ty); X.quadraticCurveTo(x + tx * .25 + 14, y - 200, x + 18, y); X.closePath(); fs('#8a6a44', 5);
  for (let k = 0; k < 7; k++) { const a = -PI / 2 + (k - 3) * .5 + bend * 1.3, L = 190; X.save(); X.translate(x + tx, y + ty); X.rotate(a + bend * .8); X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(L * .5, -40, L, 30 + bend * 60); X.quadraticCurveTo(L * .5, -10, 0, 0); fs('#3fa864', 4); X.restore() } ci(x + tx, y + ty, 20, '#6b4a2a', 4) }
cue(T345, 'vento_furacao', { dur: T5x - T345 }); cue(T5x, 'vento_extremo', { dur: LF('furacao') - T5x + .5 }); musica(P13a, LF('furacao') + .2, 'tensao', .65);

plano({ id: 'destruicao', a: LF('furacao') + .2, b: LF('destruicao') + .5, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  camShake(T, [[PW('destruicao', 0), .5, 1], [PW('destruicao', 2), .6, 1], [PW('destruicao', 4), .8, 1.2]]);
  CAM.x = kf(tl, [[0, -300], [5, 200]]); CAM.y = -620; CAM.z = .82; CAM.ab = 3; ruaVento(T);
  POS.preto = inv(this.b - .6, this.b, T) * .2;
} });
cue(PW('destruicao', 0), 'telhado_arranca'); cue(PW('destruicao', 2), 'arvore_quebra'); cue(PW('destruicao', 4), 'carro_capota'); musica(LF('furacao') + .2, LF('destruicao') + .5, 'impacto', .75);

// ================= P15-P16 — os oceanos =================
const P15a = LF('destruicao') + .5, T_ONDA = PW('onda', 8);
plano({ id: 'oceanos', a: P15a, b: LI('onda') - .1, trans: { tipo: 'preto', d: .6 }, leg: { y: 1330, alt: 1330 }, desenha(T, tl) {
  CAM.x = tl * 40; CAM.y = -200; CAM.z = 1; CAM.ab = 0;
  desenhaCeu(palMix(PALETAS.tensao, PALETAS.tempestade, .4), [300, 420, 60, .5]);
  camada(.1, () => nuvens(T, 6, -1100, 500, 300, 1.4, '#c9c3b8', '#8d877c'));
  camada(.5, () => mar(T * 2.5, -2400, 2400, 0, null, '#3c6f96', '#173a5c'));
  camada(1, () => { mar(T * 3, -2400, 2400, 140, null, '#2a6a9e', '#0f3557'); barco(-120 + tl * 160, 140 + alturaMar(-120 + tl * 160, T * 3), 1, Math.sin(T * 2.2) * .12) });
  POS.tinta = PALETAS.tensao.tinta;
} });
plano({ id: 'onda', a: LI('onda') - .1, b: LF('onda') + .25, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const d = this.b - this.a, k = cl(tl / d);
  const ts = { x: lerp(-900, 1100, E.inOut(k)), larg: 300, alt: lerp(120, 900, E.out(k)) };
  CAM.x = lerp(-200, 500, E.inOut(k)); CAM.y = -380; CAM.z = .72; CAM.ab = 3; camShake(T, [[T_ONDA, .5, .8]]);
  desenhaCeu(PALETAS.tempestade, null); camada(.1, () => nuvens(T, 7, -1200, 600, 400, 1.4, '#b7b0a3', '#7f796e'));
  camada(.75, () => { X.drawImage(cidadeLitoral(), 250, -720, 1600, 900); });
  camada(1, () => { mar(T * 2, -2600, 2700, 120, null, '#2a6a9e', '#0d2f4f'); onda(T, 120, ts);
    for (let i = 0; i < 3; i++) { const bx = -1200 + i * 700, hy = alturaMar(bx, T * 2, ts); barco(bx + Math.max(0, ts.x - bx + 300) * .4 * cl((ts.x - bx + 300) / 600), 120 + hy, .9, Math.atan2(alturaMar(bx + 20, T * 2, ts) - hy, 20) + .1 * Math.sin(T + i), ['#e8484a', '#f2c230', '#f4f4f0'][i]) }
    for (let i = 0; i < 60; i++) { const u = ((T * .9 + hash(i)) % 1), sx = ts.x + ts.larg * .3 + u * 420, sy = 120 - ts.alt * (.95 - u * .5) - Math.sin(u * PI) * 60; X.globalAlpha = (1 - u) * .8; ci(sx, sy, 8 + hash(i) * 12, '#eaf6ff', 0) } X.globalAlpha = 1 });
  POS.tinta = PALETAS.tempestade.tinta; POS.vinheta = .45;
} });
cue(P15a + .2, 'mar_calmo', { dur: LI('onda') - P15a }); cue(LI('onda'), 'tsunami', { dur: LF('onda') - LI('onda') + .5 }); cue(T_ONDA + 1.4, 'onda_quebra');
musica(P15a, LI('onda'), 'suspense', .4); musica(LI('onda'), LF('onda') + .25, 'impacto', .7);

// ================= P17 — com o tempo: água nos polos, continente no Equador =================
const P17a = LF('onda') + .25;
plano({ id: 'polos_agua', a: P17a, b: LF('continente') + .45, trans: { tipo: 'fusao', d: .6 }, leg: { y: 1420, alt: 1420 }, desenha(T, tl) {
  estrelas(T, 240, 5, 30); const d = this.b - this.a, fx = E.inOut(inv(PW('polos_agua', 7), PW('continente', 6), T));
  planeta({ x: 540, y: 880, r: lerp(370, 440, tl / d), lon0: -20 + tl * 9, lat0: lerp(24, 10, tl / d), sol: [-.45, -.35], faixa: fx, nuvemOff: tl * 45, luzes: false }, T);
  titulo(T, P17a + .4, PW('polos_agua', 7), ['com o tempo…'], 330, 46, '#d9e6ff'); POS.bloom = .3;
} });
cue(P17a, 'agua_escorre', { dur: LF('continente') - P17a }); musica(P17a, LF('continente') + .45, 'maravilha', .45);

// ================= P18-P20 — o dia de um ano =================
const P18a = LF('continente') + .45;
plano({ id: 'ano', a: P18a, b: PW('ano', 11) - .1, trans: { tipo: 'preto', d: .6 }, leg: { y: 1420, alt: 1420 }, desenha(T, tl) {
  estrelas(T, 200, 9, 30); const sx = 360, sy = 880, k = cl((T - this.a) / (PW('ano', 11) - this.a)), ang = -PI * .3 + k * TAU * .5;
  const g = X.createRadialGradient(sx, sy, 60, sx, sy, 520); g.addColorStop(0, 'rgba(255,220,140,.9)'); g.addColorStop(1, 'rgba(255,220,140,0)'); X.fillStyle = g; X.fillRect(0, 300, W, 1200); ci(sx, sy, 120, '#ffe7a3', 0);
  X.setLineDash([10, 16]); X.strokeStyle = 'rgba(255,255,255,.3)'; X.lineWidth = 3; X.beginPath(); X.ellipse(sx, sy, 520, 300, 0, 0, TAU); X.stroke(); X.setLineDash([]);
  const ex = sx + Math.cos(ang) * 520, ey = sy + Math.sin(ang) * 300, sdir = [sx - ex, sy - ey];
  planeta({ x: ex, y: ey, r: 90, lon0: -60, lat0: 10, sol: sdir, luzes: true, nuvemOff: 0 }, T);   // não gira: lon0 fixo
  X.setTransform(1, 0, 0, 1, 0, 0); POS.bloom = .35;
} });
plano({ id: 'ano2', a: PW('ano', 11) - .1, b: LF('ano') + .3, trans: { tipo: 'fusao', d: .4 }, leg: { y: 1420, alt: 1420 }, desenha(T, tl) {
  const d = this.b - this.a, k = tl / d, sa = lerp(PI * 1.05, PI * 1.6, k), sx = 540 + Math.cos(sa) * 700, sy = 1250 + Math.sin(sa) * 900;
  desenhaCeu(palMix(PALETAS.tarde, PALETAS.manha, Math.sin(k * PI)), [sx, sy, 80]); CAM.y = -300;
  camada(.25, () => X.drawImage(horizonteManaus(.2), -1800, -1180, 3600, 900)); camada(1, () => { calcada(-2600, 2600); CASAS.forEach((c, i) => desenhaCasa(c, i)) });
  X.setTransform(1, 0, 0, 1, 0, 0); const mes = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN'][Math.min(5, Math.floor(k * 6))]; rr(80, 300, 220, 80, 20, 'rgba(20,14,34,.72)', 0); txt(mes, 190, 341, 40, '#ffe08a');
  POS.tinta = PALETAS.tarde.tinta;
} });
cue(P18a, 'espaco', { dur: PW('ano', 11) - P18a }); cue(PW('ano', 11), 'relogio_lento', { dur: LF('ano') - PW('ano', 11) + .3 }); musica(P18a, LF('ano') + .3, 'maravilha', .4);

const P20a = LF('ano') + .3, T_NOITE = PW('sol_noite', 9) - .15;
plano({ id: 'sol_noite', a: P20a, b: LF('sol_noite') + .45, trans: { tipo: 'fusao', d: .4 }, desenha(T, tl) {
  const wipe = E.inOut(cl((T - T_NOITE) / .8));
  // lado do sol: deserto queimado com cidade abandonada e calor
  X.save(); X.beginPath(); X.rect(0, 0, W, H * (1 - wipe)); X.clip();
  desenhaCeu(PALETAS.deserto, [700, 520, 170]); camLayer(1); CAM.y = -200; camLayer(1); X.translate(0, 0);
  const dz = Math.sin(tl * .4) * 30; X.setTransform(1, 0, 0, 1, dz, 1180);
  for (let i = 0; i < 6; i++) { const x = -40 + i * 190, h = 220 + hash(i) * 300, c = mixc('#c9965f', '#a8784a', hash(i + 2)); shaded(() => X.rect(x, -h, 150, h), c, shade(c, -.18), -18, 0, 4);
    for (let yy = -h + 24; yy < -30; yy += 46) for (let xx = x + 16; xx < x + 130; xx += 40) { X.fillStyle = hash(xx + yy) > .4 ? '#3a2414' : '#6b4a2e'; X.fillRect(xx, yy, 24, 28) }
    poly([[x + 150, -h], [x + 150, -h + 40], [x + 120, -h]], '#fff0c9', 0) }
  X.setTransform(1, 0, 0, 1, 0, 1180); chaoRachado(-200, W + 200, 0, '#d39a55');
  X.save(); X.translate(820, 30); line(0, 0, 0, -200, 14, '#5a3a24'); line(0, -120, 70, -200, 9, '#5a3a24'); line(0, -90, -60, -170, 8, '#5a3a24'); X.restore();
  X.setTransform(1, 0, 0, 1, 0, 0); calor(T, 600, 1250, .45); X.restore();
  // lado da noite: cidade congelada sob estrelas
  if (wipe > 0) { X.save(); X.beginPath(); X.rect(0, H * (1 - wipe), W, H * wipe); X.clip(); estrelas(T, 240, 11); aurora(T, 500, .5);
    X.setTransform(1, 0, 0, 1, 0, 1250); rr(0, 0, W, 800, 0, '#e8f2ff', 0); for (let i = 0; i < 6; i++) predioCongelado(20 + i * 180, 150, 220 + hash(i + 9) * 320);
    X.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 90; i++) { const x = (hash(i) * W + T * 40) % W, y = (hash(i + 5) * H + T * 120 * (.6 + hash(i))) % H; ci(x, y, 2 + hash(i) * 3, 'rgba(255,255,255,.85)', 0) } X.restore() }
  POS.tinta = wipe < .5 ? PALETAS.deserto.tinta : PALETAS.noite.tinta;
} });
cue(P20a, 'calor', { dur: T_NOITE - P20a + .5 }); cue(T_NOITE, 'vento_gelado', { dur: LF('sol_noite') - T_NOITE + .5 }); musica(P20a, LF('sol_noite') + .45, 'tensao', .45);

// ================= P21-P22 — o lugar quase seguro =================
const P21a = LF('sol_noite') + .45;
function polo(T, k) { desenhaCeu(PALETAS.gelo, [760, 1010, 90, 1]); X.globalAlpha = .5; aurora(T, 420, .6); X.globalAlpha = 1; CAM.y = -300; camada(.3, () => { X.fillStyle = '#dce9f7'; poly([[-2000, -200], [-1200, -520], [-700, -300], [-200, -600], [300, -280], [900, -560], [1500, -260], [2000, -420], [2000, 0], [-2000, 0]], '#e6f0fb', 0) });
  camada(.7, () => { for (let c = 0; c < 2; c++) { X.beginPath(); X.moveTo(-2400, 10); for (let x = -2400; x <= 2400; x += 60) X.lineTo(x, -60 - c * 70 - (60 + 40 * c) * (.5 + .5 * Math.sin(x * .0023 + c * 2)) - 30 * noise1(x * .004 + c)); X.lineTo(2400, 10); X.closePath(); fs(c ? '#d5e5f6' : '#bfd5ee', 0) }
    for (let i = 0; i < 6; i++) { const x = -1700 + i * 650, h = 70 + hash(i + 3) * 90; const g = X.createLinearGradient(x - 200, -h, x + 200, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c9dcf1'); X.beginPath(); X.ellipse(x, 0, 260, h, 0, PI, TAU); X.closePath(); X.fillStyle = g; X.fill() } });
  camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#e9f2fc', 0); X.globalAlpha = .45; for (let i = 0; i < 30; i++) curve([[-1900 + i * 140, 70 + hash(i) * 600], [-1820 + i * 140, 60 + hash(i) * 600], [-1700 + i * 140, 76 + hash(i) * 600]], 5, '#c7dcf2'); X.globalAlpha = 1;
    for (let i = 0; i < 4; i++) { const x = -1400 + i * 900; poly([[x, 10], [x + 60, -90], [x + 170, -70], [x + 220, 10]], '#e9f3ff', 4); poly([[x + 60, -90], [x + 170, -70], [x + 120, -20]], '#cfe2f6', 0) } }) }
plano({ id: 'seguro', a: P21a, b: LF('seguro') + .4, trans: { tipo: 'fusao', d: .7 }, desenha(T, tl) {
  const d = this.b - this.a, k = cl(tl / d); CAM.x = lerp(-250, 150, E.inOut(k)); CAM.z = lerp(.78, 1.12, E.inOut(k)); polo(T, k);
  camada(1.3, () => { for (let i = 0; i < 120; i++) { const x = ((hash(i) * 3000 + T * 90) % 3000) - 1500, y = -1100 + ((hash(i + 2) * 1700 + T * (120 + hash(i) * 80)) % 1700); ci(x, y, 3 + hash(i + 7) * 4, '#ffffff', 0) } });
  POS.raios = [800, 1000, .45, '#fff6e0']; POS.tinta = PALETAS.gelo.tinta;
} });
plano({ id: 'polos', a: LF('seguro') + .4, b: LF('polos') + .5, trans: { tipo: 'corte', d: 0 }, leg: { y: 1330, alt: 560 }, desenha(T, tl) {
  CAM.x = -40 + tl * 10; CAM.y = -420; CAM.z = 1.25; CAM.f = 1; CAM.ab = 10; polo(T, 1);
  camada(1, () => { pessoa(DAVI_FRIO, { x: 0, y: 40, s: 1, yaw: .15, t: T, ex: expEm(T, [[0, 'curioso'], [PW('polos', 8), 'alivio']]), piscar: piscada(T, 6), vento: .15,
      maos: T > PW('polos', 9) ? [[110, -600], [-86, -203]] : undefined, formaMaos: [T > PW('polos', 9) ? 'joinha' : 'relaxada', 'relaxada'] });
    for (let i = 0; i < 40; i++) { const x = ((hash(i) * 2400 + T * 25) % 2400) - 1200, y = -1000 + ((hash(i + 2) * 1300 + T * 50) % 1300); ci(x, y, 3, '#fff', 0) } });
  if (T > PW('polos', 4)) { X.setTransform(1, 0, 0, 1, 0, 0); const a = inv(PW('polos', 4), PW('polos', 4) + .3, T); X.globalAlpha = a; rr(80, 300, 360, 84, 22, 'rgba(20,40,70,.72)', 0); txt('rotação no polo', 260, 326, 26, '#cfe6ff', { font: 'Inter,sans-serif', weight: '800' }); txt('≈ 0 km/h', 260, 360, 34, '#7fe0a8'); X.globalAlpha = 1 }
  POS.tinta = PALETAS.gelo.tinta; POS.raios = [800, 1000, .3, '#fff6e0'];
} });
cue(P21a, 'vento_suave', { dur: LF('polos') + .5 - P21a }); musica(P21a, LF('polos') + .5, 'esperanca', .45);

// ================= P23-P26 — volta à realidade =================
const P23a = LF('polos') + .5;
plano({ id: 'calma', a: P23a, b: LF('calma') + .35, trans: { tipo: 'flash', d: .3 }, desenha(T, tl) {
  const d = this.b - this.a, k = cl(tl / d), volta = E.inOut(cl(tl / 1.6));
  CAM.x = -300; CAM.y = -400; CAM.z = 1.2; CAM.ab = 10;
  cenaRua(T, { vento: .1, flex: x => Math.sin(T * 1.3 + x) * .02,
    p1: () => { if (volta < 1) { const x = lerp(60, -330, volta), y = lerp(-300, 40, volta); pessoa(DAVI, { x, y, s: 1, yaw: lerp(.85, .1, volta), dir: 1, t: T, rot: lerp(.95, 0, volta), semSombra: volta < .8, ex: mixExp(EXP.susto, EXP.surpresa, volta), piscar: 0, vento: 1 - volta,
          maos: [[lerp(120, 50, volta), lerp(-520, -300, volta)], [lerp(-40, -70, volta), lerp(-560, -250, volta)]], formaMaos: ['aberta', 'relaxada'], pes: [[lerp(90, 30, volta), lerp(-40, 0, volta)], [lerp(-60, -30, volta), lerp(-10, 0, volta)]] }) }
      else pessoa(DAVI, { x: -330, y: 40, s: 1, yaw: .1, t: T, ex: expEm(tl, [[0, 'surpresa'], [2.2, 'alivio']]), piscar: piscada(T, 3), olhar: [0, -.2], maos: [[44, -392], [-86, -203]], formaMaos: ['segura', 'relaxada'], item: [() => copoAcai(.5), null] }) } });
  rebobinar(T, 1 - inv(.8, 1.6, tl)); POS.tinta = PAL_MANHA.tinta; POS.raios = [820, 330, .3];
} });
cue(P23a, 'rebobinar'); musica(P23a, LF('calma') + .35, 'esperanca', .4);

plano({ id: 'real', a: LF('calma') + .35, b: LF('real') + .35, trans: { tipo: 'fusao', d: .6 }, leg: { y: 1420, alt: 1420 }, desenha(T, tl) {
  estrelas(T, 260, 13); const g = { x: 540, y: 920, r: lerp(360, 420, E.sine(cl(tl / 7))), lon0: 40 - T * 12, lat0: 12, sol: [-1, -.4], nuvemOff: T * 6 }; planeta(g, T);
  titulo(T, PW('real', 2), PW('real', 10), [[['4,5 BILHÕES', '#ffb36b']], [['DE ANOS GIRANDO', '#ffffff']]], 340, 58);
  titulo(T, PW('real', 14), this.b + .2, [[['FREIA ~2 MILÉSIMOS', '#7fe0a8']], [['DE SEGUNDO POR SÉCULO', '#ffffff']]], 340, 50); POS.bloom = .35;
} });
cue(LF('calma') + .35, 'espaco', { dur: LF('real') - LF('calma') }); musica(LF('calma') + .35, LF('real') + .35, 'maravilha', .45);

plano({ id: 'ufa', a: LF('real') + .35, b: LF('ufa') + .4, trans: { tipo: 'fusao', d: .4 }, leg: { y: 1330, alt: 520 }, desenha(T, tl) {
  CAM.x = -420; CAM.y = -360; CAM.z = 1.6; CAM.f = 1; CAM.ab = 16;
  cenaRua(T, { vento: .08, flex: x => Math.sin(T * 1.3 + x) * .02,
    p1: () => { pessoa(ROSA, { x: 40, y: 20, s: .92, yaw: .4, dir: -1, t: T, ex: EXP.alegria, piscar: piscada(T, 4), maos: [[86, -203], [-86, -203]] });
      pessoa(DAVI, { x: -470, y: 40, s: 1, yaw: .2, t: T, ex: expEm(tl, [[0, 'alivio'], [1.6, 'alegria']]), piscar: piscada(T, 7), boca: bocaFala(T, fonDavi('ufa')), maos: [[44, tl > 1.8 ? -470 : -392], [-86, -203]], formaMaos: ['segura', 'relaxada'], item: [() => copoAcai(.45), null] }) } });
  POS.tinta = PAL_MANHA.tinta; POS.raios = [820, 330, .35];
} });
musica(LF('real') + .35, LF('ufa') + .4, 'esperanca', .35);

plano({ id: 'cta', a: LF('ufa') + .4, b: FIM + 5, trans: { tipo: 'corte', d: 0 }, leg: { y: 1260, alt: 1260 }, desenha(T, tl) {
  CAM.x = kf(tl, [[0, -380], [6, -330]]); CAM.y = -420; CAM.z = kf(tl, [[0, 1.25], [6, 1.4]]); CAM.ab = 12;
  cenaRua(T, { pal: PALETAS.tarde, sol: [300, 700, 90], vento: .05,
    p1: () => pessoa(DAVI, { x: -330, y: 40, s: 1, yaw: 0, t: T, ex: expEm(tl, [[0, 'curioso'], [2.2, 'alegria']]), piscar: piscada(T, 8), olhar: [0, 0], maos: tl > 3 ? [[60, -470], [-86, -203]] : [[44, -392], [-86, -203]], formaMaos: [tl > 3 ? 'aponta' : 'segura', 'relaxada'], item: [tl > 3 ? null : () => copoAcai(.4), null] }) });
  titulo(T, PW('cta', 7), FIM + 5, [['COMENTA A SUA CIDADE 👇']], 400, 46, '#ffe08a');
  POS.tinta = PALETAS.tarde.tinta; POS.raios = [300, 700, .4, '#ffc58a']; POS.preto = inv(FIM - .4, FIM, T);
} });
musica(LF('ufa') + .4, FIM, 'final', .5);

// ---------- auxiliares de personagens em movimento ----------
function davAndando(T, x) { return () => { const g = cicloAndar(T * 1.05); pessoa(DAVI, { x, y: 40, s: 1, yaw: .85, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 1), bob: g.bob, inclina: g.lean, pes: g.feet, maos: [g.hands[0], [56, -392]], formaMaos: ['relaxada', 'segura'], item: [null, () => copoAcai(.85)] }) } }
function pedestre(C, T, x, dir, s) { const g = cicloAndar(T * 1.1 + hash(x) * 3); X.save(); pessoa(C, { x, y: -6, s, yaw: .85, dir, t: T, ex: EXP.neutro, piscar: piscada(T, 9), bob: g.bob, inclina: g.lean, pes: g.feet, maos: g.hands }); X.restore() }
