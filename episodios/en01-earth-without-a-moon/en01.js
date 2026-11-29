// ===== en01 — Earth Without a Moon (Beyond Reality, piloto EN) — montagem: Claude; texto: revisão do ChatGPT =====
// Alterna cena cinematográfica → explicação → consequência na superfície; planetas só no começo e perto do fim.
// Consequências marcadas como ILLUSTRATIVE (possíveis, não inevitáveis). Imagens reais: NASA (créditos na tela).
// Funciona em 1080x1920 (Short) e 1920x1080 (longo). Câmera: tomadasC81 no recife; manual (movimentos contínuos) no resto.
const CH = { moon: '#1b84b0', tides: '#1b84b0', sun: '#d9822b', third: '#d9822b', darker: '#3a4e7a', glow: '#d9822b', corals: '#c0507a', tilt: '#1b84b0', seasons: '#2f9a63', debate: '#7a3fb0' };
prepararLegendas(TEMPOS, CH);
const FIM = TEMPOS.duracao, V = !HORIZ, AZUL = '#40C5E8', LUZB = '#F6B86A';
const CRED_NASA = 'Imagery: NASA Earth Observatory (Blue Marble NG) · NASA SVS (CGI Moon Kit)';
function credito(texto) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = .8; txt(texto, (SEGURA.x0 + SEGURA.x1) / 2, SEGURA.y1 - (V ? 20 : 14), V ? 19 : 20, '#C1D3E8', { font: 'Inter,sans-serif', weight: '500' }); X.restore() }
function ilustrativo(T, a, b) { selo(T, a, b, 'ILLUSTRATIVE', '#EAF2FF', 'rgba(8,19,33,.72)') }
function fundoEscuro() { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); const g = X.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .38, Math.max(W, H)); g.addColorStop(0, '#14263D'); g.addColorStop(1, '#02050B'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() }

// Terra e Lua com texturas da NASA; lua 0..1 = opacidade da Lua (some em "vanished", volta no fecho)
function espaco(T, lua, zoom) {
  const R = Math.min(W, H) * (V ? .40 : .36);
  CAM.x = 0; CAM.y = V ? R * .25 : 0; CAM.z = zoom; CAM.f = 1; CAM.ab = 0;
  const q = V ? .75 : 1;   // C11.4: quality .75 nos verticais pesados (≈105 ms/quadro)
  C111.drawWorld({ time: T, seed: 37, light: [-.7, -.35, .62], objects: [
    { type: 'earth', x: 0, y: 0, p: 1, radius: R, texturaId: 'terra_bmng_jan', rotation: -.02, rotationSpeed: .012, quality: q },
    { type: 'moon', x: V ? R * .8 : R * 1.35, y: V ? -R * 1.25 : -R * .75, p: .85, radius: R * .27, texturaId: 'lua_cgimoonkit_2k', clouds: false, rotationSpeed: 0, quality: q, opacity: lua, visible: lua > .005 }] });
  credito(CRED_NASA);
}

// ---------------- 1. abre: a Lua desaparece ----------------
const P1b = LF('abre') + .45;
plano({ id: 'abre', a: 0, b: P1b, desenha(T, tl) {
  const tv = PW('abre', 10), lua = 1 - sm(inv(tv, tv + .9, T));
  espaco(T, lua, kf(T, [[0, 1.0], [P1b, 1.2, 'inOut']]));
  if (T > tv && T < tv + 1.2) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; const R = Math.min(W, H) * (V ? .40 : .36), [mx, my] = camTela(V ? R * .8 : R * 1.35, V ? -R * 1.25 : -R * .75, .85);
    const k = Math.sin(PI * inv(tv, tv + 1.2, T)); const g = X.createRadialGradient(mx, my, 0, mx, my, R * .9); g.addColorStop(0, `rgba(200,225,255,${.35 * k})`); g.addColorStop(1, 'rgba(200,225,255,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() }
  POS.bloom = .06; POS.vinheta = .14; POS.grao = .01;
} });
musica(0, P1b, 'maravilha', .35); cue(0, 'espaco', { dur: P1b }); cue(PW('abre', 10), 'whoosh'); cue(PW('abre', 10) + .2, 'impacto_suave');

// ---------------- 2. oceano: litoral ao pôr do sol ----------------
const P2b = LF('oceano') + .4;
plano({ id: 'oceano', a: P1b, b: P2b, trans: { tipo: 'fusao', d: .6 }, desenha(T, tl) {
  const k = E.inOut(inv(this.a, this.b, T));   // a câmera desce do céu do entardecer até a linha d'água
  CAM.x = lerp(-80, 120, k); CAM.y = lerp(V ? -900 : -760, V ? -260 : -220, k); CAM.z = (V ? .78 : .9) * lerp(1, 1.25, k); CAM.f = 1; CAM.ab = 0;
  oceanoLitoral(T, { luz: 'por_do_sol', mare: .2, ondas: .7 });
  POS.bloom = .05; POS.vinheta = .12; POS.grao = .01;
} });
musica(P1b, P2b, 'maravilha', .35); cue(P1b, 'mar_calmo', { dur: P2b - P1b + .5 }); cue(PW('oceano', 11), 'onda_quebra');

// ---------------- 3–4. forças de maré: régua → barras → régua sem a Lua ----------------
function regua(T, semLua) {
  const d = Math.sin(T * .9);   // deriva lenta contínua (sem saltos entre os planos da régua)
  CAM.x = (V ? -520 : -250) + d * 70; CAM.y = (V ? -380 : -330) + Math.cos(T * .7) * 40; CAM.z = (V ? .85 : .74) * (1.06 + .06 * Math.sin(T * .5)); CAM.f = 1; CAM.ab = 0;
  cenaMares(T, { semLua, periodo: 4 });
  POS.vinheta = .12; POS.grao = .008;
}
function barras(T, t0, semLua, tl) {
  fundoEscuro(); CAM.x = V ? -50 : 0; CAM.y = V ? -190 : -200; CAM.z = (V ? .86 : .85) * (1 + .035 * tl); CAM.x += Math.sin(tl * .8) * 30; CAM.f = 1; CAM.ab = 0;
  forcaMares(T, { t0, semLua });
  POS.vinheta = .1; POS.grao = .008;
}
const P3a = P2b, P3b = PW('forca', 9) - .15, P4b = PW('terco', 9) - .15, P5a = LF('terco') + .4;
plano({ id: 'forca_regua', a: P3a, b: P3b, trans: { tipo: 'chicote', d: .3 }, desenha(T) { regua(T, 0) } });
plano({ id: 'forca_barras', a: P3b, b: P4b, trans: { tipo: 'fusao', d: .4 }, desenha(T, tl) {
  barras(T, this.a + .2, sm(inv(PW('terco', 0), PW('terco', 6) + .2, T)), tl);
} });
plano({ id: 'terco_regua', a: P4b, b: P5a, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) { regua(T, sm(inv(this.a + .2, this.a + 1.6, T))) } });
musica(P3a, P5a, 'suspense', .35); cue(P3a, 'whoosh'); cue(P3a, 'agua_escorre', { dur: P3b - P3a }); cue(P3b + .2, 'subida', { dur: 1.2 });
cue(PW('terco', 6), 'impacto_suave'); cue(P4b, 'agua_escorre', { dur: P5a - P4b });

// ---------------- 5. costa: poças de maré ficam rasas (ilustrativo) ----------------
const P5b = LF('costa') + .45;
plano({ id: 'costa', a: P5a, b: P5b, trans: { tipo: 'fusao', d: .5 }, desenha(T, tl) {
  const k = E.inOut(inv(this.a, this.b, T));   // do geral das poças até a poça da estrela-do-mar
  CAM.x = lerp(-60, -520, k); CAM.y = lerp(260, 90, k); CAM.z = (V ? .72 : .8) * lerp(1, 1.7, k); CAM.f = 1; CAM.ab = 0;
  pocasMare(T, { nivel: 1 - .82 * sm(inv(PW('costa', 0), PW('costa', 5), T)), luz: 'dia' });
  ilustrativo(T, PW('costa', 2), this.b);
  POS.vinheta = .1; POS.grao = .008;
} });
musica(P5a, P5b, 'suspense', .3); cue(P5a, 'agua_escorre', { dur: P5b - P5a });

// ---------------- 6. noite: litoral com a Lua, a câmera sobe até ela ----------------
const P6b = LF('noite') + .5;
plano({ id: 'noite', a: P5b, b: P6b, trans: { tipo: 'fusao', d: 1.0 }, desenha(T, tl) {
  const k = E.inOut(inv(this.a, this.b, T));
  CAM.x = lerp(0, 260, k); CAM.y = lerp(V ? -380 : -300, V ? -760 : -640, k); CAM.z = V ? .78 : .9; CAM.f = 1; CAM.ab = 0;
  oceanoLitoral(T, { luz: 'noite_lua', mare: 0, ondas: .45 });
  POS.bloom = .06; POS.vinheta = .18; POS.grao = .012;
} });
musica(P5b, P6b, 'suspense', .3); cue(P5b, 'vento_suave', { dur: P6b - P5b + .5 }); cue(P5b + .2, 'mar_calmo', { dur: P6b - P5b });

// ---------------- 7. escuro: campo com Lua → sem Lua; a cidade continua acesa ----------------
const P7b = LF('escuro') + .45, TCID = PW('escuro', 12) - .15;
plano({ id: 'escuro', a: P6b, b: TCID, trans: { tipo: 'fusao', d: .6 }, desenha(T, tl) {
  const lua = 1 - sm(inv(PW('escuro', 2), PW('escuro', 4) + .6, T));   // o público vê a passagem: com Lua → sem Lua
  const k = inv(this.a, this.b, T);   // movimento linear: no escuro, a câmera nunca para
  CAM.x = lerp(-420, 420, k); CAM.y = (V ? -640 : -440) + lerp(-80, 80, k); CAM.z = (V ? .68 : .85) * lerp(1, 1.4, k); CAM.f = 1; CAM.ab = 0;
  noiteTerra(T, { tipo: 'campo', lua, seed: 114, astroY: V ? -980 : -880 });
  POS.bloom = .03; POS.vinheta = .1; POS.grao = .01;
} });
plano({ id: 'cidade', a: TCID, b: P7b, trans: { tipo: 'corte', d: 0 }, desenha(T, tl) {
  const k = inv(this.a, this.b, T);
  CAM.x = lerp(-380, 560, k); CAM.y = lerp(-620, -520, k); CAM.z = (V ? 1.0 : 1.25) * lerp(1, 1.9, k * k);   // acelera no fim (k²) CAM.f = 1; CAM.ab = 0;
  noiteTerra(T, { tipo: 'cidade', lua: 0, seed: 114 });
  POS.bloom = .03; POS.vinheta = .1; POS.grao = .01;
} });
PAUSAS.push([PW('escuro', 4) + .6, TCID]);   // escuridão intencional: campo sem luar, quase sem nada visível (é o ponto da cena)
musica(P6b, P7b, 'suspense', .3); cue(P6b, 'vento_suave', { dur: TCID - P6b }); cue(PW('escuro', 1), 'drone_suspense', { dur: 3 }); cue(TCID, 'brilho');

// ---------------- 8. corais: desova sincronizada → sem o sinal (ilustrativo) ----------------
const P8b = LF('corais') + .5, TPERDE = PW('corais', 8);
plano({ id: 'corais', a: P7b, b: P8b, trans: { tipo: 'fusao', d: 1.1 }, desenha(T, tl) {
  const k = inv(this.a, this.b, T);   // panorâmica linear pelo recife
  CAM.x = lerp(-280, 280, k); CAM.y = lerp(-460, -360, k); CAM.z = (V ? .62 : .72) * lerp(1, 1.4, k); CAM.f = 1; CAM.ab = 0;
  recifeNoite(T, { lua: 1 - sm(inv(TPERDE, TPERDE + 1.2, T)), desova: sm(inv(this.a + .3, PW('corais', 3), T)) });
  ilustrativo(T, TPERDE, this.b);
  POS.bloom = .05; POS.vinheta = .16; POS.grao = .012;
} });
musica(P7b, TPERDE, 'maravilha', .3); musica(TPERDE, P8b, 'suspense', .3); cue(P7b, 'rio', { dur: P8b - P7b }); cue(TPERDE, 'impacto_suave');

// ---------------- 9. eixo: inclinação de 23,4° e oscilação ilustrativa ----------------
const P9b = LF('eixo') + .4;
plano({ id: 'eixo', a: P8b, b: P9b, trans: { tipo: 'chicote', d: .3 }, desenha(T, tl) {
  C111.drawWorld({ time: T, seed: 37, objects: [] });   // fundo estrelado do C11
  const R = V ? 240 : 210;
  CAM.x = V ? 0 : -300; CAM.y = V ? 280 : 160; CAM.z = (V ? 1.0 : .85) * (1 + .22 * inv(this.a, this.b, T)); CAM.x += Math.sin(T * .9) * 60; CAM.f = 1; CAM.ab = 0;
  cenaInclinacao(T, { semLua: sm(inv(PW('eixo', 6), PW('eixo', 10), T)), raio: R, texturaId: 'terra_bmng_jan' });
  credito('Earth imagery: NASA Earth Observatory (Blue Marble NG)');
  POS.bloom = .05; POS.vinheta = .14; POS.grao = .01;
} });
musica(P8b, P9b, 'suspense', .35); cue(P8b, 'whoosh'); cue(PW('eixo', 6), 'drone_suspense', { dur: 4 });

// ---------------- 10. debate: montagem rápida (poças rasas → cidade sem luar → recife sem luar) ----------------
const P10b = LF('debate') + .45;
const DB = [P9b, P9b + (P10b - P9b) / 3, P9b + 2 * (P10b - P9b) / 3, P10b];
const debatePlano = (i, f) => plano({ id: 'debate_' + (i + 1), a: DB[i], b: DB[i + 1], trans: i ? { tipo: 'corte', d: 0 } : { tipo: 'fusao', d: .4 }, desenha(T, tl) {
  const k = inv(this.a, this.b, T); CAM.f = 1; CAM.ab = 0; f(T, k); POS.vinheta = .16; POS.grao = .012 } });
debatePlano(0, (T, k) => { CAM.x = lerp(-140, 40, k); CAM.y = 230; CAM.z = (V ? .72 : .78) * lerp(1, 1.25, k); pocasMare(T, { nivel: .18, luz: 'dia' }) });
debatePlano(1, (T, k) => { CAM.x = lerp(-300, 400, k); CAM.y = -560; CAM.z = (V ? 1.05 : 1.3) * lerp(1, 1.4, k); noiteTerra(T, { tipo: 'cidade', lua: 0, seed: 114 }) });
debatePlano(2, (T, k) => { CAM.x = lerp(-80, 80, k); CAM.y = -420; CAM.z = (V ? .62 : .7) * lerp(1, 1.25, k); recifeNoite(T, { lua: 0, desova: .6 }) });
musica(P9b, P10b, 'suspense', .3); for (let i = 1; i < 3; i++) cue(P9b + i * (P10b - P9b) / 3, 'whoosh');

// ---------------- 11. fecha: a Lua volta, câmera recua ----------------
const P11b = LF('fecha') + .5;
plano({ id: 'fecha', a: P10b, b: P11b, trans: { tipo: 'flash', d: .3 }, desenha(T, tl) {
  const t1 = PW('fecha', 1), lua = sm(inv(t1 - .2, t1 + 1.0, T));
  espaco(T, lua, kf(T, [[this.a, 1.22], [this.b, 1.0, 'inOut']]));
  POS.bloom = .07; POS.vinheta = .14; POS.grao = .01;
} });
musica(P10b, P11b, 'esperanca', .45); cue(PW('fecha', 1), 'brilho'); cue(P10b, 'espaco', { dur: P11b - P10b });

// ---------------- 12. cta: litoral com a Lua e a pergunta ----------------
plano({ id: 'cta', a: P11b, b: FIM + 5, trans: { tipo: 'fusao', d: .6 }, desenha(T, tl) {
  const k = E.inOut(inv(this.a, FIM, T));
  CAM.x = lerp(80, 380, k); CAM.y = (V ? -620 : -690) + lerp(120, 0, k); CAM.z = (V ? .8 : .95) * (1 + .18 * k); CAM.f = 1; CAM.ab = 0;
  oceanoLitoral(T, { luz: 'noite_lua', mare: .3, ondas: .5 });
  titulo(T, PW('cta', 7), FIM + 5, [[['YES', '#7fe0a8'], [' OR ', '#ffffff'], ['NO', '#ff8a8a'], ['?', '#ffffff']]], V ? 420 : 430, 64);
  POS.bloom = .06; POS.vinheta = .16; POS.grao = .01; POS.preto = inv(FIM - .4, FIM, T);
} });
musica(P11b, FIM, 'final', .45); cue(P11b, 'mar_calmo', { dur: FIM - P11b }); cue(PW('cta', 7), 'brilho');
