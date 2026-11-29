// ===== Cenas em perspectiva reutilizáveis (Claude + ChatGPT): quarto do Davi, interiores, mercado, consultório =====
// Saíram do h04 para o motor: qualquer episódio pode chamar quartoC7(T, {...}), interiorPersp(T, img, {...}),
// mercadoCena(T), consultorioCena(T), roboAtras(...), paraLocal(...) e as áreas reservadas AREA_LEG/AREA_TIT da C8.1.
// Dependem de perspectiva.js, moveis_persp.js (C7.1), moveis_persp_c72.js (C7.2) e cenarios2.js.

// C8.1: áreas reservadas declaradas ANTES do desenho (mesmo formato de REG.areas). A legenda fica em y≈1300 (±56).
const AREA_LEG = (y = LEG_PADRAO.y) => HORIZ ? { x0: SEGURA.x0, y0: y - 60, x1: SEGURA.x1, y1: y + 60 } : { x0: 90, y0: y - 60, x1: 990, y1: y + 60 };
const AREA_TIT = (a, b, y, tam, linhas = 1) => ({ a, b, x0: HORIZ ? SEGURA.x0 : 120, y0: y - tam * .6, x1: HORIZ ? SEGURA.x1 : 960, y1: y + tam * .6 + (linhas - 1) * tam * 1.15 });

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
