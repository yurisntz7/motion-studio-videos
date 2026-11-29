// C8 — direção cinematográfica escrita pelo ChatGPT; integrada pelo Claude sem alterações.
// ============================================================
// C8 - DIREÇÃO CINEMATOGRÁFICA V3
// Desenvolvimento: ChatGPT
// Integração: Claude
// Compatível com Canvas 2D e câmera 2.5D
// ============================================================

const DIRECAO = (() => {

  'use strict';

  const CONFIG = {
    zoomMin: 0.45,
    zoomMax: 3.2,

    duracaoMinima: 1.45,
    duracaoIdeal: 3.2,
    duracaoMaxima: 5.0,

    movimento: 0.35,

    fusaoMax: 0.28,
    chicoteMax: 0.22,

    margemX: 95,
    margemTopo: 170,
    margemBase: 420
  };

  const TIPOS = {
    geral: {
      zoom: 0.82,
      telaX: 540,
      telaY: 1060,
      foco: 1,
      abertura: 3
    },

    medio: {
      zoom: 1.42,
      telaX: 540,
      telaY: 990,
      foco: 1,
      abertura: 7
    },

    close: {
      zoom: 2.2,
      telaX: 540,
      telaY: 820,
      foco: 1,
      abertura: 12
    },

    detalhe: {
      zoom: 2.85,
      telaX: 540,
      telaY: 900,
      foco: 1,
      abertura: 10
    }
  };

  const limitar = (v, min, max) =>
    Math.max(min, Math.min(max, v));

  const suave = k => {
    k = limitar(k, 0, 1);
    return k * k * (3 - 2 * k);
  };

  const interp = (a, b, k) =>
    a + (b - a) * k;

  const numero = (v, fallback) =>
    Number.isFinite(v) ? v : fallback;

  // ----------------------------------------------------------
  // 1. NORMALIZAÇÃO DE ÂNCORAS
  // ----------------------------------------------------------

  function ancora(valor, T) {

    if (typeof valor === 'function') {
      valor = valor(T);
    }

    if (Array.isArray(valor)) {
      valor = {
        x: valor[0],
        y: valor[1],
        p: valor[2] ?? 1
      };
    }

    valor = valor || {};

    return {
      x: numero(valor.x, 0),
      y: numero(valor.y, -450),
      p: limitar(
        numero(valor.p, 1),
        0.1,
        3
      ),

      // Dimensões da área importante no mundo.
      largura: Math.max(
        0,
        numero(valor.largura, 0)
      ),

      altura: Math.max(
        0,
        numero(valor.altura, 0)
      )
    };
  }

  // ----------------------------------------------------------
  // 2. ÁREA SEGURA DO ENQUADRAMENTO
  // ----------------------------------------------------------

  function areaSegura(op = {}) {

    const margemX =
      numero(op.margemX, CONFIG.margemX);

    const topo =
      numero(op.margemTopo, CONFIG.margemTopo);

    const base =
      numero(op.margemBase, CONFIG.margemBase);

    return {
      x: margemX,
      y: topo,

      w: Math.max(
        100,
        W - margemX * 2
      ),

      h: Math.max(
        100,
        H - topo - base
      )
    };
  }

  // ----------------------------------------------------------
  // 3. ZOOM QUE PRESERVA O OBJETO
  // ----------------------------------------------------------

  function zoomSeguro(alvo, desejado, area) {

    let maximo = CONFIG.zoomMax;

    if (alvo.largura > 0) {

      const limiteX = Math.pow(
        area.w / alvo.largura,
        1 / alvo.p
      );

      maximo = Math.min(
        maximo,
        limiteX
      );
    }

    if (alvo.altura > 0) {

      const limiteY = Math.pow(
        area.h / alvo.altura,
        1 / alvo.p
      );

      maximo = Math.min(
        maximo,
        limiteY
      );
    }

    // Permite reduzir além do zoom mínimo quando um
    // objeto grande exige isso para caber na tela.
    return Math.max(
      0.05,
      Math.min(desejado, maximo)
    );
  }

  // ----------------------------------------------------------
  // 4. COMPOSIÇÃO DO PLANO
  // ----------------------------------------------------------

  function enquadrar(
    tipo,
    alvo,
    T,
    op = {}
  ) {

    const preset =
      TIPOS[tipo] || TIPOS.medio;

    const a = ancora(alvo, T);

    const segura = areaSegura(op);

    let z = numero(
      op.zoom,
      preset.zoom
    );

    z = limitar(
      z,
      CONFIG.zoomMin,
      CONFIG.zoomMax
    );

    z = zoomSeguro(
      a,
      z,
      segura
    );

    const s = Math.pow(z, a.p);

    // Plongée e contra-plongée são aproximações
    // compositivas no motor 2.5D.
    const alturaCamera = numero(
      op.altura,
      0
    );

    let sx = numero(
      op.telaX,
      preset.telaX
    );

    let sy = numero(
      op.telaY,
      preset.telaY
    ) + alturaCamera * 85;

    const meiaLargura =
      a.largura * s / 2;

    const meiaAltura =
      a.altura * s / 2;

    // Restringe o centro do objeto para impedir
    // que sua área principal saia do enquadramento.
    const minX =
      segura.x + meiaLargura;

    const maxX =
      segura.x + segura.w - meiaLargura;

    const minY =
      segura.y + meiaAltura;

    const maxY =
      segura.y + segura.h - meiaAltura;

    sx = minX <= maxX
      ? limitar(sx, minX, maxX)
      : segura.x + segura.w / 2;

    sy = minY <= maxY
      ? limitar(sy, minY, maxY)
      : segura.y + segura.h / 2;

    // Inversão da transformação do camera.js:
    //
    // tela = centro + (mundo - CAM * p) * z^p

    const x = (
      a.x - (sx - W / 2) / s
    ) / a.p;

    const y = (
      a.y - (sy - H / 2) / s
    ) / a.p;

    return {
      x,
      y,
      z,

      // Não inclinamos por padrão: a rotação
      // pode invalidar a proteção dos limites.
      r: 0,

      f: numero(
        op.foco,
        a.p
      ),

      ab: numero(
        op.abertura,
        preset.abertura
      )
    };
  }

  // ----------------------------------------------------------
  // 5. LIMITES DO CENÁRIO
  // ----------------------------------------------------------

  function limitarCamera(cam, limites) {

    if (!limites) return cam;

    const out = { ...cam };

    if (Array.isArray(limites.x)) {

      out.x = limitar(
        out.x,
        limites.x[0],
        limites.x[1]
      );
    }

    if (Array.isArray(limites.y)) {

      out.y = limitar(
        out.y,
        limites.y[0],
        limites.y[1]
      );
    }

    if (Array.isArray(limites.z)) {

      out.z = limitar(
        out.z,
        limites.z[0],
        limites.z[1]
      );
    }

    return out;
  }

  // ----------------------------------------------------------
  // 6. INTERPOLAÇÃO DA CÂMERA
  // ----------------------------------------------------------

  function misturarCamera(a, b, k) {

    const out = {};

    for (const chave of [
      'x',
      'y',
      'z',
      'r',
      'f',
      'ab'
    ]) {

      out[chave] = interp(
        a[chave],
        b[chave],
        k
      );
    }

    return out;
  }

  // ----------------------------------------------------------
  // 7. TOMADAS SINCRONIZADAS COM A NARRAÇÃO
  // ----------------------------------------------------------

  function tomadas(
    T,
    inicio,
    fim,
    lista,
    op = {}
  ) {

    if (
      !Number.isFinite(inicio) ||
      !Number.isFinite(fim) ||
      fim <= inicio
    ) {

      throw new Error(
        'C8: intervalo de plano inválido'
      );
    }

    if (!lista || !lista.length) {

      return {
        indice: -1,
        k: 0,
        tipo: null
      };
    }

    // Ordenação determinística.
    // Não modifica a lista original.

    const itens = lista
      .map((item, i) => ({
        ...item,
        ordem: i,
        t: numero(item.t, inicio)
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

    T = limitar(
      T,
      inicio,
      fim
    );

    let indice = 0;

    for (let i = 1; i < itens.length; i++) {

      if (T >= itens[i].t) {
        indice = i;
      } else {
        break;
      }
    }

    const atual = itens[indice];

    const proximo =
      itens[indice + 1];

    const anterior =
      itens[indice - 1];

    const inicioTomada =
      indice === 0
        ? inicio
        : atual.t;

    const finalTomada =
      proximo ? proximo.t : fim;

    const duracao = Math.max(
      0.001,
      finalTomada - inicioTomada
    );

    const k = limitar(
      (T - inicioTomada) / duracao,
      0,
      1
    );

    const tipo =
      atual.tipo || 'medio';

    const alvoAtual = ancora(
      atual.alvo,
      T
    );

    let cam = enquadrar(
      tipo,
      alvoAtual,
      T,
      { ...op, ...atual }
    );

    // Dolly discreto e determinístico.
    // Não modifica a velocidade da animação.
    if (atual.dolly) {

      const intensidade = limitar(
        atual.dolly,
        -0.15,
        0.15
      );

      const zoom =
        cam.z *
        (1 + intensidade * suave(k));

      cam = enquadrar(
        tipo,
        alvoAtual,
        T,
        {
          ...op,
          ...atual,
          zoom
        }
      );
    }

    // Movimento contínuo somente quando solicitado.
    // Cortes são a opção padrão.
    if (
      anterior &&
      atual.corte === false
    ) {

      const tempoMovimento = Math.min(
        numero(
          atual.movimento,
          CONFIG.movimento
        ),
        duracao * 0.45
      );

      if (tempoMovimento > 0) {

        const u = limitar(
          (T - atual.t) / tempoMovimento,
          0,
          1
        );

        if (u < 1) {

          const camAnterior = enquadrar(
            anterior.tipo || 'medio',
            anterior.alvo,
            T,
            {
              ...op,
              ...anterior
            }
          );

          cam = misturarCamera(
            camAnterior,
            cam,
            suave(u)
          );
        }
      }
    }

    cam = limitarCamera(
      cam,
      op.limites
    );

    Object.assign(CAM, cam);

    return {
      indice,
      k,
      tipo,
      inicio: inicioTomada,
      fim: finalTomada,
      duracao,
      camera: { ...cam }
    };
  }

  // ----------------------------------------------------------
  // 8. PLANEJAMENTO POR PALAVRAS-CHAVE
  // ----------------------------------------------------------

  function planejar(
    inicio,
    fim,
    eventos = [],
    op = {}
  ) {

    const minimo = numero(
      op.minimo,
      CONFIG.duracaoMinima
    );

    const ideal = numero(
      op.ideal,
      CONFIG.duracaoIdeal
    );

    const lista = [];

    const alternativas =
      op.alternativas || [];

    let ultimoTipo =
      op.tipoAnterior || null;

    let ultimoTempo = inicio;

    function selecionarTipo(preferido) {

      const candidatos = [
        preferido,
        'medio',
        'close',
        'geral',
        'detalhe'
      ].filter(t => TIPOS[t]);

      return candidatos.find(
        t => t !== ultimoTipo
      ) || 'medio';
    }

    function adicionar(
      tempo,
      evento,
      inicial = false
    ) {

      if (
        !Number.isFinite(tempo) ||
        tempo < inicio ||
        tempo >= fim
      ) {
        return false;
      }

      if (
        !inicial &&
        !evento.forcar &&
        tempo - ultimoTempo < minimo
      ) {

        return false;
      }

      const tipo = evento.tipo ||
        selecionarTipo('medio');

      lista.push({
        ...evento,
        t: tempo,
        tipo,
        alvo: evento.alvo ?? op.alvo,
        corte: evento.corte ?? true
      });

      ultimoTempo = tempo;
      ultimoTipo = tipo;

      return true;
    }

    adicionar(
      inicio,
      {
        tipo: op.tipoInicial ||
          selecionarTipo('geral'),

        alvo: op.alvo,
        corte: true
      },
      true
    );

    const ordenados = eventos
      .slice()
      .sort((a, b) => a.t - b.t);

    for (const evento of ordenados) {

      if (evento.t <= inicio) continue;

      adicionar(
        evento.t,
        evento
      );
    }

    // Inserções opcionais em intervalos longos.
    // Somente usa alvos explicitamente fornecidos.
    // Nunca inventa a localização de personagens.
    if (alternativas.length) {

      const original = lista.slice();

      original.forEach((item, i) => {

        const final =
          original[i + 1]?.t ?? fim;

        const intervalo =
          final - item.t;

        if (
          intervalo <= CONFIG.duracaoMaxima
        ) {
          return;
        }

        const n = Math.max(
          0,
          Math.ceil(intervalo / ideal) - 1
        );

        for (let j = 1; j <= n; j++) {

          const tempo = item.t +
            intervalo * j / (n + 1);

          const alternativa =
            alternativas[
              (i + j - 1) %
              alternativas.length
            ];

          lista.push({
            ...alternativa,

            t: tempo,

            tipo: alternativa.tipo ||
              (
                item.tipo === 'medio'
                  ? 'close'
                  : 'medio'
              ),

            corte: true
          });
        }
      });
    }

    return lista.sort(
      (a, b) => a.t - b.t
    );
  }

  // ----------------------------------------------------------
  // 9. TRANSIÇÕES POR INTENÇÃO NARRATIVA
  // ----------------------------------------------------------

  function transicao(
    contexto = {}
  ) {

    const motivo =
      contexto.motivo || 'continuidade';

    const movimento =
      contexto.movimento === true;

    const duracaoPlano = Math.max(
      0,
      numero(contexto.duracao, 4)
    );

    const corte = {
      tipo: 'corte',
      d: 0
    };

    // Montagens rápidas não precisam de fusões.
    if (
      duracaoPlano < 2 ||
      contexto.montagem
    ) {

      return corte;
    }

    // Mudança rápida de objeto ou informação.
    if (
      motivo === 'revelacao' ||
      motivo === 'contraste' ||
      motivo === 'acao' ||
      motivo === 'dialogo'
    ) {

      return corte;
    }

    // Chicote somente motivado por movimento.
    if (
      motivo === 'deslocamento' &&
      movimento
    ) {

      return {
        tipo: 'chicote',
        d: Math.min(
          CONFIG.chicoteMax,
          duracaoPlano * 0.1
        )
      };
    }

    // Fusão para passagem temporal ou emocional.
    if (
      motivo === 'passagem_tempo' ||
      motivo === 'reflexao' ||
      motivo === 'memoria'
    ) {

      if (
        contexto.anterior === 'fusao'
      ) {

        return corte;
      }

      return {
        tipo: 'fusao',

        d: Math.min(
          CONFIG.fusaoMax,
          duracaoPlano * 0.08
        )
      };
    }

    return corte;
  }

  // ----------------------------------------------------------
  // 10. AUDITORIA DA VARIEDADE VISUAL
  // ----------------------------------------------------------

  function auditar(tomadasLista = []) {

    const avisos = [];

    let repeticoes = 0;

    tomadasLista.forEach((item, i) => {

      const anterior =
        tomadasLista[i - 1];

      const duracao =
        item.fim - item.inicio;

      if (
        Number.isFinite(duracao) &&
        duracao > CONFIG.duracaoMaxima &&
        !item.justificativa
      ) {

        avisos.push({
          tipo: 'plano_longo',
          indice: i,
          duracao,

          mensagem:
            'Avaliar variedade durante a fala.'
        });
      }

      if (!anterior) return;

      const mesmoTipo =
        item.tipo === anterior.tipo;

      const mesmoCenario =
        item.cenario &&
        item.cenario === anterior.cenario;

      if (
        mesmoTipo &&
        mesmoCenario
      ) {

        repeticoes++;

        avisos.push({
          tipo: 'repeticao',
          indice: i,

          mensagem:
            'Mesmo cenário e enquadramento.'
        });
      }
    });

    return {
      total: tomadasLista.length,
      repeticoes,
      avisos
    };
  }

  return {
    CONFIG,
    TIPOS,
    ancora,
    areaSegura,
    zoomSeguro,
    enquadrar,
    tomadas,
    planejar,
    transicao,
    auditar
  };

})();

// Interface pública simplificada.

function tomadas(T, a, b, lista, op) {

  return DIRECAO.tomadas(
    T,
    a,
    b,
    lista,
    op
  );
}
