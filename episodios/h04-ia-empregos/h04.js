// ===== h04 — E se a inteligência artificial substituísse todos os empregos amanhã? =====
// Equilíbrio: hipótese explícita, número com fonte (FMI), três perguntas respondidas com o que economistas
// debatem (renda básica, concentração de riqueza, risco para quem não tem posses) e a virada (custos menores).
const CH = { 'ia.': '#7a3fb0', 'robô?': '#7a3fb0', 'quarenta': '#e8622c', 'por': null, 'todos.': '#d93a3a', 'dinheiro?': '#2f9a63', 'rico?': '#e8622c', 'nada?': '#d93a3a', 'renda': '#2f9a63', 'básica:': '#2f9a63', 'desigualdade': '#d93a3a', 'baratos.': '#2f9a63', 'cuidar,': '#2f7fd0', 'criar': '#2f7fd0', 'conversar.': '#2f7fd0', 'favor!': '#7a3fb0', 'sim': '#2f9a63', 'não.': '#d93a3a' };
prepararLegendas(TEMPOS, Object.fromEntries(Object.entries(CH).filter(([k, v]) => v).map(([k, v]) => [chaveDe(k), v])));
const FIM = TEMPOS.duracao, fon = id => LT(id).fonemas;
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
const DONO = NPC('Executivo', '#e2b08a', '#3a2a20', '#2b2f3a', '#1f2230', { gola: '#f4f4f4' });
const POVO = [NPCS0('Ana', '#8d5a3b', '#2a1d16', '#e05a7a', '#3a3f6a'), NPCS0('Beto', '#e2b08a', '#6b3f22', '#36a46a', '#2d2d3a'), NPCS0('Cida', '#b98060', '#cfcfcf', '#f2c230', '#6b5a3a'), NPCS0('Duda', '#6b4430', '#1a1320', '#ff7a3d', '#30406a')];
function NPCS0(n, p, c, ca, cal) { return NPC(n, p, c, ca, cal) }
function andar(C, T, x, dir, s, y = 40, ex = EXP.neutro, extra = {}) { const g = cicloAndar(T * 1.1 + hash(x * .01) * 3); pessoa(C, { x, y, s, yaw: .85, dir, t: T, ex, piscar: piscada(T, hash(x) * 9), bob: g.bob, inclina: g.lean, pes: g.feet, maos: g.hands, ...extra }) }

// ---------- rua genérica da cidade (reuso da cena de Manaus, com ajustes) ----------
function rua(T, o = {}) {
  const pal = o.pal || PALETAS.manha; desenhaCeu(pal, o.sol === undefined ? [820 - CAM.x * .02, 330, 70] : o.sol);
  camada(.08, () => nuvens(T, 7, -1300, 700, 25, 1.3));
  camada(.25, () => X.drawImage(horizonteManaus(), -1800, -820, 3600, 900));
  camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(.92, () => { CASAS.forEach((c, i) => desenhaCasa(c, i)); for (const tx of [-1150, 520]) arvore(tx, 0, 1.15, Math.sin(T * 1.3 + tx) * .02, tx > 0 ? 1 : 0, T) });
  camada(1, () => { calcada(-2600, 2600); objetosRua(T); poste(-1250, 30); poste(1300, 30); fio(-1250, -580, 1300, -580, 90, .05, T, 1); if (o.p1) o.p1() });
  camada(1.08, () => { asfalto(-2800, 2800); if (o.rua) o.rua() });
  if (o.planta) camada(1.6, () => primeiroPlano(T, o.planta, 0));
}

// ================= abertura: cidade onde só robôs trabalham (flash-forward) =================
plano({ id: 'abertura', a: 0, b: LF('abertura') + .5, desenha(T, tl) {
  CAM.x = lerp(-200, 120, E.sine(tl / 5)); CAM.y = -420; CAM.z = lerp(1.05, 1.18, tl / 5); CAM.ab = 8;
  rua(T, { pal: palMix2(PALETAS.manha, PALETAS.tensao, .5),
    p1: () => { robo(-600 + tl * 60, 40, .95, T, { dir: 1, bracos: [[80, -250], [-70, -210]] }); robo(350 - tl * 40, 40, .9, T + 2, { dir: -1, cor: '#7fe0a8', bracos: [[70, -330], [-70, -210]], item: () => { X.translate(70, -330); copoAcai(.8) } });
      pessoa(DAVI_CASA, { x: -60, y: 40, s: 1, yaw: .1, t: T, ex: expEm(tl, [[0, 'curioso'], [2.4, 'medo']]), piscar: piscada(T, 2), olhar: [lerp(-.5, .5, cl(tl / 4)), 0] }) },
    rua: () => { carroAutonomo(-1400 + tl * 420, 470, .95, tl * 9) } });
  POS.desat = .25; POS.tinta = PALETAS.tensao.tinta; POS.vinheta = .45; rebobinar(T, inv(this.b - .6, this.b, T));
} });
musica(0, LF('abertura') + .5, 'suspense', .45); cue(.05, 'drone_suspense', { dur: LF('abertura') }); cue(.3, 'carro_passa', { perto: .4 }); cue(LF('abertura') + .1, 'rebobinar');
function palMix2(a, b, k) { return { ceu: a.ceu.map((c, i) => mixc(c, b.ceu[i], k)) } }

// ================= acorda: quarto, despertador, notificação =================
const PA = LF('abertura') + .5, T_NOTIF = PW('acorda', 13);
plano({ id: 'acorda', a: PA, b: LI('davi_demitido') - .2, trans: { tipo: 'flash', d: .35 }, desenha(T, tl) {
  const d = this.b - this.a, levanta = E.inOut(cl((tl - .8) / 1.4)), k = cl(tl / d);
  CAM.x = lerp(-120, 60, E.inOut(k)); CAM.y = -430; CAM.z = lerp(1.05, 1.3, E.inOut(k)); CAM.f = 1; CAM.ab = 10;
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f2d9b8'; X.fillRect(0, 0, W, H);
  camada(.95, () => X.drawImage(quarto(T, 1), -1200, -1100));
  camada(1, () => { cama(-360, 40, 1); const sentado = levanta;
    pessoa(DAVI_CASA, { x: lerp(-520, -80, sentado), y: lerp(-150, 40, sentado), s: 1, rot: lerp(-1.45, 0, sentado), yaw: lerp(.6, .15, sentado), t: T, semSombra: sentado < .7,
      ex: expEm(T, [[0, 'tristeza'], [PA + 1.2, 'neutro'], [T_NOTIF, 'surpresa']]), piscar: tl < 1 ? .9 : piscada(T, 3), olhar: T > T_NOTIF - .3 ? [.2, .5] : [0, 0],
      maos: T > PW('acorda', 8) - .2 ? [[70, -330], [-86, -203]] : undefined, formaMaos: ['segura', 'relaxada'],
      item: [T > PW('acorda', 8) - .2 ? () => { X.rotate(-.5); celular(6, -30, .5, 0, '', inv(T_NOTIF - .3, T_NOTIF, T)) } : null, null] }) });
  // feixe de luz pela janela
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; X.globalAlpha = .18; poly([[640, 300], [900, 300], [700, 1500], [260, 1500]], '#ffe7b8', 0); X.globalAlpha = 1; X.globalCompositeOperation = 'source-over';
  notificacao(T, T_NOTIF - .1, 'Sua vaga agora é de uma IA', 'Obrigado pelos serviços prestados.', 400);
  POS.tinta = [255, 230, 190, .06]; POS.raios = [760, 380, .25];
} });
cue(PA + .1, 'despertador'); cue(T_NOTIF - .1, 'notificacao'); musica(PA, LI('davi_demitido'), 'manha', .3);

// ================= "Como assim? Trocado por um robô?" =================
plano({ id: 'davi_demitido', a: LI('davi_demitido') - .2, b: LF('davi_demitido') + .4, trans: { tipo: 'corte', d: 0 }, leg: { y: 1340, alt: 560 }, desenha(T, tl) {
  CAM.x = -40 + tl * 8; CAM.y = -520; CAM.z = 1.85; CAM.f = 1; CAM.ab = 20;
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f2d9b8'; X.fillRect(0, 0, W, H); camada(.95, () => X.drawImage(quarto(T, 1), -1200, -1100));
  camada(1, () => pessoa(DAVI_CASA, { x: -60, y: 40, s: 1, yaw: .1, t: T, ex: expEm(tl, [[0, 'surpresa'], [1.4, 'desespero']]), piscar: piscada(T, 4), boca: bocaFala(T, fon('davi_demitido')),
    maos: [[70, -330], [-190, -620 + Math.sin(T * 9) * 14]], formaMaos: ['segura', 'aberta'], item: [() => { X.rotate(-.5); celular(6, -30, .5, 0, '', 1) }, null] }));
  POS.tinta = [255, 230, 190, .06];
} });
musica(LI('davi_demitido') - .2, LF('davi_demitido') + .4, 'suspense', .3); cue(LI('davi_demitido'), 'whoosh');

// ================= todos: montagem por profissão (palavra a palavra) =================
const PT = LF('davi_demitido') + .4;
plano({ id: 'todos', a: PT, b: LF('todos') + .3, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  const w = [PW('todos', 5), PW('todos', 6), PW('todos', 7), PW('todos', 8), PW('todos', 9)].map(x => x - .08);
  const seg = T < w[0] ? 0 : T < w[1] ? 1 : T < w[2] ? 2 : T < w[3] ? 3 : T < w[4] ? 4 : 5, u = T - [PT, ...w][seg];
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (seg === 0) { CAM.x = -100 + tl * 60; CAM.y = -480; CAM.z = 1; rua(T, { p1: () => { andar(POVO[0], T, -700 + tl * 90, 1, .95); andar(POVO[1], T, 600 - tl * 80, -1, .95); andar(DAVI, T, -200 + tl * 70, 1, 1, 40, EXP.tristeza) } }) }
  else if (seg === 1) { CAM.x = -300 + u * 900; CAM.y = 200; CAM.z = 1.4; CAM.f = 1.08; CAM.ab = 14; rua(T, { rua: () => rastro(dt => carroAutonomo(-500 + (u + dt) * 900, 470, 1, (u + dt) * 20, '#e8484a'), 3, .02) }) }
  else if (seg === 2) { CAM.x = 0; CAM.y = -420; CAM.z = 1.2 + u * .05; CAM.ab = 10; X.setTransform(1, 0, 0, 1, 0, 0); camada(.95, () => X.drawImage(mercado(), -1200, -1100)); camada(1, () => { caixaMercado(80, 40, 1); robo(200, 40, .9, T, { dir: -1, bracos: [[110, -300 + Math.sin(T * 8) * 30], [-60, -220]] }); andar(POVO[2], T, -600 + u * 120, 1, .95) }) }
  else if (seg === 3) { CAM.x = 0; CAM.y = -420; CAM.z = 1.15 + u * .05; CAM.ab = 10; camada(.95, () => X.drawImage(consultorio(), -1200, -1100)); camada(1, () => { robo(-120, 40, .95, T, { dir: 1, bracos: [[120, -360], [-60, -220]] }); pessoa(POVO[3], { x: 420, y: 40, s: .95, yaw: .4, dir: -1, t: T, ex: EXP.surpresa, piscar: piscada(T, 5) }) }) }
  else { CAM.x = 0; CAM.y = -300; CAM.z = 1.3 + u * .06; CAM.ab = 14; X.setTransform(1, 0, 0, 1, 0, 0); camada(.95, () => X.drawImage(dataCenter(T), -1300, -1100)); camada(1, () => { notebook(-160, -60, 1.0, T); robo(300, 40, .8, T, { dir: -1, bracos: [[150, -250], [-60, -210]] }) }) ; X.setTransform(1, 0, 0, 1, 0, 0); camLayer(.95); X.translate(220, 0); luzesServidor(T); X.setTransform(1, 0, 0, 1, 0, 0) }
} });
cue(PW('todos', 6), 'carro_passa', { perto: 1 }); cue(PW('todos', 7), 'bip_caixa'); cue(PW('todos', 8), 'bip_monitor'); cue(PW('todos', 9), 'teclado', { dur: 1.5 }); cue(PT, 'whoosh');
musica(PT, LF('todos') + .3, 'tensao', .45);

// ================= FMI: multidão, 40% acendem =================
const PF = LF('todos') + .3;
plano({ id: 'fmi', a: PF, b: LF('fmi') + .3, trans: { tipo: 'fusao', d: .4 }, desenha(T, tl) {
  const k40 = E.inOut(inv(PW('fmi', 10) - .2, PW('fmi', 13), T));
  CAM.x = lerp(-150, 150, tl / 7); CAM.y = -1000; CAM.z = .62; CAM.ab = 3;
  rua(T, { p1: () => { for (let i = 0; i < 20; i++) { const C = POVO[i % 4], x = -1700 + i * 175 + ((T * (40 + 30 * hash(i)) * (i % 2 ? 1 : -1)) % 175); const acesa = hash(i * 7) < .4 && k40 > hash(i * 3) * .9;
        if (acesa) { X.save(); X.globalAlpha = .55 * k40; ci(x, -260, 130, '#b98cff', 0); X.restore() } andar(C, T, x, i % 2 ? 1 : -1, .8, 40) } } });
  titulo(T, PW('fmi', 10) - .2, this.b + .2, [[['~40%', '#ffb36b']], [['dos empregos podem ser afetados', '#ffffff']], [['(FMI, 2024)', '#cfc6e6']]], 380, 46);
} });
musica(PF, LF('fmi') + .3, 'tensao', .4); cue(PW('fmi', 10), 'brilho');

// ================= hipótese: todos acendem; 3 perguntas =================
const PH = LF('fmi') + .3;
plano({ id: 'hipotese', a: PH, b: LF('hipotese') + .55, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const kall = E.out(inv(PW('hipotese', 4) - .2, PW('hipotese', 4) + .6, T));
  CAM.x = 0; CAM.y = lerp(-1000, -1150, tl / 5); CAM.z = lerp(.62, .55, tl / 5); CAM.ab = 3;
  rua(T, { pal: palMix2(PALETAS.manha, PALETAS.tensao, kall * .6), p1: () => { for (let i = 0; i < 20; i++) { const x = -1700 + i * 175 + ((T * (40 + 30 * hash(i)) * (i % 2 ? 1 : -1)) % 175); X.save(); X.globalAlpha = .55 * kall; ci(x, -260, 130, '#b98cff', 0); X.restore(); andar(POVO[i % 4], T, x, i % 2 ? 1 : -1, .8, 40, kall > .5 ? EXP.surpresa : EXP.neutro) } } });
  selo(T, PH + .1, this.b, 'HIPÓTESE: 100% dos empregos', '#ffe08a'); titulo(T, PW('hipotese', 7), this.b + .2, [['3 PERGUNTAS']], 760, 84, '#ffffff'); POS.tinta = PALETAS.tensao.tinta;
} });
cue(PW('hipotese', 4), 'impacto_suave'); cue(PW('hipotese', 7), 'riser', { dur: 1.2 }); musica(PH, LF('hipotese') + .55, 'suspense', .45);

// ================= P1 + renda básica: impostos das máquinas viram moedas para todos =================
const P1a = LF('hipotese') + .55; let MR = null;
function cartaoPergunta(T, a, b, n, texto, cor) { const k = E.back(inv(a, a + .35, T)) * (1 - inv(b - .3, b, T)); if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.translate(W / 2, 520); X.scale(k, k); ci(0, -150, 80, cor, 6); txt(String(n), 0, -144, 96, '#fff'); txt(texto, 0, 10, 64, '#ffffff', { lw: 14, stroke: 'rgba(15,10,25,.9)' }); X.restore() }
plano({ id: 'p1', a: P1a, b: LI('renda') - .1, trans: { tipo: 'flash', d: .3 }, desenha(T, tl) {
  CAM.x = tl * 40; CAM.y = -380; CAM.z = 1.15 + tl * .04; CAM.ab = 18;
  rua(T, { p1: () => pessoa(DAVI, { x: 0, y: 40, s: 1, yaw: .1, t: T, ex: EXP.curioso, piscar: piscada(T, 6), olhar: [.3, -.3], maos: [[170, -640], [-86, -203]], formaMaos: ['aponta', 'relaxada'], incCab: .06 }) });
  cartaoPergunta(T, P1a + .1, this.b + .2, 1, 'Como ganhar dinheiro?', '#2f9a63'); POS.vinheta = .5;
} });
plano({ id: 'renda', a: LI('renda') - .1, b: LF('renda') + .4, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  if (!MR) { MR = new Mundo({ t0: this.a, dur: this.b - this.a + 1, chao: 40, g: 2200, semente: 33 }); MR.moedas = [];
    for (let i = 0; i < 60; i++) MR.moedas.push(MR.corpo({ x: 620 + hash(i) * 120, y: -760 - hash(i + 4) * 200, w: 26, h: 26, forma: 'circulo', m: .4, cd: .1, solto: PW('renda', 12) + i * .06, vx: -500 - hash(i + 2) * 900, vy: -300 - hash(i + 5) * 300, r: .45, mu: .3 })) }
  CAM.x = lerp(-200, 120, tl / 7); CAM.y = -520; CAM.z = .78; CAM.ab = 4;
  desenhaCeu(PALETAS.manha, [880, 320, 60]); camada(.1, () => nuvens(T, 6, -1300, 600, 25, 1.3)); camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(1, () => { rr(-2600, 40, 5200, 1200, 0, '#d9d4cc', 0); fabricaFora(-620, 40, .72, T);
    robo(-950, 40, .5, T, {}); robo(-300, 40, .5, T + 1, { dir: -1 }); predioGoverno(720, 40, .8);
    // fluxo: fábrica -> impostos -> moedas
    const fl = inv(PW('renda', 9), PW('renda', 11), T); if (fl > 0) { X.setLineDash([24, 18]); X.lineDashOffset = -T * 120; X.strokeStyle = 'rgba(255,207,58,.9)'; X.lineWidth = 14; X.beginPath(); X.moveTo(-620, -380); X.quadraticCurveTo(0, -820, 640, -480); X.stroke(); X.setLineDash([]) }
    for (let i = 0; i < 5; i++) { const x = -120 + i * 150; pessoa(POVO[i % 4], { x, y: 40, s: .8, yaw: .2, dir: i % 2 ? -1 : 1, t: T, ex: T > PW('renda', 14) ? EXP.alegria : EXP.neutro, piscar: piscada(T, i + 3), maos: T > PW('renda', 13) ? [[150, -680], [-86, -203]] : undefined, formaMaos: ['aberta', 'relaxada'] }) }
    for (const b of MR.moedas) { if (T < b.solto) continue; const [x, y, a] = MR.estado(b, T); moeda(x, y, a, 1) } });
  titulo(T, PW('renda', 5) - .1, this.b + .2, [[['RENDA BÁSICA', '#7fe0a8']]], 380, 64);
} });
cue(P1a, 'flash_som'); cue(PW('renda', 12), 'moedas', { dur: 3.5 }); musica(P1a, LF('renda') + .4, 'esperanca', .4);

// ================= P2: quem seria rico — donos das máquinas, servidores, energia e terra =================
const P2a = LF('renda') + .4;
plano({ id: 'p2', a: P2a, b: LI('donos') - .1, trans: { tipo: 'flash', d: .3 }, desenha(T, tl) {
  CAM.x = tl * 30; CAM.y = -900; CAM.z = .7 + tl * .03; CAM.ab = 3; desenhaCeu(PALETAS.tarde, [300, 600, 90]); camada(.1, () => nuvens(T, 6, -1300, 600, 20, 1.3));
  camada(.6, () => X.drawImage(predioMeio(), -2100, -1010)); camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#3a3e46', 0); torreVidro(0, 0, 1, 1500) });
  cartaoPergunta(T, P2a + .1, this.b + .2, 2, 'Quem seria rico?', '#e8622c');
} });
plano({ id: 'donos', a: LI('donos') - .1, b: LF('donos') + .45, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const w = [PW('donos', 5), PW('donos', 7), PW('donos', 9), PW('donos', 12)].map(x => x - .1); const seg = T < w[0] ? 0 : T < w[1] ? 1 : T < w[2] ? 2 : 3, u = T - [this.a, ...w][seg];
  if (seg === 0) { CAM.x = lerp(-80, 40, u / 2); CAM.y = -430; CAM.z = 1.2 + u * .05; CAM.ab = 12; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#2b2f3a'; X.fillRect(0, 0, W, H); camada(.95, () => X.drawImage(cobertura(T), -1200, -1100));
    camada(1, () => { rr(-80, -260, 560, 36, 8, '#5a3a24', 4); rr(-50, -224, 24, 264, 6, '#3a2414', 3); rr(420, -224, 24, 264, 6, '#3a2414', 3); pilhaMoedas(300, -262, 6 + Math.floor(u * 8)); pilhaMoedas(380, -262, 4 + Math.floor(u * 6));
      pessoa(DONO, { x: -230, y: 40, s: 1, yaw: .4, dir: 1, t: T, ex: EXP.determinado, piscar: piscada(T, 11) }); robo(130, 40, .8, T, { dir: -1, bracos: [[110, -360], [-60, -210]], item: () => { X.translate(110, -360); rr(-50, -10, 100, 14, 4, '#c9d3df', 3) } }) }) }
  else if (seg === 1) { CAM.x = u * 60; CAM.y = -420; CAM.z = 1.1 + u * .04; CAM.ab = 10; X.setTransform(1, 0, 0, 1, 0, 0); camada(.95, () => X.drawImage(dataCenter(T), -1300, -1100)); X.setTransform(1, 0, 0, 1, 0, 0); camLayer(.95); luzesServidor(T); X.setTransform(1, 0, 0, 1, 0, 0) }
  else if (seg === 2) { CAM.x = u * 80; CAM.y = -500; CAM.z = .7; CAM.ab = 3; desenhaCeu(PALETAS.manha, [800, 400, 70]); camada(.5, () => { for (let i = 0; i < 6; i++) turbina(-1400 + i * 520, 0, .9, T) }); camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#7fb35a', 0); for (let i = 0; i < 10; i++) painelSolar(-1300 + i * 280, 120, 1) }) }
  else { CAM.x = -150 + u * 120; CAM.y = -300; CAM.z = .95; CAM.ab = 4; desenhaCeu(PALETAS.tarde, [300, 640, 90]); camada(.1, () => nuvens(T, 5, -1200, 500, 20, 1.3)); camada(1, () => { X.drawImage(fazenda(T), -1500, -1100); robo(100 + u * 60, 120, .7, T, { dir: 1, bracos: [[90, -150], [-60, -210]] }) }) }
  POS.tinta = PALETAS.tarde.tinta;
} });
cue(P2a, 'flash_som'); cue(PW('donos', 7), 'zumbido_servidor', { dur: 1.2 }); cue(PW('donos', 9), 'vento_suave', { dur: 1.4 }); musica(P2a, LF('donos') + .45, 'tensao', .4);

// ================= P3: quem não tem nada — contraste e chuva =================
const P3a = LF('donos') + .45;
plano({ id: 'p3', a: P3a, b: LI('nada') - .1, trans: { tipo: 'flash', d: .3 }, desenha(T, tl) {
  CAM.x = 0; CAM.y = -380; CAM.z = 1.15 + tl * .04; CAM.ab = 16; rua(T, { pal: PALETAS.tempestade, sol: null, p1: () => pessoa(DAVI, { x: 0, y: 40, s: 1, yaw: .1, t: T, ex: EXP.tristeza, piscar: piscada(T, 12), olhar: [0, .4] }) });
  chuva(T, 140, 1, .15); cartaoPergunta(T, P3a + .1, this.b + .2, 3, 'E quem não tem nada?', '#d93a3a'); POS.desat = .3;
} });
plano({ id: 'nada', a: LI('nada') - .1, b: LF('nada') + .55, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const d = this.b - this.a, k = cl(tl / d), split = E.inOut(inv(PW('nada', 9), PW('nada', 12), T));
  CAM.x = lerp(-250, 250, k); CAM.y = -560; CAM.z = .9; CAM.ab = 6;
  rua(T, { pal: PALETAS.tempestade, sol: null, p1: () => { pessoa(DAVI, { x: -200, y: 40, s: 1, yaw: .3, t: T, ex: expEm(tl, [[0, 'tristeza'], [3, 'desespero']]), piscar: piscada(T, 13), maos: [[86, -240], [-86, -240]], formaMaos: ['aberta', 'aberta'] });
    X.save(); X.translate(-200, 40); X.globalAlpha = .9; rr(70, -330, 50, 60, 10, '#f4f4f0', 4); rr(-120, -330, 50, 60, 10, '#f4f4f0', 4); X.restore() } });
  chuva(T, 160, 1, .15);
  if (split > 0) { X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.beginPath(); X.rect(W * (1 - split * .5), 0, W, H); X.clip(); desenhaCeu(PALETAS.tarde, [800, 500, 80]); X.translate(W * .78, 1500); torreVidro(0, 0, .9, 1500); X.restore(); line(W * (1 - split * .5), 0, W * (1 - split * .5), H, 8, '#ffffff') }
  POS.desat = .3; POS.vinheta = .5;
} });
cue(P3a, 'chuva', { dur: LF('nada') - P3a + .6 }); cue(PW('nada', 12), 'impacto_suave'); musica(P3a, LF('nada') + .55, 'suspense', .5);

// ================= virada: preços despencam, entregas por drone =================
const PV = LF('nada') + .55;
plano({ id: 'virada', a: PV, b: LF('virada') + .3, trans: { tipo: 'fusao', d: .5 }, desenha(T, tl) {
  const w = [PW('virada', 9), PW('virada', 10), PW('virada', 11)].map(x => x - .1);
  CAM.x = lerp(-200, 200, tl / 8); CAM.y = -500; CAM.z = 1.12; CAM.ab = 8; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f4efe6'; X.fillRect(0, 0, W, H); camada(.95, () => X.drawImage(mercado(), -1200, -1100));
  camada(1, () => { const it = [['R$ 30', 'R$ 3'], ['R$ 120', 'R$ 12'], ['R$ 80', 'R$ 8']]; it.forEach(([de, pa], i) => etiqueta(-400 + i * 400, -520 + Math.sin(T * 2 + i) * 8, de, pa, cl((T - w[i]) / .5), 1.4));
    for (let i = 0; i < 3; i++) { const x = ((T * 260 + i * 700) % 2600) - 1300, y = -900 + i * 90; X.save(); X.translate(x, y); rr(-60, -14, 120, 28, 10, '#2a3348', 4); for (const k of [-1, 1]) { line(k * 50, -14, k * 70, -40, 5, '#2a3348'); el(k * 70, -44, 40 * Math.abs(Math.sin(T * 40 + i)), 6, '#9aa6b2', 0) } rr(-34, 14, 68, 50, 6, '#c8a06a', 4); X.restore() }
    pessoa(POVO[1], { x: -200, y: 40, s: .95, yaw: .3, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 14) }); robo(400, 40, .85, T, { dir: -1, bracos: [[100, -320], [-60, -210]] }) });
  titulo(T, PW('virada', 3), PW('virada', 8), [['A VIRADA']], 380, 70, '#7fe0a8'); POS.tinta = PALETAS.manha.tinta;
} });
cue(PW('virada', 3), 'brilho'); for (let i = 0; i < 3; i++) cue(PW('virada', 9 + i), 'caixa_registradora'); musica(PV, LF('virada') + .3, 'esperanca', .5);

// ================= tempo livre: praça — cuidar, criar, conversar =================
const PL = LF('virada') + .3;
plano({ id: 'tempo', a: PL, b: LF('tempo') + .55, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  CAM.x = lerp(-450, 450, E.inOut(tl / 7.5)); CAM.y = -440; CAM.z = 1; CAM.ab = 8;
  desenhaCeu(PALETAS.tarde, [300, 640, 90]); camada(.1, () => nuvens(T, 6, -1300, 600, 25, 1.3)); camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(.92, () => { for (const x of [-1300, -500, 700, 1500]) arvore(x, 0, 1.1, Math.sin(T * 1.3 + x) * .02, (x / 100) & 3, T) });
  camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#8cc46a', 0); rr(-2600, 30, 5200, 60, 0, '#d9c49a', 0);
    // cuidar: Davi ajuda dona Rosa
    pessoa(ROSA, { x: -900, y: 40, s: .9, yaw: .3, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 15), maos: [[60, -300], [-86, -203]] });
    pessoa(DAVI, { x: -680, y: 40, s: 1, yaw: .4, dir: -1, t: T, ex: EXP.alegria, piscar: piscada(T, 16), maos: [[110, -330], [-86, -203]], formaMaos: ['segura', 'relaxada'] });
    // criar: pintura
    cavalete(60, 40, 1, '#ff7a3d'); pessoa(POVO[0], { x: 280, y: 40, s: .95, yaw: .5, dir: -1, t: T, ex: EXP.curioso, piscar: piscada(T, 17), maos: [[210, -330 + Math.sin(T * 3) * 30], [-86, -203]], formaMaos: ['segura', 'relaxada'] });
    // conversar
    pessoa(POVO[2], { x: 900, y: 40, s: .92, yaw: .4, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 18), boca: VIS[['A', 'E', 'rest', 'O'][Math.floor(T * 6) % 4]] });
    pessoa(POVO[3], { x: 1120, y: 40, s: .95, yaw: .4, dir: -1, t: T, ex: EXP.alegria, piscar: piscada(T, 19), item: [() => violao(.7), null], maos: [[80, -330], [-60, -300]] }) });
  POS.tinta = PALETAS.tarde.tinta; POS.raios = [300, 640, .35, '#ffc58a'];
} });
cue(PL, 'passaros', { dur: 6 }); cue(PL + .5, 'violao', { dur: 5 }); musica(PL, LF('tempo') + .55, 'esperanca', .45);

// ================= real: a IA muda tarefas — Davi no notebook com assistente =================
const PR = LF('tempo') + .55;
plano({ id: 'real', a: PR, b: LI('davi_fim') - .15, trans: { tipo: 'fusao', d: .5 }, desenha(T, tl) {
  CAM.x = lerp(-60, 60, tl / 7); CAM.y = -500; CAM.z = lerp(1.3, 1.45, tl / 7); CAM.ab = 14; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f2d9b8'; X.fillRect(0, 0, W, H); camada(.95, () => X.drawImage(quarto(T, 1), -1200, -1100));
  camada(1, () => { rr(-500, -260, 1000, 40, 8, '#8a5a3a', 5); rr(-460, -220, 30, 260, 6, '#6b4a32', 4); rr(430, -220, 30, 260, 6, '#6b4a32', 4); notebook(120, -260, .8, T, '#7fe0a8');
    pessoa(DAVI_CASA, { x: -260, y: 40, s: 1, yaw: .55, dir: 1, t: T, ex: expEm(tl, [[0, 'curioso'], [3, 'alegria']]), piscar: piscada(T, 20), olhar: [.5, .2], maos: [[230, -300 + Math.sin(T * 12) * 6], [180, -300 + Math.cos(T * 12) * 6]], formaMaos: ['relaxada', 'relaxada'] }) });
  X.setTransform(1, 0, 0, 1, 0, 0); const k = E.back(inv(PW('real', 5), PW('real', 5) + .3, T)); if (k > 0) { X.save(); X.translate(W / 2, 420); X.scale(k, k); rr(-330, -70, 660, 140, 30, 'rgba(255,255,255,.96)', 0); txt('tarefas mudam', 0, -16, 44, '#1d1428'); txt('empregos se transformam', 0, 34, 30, '#6a5f80', { font: 'Inter,sans-serif', weight: '800' }); X.restore() }
  POS.tinta = [255, 230, 190, .06]; POS.raios = [760, 380, .2];
} });
cue(PR, 'teclado', { dur: 5 }); musica(PR, LI('davi_fim'), 'esperanca', .4);

plano({ id: 'davi_fim', a: LI('davi_fim') - .15, b: LF('davi_fim') + .4, trans: { tipo: 'corte', d: 0 }, leg: { y: 1340, alt: 560 }, desenha(T, tl) {
  CAM.x = -100; CAM.y = -520; CAM.z = 1.75; CAM.ab = 18; X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f2d9b8'; X.fillRect(0, 0, W, H); camada(.95, () => X.drawImage(quarto(T, 1), -1200, -1100));
  camada(1, () => pessoa(DAVI_CASA, { x: -120, y: 40, s: 1, yaw: .15, t: T, ex: EXP.alegria, piscar: piscada(T, 21), boca: bocaFala(T, fon('davi_fim')), maos: [[170, -790 + Math.sin(T * 6) * 14], [-86, -203]], formaMaos: ['punho', 'relaxada'] }));
  POS.tinta = [255, 230, 190, .06];
} });
musica(LI('davi_fim') - .15, LF('davi_fim') + .4, 'esperanca', .45);

plano({ id: 'cta', a: LF('davi_fim') + .4, b: FIM + 5, trans: { tipo: 'flash', d: .3 }, leg: { y: 1260, alt: 1260 }, desenha(T, tl) {
  CAM.x = kf(tl, [[0, -80], [7, 40]]); CAM.y = -440; CAM.z = kf(tl, [[0, 1.2], [7, 1.35]]); CAM.ab = 12;
  rua(T, { pal: PALETAS.tarde, sol: [300, 700, 90], p1: () => { pessoa(DAVI, { x: -60, y: 40, s: 1, yaw: 0, t: T, ex: expEm(tl, [[0, 'curioso'], [2.4, 'alegria']]), piscar: piscada(T, 22), maos: tl > 3 ? [[190, -300], [-86, -203]] : undefined, formaMaos: [tl > 3 ? 'aponta' : 'relaxada', 'relaxada'] }); robo(430, 40, .85, T, { dir: -1, bracos: [[90, -380 + Math.sin(T * 5) * 40], [-60, -210]] }) } });
  titulo(T, PW('cta', 9), FIM + 5, [[['COMENTA: ', '#ffffff'], ['SIM', '#7fe0a8'], [' OU ', '#ffffff'], ['NÃO', '#ff8a8a']]], 400, 54);
  POS.tinta = PALETAS.tarde.tinta; POS.raios = [300, 700, .4, '#ffc58a']; POS.preto = inv(FIM - .4, FIM, T);
} });
musica(LF('davi_fim') + .4, FIM, 'final', .5);
