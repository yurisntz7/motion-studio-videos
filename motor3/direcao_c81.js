// C8.1 — extensão da direção escrita pelo ChatGPT; integrada pelo Claude sem alterações.
// ==========================================================
// C8.1 — EXTENSÃO DA DIREÇÃO CINEMATOGRÁFICA
// Desenvolvimento: ChatGPT
// Integração: Claude
// Dependência: direcao.js
// ==========================================================

const DIRECAO_C81 = (() => {

  'use strict';

  const BASE = DIRECAO;
  const enquadrarBase = BASE.enquadrar;
  const tomadasBase = BASE.tomadas;

  const EPS = 1e-8;

  const num = (v, d) =>
    Number.isFinite(v) ? v : d;

  const clamp = (v, a, b) =>
    Math.max(a, Math.min(b, v));

  const lerp81 = (a, b, k) =>
    a + (b - a) * k;

  const smooth81 = k => {
    k = clamp(k, 0, 1);
    return k * k * (3 - 2 * k);
  };

  // --------------------------------------------------------
  // 1. PRESETS POR AMBIENTE
  // --------------------------------------------------------

  const AMBIENTES = {

    rua: {
      geral: {
        zoom: .98,
        telaY: 1090,
        margemBase: 390
      }
    },

    interior: {
      geral: {
        zoom: 1.08,
        telaY: 1010
      }
    },

    mercado: {
      geral: {
        zoom: 1.02,
        telaY: 1050
      }
    },

    praca: {
      geral: {
        zoom: .98,
        telaY: 1100
      }
    },

    multidao: {
      geral: {
        zoom: .92,
        telaY: 1150
      }
    },

    quarto: {
      geral: {
        zoom: 1.04,
        telaY: 1040
      }
    }
  };

  function preset(tipo, op) {

    const ambiente = op.ambiente;

    return {
      ...(AMBIENTES[ambiente]?.[tipo] || {}),
      ...op
    };
  }

  // --------------------------------------------------------
  // 2. PROJEÇÃO PURA EM PERSPECTIVA
  // --------------------------------------------------------
  //
  // Mesma fórmula de perspectiva.js.
  // Não consulta PERSP nem CAM.
  //
  // z = profundidade geométrica do cenário.
  // p = profundidade da camada da câmera.
  //
  // São grandezas diferentes.

  function escalaPersp(z, d = 1600) {

    if (!Number.isFinite(d) || d <= 0) {
      throw new Error('C8.1: distância inválida');
    }

    return d / (
      d + Math.max(-d * .8, z)
    );
  }

  function projetar(x, y, z, parametros = {}) {

    const d = num(parametros.d, 1600);
    const hz = num(parametros.hz, -560);
    const fx = num(parametros.fx, 0);

    const k = escalaPersp(z, d);

    return {
      x: fx + (x - fx) * k,
      y: hz + (y - hz) * k,
      escala: k
    };
  }

  // --------------------------------------------------------
  // 3. NORMALIZAÇÃO DA ÂNCORA
  // --------------------------------------------------------

  function normalizar(alvo, T, op = {}) {

    const valor =
      typeof alvo === 'function'
        ? alvo(T)
        : alvo;

    const a = BASE.ancora(valor, T);

    if (
      !valor ||
      Array.isArray(valor) ||
      !Number.isFinite(valor.z)
    ) {

      return {
        ...a,
        perspectiva: false,
        divisorX: 1
      };
    }

    const parametros = {
      ...(op.perspectiva || {}),
      ...(valor.perspectiva || {})
    };

    const d = num(parametros.d, 1600);
    const hz = num(parametros.hz, -560);

    const k = escalaPersp(valor.z, d);

    const fixo = Number.isFinite(
      parametros.fx
    );

    const fx = fixo
      ? parametros.fx
      : 0;

    const ponto = projetar(
      a.x,
      a.y,
      valor.z,
      { d, hz, fx }
    );

    // Quando fx = CAM.x:
    //
    // xProjetado = k*x + (1-k)*CAM.x
    //
    // A câmera aplica:
    // dx = xProjetado - p*CAM.x
    //
    // Logo:
    // dx = k*x - (p - 1 + k)*CAM.x
    //
    // Resolvemos isso diretamente.

    const denominador = fixo
      ? a.p
      : a.p - 1 + k;

    if (Math.abs(denominador) < EPS) {
      throw new Error(
        'C8.1: combinação singular de camada e profundidade'
      );
    }

    return {

      ...a,

      x: ponto.x,
      y: ponto.y,

      largura: a.largura * k,
      altura: a.altura * k,

      perspectiva: true,

      divisorX:
        a.p / denominador
    };
  }

  // --------------------------------------------------------
  // 4. ÁREAS RESERVADAS
  // --------------------------------------------------------
  //
  // Coordenadas finais da tela.
  // Mesmo formato de REG.areas:
  // {x0, y0, x1, y1}
  //
  // Devem ser declaradas antes do desenho.

  function areasAtivas(areas, T) {

    const lista =
      typeof areas === 'function'
        ? areas(T)
        : areas;

    if (!Array.isArray(lista)) {
      return [];
    }

    return lista
      .filter(a =>
        a &&
        T >= num(a.a, -Infinity) &&
        T < num(a.b, Infinity) &&
        [
          a.x0,
          a.x1,
          a.y0,
          a.y1
        ].every(Number.isFinite) &&
        a.x1 > a.x0 &&
        a.y1 > a.y0
      )
      .map(a => ({ ...a }));
  }

  function intersecao(a, b) {

    const w = Math.max(
      0,
      Math.min(a.x1, b.x1) -
      Math.max(a.x0, b.x0)
    );

    const h = Math.max(
      0,
      Math.min(a.y1, b.y1) -
      Math.max(a.y0, b.y0)
    );

    return w * h;
  }

  function expandir(a, margem) {

    return {
      x0: a.x0 - margem,
      y0: a.y0 - margem,
      x1: a.x1 + margem,
      y1: a.y1 + margem
    };
  }

  // --------------------------------------------------------
  // 5. POSIÇÃO DO ALVO NA TELA
  // --------------------------------------------------------

  function caixaTela(alvo, cam) {

    const s = Math.pow(cam.z, alvo.p);

    // cam.x ainda está no referencial intermediário,
    // antes de aplicar divisorX.

    const cx =
      W / 2 +
      (alvo.x - cam.x * alvo.p) * s;

    const cy =
      H / 2 +
      (alvo.y - cam.y * alvo.p) * s;

    const rx = alvo.largura * s / 2;
    const ry = alvo.altura * s / 2;

    return {
      x0: cx - rx,
      y0: cy - ry,
      x1: cx + rx,
      y1: cy + ry,
      cx,
      cy
    };
  }

  function colisao(caixa, areas) {

    return areas.reduce(
      (total, a) =>
        total + intersecao(caixa, a),
      0
    );
  }

  // --------------------------------------------------------
  // 6. BUSCA DE ENQUADRAMENTO SEM COLISÕES
  // --------------------------------------------------------

  function enquadrar(tipo, alvo, T, op = {}) {

    op = preset(tipo, op);

    const a = normalizar(alvo, T, op);

    const areas = areasAtivas(
      op.areas,
      T
    ).map(area =>
      expandir(
        area,
        num(op.margemAreas, 24)
      )
    );

    const original = enquadrarBase(
      tipo,
      a,
      T,
      op
    );

    let melhor = {
      cam: original,
      caixa: caixaTela(a, original),
      colisao: 0,
      custo: Infinity
    };

    melhor.colisao = colisao(
      melhor.caixa,
      areas
    );

    const segura = BASE.areaSegura(op);

    if (melhor.colisao > 0) {

      // Busca determinística.
      // A ordem de renderização não afeta o resultado.

      const xs = [
        melhor.caixa.cx,
        segura.x + segura.w * .25,
        segura.x + segura.w * .50,
        segura.x + segura.w * .75
      ];

      const ys = [
        melhor.caixa.cy,
        segura.y + segura.h * .20,
        segura.y + segura.h * .40,
        segura.y + segura.h * .60,
        segura.y + segura.h * .80
      ];

      for (const area of areas) {

        const rh =
          a.altura *
          Math.pow(original.z, a.p) / 2;

        ys.push(
          area.y0 - rh - 8,
          area.y1 + rh + 8
        );
      }

      for (const fator of [
        1,
        .90,
        .80,
        .70,
        .60
      ]) {

        for (const x of xs) {

          for (const y of ys) {

            const cam = enquadrarBase(
              tipo,
              a,
              T,
              {
                ...op,
                altura: 0,
                telaX: x,
                telaY: y,
                zoom: original.z * fator
              }
            );

            const caixa = caixaTela(a, cam);

            const overlap = colisao(
              caixa,
              areas
            );

            const deslocamento =
              Math.hypot(
                caixa.cx - melhorCentroX(),
                caixa.cy - melhorCentroY()
              );

            // Prioridade:
            // 1. Menor colisão.
            // 2. Preservar o zoom.
            // 3. Evitar deslocamento desnecessário.

            const custo =
              deslocamento +
              Math.abs(
                original.z - cam.z
              ) * 600;

            if (
              overlap < melhor.colisao - EPS ||
              (
                Math.abs(
                  overlap - melhor.colisao
                ) <= EPS &&
                custo < melhor.custo
              )
            ) {

              melhor = {
                cam,
                caixa,
                colisao: overlap,
                custo
              };
            }
          }
        }
      }
    }

    function melhorCentroX() {
      return caixaTela(a, original).cx;
    }

    function melhorCentroY() {
      return caixaTela(a, original).cy;
    }

    const cam = {
      ...melhor.cam,
      x: melhor.cam.x * a.divisorX
    };

    return {
      camera: cam,
      caixa: melhor.caixa,

      colisao: melhor.colisao,

      conflito: melhor.colisao > EPS,

      perspectiva: a.perspectiva
    };
  }

  // --------------------------------------------------------
  // 7. LIMITES EXPLÍCITOS DO CENÁRIO
  // --------------------------------------------------------

  function aplicarLimites(cam, limites) {

    const out = { ...cam };

    for (const chave of ['x', 'y', 'z']) {

      const lim = limites?.[chave];

      if (
        Array.isArray(lim) &&
        lim.length === 2
      ) {

        out[chave] = clamp(
          out[chave],
          lim[0],
          lim[1]
        );
      }
    }

    return out;
  }

  // --------------------------------------------------------
  // 8. TOMADAS C8.1
  // --------------------------------------------------------

  function tomadas(T, inicio, fim, lista, op = {}) {

    if (
      !Number.isFinite(inicio) ||
      !Number.isFinite(fim) ||
      fim <= inicio
    ) {

      throw new Error(
        'C8.1: intervalo de plano inválido'
      );
    }

    if (!Array.isArray(lista) || !lista.length) {

      return {
        indice: -1,
        k: 0,
        tipo: null
      };
    }

    const itens = lista
      .map((item, i) => ({
        ...item,
        ordem: i,
        t: num(item.t, inicio)
      }))
      .filter(item =>
        item.t >= inicio &&
        item.t < fim
      )
      .sort((a, b) =>
        a.t - b.t ||
        a.ordem - b.ordem
      );

    if (!itens.length) {
      return {
        indice: -1,
        k: 0,
        tipo: null
      };
    }

    T = clamp(T, inicio, fim);

    let indice = 0;

    for (let i = 1; i < itens.length; i++) {

      if (T >= itens[i].t) {
        indice = i;
      } else {
        break;
      }
    }

    function calcular(i, instante) {

      const item = itens[i];

      const a =
        i === 0 ? inicio : item.t;

      const b =
        itens[i + 1]?.t ?? fim;

      const k = clamp(
        (instante - a) /
        Math.max(.001, b - a),
        0,
        1
      );

      const opts = {
        ...op,
        ...item
      };

      const tipo = item.tipo || 'medio';

      let resultado = enquadrar(
        tipo,
        item.alvo,
        instante,
        opts
      );

      if (item.dolly) {

        const intensidade = clamp(
          item.dolly,
          -.15,
          .15
        );

        resultado = enquadrar(
          tipo,
          item.alvo,
          instante,
          {
            ...opts,
            zoom:
              resultado.camera.z *
              (
                1 +
                intensidade * smooth81(k)
              )
          }
        );
      }

      return {
        ...resultado,
        k,
        a,
        b
      };
    }

    const atual = itens[indice];

    const res = calcular(indice, T);

    let camera = { ...res.camera };

    let interpolando = false;

    if (indice > 0 && atual.corte === false) {

      const duracao = Math.min(
        num(
          atual.movimento,
          BASE.CONFIG.movimento
        ),
        (res.b - res.a) * .45
      );

      if (duracao > 0) {

        const k = clamp(
          (T - atual.t) / duracao,
          0,
          1
        );

        if (k < 1) {

          const anterior = calcular(
            indice - 1,
            T
          ).camera;

          for (const chave of [
            'x',
            'y',
            'z',
            'r',
            'f',
            'ab'
          ]) {

            camera[chave] = lerp81(
              anterior[chave],
              camera[chave],
              smooth81(k)
            );
          }

          interpolando = true;
        }
      }
    }

    const limitada = aplicarLimites(
      camera,
      atual.limites || op.limites
    );

    const limiteAlterou =
      limitada.x !== camera.x ||
      limitada.y !== camera.y ||
      limitada.z !== camera.z;

    Object.assign(CAM, limitada);

    return {
      indice,
      k: res.k,

      tipo: atual.tipo || 'medio',

      inicio: res.a,
      fim: res.b,

      duracao: res.b - res.a,

      camera: { ...limitada },

      diagnostico: {
        perspectiva: res.perspectiva,
        colisao: res.colisao,
        conflito: res.conflito,

        // Interpolação e limites podem alterar
        // o enquadramento originalmente verificado.
        validarNovamente:
          interpolando || limiteAlterou
      }
    };
  }

  return {
    AMBIENTES,
    escalaPersp,
    projetar,
    normalizar,
    areasAtivas,
    caixaTela,
    intersecao,
    enquadrar,
    tomadas,
    tomadasBase
  };

})();

// Interface independente da C8 original.
// Somente os planos migrados usam a C8.1.

function tomadasC81(T, a, b, lista, op = {}) {

  return DIRECAO_C81.tomadas(
    T,
    a,
    b,
    lista,
    op
  );
}
