// ===== Demonstração do formato horizontal 16:9 (Claude) =====
// Reaproveita cenas do motor (quarto, mercado, rua, praça) com a direção C8.1. Serve para validar o formato;
// não é episódio para publicar. Monte com: python motor3/montar.py episodios/demo-horizontal/demo.js <tempos.json> saida.html --formato 1920x1080
prepararLegendas(TEMPOS, {});
const DAVI_CASA = { ...DAVI, camisa: '#5a8fd0', camisaS: '#3f6fae', gola: '#4a7fc0', nome: 'Davi' };
const POVO = [NPC('Ana', '#8d5a3b', '#2a1d16', '#e05a7a', '#3a3f6a'), NPC('Beto', '#e2b08a', '#6b3f22', '#36a46a', '#2d2d3a'), NPC('Cida', '#b98060', '#cfcfcf', '#f2c230', '#6b5a3a')];
function ruaDemo(T, p1) { desenhaCeu(PALETAS.manha, [820 - CAM.x * .02, 330, 70]); camada(.08, () => nuvens(T, 7, -1300, 700, 25, 1.3));
  camada(.25, () => X.drawImage(horizonteManaus(), -1800, -820, 3600, 900)); camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(.92, () => { CASAS.forEach((c, i) => desenhaCasa(c, i)); for (const tx of [-1150, 520]) arvore(tx, 0, 1.15, Math.sin(T * 1.3 + tx) * .02, tx > 0 ? 1 : 0, T) });
  camada(1, () => { calcada(-2600, 2600); objetosRua(T); poste(-1250, 30); poste(1300, 30); p1() }); camada(1.08, () => asfalto(-2800, 2800)) }
const D = 6;
plano({ id: 'quarto', a: 0, b: D, desenha(T, tl) {
  tomadasC81(T, this.a, this.b, [{ t: 0, tipo: 'geral', alvo: { x: 150, y: -420, largura: 1600, altura: 700 } }, { t: 3, tipo: 'medio', alvo: { x: 520, y: -300, largura: 300, altura: 480 } }], { ambiente: 'quarto', areas: [AREA_LEG()] });
  quartoC7(T, { modo: 'assistente', uniforme: false, pessoa: tec => { const [px, py, k] = posPersp(Q_CADEIRA, 40), s = sentar(1, { assento: 170, pesX: 150 });
    pessoa(DAVI_CASA, { x: px, y: py, s: k, yaw: .55, dir: 1, t: T, ...s, maosMundo: [tec.tecladoEsq, [lerp(tec.tecladoEsq[0], tec.tecladoDir[0], .4), tec.tecladoEsq[1]]].map(a => paraLocal(a, px, py, k)), ex: EXP.curioso, piscar: piscada(T, 2) }) } });
  titulo(T, .3, 2.6, ['FORMATO 16:9'], 150, 64, '#ffffff') } });
plano({ id: 'mercado', a: D, b: 2 * D, desenha(T, tl) {
  tomadasC81(T, this.a, this.b, [{ t: D, tipo: 'geral', alvo: { x: -60, y: -430, largura: 1900, altura: 820 } }, { t: D + 3, tipo: 'medio', alvo: { x: 80, y: -225, z: 270, largura: 300, altura: 500 } }], { ambiente: 'mercado', areas: [AREA_LEG()] });
  interiorPersp(T, mercadoParede(), { cena: () => mercadoCena(T, { depois: () => pessoa(POVO[1], { x: -380, y: 40, s: .95, yaw: .3, dir: 1, t: T, ex: EXP.alegria, piscar: piscada(T, 4) }) }) }) } });
plano({ id: 'rua', a: 2 * D, b: 3 * D, desenha(T, tl) {
  tomadasC81(T, this.a, this.b, [{ t: 2 * D, tipo: 'geral', alvo: { x: 0, y: -300, largura: 1800, altura: 600 } }, { t: 2 * D + 3, tipo: 'close', alvo: { x: 6, y: -518, largura: 200, altura: 220 } }], { ambiente: 'rua', areas: [AREA_LEG()] });
  ruaDemo(T, () => { for (let i = 0; i < 8; i++) { const v = (40 + 30 * hash(i)) * (i % 2 ? 1 : -1); const g = andarFisico(T, -1400 + i * 380, v); pessoa(POVO[i % 3], { y: 40, s: .8, t: T, ex: EXP.neutro, piscar: piscada(T, i), ...g }) }
    pessoa(DAVI, { x: 0, y: 40, s: 1, yaw: .15, t: T, ex: EXP.preocupado, piscar: piscada(T, 9), boca: VIS.rest }) }) } });
plano({ id: 'praca', a: 3 * D, b: 4 * D, desenha(T, tl) {
  tomadasC81(T, this.a, this.b, [{ t: 3 * D, tipo: 'geral', alvo: { x: 300, y: -340, largura: 1700, altura: 640 } }, { t: 3 * D + 3, tipo: 'medio', alvo: { x: 560, y: -260, largura: 620, altura: 520 } }], { ambiente: 'praca', areas: [AREA_LEG()] });
  desenhaCeu(PALETAS.tarde, [300, 640, 90]); camada(.62, () => X.drawImage(predioMeio(), -2100, -1010));
  camada(1, () => { rr(-2600, 0, 5200, 1400, 0, '#8cc46a', 0); rr(-2600, 30, 5200, 60, 0, '#d9c49a', 0); perspDef({ hz: -560, fx: CAM.x, d: 1600 });
    cavaletePersp(60, Z_FRENTE, { cor: '#ff7a3d' }); bancoPersp(380, 0, { etapa: 'fundo' }); const sb = sentar(1, { assento: 170, pesX: 110 });
    { const [px, py, k] = posPersp(460, 60); pessoa(POVO[2], { x: px, y: py, s: .92 * k, yaw: .4, dir: 1, t: T, ...sb, ex: EXP.alegria, piscar: piscada(T, 18) }) }
    { const [px, py, k] = posPersp(730, 60); pessoa(POVO[0], { x: px, y: py, s: .95 * k, yaw: .4, dir: -1, t: T, ...sb, ex: EXP.alegria, piscar: piscada(T, 19) }) }
    bancoPersp(380, 0, { etapa: 'frente' }) }) } });
