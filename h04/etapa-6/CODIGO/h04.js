// ===== h04 — E se a inteligência artificial substituísse todos os empregos amanhã? =====
// Equilíbrio: hipótese explícita, número com fonte (FMI), três perguntas respondidas com o que economistas
// debatem (renda básica, concentração de riqueza, risco para quem não tem posses) e a virada (custos menores).
const CH = { 'artificial.': '#7a3fb0', 'vibrar.': '#e8622c', 'robô?': '#7a3fb0', 'quarenta': '#e8622c', 'por': null, 'todos.': '#d93a3a', 'aluguel?': '#e8622c', 'rico?': '#e8622c', 'renda': '#2f9a63', 'básica:': '#2f9a63', 'desigualdade': '#d93a3a', 'baratos.': '#2f9a63', 'cuidar,': '#2f7fd0', 'criar': '#2f7fd0', 'conversar.': '#2f7fd0', 'favor!': '#7a3fb0', 'sim': '#2f9a63', 'não.': '#d93a3a' };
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

// ================= QUARTO ÚNICO (C7.1): o mesmo ambiente nos planos quarto, real e davi_fim =================
// Mundo do quarto: x para a direita, y para baixo (piso y = 0), z = profundidade. A frente da cama, do criado-mudo,
// da escrivaninha e da cadeira fica em z = 0 (contato corporal da física continua valendo); a parede do fundo fica
// em z = QUARTO_ZF, atrás de todos os móveis (antes ela era uma imagem plana e os móveis "entravam" na parede).
// O ponto de fuga acompanha o centro do enquadramento (fx = CAM.x): ao mover a câmera, as laterais dos móveis mudam.
const QUARTO_ZF = 320, Q_MESA = 600, Q_CADEIRA = 520, Q_NOTE = 740, Q_MESA_H = 270;   // mesa de 330 ficava acima do ombro sentado (-302)
function quartoC7(T, o = {}) {
  perspDef({ hz: -560, fx: CAM.x, d: 1600 });
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#3b3550'; X.fillRect(0, 0, W, H);              // parede acima do recorte
  camada(1, () => {
    planoLocalC7(0, 0, QUARTO_ZF, () => { X.drawImage(quartoDetalhado(), -1500, -1200); luzPersiana(T, -1060, -980, o.luz ?? .5) });
    poliPersp([[-2600, 0, QUARTO_ZF], [2600, 0, QUARTO_ZF], [2600, 0, -1250], [-2600, 0, -1250]], '#5a4636', 0);   // piso em perspectiva
    X.save(); X.globalAlpha *= .32; for (let x = -2550; x <= 2550; x += 150) linhaPerspC7([x, 0, QUARTO_ZF], [x, 0, -1250], 4, '#2e2219');
    for (const z of [260, 170, 60, -80, -260]) linhaPerspC7([-2600, 0, z], [2600, 0, z], 3, '#2e2219'); X.restore();
    linhaPerspC7([-2600, 0, QUARTO_ZF], [2600, 0, QUARTO_ZF], 6, '#4a3f5e');                                 // rodapé
    tvParedePersp(450, -840, QUARTO_ZF - 26, T, { brilho: o.tv ?? 1 });
    camaPersp(0, 0, o.cama || {});
    criadoMudoPersp(330, 0); if (o.criado) o.criado();
    escrivaninhaPersp(Q_MESA, 0, { altura: Q_MESA_H });
    planoLocalC7(1150, -Q_MESA_H, 150, () => copoVazio(0, 0));
    const teclado = notebookPerspC7(Q_NOTE, -Q_MESA_H, 30, T, { modo: o.modo || 'email' });
    cadeiraPersp(Q_CADEIRA, 0, { etapa: 'fundo' }); if (o.uniforme !== false) uniformeCadeiraPersp(Q_CADEIRA, 130, -350);
    if (o.pessoaNaFrente) cadeiraPersp(Q_CADEIRA, 0, { etapa: 'frente' });   // pessoa à frente da cadeira (z < 0): cadeira inteira antes
    if (o.pessoa) o.pessoa(teclado);
    if (!o.pessoaNaFrente) cadeiraPersp(Q_CADEIRA, 0, { etapa: 'frente' });
    if (o.depois) o.depois();
  });
}
// ponto do mundo -> referencial local de uma pessoa desenhada em [px, py] com escala k e direção dir
const paraLocal = (a, px, py, k, dir = 1) => [(a[0] - px) / (k * dir), (a[1] - py) / k];
// ================= INTERIORES EM PERSPECTIVA (C7.2): mercado, consultório e cobertura do executivo =================
// Mesma convenção do quarto: frente dos móveis em z = 0, parede do fundo em z = o.zf, ponto de fuga no centro do
// enquadramento. Quem fica "no chão da frente" (y = 40 nas cenas antigas) está em z ≈ -106 (persp(x, 0, -106) ≈ 40).
const Z_FRENTE = -106;
function interiorPersp(T, img, o = {}) {
  perspDef({ hz: -560, fx: CAM.x, d: 1600 }); const zf = o.zf ?? 380;
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = o.parede || '#f4efe6'; X.fillRect(0, 0, W, H);
  camada(1, () => {
    planoLocalC7(0, 0, zf, () => X.drawImage(img, -1200, -1100));
    poliPersp([[-2600, 0, zf], [2600, 0, zf], [2600, 0, -1250], [-2600, 0, -1250]], o.piso || '#d9d4cc', 0);
    X.save(); X.globalAlpha *= .25; for (let x = -2400; x <= 2400; x += 200) linhaPerspC7([x, 0, zf], [x, 0, -1250], 3, shade(o.piso || '#d9d4cc', -.35));
    for (const z of [zf - 120, 120, -60, -300]) linhaPerspC7([-2600, 0, z], [2600, 0, z], 3, shade(o.piso || '#d9d4cc', -.35)); X.restore();
    linhaPerspC7([-2600, 0, zf], [2600, 0, zf], 6, shade(o.piso || '#d9d4cc', -.45));
    if (o.cena) o.cena();
  });
}
// robô em pé atrás de um balcão: desenhado só acima da borda de trás do tampo (o balcão o esconde da cintura para baixo)
function roboAtras(x, z, sBase, T, o, bordaY) { const [px, py, k] = posPersp(x, z); X.save(); X.beginPath(); X.rect(-1e5, -1e5, 2e5, 1e5 + bordaY); X.clip(); robo(px, py, sBase * k, T, o(px, py, sBase * k)); X.restore() }
// mercado: duas prateleiras na parede, caixa com esteira e o robô operador atrás (mão sobre o scanner)
function mercadoCena(T, o = {}) {
  const CX = -220, CZ = 0, CW = 600, CP = 210;
  prateleiraPersp(-940, 210, { semente: 3 }); prateleiraPersp(320, 210, { semente: 11 });
  const cx = caixaMercadoPersp(CX, CZ, { T });
  const borda = persp(0, -270, CZ + CP)[1], sc = cx.scanner.mundo, alvo = persp(sc[0], sc[1] - 60 - Math.max(0, Math.sin(T * 6)) * 25, sc[2]);
  const passa = Math.max(0, Math.sin(T * 6));   // produto descendo sobre o scanner: o leitor acende quando ele passa
  roboAtras(80, CP + 60, .9, T, (px, py, ks) => { const m = [(alvo[0] - px) / -ks, (alvo[1] - py) / ks]; return { dir: -1, bracos: [m, [-60, -210]], item: () => { X.translate(m[0], m[1]); rr(-22, -66, 44, 58, 6, CORES_PROD_C72[Math.floor(T * 6 / TAU) % 6], 3); rr(-16, -50, 32, 16, 2, '#f5eddb', 0) } } }, borda);
  if (passa > .55) { X.save(); X.globalAlpha *= (passa - .55) * 2.2; X.globalCompositeOperation = 'screen'; const a = persp(sc[0] - 30, sc[1] - 2, sc[2] - 10), b = persp(sc[0] + 30, sc[1] - 2, sc[2] - 10), c = persp(sc[0], sc[1] - 70, sc[2]);
    poly([a, b, c], 'rgba(255,70,60,.55)', 0); line(a[0], a[1], b[0], b[1], 4, '#ff5a50'); X.restore() }
  if (!o.semLuminarias) for (const lx of [-560, 0, 560]) planoLocalC7(lx, -1180, 120, () => { line(0, 0, 0, 170, 4, '#6a6f78'); poly([[-70, 230], [70, 230], [36, 170], [-36, 170]], '#3e4a5c', 3);   // luminárias pendentes
    X.save(); X.globalAlpha *= .22; X.globalCompositeOperation = 'screen'; poly([[-62, 230], [62, 230], [210, 620], [-210, 620]], '#fff3cf', 0); X.restore(); el(0, 232, 52, 8, '#fff6d8', 0) });
  if (o.depois) o.depois();
}
function consultorioCena(T, o = {}) {
  mesaMedicoPersp(-760, 60);
  macaPersp(80, 0);
  if (o.pessoas) o.pessoas();
}
// ================= abertura (item 18 e 30): sem sonho. O fato principal aparece logo: notificação de demissão =================
// ================= QUARTO: despertar real, celular, notificações e levantar (plano-sequência) =================
// Origem do personagem = beira da cama. O corpo segue acordarLevantar() (física corporal do motor).
const QA = 0, T_ACORDA = PW('abertura', 6), T0_CAMA = T_ACORDA - ETAPAS_CAMA.desperta;      // abre os olhos em "Davi" (reação mais cedo)
const T_SENTADO = T0_CAMA + ETAPAS_CAMA.pesChao, T_PEGA = Math.max(T_SENTADO + .1, PW('acorda', 2) - .15), T_LE = T_PEGA + 1.0, T_LEVANTA = LI('davi_demitido') - .25;   // pega o celular junto com a palavra "pega"
const CEL = [268, -234];                                                                              // celular em pé no criado-mudo
// O acontecimento principal acontece no cenário (tela do celular) e é reforçado pela notificação grande na tela.
const NOTIF = [{ t: .35, fim: 3.4, titulo: 'Sua vaga agora é de uma IA', sub: 'IA · Recursos Humanos', cor: '#7a3fb0', escala: 1.12 },
  { t: T_LE, fim: T_LEVANTA + 1.2, titulo: 'Sua vaga agora é de uma IA', sub: 'IA · Recursos Humanos', cor: '#7a3fb0' },
  { t: T_LE + .6, fim: T_LEVANTA + 1.2, titulo: 'Grupo do trabalho: 47 mensagens', sub: 'Equipe Atendimento', cor: '#36a46a' },
  { t: T_LE + 1.2, fim: T_LEVANTA + 1.2, titulo: 'Último salário depositado', sub: 'Banco', cor: '#2f7fd0' },
  { t: T_LE + 1.8, fim: T_LEVANTA + 1.2, titulo: 'IA assume empregos no país', sub: 'TV Notícias', cor: '#e8484a' }];
plano({ id: 'quarto', a: QA, b: LF('davi_demitido') + .4, leg: { y: 1420, alt: 1420 }, desenha(T, tl) {
  const tc = T - T0_CAMA, levantando = T >= T_LEVANTA, lendo = T >= T_LE;
  let tCorpo = Math.min(Math.max(0, tc), ETAPAS_CAMA.levantaIni - .05);                                 // deita → senta → beira da cama
  if (levantando) tCorpo = lerp(ETAPAS_CAMA.levantaIni, ETAPAS_CAMA.fim, cl((T - T_LEVANTA) / 1.9));
  const p = acordarLevantar(tCorpo);
  // pegar o celular: a mão vai do colchão ao criado-mudo e volta à frente do peito (nunca passa pelo rosto)
  const kp = inv(T_PEGA, T_PEGA + 1.0, T), segura = T >= T_PEGA + .5;
  if (T >= T_PEGA && !levantando) {
    p.inclTronco = (p.inclTronco || 0) + .32 * Math.sin(Math.min(kp, .5) * PI) * (kp < .5 ? 1 : 1 - (kp - .5) * 2) + (kp >= 1 ? .1 : 0);
    p.maosMundo = [caminhoMao(kp, [[50, -CAMA_TOPO - 4], [CEL[0], CEL[1] - 60], [104, -232]]), p.maosMundo ? p.maosMundo[1] : null];
  }
  if (levantando) { p.maosMundo = [null, p.maosMundo ? p.maosMundo[1] : null]; p.maos = [[96, -420], p.maos ? p.maos[1] : undefined] }
  // câmera: detalhe do celular e do relógio → rosto no travesseiro → acompanha sentar, pegar e ler → levantar
  const cam = kf(T, [[0, [320, -280, 3.0]], [PW('abertura', 4), [320, -280, 3.05]], [PW('abertura', 7), [-540, -290, 2.0], 'inOut'], [T_ACORDA + .4, [-520, -300, 1.9]],
    [T0_CAMA + ETAPAS_CAMA.giraIni, [-220, -400, 1.5], 'inOut'], [T_PEGA, [90, -380, 1.5], 'inOut'], [T_LE + .2, [60, -360, 1.9], 'inOut'], [T_LEVANTA, [60, -380, 1.85]], [T_LEVANTA + 2, [60, -560, 1.35], 'inOut']]);
  CAM.x = cam[0] + noise1(T * .7) * 6; CAM.y = cam[1] + noise1(T * .6 + 9) * 5; CAM.z = cam[2]; CAM.f = 1; CAM.ab = 18; camShake(T, [[NOTIF[4].t, .2, 3]]);
  quartoC7(T, { cama: { afunda: p.afunda, cabeca: tc < ETAPAS_CAMA.sentaIni ? p.cabecaX : undefined }, modo: 'email',
    criado: () => { relogio(380, -230, T, T < T_ACORDA + 1); if (!segura) celularEmPe(CEL[0], CEL[1] + 8, T, T > .2 && T < T_PEGA, T > .3 ? 'x' : '') },
    pessoa: () => {
    if (tc < ETAPAS_CAMA.pesChao - .15) chinelosChao(150, 0, DAVI_CASA.sapato);
    pessoa({ ...DAVI_CASA, calcado: tc < ETAPAS_CAMA.pesChao - .15 ? 'descalco' : 'chinelo' }, { x: 0, y: 0, s: 1, yaw: tc < ETAPAS_CAMA.giraIni ? .85 : .5, dir: 1, t: T, ...p, cotovelo: segura ? [[-.2, 1], null] : undefined,
      ex: levantando ? expEm(T, [[T_LEVANTA, 'surpresa'], [PW('davi_demitido', 2) - .2, 'desespero']]) : lendo ? expEm(T, [[T_LE, 'curioso'], [T_LE + .5, 'surpresa'], [NOTIF[4].t, 'susto'], [NOTIF[4].t + .6, 'choque']]) : (EXP[p.ex] || EXP.neutro),
      piscar: tc < ETAPAS_CAMA.desperta ? 1 : (p.piscar ?? piscada(T, 3)), boca: bocaFala(T, fon('davi_demitido')), olhar: segura ? [.35, .6] : [0, 0],
      formaMaos: segura ? ['celular', (p.formaMaos || [])[1] || 'relaxada'] : p.formaMaos, item: [segura ? () => celularNaMao(-1.1, true, DAVI_CASA.pele) : null, null] });
    },
    depois: () => {
    if (tc < ETAPAS_CAMA.sentaIni) travesseiroFrente(0, 0, 1);
    if (tc < ETAPAS_CAMA.pesChao) cobertor(0, 0, 1 - inv(ETAPAS_CAMA.desperta + .3, ETAPAS_CAMA.giraIni, tc), { xQuadril: lerp(-310, -30, inv(ETAPAS_CAMA.giraIni, ETAPAS_CAMA.pesChao, tc)), xOmbro: -470, joelho: lerp(-60, 60, inv(ETAPAS_CAMA.giraIni, ETAPAS_CAMA.pesChao, tc)) });
    } });
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = `rgba(90,140,255,${.12 + .06 * Math.sin(T * 7)})`; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  pilhaNotificacoes(T, NOTIF.slice(0, 1), { y: 300 }); pilhaNotificacoes(T, NOTIF.slice(1), { y: 300 });
  POS.tinta = [255, 200, 150, .07]; POS.vinheta = .55; POS.bloom = .28; POS.contraste = 1.05;
} });
cue(.3, 'vibracao', { dur: T_PEGA + .3 });
NOTIF.forEach(n => cue(n.t, 'notificacao')); cue(T_LE, 'tv_noticias', { dur: LI('davi_demitido') - T_LE }); cue(PWF('davi_demitido', 1) + .15, 'whoosh');
musica(QA, LF('davi_demitido') + .4, 'suspense', .4);

// ================= todos: montagem por profissão (palavra a palavra) =================
const PT = LF('davi_demitido') + .4;
plano({ id: 'todos', a: PT, b: LF('todos') + .3, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  const w = [PW('todos', 5), PW('todos', 6), PW('todos', 7), PW('todos', 8), PW('todos', 9)].map(x => x - .08);
  const seg = T < w[0] ? 0 : T < w[1] ? 1 : T < w[2] ? 2 : T < w[3] ? 3 : T < w[4] ? 4 : 5, u = T - [PT, ...w][seg];
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (seg === 0) { CAM.x = -100 + tl * 60; CAM.y = -480; CAM.z = 1; rua(T, { p1: () => { andar(POVO[0], T, -700, 90, .95, 40, EXP.neutro, {}, PT); andar(POVO[1], T, 600, -80, .95, 40, EXP.neutro, {}, PT); andar(DAVI, T, -200, 70, 1, 40, EXP.tristeza, {}, PT) } }) }
  else if (seg === 1) { CAM.x = -300 + u * 900; CAM.y = 200; CAM.z = 1.4; CAM.f = 1.08; CAM.ab = 14; rua(T, { rua: () => rastro(dt => carroAutonomo(-500 + (u + dt) * 900, 470, 1, (u + dt) * 20, '#e8484a'), 3, .02) }) }
  else if (seg === 2) { CAM.x = 0; CAM.y = -400; CAM.z = 1.3 + u * .05; CAM.ab = 10; interiorPersp(T, mercadoParede(), { cena: () => mercadoCena(T, { depois: () => andar(POVO[2], T, -600, 120, .95, 40, EXP.neutro, {}, T - u) }) }) }
  else if (seg === 3) { CAM.x = 120; CAM.y = -380; CAM.z = 1.38 + u * .05; CAM.ab = 10; interiorPersp(T, consultorioParede(), { parede: '#e8f3f2', piso: '#bfd4d2', cena: () => consultorioCena(T, { pessoas: () => {
      const [px, py, k] = posPersp(340, 20); pessoa(POVO[3], { x: px, y: py, s: .95 * k, yaw: .4, dir: -1, t: T, ...sentar(1, { assento: 200, pesX: 120 }), ex: EXP.surpresa, piscar: piscada(T, 5) });   // paciente sentado na beira da maca
      const [rx, ry, rk] = posPersp(90, -40), rs = .95 * rk, peito = [292 + Math.sin(T * 1.6) * 6, -372 + Math.cos(T * 1.6) * 8];   // robô-médico ausculta o peito do paciente
      robo(rx, ry, rs, T, { dir: 1, bracos: [[(peito[0] - rx) / rs, (peito[1] - ry) / rs], [30, -250]] });
      const ouvido = [rx + 40 * rs, ry - 470 * rs]; X.beginPath(); X.moveTo(ouvido[0], ouvido[1]); X.bezierCurveTo(ouvido[0] + 60, ouvido[1] + 140, peito[0] - 90, peito[1] + 120, peito[0], peito[1]); X.strokeStyle = '#2b2f3a'; X.lineWidth = 6; X.stroke(); ci(peito[0], peito[1], 13, '#c9d3df', 3); ci(ouvido[0], ouvido[1], 7, '#2b2f3a', 0) } }) }) }
  else { CAM.x = 0; CAM.y = -300; CAM.z = 1.3 + u * .06; CAM.ab = 14; X.setTransform(1, 0, 0, 1, 0, 0); camada(.95, () => X.drawImage(dataCenter(T), -1300, -1100)); camada(1, () => { notebook(-160, -60, 1.0, T); robo(300, 40, .8, T, { dir: -1, bracos: [[150, -250], [-60, -210]] }) }) ; X.setTransform(1, 0, 0, 1, 0, 0); camLayer(.95); X.translate(220, 0); luzesServidor(T); X.setTransform(1, 0, 0, 1, 0, 0) }
} });
cue(PW('todos', 6), 'carro_passa', { perto: 1 }); cue(PW('todos', 7), 'bip_caixa'); cue(PW('todos', 8), 'bip_monitor'); cue(PW('todos', 9), 'teclado', { dur: 1.5 }); cue(PT, 'whoosh');
musica(PT, LF('todos') + .3, 'tensao', .45);

// C8.1: áreas reservadas declaradas ANTES do desenho (mesmo formato de REG.areas). A legenda fica em y≈1300 (±56).
const AREA_LEG = (y = 1300) => ({ x0: 90, y0: y - 60, x1: 990, y1: y + 60 });
const AREA_TIT = (a, b, y, tam, linhas = 1) => ({ a, b, x0: 120, y0: y - tam * .6, x1: 960, y1: y + tam * .6 + (linhas - 1) * tam * 1.15 });
// posição de cada pessoa da multidão (fmi/hipotese): a mesma fórmula do desenho, para a câmera (C8) seguir alguém
const vPovo = i => (40 + 30 * hash(i)) * (i % 2 ? 1 : -1), xPovo = (i, T) => -1700 + i * 175 - vPovo(i) * PF + vPovo(i) * T;
const ROSTO_POVO = 40 - 558 * .8;   // altura do rosto das pessoas da multidão (escala .8)
// ================= FMI: multidão, 40% acendem =================
const PF = LF('todos') + .3;
plano({ id: 'fmi', a: PF, b: LF('fmi') + .3, trans: DIRECAO.transicao({ motivo: 'revelacao' }), desenha(T, tl) {
  const k40 = E.inOut(inv(PW('fmi', 14) - .2, PW('fmi', 17), T));
  // C8: geral da rua → acompanha uma pessoa em "Fundo Monetário" → close no rosto em "inteligência" → geral para os 40% e o título
  tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'geral', alvo: { x: 0, y: -300, largura: 950, altura: 600 } },
    { t: PW('fmi', 4), tipo: 'medio', alvo: T => ({ x: xPovo(10, T), y: -210, largura: 260, altura: 520 }) },
    { t: PW('fmi', 10), tipo: 'close', alvo: T => ({ x: xPovo(10, T), y: ROSTO_POVO, largura: 150, altura: 170 }) },
    { t: PW('fmi', 13) - .25, tipo: 'geral', alvo: { x: 0, y: -260, largura: 1000, altura: 500 } }],
    { ambiente: 'multidao', areas: [AREA_TIT(PW('fmi', 14) - .2, this.b + .2, 380, 46, 3), AREA_LEG()] });
  rua(T, { p1: () => { for (let i = 0; i < 20; i++) { const C = POVO[i % 4], v = (40 + 30 * hash(i)) * (i % 2 ? 1 : -1), x0 = -1700 + i * 175 - v * PF, x = x0 + v * T; const acesa = hash(i * 7) < .4 && k40 > hash(i * 3) * .9;
        if (acesa) { X.save(); X.globalAlpha = .55 * k40; ci(x, -260, 130, '#b98cff', 0); X.restore() } andar(C, T, x0, v, .8, 40) } } });
  titulo(T, PW('fmi', 14) - .2, this.b + .2, [[['~40%', '#ffb36b']], [['dos empregos podem ser afetados', '#ffffff']], [['(FMI, 2024)', '#cfc6e6']]], 380, 46);
} });
musica(PF, LF('fmi') + .3, 'tensao', .4); cue(PW('fmi', 14), 'brilho');

// ================= hipótese: todos acendem; 3 perguntas =================
const PH = LF('fmi') + .3;
plano({ id: 'hipotese', a: PH, b: LF('hipotese') + .55, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const kall = E.out(inv(PW('hipotese', 4) - .2, PW('hipotese', 4) + .6, T));
  // C8: geral → médio da multidão acendendo ("todos") → Davi no meio dela ("o Davi") → close no rosto em "e o aluguel?"
  tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'geral', alvo: { x: 0, y: -260, largura: 950, altura: 500 } },
    { t: PW('hipotese', 4), tipo: 'medio', alvo: { x: 0, y: -230, largura: 700, altura: 520 }, dolly: .04 },
    { t: PW('hipotese', 12), tipo: 'medio', alvo: { x: 40, y: -260, largura: 280, altura: 620 } },
    { t: PW('hipotese', 16), tipo: 'close', alvo: { x: 46, y: -518, largura: 200, altura: 220 } }],
    { ambiente: 'rua', areas: [{ a: PH + .1, b: this.b, x0: 80, y0: 280, x1: 960, y1: 390 }, AREA_TIT(PW('hipotese', 16), this.b + .2, 760, 84), AREA_LEG()] });
  rua(T, { pal: palMix2(PALETAS.manha, PALETAS.tensao, kall * .6), p1: () => { for (let i = 0; i < 20; i++) { const v = (40 + 30 * hash(i)) * (i % 2 ? 1 : -1), x0 = -1700 + i * 175 - v * PF, x = x0 + v * T; X.save(); X.globalAlpha = .55 * kall; ci(x, -260, 130, '#b98cff', 0); X.restore(); andar(POVO[i % 4], T, x0, v, .8, 40, kall > .5 ? EXP.surpresa : EXP.neutro) }
    pessoa(DAVI, { x: 40, y: 40, s: 1, yaw: .15, t: T, ex: expEm(T, [[PH, 'preocupado'], [PW('hipotese', 16), 'medo']]), piscar: piscada(T, 12), olhar: [0, .1], maos: [[70, -250], [-70, -250]], formaMaos: ['relaxada', 'relaxada'] }) } });   // Davi parado: a multidão passa por ele
  selo(T, PH + .1, this.b, 'HIPÓTESE: 100% dos empregos', '#ffe08a'); titulo(T, PW('hipotese', 16), this.b + .2, [['E O ALUGUEL?']], 760, 84, '#ffffff'); POS.tinta = PALETAS.tensao.tinta;
} });
cue(PW('hipotese', 4), 'impacto_suave'); cue(PW('hipotese', 16), 'riser', { dur: 1.0 }); musica(PH, LF('hipotese') + .55, 'suspense', .45);

// ================= renda básica (sem cartões numerados: item 8): impostos das máquinas viram moedas para todos =================
const P1a = LF('hipotese') + .55; let MR = null;
function _semUso_cartaoPergunta(T, a, b, n, texto, cor) { const k = E.back(inv(a, a + .35, T)) * (1 - inv(b - .3, b, T)); if (k <= 0) return; X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.translate(W / 2, 520); X.scale(k, k); ci(0, -150, 80, cor, 6); txt(String(n), 0, -144, 96, '#fff'); txt(texto, 0, 10, 64, '#ffffff', { lw: 14, stroke: 'rgba(15,10,25,.9)' }); X.restore() }
plano({ id: 'renda', a: P1a, b: LF('renda') + .4, trans: DIRECAO.transicao({ motivo: 'reflexao', anterior: 'corte', duracao: LF('renda') + .4 - P1a }), desenha(T, tl) {
  if (!MR) { MR = new Mundo({ t0: this.a, dur: this.b - this.a + 1, chao: 40, g: 2200, semente: 33 }); MR.moedas = [];
    for (let i = 0; i < 60; i++) MR.moedas.push(MR.corpo({ x: 620 + hash(i) * 120, y: -760 - hash(i + 4) * 200, w: 26, h: 26, forma: 'circulo', m: .4, cd: .1, solto: PW('renda', 12) + i * .06, vx: -500 - hash(i + 2) * 900, vy: -300 - hash(i + 5) * 300, r: .45, mu: .3 })) }
  // C8.1: geral → fábrica e robôs em "cobrar impostos" → aberto para o fluxo até o governo → pessoas recebendo em "dividir com todo mundo"
  tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'geral', alvo: { x: -80, y: -250, largura: 1000, altura: 560 }, telaY: 1150 },
    { t: PW('renda', 8), tipo: 'medio', alvo: { x: -620, y: -300, largura: 620, altura: 620 } },
    { t: PW('renda', 11), tipo: 'geral', alvo: { x: 30, y: -420, largura: 1200, altura: 760 }, telaY: 1120 },
    { t: PW('renda', 16), tipo: 'medio', alvo: { x: 180, y: -300, largura: 720, altura: 640 } }],
    { ambiente: 'rua', areas: [AREA_TIT(PW('renda', 5) - .1, this.b + .2, 380, 64), AREA_LEG()] });
  desenhaCeu(PALETAS.manha, [880, 320, 60]); camada(.1, () => nuvens(T, 6, -1300, 600, 25, 1.3)); camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(1, () => { rr(-2600, 40, 5200, 1200, 0, '#d9d4cc', 0); fabricaFora(-620, 40, .72, T);
    robo(-950, 40, .5, T, {}); robo(-300, 40, .5, T + 1, { dir: -1 }); predioGoverno(720, 40, .8);
    // fluxo: fábrica -> impostos -> moedas
    const fl = inv(PW('renda', 9), PW('renda', 11), T); if (fl > 0) { X.setLineDash([24, 18]); X.lineDashOffset = -T * 120; X.strokeStyle = 'rgba(255,207,58,.9)'; X.lineWidth = 14; X.beginPath(); X.moveTo(-620, -380); X.quadraticCurveTo(0, -820, 640, -480); X.stroke(); X.setLineDash([]) }
    for (let i = 0; i < 5; i++) { const x = -120 + i * 150; pessoa(POVO[i % 4], { x, y: 40, s: .8, yaw: .2, dir: i % 2 ? -1 : 1, t: T, ex: T > PW('renda', 14) ? EXP.alegria : EXP.neutro, piscar: piscada(T, i + 3), maos: T > PW('renda', 13) ? [[150, -680], [-86, -203]] : undefined, formaMaos: ['aberta', 'relaxada'] }) }
    for (const b of MR.moedas) { if (T < b.solto) continue; const [x, y, a] = MR.estado(b, T); moeda(x, y, a, 1) } });
  titulo(T, PW('renda', 5) - .1, this.b + .2, [[['RENDA BÁSICA', '#7fe0a8']]], 380, 64);
} });
cue(PW('renda', 12), 'moedas', { dur: 3.5 }); musica(P1a, LF('renda') + .4, 'esperanca', .4);

// ================= P2: quem seria rico — donos das máquinas, servidores, energia e terra =================
const P2a = LF('renda') + .4;
plano({ id: 'donos', a: P2a, b: LF('donos') + .45, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  const w = [PW('donos', 10), PW('donos', 12), PW('donos', 15), 1e9].map(x => x - .1); const seg = T < w[0] ? 0 : T < w[1] ? 1 : T < w[2] ? 2 : 3, u = T - [this.a, ...w][seg];
  if (seg === 0) { CAM.x = lerp(-80, 40, u / 2) + 160; CAM.y = -340; CAM.z = 1.42 + u * .05; CAM.ab = 12;
    interiorPersp(T, cobertura(T), { zf: 520, parede: '#2b2f3a', piso: '#3a2f2a', cena: () => {
      // o dono sentado na cadeira executiva, ATRÁS da mesa; o robô entrega a bandeja pela frente
      cadeiraExecutivaPersp(180, 300, { etapa: 'fundo' });
      const [px, py, k] = posPersp(180, 370); pessoa(DONO, { x: px, y: py, s: k, yaw: .25, dir: 1, t: T, ...sentar(1, { assento: 170, pesX: 120 }), ex: EXP.determinado, piscar: piscada(T, 11), maosMundo: null, maos: [[96, -300], [-90, -300]], formaMaos: ['aberta', 'relaxada'] });
      cadeiraExecutivaPersp(180, 300, { etapa: 'frente' });
      const mesa = mesaExecutivoPersp(-120, 0); monitorPerspC72(mesa.monitor.mundo[0], -270, mesa.monitor.mundo[2]);
      const mo = mesa.moedas.p; pilhaMoedas(mo[0], mo[1], 6 + Math.floor(u * 8)); pilhaMoedas(mo[0] + 80, mo[1], 4 + Math.floor(u * 6));
      const desce = E.inOut(inv(this.a + .3, this.a + 1.1, T)), by = lerp(-330, -272, desce), bE = persp(150, by, 30), bD = persp(270, by, 30);   // a bandeja desce e pousa no tampo
      tampoC72(150, by, 30, 120, 70, '#c9d3df', 3); for (let i = 0; i < 3; i++) { const m = persp(180 + i * 30, by - 4, 60); el(m[0], m[1] - 6, 14, 5, '#ffcf3a', 2) }
      const [rx, ry, rk] = posPersp(390, -150), rs = .78 * rk; robo(rx, ry, rs, T, { dir: -1, bracos: [[(bD[0] - rx) / -rs, (bD[1] - ry) / rs], [(bE[0] + 60 - rx) / -rs, (bE[1] - ry) / rs]] });
    } }) }
  else if (seg === 1) { CAM.x = u * 60; CAM.y = -420; CAM.z = 1.1 + u * .04; CAM.ab = 10; X.setTransform(1, 0, 0, 1, 0, 0); camada(.95, () => X.drawImage(dataCenter(T), -1300, -1100)); X.setTransform(1, 0, 0, 1, 0, 0); camLayer(.95); luzesServidor(T); X.setTransform(1, 0, 0, 1, 0, 0) }
  else if (seg === 2) { CAM.x = u * 80; CAM.y = -500; CAM.z = .7; CAM.ab = 3; desenhaCeu(PALETAS.manha, [800, 400, 70]); camada(.5, () => { for (let i = 0; i < 6; i++) turbina(-1400 + i * 520, 0, .9, T) }); camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#7fb35a', 0); for (let i = 0; i < 10; i++) painelSolar(-1300 + i * 280, 120, 1) }) }
  else { CAM.x = -150 + u * 120; CAM.y = -300; CAM.z = .95; CAM.ab = 4; desenhaCeu(PALETAS.tarde, [300, 640, 90]); camada(.1, () => nuvens(T, 5, -1200, 500, 20, 1.3)); camada(1, () => { X.drawImage(fazenda(T), -1500, -1100); robo(100 + u * 60, 120, .7, T, { dir: 1, bracos: [[90, -150], [-60, -210]] }) }) }
  POS.tinta = PALETAS.tarde.tinta;
} });
cue(PW('donos', 10), 'zumbido_servidor', { dur: 1.2 }); cue(PW('donos', 12), 'vento_suave', { dur: 1.4 }); musica(P2a, LF('donos') + .45, 'tensao', .4);

// ================= P3: quem não tem nada — contraste e chuva =================
const P3a = LF('donos') + .45;
plano({ id: 'nada', a: P3a, b: LF('nada') + .55, trans: DIRECAO.transicao({ motivo: 'reflexao', anterior: 'chicote', duracao: LF('nada') + .55 - P3a }), desenha(T, tl) {
  const d = this.b - this.a, k = cl(tl / d), split = E.inOut(inv(PW('nada', 8), PW('nada', 11), T));
  // C8: médio do Davi → close em "nada" → médio à esquerda quando a tela divide → close final em "desigualdade" (metade esquerda)
  tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'medio', alvo: { x: -200, y: -260, largura: 300, altura: 600 } },
    { t: PW('nada', 4), tipo: 'close', alvo: { x: -190, y: -500, largura: 200, altura: 240 } },
    { t: PW('nada', 8), tipo: 'medio', alvo: { x: -200, y: -280, largura: 300, altura: 620 } },
    { t: PW('nada', 14), tipo: 'close', alvo: { x: -190, y: -500, largura: 200, altura: 240 } }],
    { ambiente: 'rua', areas: [{ a: PW('nada', 8), b: this.b + 1, x0: 540, y0: 0, x1: W, y1: H }, AREA_LEG()] });
  rua(T, { pal: PALETAS.tempestade, sol: null, p1: () => { pessoa(DAVI, { x: -200, y: 40, s: 1, yaw: .3, t: T, ex: expEm(tl, [[0, 'tristeza'], [3, 'desespero']]), piscar: piscada(T, 13), maos: [[86, -240], [-86, -240]], formaMaos: ['aberta', 'aberta'] });
    X.save(); X.translate(-200, 40); X.globalAlpha = .9; rr(70, -330, 50, 60, 10, '#f4f4f0', 4); rr(-120, -330, 50, 60, 10, '#f4f4f0', 4); X.restore() } });
  chuva(T, 160, 1, .15);
  if (split > 0) { X.setTransform(1, 0, 0, 1, 0, 0); X.save(); X.beginPath(); X.rect(W * (1 - split * .5), 0, W, H); X.clip(); desenhaCeu(PALETAS.tarde, [800, 500, 80]); X.translate(W * .78, 1500); torreVidro(0, 0, .9, 1500); X.restore(); line(W * (1 - split * .5), 0, W * (1 - split * .5), H, 8, '#ffffff') }
  POS.desat = .3; POS.vinheta = .5;
} });
cue(P3a, 'chuva', { dur: LF('nada') - P3a + .6 }); cue(PW('nada', 11), 'impacto_suave'); musica(P3a, LF('nada') + .55, 'suspense', .5);

// ================= virada: preços despencam, entregas por drone =================
const PV = LF('nada') + .55;
plano({ id: 'virada', a: PV, b: LF('virada') + .3, trans: DIRECAO.transicao({ motivo: 'contraste' }), desenha(T, tl) {
  const w = [PW('virada', 9), PW('virada', 10), PW('virada', 11)].map(x => x - .1);
  // C8 (o MESMO mercado da montagem 'todos'): geral → robô do caixa em "máquinas fazendo tudo" → cliente e preços → close no sorriso.
    tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'geral', alvo: { x: -60, y: -430, largura: 1000, altura: 820 } },
    { t: PW('virada', 4), tipo: 'medio', alvo: { x: 80, y: -225, z: 270, largura: 300, altura: 500 }, perspectiva: { d: 1600, hz: -560 } },   // robô atrás do balcão (âncora 3D, C8.1)
    { t: PW('virada', 8), tipo: 'medio', alvo: { x: -200, y: -450, largura: 700, altura: 800 } },
    { t: PW('virada', 14), tipo: 'close', alvo: { x: -200, y: -490, largura: 180, altura: 200 } }],
    { ambiente: 'mercado', areas: [AREA_TIT(PW('virada', 3), PW('virada', 8), 380, 70), AREA_LEG()] });
  interiorPersp(T, mercadoParede(), { cena: () => { mercadoCena(T, { semLuminarias: true });   // sem luminárias: o título e as etiquetas ocupam o alto
    const it = [['R$ 30', 'R$ 3'], ['R$ 120', 'R$ 12'], ['R$ 80', 'R$ 8']]; const ke = E.back(inv(PW('virada', 8) - .35, PW('virada', 8), T)); if (ke > 0) it.forEach(([de, pa], i) => etiqueta(CAM.x + (i - 1) * 300, -800 + Math.sin(T * 2 + i) * 8, de, pa, cl((T - w[i]) / .5), 1.2 * ke));   // preços entram junto com "comida" (antes disputavam espaço com o título)   // dentro do quadro e acima das cabeças
    for (let i = 0; i < 3; i++) { const x = ((T * 260 + i * 700) % 2600) - 1300, y = -900 + i * 90; X.save(); X.translate(x, y); rr(-60, -14, 120, 28, 10, '#2a3348', 4); for (const k of [-1, 1]) { line(k * 50, -14, k * 70, -40, 5, '#2a3348'); el(k * 70, -44, 40 * Math.abs(Math.sin(T * 40 + i)), 6, '#9aa6b2', 0) } rr(-34, 14, 68, 50, 6, '#c8a06a', 4); X.restore() }
    pessoa(POVO[1], { x: -200, y: 40, s: .95, yaw: .3, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 14) }) } });
  titulo(T, PW('virada', 3), PW('virada', 8), [['A VIRADA']], 380, 70, '#7fe0a8'); POS.tinta = PALETAS.manha.tinta;
} });
cue(PW('virada', 3), 'brilho'); for (let i = 0; i < 3; i++) cue(PW('virada', 9 + i), 'caixa_registradora'); musica(PV, LF('virada') + .3, 'esperanca', .5);

// ================= tempo livre: praça — cuidar, criar, conversar =================
const PL = LF('virada') + .3;
plano({ id: 'tempo', a: PL, b: LF('tempo') + .55, trans: DIRECAO.transicao({ motivo: 'deslocamento', movimento: true, duracao: LF('tempo') + .55 - PL }), desenha(T, tl) {
  // C8: geral da praça → "cuidar" (Davi e dona Rosa) → "criar" (pintura) → "conversar" (banco), cortes nas palavras
  tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'geral', alvo: { x: -330, y: -360, largura: 1000, altura: 640 } },
    { t: PW('tempo', 5), tipo: 'medio', alvo: { x: -790, y: -300, largura: 480, altura: 620 } },
    { t: PW('tempo', 15), tipo: 'medio', alvo: { x: 170, y: -300, largura: 480, altura: 620 } },
    { t: PW('tempo', 17), tipo: 'medio', alvo: { x: 685, y: -260, largura: 520, altura: 520 }, dolly: .05 }],
    { ambiente: 'praca', areas: [AREA_LEG()] });
  desenhaCeu(PALETAS.tarde, [300, 640, 90]); camada(.1, () => nuvens(T, 6, -1300, 600, 25, 1.3)); camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(.92, () => { for (const x of [-1300, -500, 700, 1500]) arvore(x, 0, 1.1, Math.sin(T * 1.3 + x) * .02, (x / 100) & 3, T) });
  camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#8cc46a', 0); rr(-2600, 30, 5200, 60, 0, '#d9c49a', 0);
    // cuidar: Davi ajuda dona Rosa
    pessoa(ROSA, { x: -900, y: 40, s: .9, yaw: .3, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 15), maos: [[60, -300], [-86, -203]] });
    pessoa(DAVI, { x: -680, y: 40, s: 1, yaw: .4, dir: -1, t: T, ex: EXP.alegria, piscar: piscada(T, 16), maos: [[110, -330], [-86, -203]], formaMaos: ['segura', 'relaxada'] });
    // criar: pintura
    perspDef({ hz: -560, fx: CAM.x, d: 1600 });
    const cav = cavaletePersp(60, Z_FRENTE, { cor: '#ff7a3d' }), pin = cav.pintura(75, 60 + Math.sin(T * 3) * 25).p;   // pincel encostado na tela
    X.save(); X.lineCap = 'round'; X.strokeStyle = '#2f7fd0'; X.lineWidth = 7; X.beginPath(); for (let k = 0; k <= 14; k++) { const tt = T - 1.6 + k * .11, q = cav.pintura(75 - k * 2.2, 60 + Math.sin(tt * 3) * 25).p; k ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]) } X.stroke(); X.restore();   // o traço segue o pincel
    pessoa(POVO[0], { x: 280, y: 40, s: .95, yaw: .5, dir: -1, t: T, ex: EXP.curioso, piscar: piscada(T, 17), maos: [[(pin[0] - 280) / -.95 + 26, (pin[1] - 40) / .95 + 6], [-86, -203]], formaMaos: ['segura', 'relaxada'], item: [() => { X.rotate(-.5); line(0, 0, -34, -4, 5, '#8a5a3a'); line(-34, -4, -46, -5, 6, '#c9c3cf'); ci(-50, -5, 5, '#2f7fd0', 0) }, null] });
    // conversar
    bancoPersp(470, 0, { etapa: 'fundo' }); const sb = sentar(1, { assento: 170, pesX: 110 });   // conversa sentados no banco
    { const [px, py, k] = posPersp(550, 60); pessoa(POVO[2], { x: px, y: py, s: .92 * k, yaw: .4, dir: 1, t: T, ...sb, ex: EXP.alegria, piscar: piscada(T, 18), boca: VIS[['A', 'E', 'rest', 'O'][Math.floor(T * 6) % 4]], maos: [[60, -250], [-50, -250]] }) }
    { const [px, py, k] = posPersp(820, 60); pessoa(POVO[3], { x: px, y: py, s: .95 * k, yaw: .4, dir: -1, t: T, ...sb, ex: EXP.alegria, piscar: piscada(T, 19), item: [() => violao(.7), null], maos: [[80, -300], [-60, -280]], maosMundo: null }) }
    bancoPersp(470, 0, { etapa: 'frente' }) });
  POS.tinta = PALETAS.tarde.tinta; POS.raios = [300, 640, .35, '#ffc58a'];
} });
cue(PL, 'passaros', { dur: 6 }); cue(PL + .5, 'violao', { dur: 5 }); musica(PL, LF('tempo') + .55, 'esperanca', .45);

// ================= real: a IA muda tarefas — Davi no notebook com assistente =================
const PR = LF('tempo') + .55;
plano({ id: 'real', a: PR, b: LI('davi_fim') - .15, trans: { tipo: 'fusao', d: .5 }, desenha(T, tl) {
  // mesmo quarto, mais tarde: Davi sentado na cadeira, digitando no notebook com o assistente (mãos nas âncoras do teclado)
  CAM.x = lerp(560, 640, tl / 7); CAM.y = -330; CAM.z = lerp(1.75, 1.9, tl / 7); CAM.ab = 10;
  const sent = sentar(1, { assento: 170, pesX: 150 }), Z_DAVI = 40;
  quartoC7(T, { modo: 'assistente', uniforme: false, luz: 1.1, tv: .5, pessoa: tec => {
    const [px, py, k] = posPersp(Q_CADEIRA, Z_DAVI), dig = i => [Math.sin(T * 13 + i * 2) * 5, -Math.max(0, Math.sin(T * 11 + i * 1.7)) * 8];
    const alvo = [lerp(tec.tecladoEsq[0], tec.tecladoDir[0], .05), lerp(tec.tecladoEsq[0], tec.tecladoDir[0], .4)].map((ax, i) => paraLocal([ax + dig(i)[0], tec.tecladoEsq[1] + dig(i)[1]], px, py, k));
    pessoa(DAVI_CASA, { x: px, y: py, s: k, yaw: .55, dir: 1, t: T, ...sent, maosMundo: alvo, formaMaos: ['relaxada', 'relaxada'],
      ex: expEm(tl, [[0, 'curioso'], [3, 'alegria']]), piscar: piscada(T, 20), olhar: [.5, .3] });
  } });
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = 'rgba(255,190,120,.22)'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  const k = E.back(inv(PW('real', 5), PW('real', 5) + .3, T)); if (k > 0) { X.save(); X.translate(W / 2, 420); X.scale(k, k); rr(-330, -70, 660, 140, 30, 'rgba(255,255,255,.96)', 0); txt('tarefas mudam', 0, -16, 44, '#1d1428'); txt('empregos se transformam', 0, 34, 30, '#6a5f80', { font: 'Inter,sans-serif', weight: '800' }); X.restore() }
  POS.tinta = [255, 230, 190, .06]; POS.raios = [760, 380, .2];
} });
cue(PR, 'teclado', { dur: 5 }); musica(PR, LI('davi_fim'), 'esperanca', .4);

plano({ id: 'davi_fim', a: LI('davi_fim') - .15, b: LF('davi_fim') + .4, trans: { tipo: 'corte', d: 0 }, leg: { y: 1340, alt: 560 }, desenha(T, tl) {
  // mesmo quarto: Davi se levanta da cadeira e fala de frente, ao lado da escrivaninha
  CAM.x = 420; CAM.y = -540; CAM.z = 1.75; CAM.ab = 14;
  quartoC7(T, { modo: 'assistente', uniforme: false, luz: 1.1, tv: .5, pessoaNaFrente: true, pessoa: () => {
    const [px, py, k] = posPersp(400, -60);
    pessoa(DAVI_CASA, { x: px, y: py, s: k, yaw: .15, t: T, ex: EXP.alegria, piscar: piscada(T, 21), boca: bocaFala(T, fon('davi_fim')), maos: [[170, -790 + Math.sin(T * 6) * 14], [-86, -203]], formaMaos: ['punho', 'relaxada'] });
  } });
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = 'rgba(255,190,120,.22)'; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  POS.tinta = [255, 230, 190, .06];
} });
musica(LI('davi_fim') - .15, LF('davi_fim') + .4, 'esperanca', .45);

plano({ id: 'cta', a: LF('davi_fim') + .4, b: FIM + 5, trans: { tipo: 'flash', d: .3 }, leg: { y: 1260, alt: 1260 }, desenha(T, tl) {
  // C8.1: close falando com quem assiste ("E você?") → Davi e o robô → Davi apontando com o pedido de comentário
  tomadasC81(T, this.a, this.b, [
    { t: this.a, tipo: 'close', alvo: { x: -54, y: -518, largura: 200, altura: 220 } },
    { t: PW('cta', 2), tipo: 'medio', alvo: { x: 185, y: -300, largura: 700, altura: 650 } },
    { t: PW('cta', 9) - .1, tipo: 'medio', alvo: { x: 0, y: -380, largura: 420, altura: 460 }, dolly: .05 }],
    { ambiente: 'rua', areas: [AREA_TIT(PW('cta', 9), FIM + 5, 400, 54), AREA_LEG(1260)] });
  rua(T, { pal: PALETAS.tarde, sol: [300, 700, 90], p1: () => { pessoa(DAVI, { x: -60, y: 40, s: 1, yaw: 0, t: T, ex: expEm(tl, [[0, 'curioso'], [2.4, 'alegria']]), piscar: piscada(T, 22), maos: tl > 3 ? [[190, -300], [-86, -203]] : undefined, formaMaos: [tl > 3 ? 'aponta' : 'relaxada', 'relaxada'] }); robo(430, 40, .85, T, { dir: -1, bracos: [[90, -380 + Math.sin(T * 5) * 40], [-60, -210]] }) } });
  titulo(T, PW('cta', 9), FIM + 5, [[['COMENTA: ', '#ffffff'], ['SIM', '#7fe0a8'], [' OU ', '#ffffff'], ['NÃO', '#ff8a8a']]], 400, 54);
  POS.tinta = PALETAS.tarde.tinta; POS.raios = [300, 700, .4, '#ffc58a']; POS.preto = inv(FIM - .4, FIM, T);
} });
musica(LF('davi_fim') + .4, FIM, 'final', .5);
