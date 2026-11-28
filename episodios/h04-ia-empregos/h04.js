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
function andar(C, T, x0, vel, s, y = 40, ex = EXP.neutro, extra = {}, t0 = 0) { const g = andarFisico(T - t0, x0, vel); pessoa(C, { y, s, t: T, ex, piscar: piscada(T, hash(x0) * 9), ...g, ...extra }) }

function palMix2(a, b, k) { return { ceu: a.ceu.map((c, i) => mixc(c, b.ceu[i], k)) } }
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

// ================= abertura: SONHO (metáfora de liberdade) que vira pesadelo de notificações =================
const T_SONHO_FIM = LF('abertura') + .5;
const ICONES = [['✉', '#5a8fd0'], ['$', '#36a46a'], ['💬', '#7a3fb0'], ['💼', '#e8622c'], ['★', '#f2c230']];
function iconeApp(x, y, s, i, alerta) { X.save(); X.translate(x, y); X.scale(s, s); X.globalAlpha *= .9; rr(-46, -46, 92, 92, 24, alerta ? '#e8484a' : ICONES[i % 5][1], 4); txt(alerta ? '!' : ICONES[i % 5][0], 0, 4, 46, '#fff', { font: 'Inter, "Noto Color Emoji", sans-serif', weight: '900' }); if (alerta) { ci(36, -36, 18, '#ffffff', 3); txt(String(1 + (i * 7) % 9), 36, -34, 20, '#e8484a') } X.restore() }
plano({ id: 'sonho', a: 0, b: T_SONHO_FIM, leg: { y: 1330, alt: 1330 }, desenha(T, tl) {
  const pesadelo = inv(3.4, 4.4, tl), queda = E.in(inv(4.3, T_SONHO_FIM, tl));
  CAM.x = lerp(-120, 120, E.sine(cl(tl / 4.4))); CAM.y = lerp(-420, -380, tl / 5) + queda * 900; CAM.z = lerp(1.0, 1.15, tl / 4.4); CAM.r = Math.sin(tl * .7) * .02; CAM.ab = 6;
  camShake(T, [[4.3, .6, 1.5]]);
  const ceuS = { ceu: [mixc('#ff9e6b', '#5a3f6e', pesadelo), mixc('#ffc98a', '#7a5a7a', pesadelo), mixc('#fff0d0', '#c9a0a0', pesadelo)] };
  desenhaCeu(ceuS, [760, 560, 110, 1 - pesadelo * .5]);
  camada(.15, () => nuvens(T, 8, -1400, 900, 18 + queda * 900, 1.6, '#fff4ea', '#f2c8b0', .95));
  camada(.5, () => { for (let i = 0; i < 9; i++) { const x = -900 + i * 230 + Math.sin(T * .6 + i) * 40, y = -1200 + ((i * 290 + T * (40 + i * 6) - queda * 1600) % 1700 + 1700) % 1700; X.globalAlpha = .55 + .45 * pesadelo; iconeApp(x, y, .9 + hash(i) * .5, i, pesadelo > hash(i + 3)) } X.globalAlpha = 1 });
  camada(1, () => {
    const voo = { x: 0, y: -60 + Math.sin(T * 1.6) * 30, s: 1, yaw: .2, t: T, estado: queda > .05 ? 'caindo' : 'sonho', rot: lerp(1.15, -.4, queda) + Math.sin(T * 1.2) * .05, semSombra: true, vento: .7 + queda * .3,
      ex: expEm(tl, [[0, 'alivio'], [1.2, 'alegria'], [3.5, 'curioso'], [4.2, 'susto']]), piscar: tl < 3.5 ? piscada(T, 2) : 0, maos: queda > .05 ? [[170, -760], [-170, -760]] : [[230, -420 + Math.sin(T * 2) * 20], [-230, -420 + Math.cos(T * 2) * 20]], formaMaos: ['aberta', 'aberta'], olhar: [0, -.2] };
    pessoa({ ...DAVI_CASA, calcado: 'descalco' }, voo) });
  camada(1.6, () => nuvens(T + 9, 3, -300, 600, 40 + queda * 1800, 2.2, '#fff4ea', '#f2c8b0', .5));
  if (queda > 0) linhasVelocidade(T, queda * .8, -1, 'rgba(255,255,255,.6)');
  POS.bloom = .45; POS.sat = 1.08; POS.raios = [760, 560, .5 * (1 - pesadelo), '#ffe2b8']; POS.vinheta = .4 + pesadelo * .2; POS.aberr = pesadelo * 4;
  POS.flash = inv(T_SONHO_FIM - .25, T_SONHO_FIM, T);
} });
musica(0, 3.6, 'maravilha', .5); musica(3.6, T_SONHO_FIM, 'suspense', .5);
cue(.05, 'sonho', { dur: 3.8 }); cue(3.5, 'vibracao', { dur: 1.2 }); cue(3.7, 'notificacao'); cue(4.0, 'notificacao'); cue(4.3, 'queda');

// ================= QUARTO: despertar real, celular, notificações e levantar (plano-sequência) =================
// Origem do personagem = beira da cama. O corpo segue acordarLevantar() (física corporal do motor).
const QA = T_SONHO_FIM, T_ACORDA = PW('acorda', 6), T0_CAMA = T_ACORDA - ETAPAS_CAMA.desperta;      // olhos abrem em "acorda"
const T_PEGA = PW('acorda', 11) + .1, T_LE = T_PEGA + .9, T_LEVANTA = LI('davi_demitido') - .25;       // pega o celular / lê / levanta
const NOTIFS = [[PW('acorda', 14), 'Sua vaga agora é de uma IA', 'IA · Recursos Humanos', '#7a3fb0'], [PW('acorda', 16), 'Grupo do trabalho: 47 mensagens', 'Equipe Atendimento', '#36a46a'],
  [PW('acorda', 18) + .1, 'Último salário depositado', 'Banco', '#2f7fd0'], [PW('acorda', 20) - .1, 'IA assume empregos no país', 'TV Notícias', '#e8484a']];
function bolhaNotif(T, t0, i, titulo, sub, cor) { const k = E.back(inv(t0, t0 + .28, T)); if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.translate(W / 2, 330 + i * 124 * E.out(cl((T - t0) / .3))); X.scale(.92 + .08 * k, .92 + .08 * k); X.globalAlpha = cl(k);
  X.shadowColor = 'rgba(10,6,20,.45)'; X.shadowBlur = 24; rr(-410, -54, 820, 108, 26, 'rgba(255,255,255,.97)', 0); X.shadowColor = 'transparent';
  rr(-390, -36, 72, 72, 18, cor, 0); txt(sub, 30, -20, 26, '#6a5f80', { font: 'Inter,sans-serif', weight: '800' }); txt(titulo, 30, 18, 38, '#1d1428'); X.restore() }
plano({ id: 'quarto', a: QA, b: LF('davi_demitido') + .4, trans: { tipo: 'flash', d: .3 }, leg: { y: 1380, alt: 560 }, desenha(T, tl) {
  const tc = T - T0_CAMA, lendo = T >= T_LE, levantando = T >= T_LEVANTA;
  // tempo do corpo: até sentar (2,9 s) segue a cama; parado sentado lendo; depois termina de levantar
  let tCorpo = cl(tc, 0, ETAPAS_CAMA.giraIni); if (levantando) tCorpo = lerp(ETAPAS_CAMA.giraIni, ETAPAS_CAMA.fim, cl((T - T_LEVANTA) / 3.2));
  const p = acordarLevantar(Math.max(0, tCorpo));
  // pegar o celular da coberta (inclina e alcança), trazer ao peito, segurar enquanto levanta
  const cel = [-120, -198], pega = inv(T_PEGA, T_PEGA + .55, T), traz = inv(T_PEGA + .55, T_LE, T);
  if (T >= T_PEGA && !levantando) { p.inclTronco = (p.inclTronco || 0) + .38 * Math.sin(pega * PI / 2) * (1 - traz); p.maosMundo = [traz < 1 ? [lerp(lerp(30, cel[0], E.inOut(pega)), -40, E.inOut(traz)), lerp(lerp(-300, cel[1], E.inOut(pega)), -520, E.inOut(traz))] : null, p.maosMundo ? p.maosMundo[1] : null]; if (traz >= 1) p.maos = [[96, -420], p.maos ? p.maos[1] : undefined] }
  if (levantando) { p.maosMundo = [null, p.maosMundo ? p.maosMundo[1] : null]; p.maos = [[96, -420], p.maos ? p.maos[1] : undefined] }
  const segura = T >= T_PEGA + .45;
  // câmera: rosto dormindo -> relógio -> rosto -> recua ao sentar -> aproxima no celular -> acompanha o levantar
  const cam = kf(T, [[QA, [-430, -300, 2.0]], [QA + .45, [-420, -300, 2.05]], [PW('acorda', 0) + .5, [320, -330, 2.15], 'inOut'], [PW('acorda', 3) + .45, [330, -335, 2.2]], [T_ACORDA - .35, [-420, -310, 1.9], 'inOut'],
    [T_PEGA, [-260, -420, 1.35], 'inOut'], [T_LE + .3, [-170, -520, 1.7], 'inOut'], [T_LEVANTA, [-150, -540, 1.75]], [T_LEVANTA + 3.2, [40, -560, 1.35], 'inOut'], [T_LEVANTA + 5, [60, -560, 1.3]]]);
  CAM.x = cam[0] + noise1(T * .7) * 8; CAM.y = cam[1] + noise1(T * .6 + 9) * 6; CAM.z = cam[2]; CAM.f = T > PW('acorda', 0) && T < T_ACORDA - .8 ? 1.02 : 1; CAM.ab = 18; camShake(T, [[QA + .05, .25, 3], [PW('acorda', 20), .2, 3]]);
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#2b263a'; X.fillRect(0, 0, W, H);
  camada(.95, () => { X.drawImage(quartoDetalhado(), -1500, -1200); telaTV(330, -820, T, 1); X.save(); X.translate(840, -445); X.scale(.95, .95); telaNotebook(0, 0, T); X.restore(); luzPersiana(T, -1060, -980, 1) });
  camada(1, () => {
    camaV2(0, 0); criadoMudo(330, 0); relogio(330, -230, T, T > PW('acorda', 0) - .3 && T < T_ACORDA + 1);
    if (!segura) celularMesa(cel[0], cel[1] + 2, T, T > PW('acorda', 0) - .2 && T < T_PEGA + .4, T > PW('acorda', 0) ? 1 : 0);
    pessoa(DAVI_CASA, { x: 0, y: 0, s: 1, yaw: .85, dir: 1, t: T, ...p,
      ex: levantando ? expEm(T, [[T_LEVANTA, 'surpresa'], [PW('davi_demitido', 2) - .2, 'desespero']]) : lendo ? expEm(T, [[T_LE, 'curioso'], [NOTIFS[0][0] + .4, 'surpresa'], [NOTIFS[3][0], 'susto']]) : (EXP[p.ex] || EXP.neutro),
      piscar: tc < ETAPAS_CAMA.desperta ? 1 : (p.piscar ?? piscada(T, 3)), boca: bocaFala(T, fon('davi_demitido')), olhar: lendo ? [.4, .5] : [0, 0],
      formaMaos: segura ? ['segura', (p.formaMaos || [])[1] || 'relaxada'] : p.formaMaos, item: [segura ? () => { X.rotate(-.9); celular(4, -24, .42, 0, '', 1) } : null, null] });
    if (tc < ETAPAS_CAMA.giraIni) cobertor(0, 0, 1 - inv(ETAPAS_CAMA.sentaIni, ETAPAS_CAMA.giraIni, tc) * .9);
  });
  // luz da TV pulsando no rosto e foco nas notificações
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = `rgba(90,140,255,${.12 + .06 * Math.sin(T * 7)})`; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  NOTIFS.forEach(([t0, a1, b1, c1], i) => { if (!levantando || T < T_LEVANTA + 1.2) bolhaNotif(T, t0, i, a1, b1, c1) });
  POS.tinta = [255, 200, 150, .07]; POS.vinheta = .55; POS.bloom = .28; POS.contraste = 1.05;
} });
cue(QA, 'impacto_suave'); cue(PW('acorda', 0) - .3, 'despertador', { dur: 1.4 }); cue(PW('acorda', 0) - .2, 'vibracao', { dur: T_PEGA - PW('acorda', 0) + .3 });
NOTIFS.forEach(([t0]) => cue(t0, 'notificacao')); cue(T_LE, 'tv_noticias', { dur: LI('davi_demitido') - T_LE }); cue(PWF('davi_demitido', 1) + .15, 'whoosh');
musica(QA, PW('acorda', 14) - .1, 'silencio', 0); musica(PW('acorda', 14) - .1, LF('davi_demitido') + .4, 'suspense', .4);

// ================= todos: montagem por profissão (palavra a palavra) =================
const PT = LF('davi_demitido') + .4;
plano({ id: 'todos', a: PT, b: LF('todos') + .3, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  const w = [PW('todos', 5), PW('todos', 6), PW('todos', 7), PW('todos', 8), PW('todos', 9)].map(x => x - .08);
  const seg = T < w[0] ? 0 : T < w[1] ? 1 : T < w[2] ? 2 : T < w[3] ? 3 : T < w[4] ? 4 : 5, u = T - [PT, ...w][seg];
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (seg === 0) { CAM.x = -100 + tl * 60; CAM.y = -480; CAM.z = 1; rua(T, { p1: () => { andar(POVO[0], T, -700, 90, .95, 40, EXP.neutro, {}, PT); andar(POVO[1], T, 600, -80, .95, 40, EXP.neutro, {}, PT); andar(DAVI, T, -200, 70, 1, 40, EXP.tristeza, {}, PT) } }) }
  else if (seg === 1) { CAM.x = -300 + u * 900; CAM.y = 200; CAM.z = 1.4; CAM.f = 1.08; CAM.ab = 14; rua(T, { rua: () => rastro(dt => carroAutonomo(-500 + (u + dt) * 900, 470, 1, (u + dt) * 20, '#e8484a'), 3, .02) }) }
  else if (seg === 2) { CAM.x = 0; CAM.y = -420; CAM.z = 1.2 + u * .05; CAM.ab = 10; X.setTransform(1, 0, 0, 1, 0, 0); camada(.95, () => X.drawImage(mercado(), -1200, -1100)); camada(1, () => { caixaMercado(80, 40, 1); robo(200, 40, .9, T, { dir: -1, bracos: [[110, -300 + Math.sin(T * 8) * 30], [-60, -220]] }); andar(POVO[2], T, -600, 120, .95, 40, EXP.neutro, {}, T - u) }) }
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
  rua(T, { p1: () => { for (let i = 0; i < 20; i++) { const C = POVO[i % 4], v = (40 + 30 * hash(i)) * (i % 2 ? 1 : -1), x0 = -1700 + i * 175 - v * PF, x = x0 + v * T; const acesa = hash(i * 7) < .4 && k40 > hash(i * 3) * .9;
        if (acesa) { X.save(); X.globalAlpha = .55 * k40; ci(x, -260, 130, '#b98cff', 0); X.restore() } andar(C, T, x0, v, .8, 40) } } });
  titulo(T, PW('fmi', 10) - .2, this.b + .2, [[['~40%', '#ffb36b']], [['dos empregos podem ser afetados', '#ffffff']], [['(FMI, 2024)', '#cfc6e6']]], 380, 46);
} });
musica(PF, LF('fmi') + .3, 'tensao', .4); cue(PW('fmi', 10), 'brilho');

// ================= hipótese: todos acendem; 3 perguntas =================
const PH = LF('fmi') + .3;
plano({ id: 'hipotese', a: PH, b: LF('hipotese') + .55, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const kall = E.out(inv(PW('hipotese', 4) - .2, PW('hipotese', 4) + .6, T));
  CAM.x = 0; CAM.y = lerp(-1000, -1150, tl / 5); CAM.z = lerp(.62, .55, tl / 5); CAM.ab = 3;
  rua(T, { pal: palMix2(PALETAS.manha, PALETAS.tensao, kall * .6), p1: () => { for (let i = 0; i < 20; i++) { const v = (40 + 30 * hash(i)) * (i % 2 ? 1 : -1), x0 = -1700 + i * 175 - v * PF, x = x0 + v * T; X.save(); X.globalAlpha = .55 * kall; ci(x, -260, 130, '#b98cff', 0); X.restore(); andar(POVO[i % 4], T, x0, v, .8, 40, kall > .5 ? EXP.surpresa : EXP.neutro) } } });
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
cue(P1a - .25, 'flash_som'); cue(PW('renda', 12), 'moedas', { dur: 3.5 }); musica(P1a, LI('renda') - .1, 'silencio', 0); musica(LI('renda') - .1, LF('renda') + .4, 'esperanca', .4);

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
cue(P2a - .25, 'flash_som'); cue(PW('donos', 7), 'zumbido_servidor', { dur: 1.2 }); cue(PW('donos', 9), 'vento_suave', { dur: 1.4 }); musica(P2a, LI('donos') - .1, 'silencio', 0); musica(LI('donos') - .1, LF('donos') + .45, 'tensao', .4);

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
cue(P3a, 'chuva', { dur: LF('nada') - P3a + .6 }); cue(PW('nada', 12), 'impacto_suave'); musica(P3a, LI('nada') - .1, 'silencio', 0); musica(LI('nada') - .1, LF('nada') + .55, 'suspense', .5);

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
