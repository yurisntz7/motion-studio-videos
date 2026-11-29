// ===== Formato horizontal (16:9) para a direção C8/C8.1 — Claude =====
// No vertical (padrão) este módulo não muda nada. No horizontal (window.FORMATO = {w:1920, h:1080}) ajusta os presets
// da C8/C8.1 (código do ChatGPT, que não é alterado: só os objetos de configuração que ele expõe) para que
// "geral/médio/close/detalhe" enquadrem o personagem com a mesma altura relativa na tela:
//   zoom × (1080/1920), posição vertical na mesma proporção e margens de título/ação do YouTube.
// Carregar DEPOIS de direcao.js e direcao_c81.js.
if (HORIZ && typeof DIRECAO !== 'undefined') {
  const k = H / 1920;                                        // .5625: mesma fração da altura da tela
  Object.assign(DIRECAO.CONFIG, { zoomMin: DIRECAO.CONFIG.zoomMin * k, zoomMax: DIRECAO.CONFIG.zoomMax * k, margemX: 160, margemTopo: 90, margemBase: 150 });
  for (const t of Object.values(DIRECAO.TIPOS)) { t.zoom *= k; t.telaX = W / 2; t.telaY = Math.round(t.telaY * k) }
  if (typeof DIRECAO_C81 !== 'undefined')
    for (const amb of Object.values(DIRECAO_C81.AMBIENTES)) for (const p of Object.values(amb)) {
      if (p.zoom) p.zoom *= k; if (p.telaY) p.telaY = Math.round(p.telaY * k); if (p.margemBase) p.margemBase = 150 }
}
