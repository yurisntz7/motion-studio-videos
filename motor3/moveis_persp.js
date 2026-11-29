// C7.1 — móveis em perspectiva escritos pelo ChatGPT; integrados pelo Claude sem alterações.
// ======================================================
// CHATGPT + CLAUDE — DESENVOLVIMENTO COMPARTILHADO
// C7.1 — MÓVEIS DO QUARTO EM PERSPECTIVA
// Arquivo: motor3/moveis_persp.js
//
// Dependências:
// nucleo.js
// perspectiva.js
// cenarios2.js
//
// Preservar todas as contribuições C1 até C6.
// ======================================================


// ======================================================
// 01. PALETA COMPARTILHADA
// ======================================================

const PALETA_MOVEIS_C7 = {
  madeira: '#795638',
  madeiraClara: '#9b7551',
  madeiraEscura: '#503725',
  madeiraMedia: '#68492f',

  colchao: '#eee9df',
  colchaoLado: '#ccc5b9',
  lencol: '#d9e4f2',
  lencolSombra: '#b5c6db',

  tecido: '#51465f',
  tecidoLuz: '#71627e',

  metal: '#697080',
  metalEscuro: '#363945',

  tela: '#161a29',
  contorno: '#2b2230'
};


// ======================================================
// 02. PRIMITIVAS REUTILIZÁVEIS
//
// Caixa em qualquer altura, não apenas no chão.
//
// x, y, z = canto frontal superior esquerdo.
// w = largura.
// h = altura para baixo.
// p = profundidade.
// ======================================================

function blocoPerspC7(
  x, y, z,
  w, h, p,
  cores = {},
  lw = 3
) {
  const frente =
    cores.frente || PALETA_MOVEIS_C7.madeira;

  const topo =
    cores.topo || shade(frente, .16);

  const lado =
    cores.lado || shade(frente, -.22);

  const base =
    cores.base || shade(frente, -.30);

  const A = [x, y, z];
  const B = [x + w, y, z];
  const C = [x + w, y + h, z];
  const D = [x, y + h, z];

  const A2 = [x, y, z + p];
  const B2 = [x + w, y, z + p];
  const C2 = [x + w, y + h, z + p];
  const D2 = [x, y + h, z + p];

  // Lateral visível.
  if (x + w <= PERSP.fx) {
    poliPersp(
      [B, B2, C2, C],
      lado,
      lw
    );
  } else if (x >= PERSP.fx) {
    poliPersp(
      [A, A2, D2, D],
      lado,
      lw
    );
  }

  // Tampo ou face inferior.
  if (y > PERSP.hz) {
    poliPersp(
      [A, B, B2, A2],
      topo,
      lw
    );
  } else if (y + h < PERSP.hz) {
    poliPersp(
      [D, C, C2, D2],
      base,
      lw
    );
  }

  // Face frontal.
  poliPersp(
    [A, B, C, D],
    frente,
    lw
  );
}


// Linha projetada no espaço.

function linhaPerspC7(
  a,
  b,
  largura,
  cor
) {
  const A = persp(...a);
  const B = persp(...b);

  line(
    A[0], A[1],
    B[0], B[1],
    largura,
    cor
  );
}


// Desenhar um elemento 2D em um plano
// paralelo à câmera, mantendo escala e posição.

function planoLocalC7(
  x, y, z,
  desenhar
) {
  const p = persp(x, y, z);
  const k = perspEsc(z);

  X.save();

  try {
    X.translate(p[0], p[1]);
    X.scale(k, k);

    desenhar();

  } finally {
    X.restore();
  }
}


// Sombra de contato localizada.

function contatoC7(
  x, z,
  w, p,
  intensidade = .22
) {
  X.save();

  X.globalAlpha *= intensidade;

  poliPersp([
    [x - 6, 0, z - 3],
    [x + w + 6, 0, z - 3],
    [x + w + 6, 0, z + p + 6],
    [x - 6, 0, z + p + 6]
  ], '#17101c', 0);

  X.restore();
}


// ======================================================
// 03. CAMA EM PERSPECTIVA
//
// Preserva:
// CAMA_X0 = -700
// CAMA_X1 = 90
// CAMA_TOPO = 150
//
// Frente em z = 0 por padrão.
// Assim o contato corporal continua compatível.
//
// o.afunda utiliza coordenadas locais da cama,
// exatamente como topoColchao().
// ======================================================

function camaPersp(
  x = 0,
  z = 0,
  o = {}
) {
  const P = PALETA_MOVEIS_C7;

  const x0 = x + CAMA_X0;
  const x1 = x + CAMA_X1;

  const w = CAMA_X1 - CAMA_X0;
  const p = o.profundidade ?? 300;

  const topo = -CAMA_TOPO;
  const af = o.afunda || [];

  X.save();

  // Sombra real sob a cama.
  contatoC7(
    x0 - 30,
    z,
    w + 30,
    p,
    .20
  );

  // Pés traseiros.
  for (const px of [x0 + 18, x1 - 42]) {
    blocoPerspC7(
      px, -44, z + p - 34,
      24, 44, 26,
      { frente: P.madeiraEscura }
    );
  }

  // Pés dianteiros.
  for (const px of [x0 + 18, x1 - 42]) {
    blocoPerspC7(
      px, -44, z + 8,
      24, 44, 26,
      { frente: P.madeiraEscura }
    );
  }

  // Cabeceira.
  // Mantém a posição original e ganha profundidade.
  blocoPerspC7(
    x0 - 40, -380, z,
    46, 380, p,
    {
      frente: P.madeira,
      topo: P.madeiraClara,
      lado: P.madeiraEscura
    },
    4
  );

  // Estrutura de madeira.
  blocoPerspC7(
    x0, -96, z,
    w, 70, p,
    {
      frente: P.madeira,
      topo: P.madeiraClara,
      lado: P.madeiraEscura
    },
    4
  );

  // Colchão deformável.
  // O perfil frontal conserva a altura da física.
  const frente = [];
  const fundo = [];

  const inicio = CAMA_X0 + 6;
  const fim = CAMA_X1 - 6;

  for (let a = inicio; a < fim; a += 12) {
    const yy = topoColchao(a, af);

    frente.push([x + a, yy, z]);

    fundo.push([
      x + a,
      lerp(topo, yy, .25),
      z + p
    ]);
  }

  // Garantir o último ponto exatamente na borda.
  frente.push([
    x + fim,
    topoColchao(fim, af),
    z
  ]);

  fundo.push([
    x + fim,
    lerp(topo, topoColchao(fim, af), .25),
    z + p
  ]);

  // Superfície superior.
  if (topo > PERSP.hz) {
    poliPersp(
      [
        ...frente,
        ...fundo.slice().reverse()
      ],
      P.lencol,
      3
    );
  }

  // Lateral direita do colchão.
  if (x1 <= PERSP.fx) {
    poliPersp([
      frente[frente.length - 1],
      fundo[fundo.length - 1],
      [x + fim, -92, z + p],
      [x + fim, -92, z]
    ], P.colchaoLado, 3);
  }

  // Lateral esquerda do colchão.
  if (x0 >= PERSP.fx) {
    poliPersp([
      frente[0],
      fundo[0],
      [x + inicio, -92, z + p],
      [x + inicio, -92, z]
    ], P.colchaoLado, 3);
  }

  // Face frontal do colchão.
  poliPersp([
    ...frente,
    [x + fim, -92, z],
    [x + inicio, -92, z]
  ], P.colchao, 3.5);

  // Faixa de tecido acompanhando a deformação.
  const faixa = frente.map(
    ([px, py, pz]) => [
      px,
      py + 13,
      pz
    ]
  );

  poliPersp([
    ...frente,
    ...faixa.reverse()
  ], P.lencolSombra, 0);

  // Costura frontal discreta.
  linhaPerspC7(
    [x0 + 12, -105, z],
    [x1 - 12, -105, z],
    2,
    '#aaa498'
  );

  // Acabamento da madeira.
  linhaPerspC7(
    [x0 + 14, -76, z],
    [x1 - 14, -76, z],
    2,
    P.madeiraClara
  );

  // Travesseiro.
  // Mantido no mesmo plano de contato do Davi.
  const cx = CAMA_X0 + 110;

  const amassa =
    o.cabeca !== undefined ? 1 : 0;

  planoLocalC7(x, 0, z, () => {
    X.beginPath();

    X.moveTo(cx - 95, topo - 4);

    X.quadraticCurveTo(
      cx - 100, topo - 56,
      cx - 60, topo - 57
    );

    X.quadraticCurveTo(
      cx,
      topo - 62 + 26 * amassa,
      cx + 60,
      topo - 57
    );

    X.quadraticCurveTo(
      cx + 100, topo - 56,
      cx + 95, topo - 4
    );

    X.closePath();

    fs('#f9f7f1', 3.5);

    // Costura do travesseiro.
    X.beginPath();

    X.moveTo(
      cx - 86,
      topo - 13
    );

    X.quadraticCurveTo(
      cx,
      topo - 7,
      cx + 86,
      topo - 13
    );

    X.strokeStyle = '#c4ccd5';
    X.lineWidth = 2;
    X.stroke();
  });

  X.restore();

  // Informações úteis para a física corporal.
  return {
    x0,
    x1,
    z,
    profundidade: p,
    altura: CAMA_TOPO,

    apoio: px => persp(
      px,
      topoColchao(px - x, af),
      z
    )
  };
}


// ======================================================
// 04. CRIADO-MUDO
//
// x representa o centro, como na função antiga.
// Mantém a altura de 230 unidades.
// ======================================================

function criadoMudoPersp(
  x = 330,
  z = 0,
  o = {}
) {
  const P = PALETA_MOVEIS_C7;

  const w = o.largura ?? 180;
  const h = o.altura ?? 230;
  const p = o.profundidade ?? 150;

  const a = x - w / 2;

  X.save();

  contatoC7(a, z, w, p, .25);

  // Estrutura principal.
  blocoPerspC7(
    a,
    -h + 14,
    z,
    w,
    h - 14,
    p,
    {
      frente: P.madeira,
      topo: P.madeiraClara,
      lado: P.madeiraEscura
    },
    4
  );

  // Tampo com espessura.
  blocoPerspC7(
    a - 5,
    -h,
    z - 3,
    w + 10,
    15,
    p + 6,
    {
      frente: P.madeiraMedia,
      topo: P.madeiraClara,
      lado: P.madeiraEscura
    },
    3.5
  );

  // Gaveta frontal.
  planoLocalC7(x, 0, z, () => {

    rr(
      -w / 2 + 10,
      -h + 42,
      w - 20,
      62,
      5,
      P.madeiraMedia,
      2.5
    );

    rr(
      -w / 2 + 16,
      -h + 48,
      w - 32,
      50,
      4,
      P.madeira,
      0
    );

    // Puxador metálico.
    rr(
      -17,
      -h + 66,
      34,
      8,
      4,
      '#c8b38e',
      2
    );

    // Porta inferior.
    rr(
      -w / 2 + 10,
      -h + 117,
      w - 20,
      h - 132,
      5,
      P.madeiraMedia,
      2.5
    );

    ci(
      w / 2 - 27,
      -h + 142,
      5,
      '#d7b96d',
      1.5
    );

  });

  X.restore();

  return {
    altura: h,
    profundidade: p,

    // Posição original dos objetos.
    // Preserva telefone e relógio no plano z=0.
    apoio: (dx = 0, dz = 0) =>
      persp(
        x + dx,
        -h,
        z + dz
      )
  };
}


// ======================================================
// 05. ESCRIVANINHA
//
// Desenhar pernas traseiras, tampo e pernas
// dianteiras separadamente.
//
// A divisão por camadas permite posicionar
// o personagem sem atravessar a mesa.
// ======================================================

function escrivaninhaPersp(
  x = 560,
  z = 0,
  o = {}
) {
  const P = PALETA_MOVEIS_C7;

  const w = o.largura ?? 700;
  const h = o.altura ?? 330;
  const p = o.profundidade ?? 240;

  const esp = o.espessura ?? 28;
  const perna = 25;

  const etapa = o.etapa || 'tudo';

  const frente =
    etapa === 'tudo' || etapa === 'frente';

  const fundo =
    etapa === 'tudo' || etapa === 'fundo';

  X.save();

  if (fundo) {

    contatoC7(x, z, w, p, .16);

    // Pernas traseiras.
    for (const px of [
      x + 15,
      x + w - 40
    ]) {
      blocoPerspC7(
        px,
        -h + esp,
        z + p - 40,
        perna,
        h - esp,
        perna,
        { frente: P.madeiraEscura }
      );
    }

    // Travessa estrutural traseira.
    blocoPerspC7(
      x + 30,
      -h + 75,
      z + p - 36,
      w - 60,
      32,
      18,
      { frente: P.madeiraMedia }
    );

    // Superfície de trabalho.
    blocoPerspC7(
      x,
      -h,
      z,
      w,
      esp,
      p,
      {
        frente: P.madeira,
        topo: P.madeiraClara,
        lado: P.madeiraEscura
      },
      4
    );

  }

  if (frente) {

    // Pernas dianteiras.
    for (const px of [
      x + 15,
      x + w - 40
    ]) {
      blocoPerspC7(
        px,
        -h + esp,
        z + 10,
        perna,
        h - esp,
        perna,
        { frente: P.madeiraMedia }
      );
    }

    // Acabamento da borda dianteira.
    poliPersp([
      [x, -h, z],
      [x + w, -h, z],
      [x + w, -h + esp, z],
      [x, -h + esp, z]
    ], P.madeira, 3);

    linhaPerspC7(
      [x + 8, -h + 5, z],
      [x + w - 8, -h + 5, z],
      2,
      P.madeiraClara
    );
  }

  X.restore();

  return {
    x,
    z,
    largura: w,
    altura: h,
    profundidade: p,

    apoio: (dx, dz = 0) =>
      persp(
        x + dx,
        -h,
        z + dz
      )
  };
}


// ======================================================
// 06. CADEIRA
//
// Suporte à cadeira com uniforme e à cadeira
// utilizada durante a cena do notebook.
// ======================================================

function cadeiraPersp(
  x,
  z = 0,
  o = {}
) {
  const P = PALETA_MOVEIS_C7;

  const w = o.largura ?? 160;
  const p = o.profundidade ?? 155;
  const h = o.assento ?? 170;

  const encosto =
    o.encosto ?? 350;

  const etapa = o.etapa || 'tudo';

  const a = x - w / 2;

  X.save();

  if (
    etapa === 'tudo' ||
    etapa === 'fundo'
  ) {

    contatoC7(
      a,
      z,
      w,
      p,
      .18
    );

    // Pernas traseiras e estrutura do encosto.
    for (const px of [
      a + 8,
      a + w - 28
    ]) {
      blocoPerspC7(
        px,
        -encosto,
        z + p - 22,
        20,
        encosto,
        20,
        { frente: P.metalEscuro }
      );
    }

    // Encosto acolchoado.
    blocoPerspC7(
      a,
      -encosto,
      z + p - 26,
      w,
      encosto - h - 25,
      25,
      {
        frente: P.tecido,
        topo: P.tecidoLuz,
        lado: shade(P.tecido, -.2)
      },
      3.5
    );

    // Assento com espessura.
    blocoPerspC7(
      a - 4,
      -h,
      z,
      w + 8,
      24,
      p,
      {
        frente: P.tecido,
        topo: P.tecidoLuz
      },
      3.5
    );

  }

  if (
    etapa === 'tudo' ||
    etapa === 'frente'
  ) {

    // Pernas dianteiras.
    for (const px of [
      a + 8,
      a + w - 28
    ]) {
      blocoPerspC7(
        px,
        -h + 24,
        z + 8,
        20,
        h - 24,
        20,
        {
          frente: P.metalEscuro
        },
        3
      );
    }

  }

  X.restore();

  return {
    alturaAssento: h,

    apoio: persp(
      x,
      -h,
      z + p / 2
    )
  };
}


// ======================================================
// 07. UNIFORME SOBRE A CADEIRA
//
// Preserva a identidade narrativa do crachá.
// Desenho em coordenadas locais da cadeira.
// ======================================================

function uniformeCadeiraPersp(
  x,
  z,
  y = -350
) {
  planoLocalC7(x, y, z, () => {

    const tecido = '#2f8fd0';
    const sombra = '#246fa8';

    X.beginPath();

    X.moveTo(-56, 0);

    X.lineTo(56, 0);
    X.lineTo(104, 56);
    X.lineTo(76, 82);
    X.lineTo(58, 58);

    X.quadraticCurveTo(
      63, 120,
      58, 184
    );

    X.quadraticCurveTo(
      0, 196,
      -58, 184
    );

    X.lineTo(-58, 58);
    X.lineTo(-76, 82);
    X.lineTo(-104, 56);

    X.closePath();

    fs(tecido, 4);

    // Gola.
    poly([
      [-24, 0],
      [0, 28],
      [24, 0]
    ], '#f4f4f4', 2.5);

    // Costura central.
    line(
      0, 28,
      0, 186,
      2.5,
      sombra
    );

    for (let i = 0; i < 4; i++) {
      ci(
        0,
        42 + i * 38,
        4,
        '#e8eef6',
        1.5
      );
    }

    // Dobras discretas.
    X.beginPath();

    X.moveTo(-43, 70);
    X.quadraticCurveTo(
      -24, 112,
      -39, 163
    );

    X.strokeStyle = sombra;
    X.lineWidth = 2.5;
    X.stroke();

    // Crachá.
    rr(
      17, 46,
      40, 54,
      5,
      '#ffffff',
      2
    );

    txt(
      'DAVI',
      37, 65,
      12,
      '#2b2240'
    );

    txt(
      'ATEND.',
      37, 83,
      9,
      '#7a6a8a'
    );

  });
}


// ======================================================
// 08. NOTEBOOK EM PERSPECTIVA
//
// Origem: centro frontal da base,
// apoiada sobre a escrivaninha.
//
// modo:
// 'email' ou 'assistente'.
// ======================================================

function notebookPerspC7(
  x,
  y,
  z,
  T,
  o = {}
) {
  const w = o.largura ?? 240;
  const p = o.profundidade ?? 125;

  const h = o.telaAltura ?? 205;
  const modo = o.modo || 'email';

  // Sombra sobre a superfície da mesa.
  X.save();

  X.globalAlpha *= .18;

  poliPersp([
    [x - w / 2 - 8, y, z - 6],
    [x + w / 2 + 8, y, z - 6],
    [x + w / 2 + 8, y, z + p + 8],
    [x - w / 2 - 8, y, z + p + 8]
  ], '#171019', 0);

  X.restore();

  // Base.
  blocoPerspC7(
    x - w / 2,
    y - 9,
    z,
    w,
    9,
    p,
    {
      frente: '#707988',
      topo: '#a1a8b4',
      lado: '#505664'
    },
    2.5
  );

  // Teclado projetado sobre a base.
  for (let r = 0; r < 4; r++) {

    for (let c = 0; c < 11; c++) {

      const kw = (w - 36) / 11;

      const xx =
        x - w / 2 + 18 + c * kw;

      const zz = z + 52 + r * 15;

      poliPersp([
        [xx, y - 10, zz],
        [xx + kw - 3, y - 10, zz],
        [xx + kw - 3, y - 10, zz + 11],
        [xx, y - 10, zz + 11]
      ], '#313746', 0);
    }
  }

  // Touchpad.
  poliPersp([
    [x - 32, y - 10, z + 13],
    [x + 32, y - 10, z + 13],
    [x + 32, y - 10, z + 43],
    [x - 32, y - 10, z + 43]
  ], '#777f8c', 1.3);

  // Tela presa à dobradiça traseira.
  planoLocalC7(
    x,
    y - 9,
    z + p,
    () => {

      rr(
        -w / 2,
        -h,
        w,
        h,
        10,
        '#252c3a',
        4
      );

      rr(
        -w / 2 + 10,
        -h + 10,
        w - 20,
        h - 24,
        5,
        modo === 'email'
          ? '#eef3fb'
          : '#182235',
        0
      );

      ci(
        0,
        -h + 5,
        1.8,
        '#aab1bc',
        0
      );

      if (modo === 'email') {

        rr(
          -w / 2 + 10,
          -h + 10,
          w - 20,
          28,
          4,
          '#7a3fb0',
          0
        );

        txt(
          'E-mail',
          0,
          -h + 24,
          15,
          '#ffffff'
        );

        for (let i = 0; i < 4; i++) {

          rr(
            -w / 2 + 20,
            -h + 48 + i * 30,
            w - 40,
            23,
            4,
            i === 0
              ? '#ffe2e2'
              : '#ffffff',
            1
          );

        }

      } else {

        // Interface genérica de assistente.
        txt(
          'Assistente IA',
          0,
          -h + 28,
          16,
          '#7fe0a8'
        );

        rr(
          -w / 2 + 24,
          -h + 49,
          w - 70,
          34,
          7,
          '#2f415b',
          0
        );

        rr(
          -w / 2 + 48,
          -h + 92,
          w - 72,
          44,
          7,
          '#284a46',
          0
        );

        // Indicador de processamento determinístico.
        for (let i = 0; i < 3; i++) {
          X.save();

          X.globalAlpha *=
            .45 + .55 *
            (
              .5 + .5 *
              Math.sin(T * 5 - i)
            );

          ci(
            -12 + i * 12,
            -h + 154,
            3,
            '#7fe0a8',
            0
          );

          X.restore();
        }

      }

    }
  );

  // Âncoras para animação da digitação.
  return {
    tecladoEsq: persp(
      x - w * .20,
      y - 10,
      z + 78
    ),

    tecladoDir: persp(
      x + w * .20,
      y - 10,
      z + 78
    ),

    touchpad: persp(
      x,
      y - 10,
      z + 28
    )
  };
}


// ======================================================
// 09. TV DE PAREDE
//
// Reutiliza telaTV() para preservar o telejornal.
// Adiciona espessura, sombra e posição projetada.
// ======================================================

function tvParedePersp(
  x,
  y,
  z,
  T,
  o = {}
) {
  const escala = o.escala ?? 1;
  const brilho = o.brilho ?? 1;

  const p = persp(x, y, z);
  const k = perspEsc(z) * escala;

  // Sombra atrás do aparelho.
  X.save();

  X.globalAlpha *= .22;

  rr(
    p[0] - 320 * k + 8 * k,
    p[1] - 190 * k + 12 * k,
    640 * k,
    380 * k,
    14 * k,
    '#130e1b',
    0
  );

  X.restore();

  // Corpo traseiro da televisão.
  blocoPerspC7(
    x - 320 * escala,
    y - 190 * escala,
    z,
    640 * escala,
    380 * escala,
    24 * escala,
    {
      frente: '#1b1d28',
      topo: '#363848',
      lado: '#11121b'
    },
    3
  );

  // Tela dinâmica existente.
  planoLocalC7(x, y, z, () => {

    X.save();
    X.scale(escala, escala);

    telaTV(
      0, 0,
      T,
      brilho
    );

    X.restore();

  });
}


// ======================================================
// 10. INTEGRAÇÃO — QUARTO EXISTENTE
// ======================================================
//
// Claude:
//
// A C7 não altera CAM, pessoa(), acordarLevantar()
// nem as funções de física corporal.
//
// Não criar outra definição de PERSP.
//
// Carregar moveis_persp.js depois de:
// nucleo.js
// perspectiva.js
// cenarios2.js
//
// e antes do código do episódio.
//
// No plano quarto, manter inicialmente:
//
// perspDef({
//   hz: -560,
//   fx: 0,
//   d: 1600
// });
//
// Substituir:
//
// camaV2(0, 0, opcoes);
//
// por:
//
// camaPersp(0, 0, opcoes);
//
// Substituir:
//
// criadoMudo(330, 0);
//
// por:
//
// criadoMudoPersp(330, 0);
//
// Como os móveis interativos continuam em z=0,
// os pontos atuais do personagem, colchão,
// telefone e relógio não precisam ser
// reprojetados nesta primeira integração.
//
// Preservar travesseiroFrente() e cobertor()
// depois de pessoa(), como atualmente.
//
// ======================================================
// 11. INTEGRAÇÃO DA ESCRIVANINHA E CADEIRA
// ======================================================
//
// Remover os desenhos antigos de escrivaninha,
// cadeira, notebook e uniforme de quartoDetalhado().
//
// Criar uma nova chave de cache para o cenário.
//
// Não duplicar móveis antigos e novos.
//
// Desenhar os móveis com as novas funções.
//
// Exemplo inicial, mantendo as posições antigas:
//
// escrivaninhaPersp(560, 0);
// cadeiraPersp(410, 0);
// uniformeCadeiraPersp(410, 130, -350);
//
// notebookPerspC7(
//   840, -330, 30, T,
//   { modo: 'email' }
// );
//
// tvParedePersp(450, -840, 0, T);
//
// As posições acima são referências para
// integração, não uma nova planta definitiva.
//
// Evitar aplicar camada(.95) a um móvel e
// camada(1) ao objeto apoiado sobre ele.
//
// Móvel e objeto interativo precisam utilizar
// o mesmo referencial de câmera.
//
// ======================================================
// 12. PLANOS REAL E DAVI_FIM
// ======================================================
//
// Reutilizar exatamente o mesmo quarto.
//
// Não usar novamente quarto(T,1).
//
// Para enquadrar a escrivaninha, mover CAM.x
// em vez de deslocar arbitrariamente o cenário.
//
// Para a digitação:
//
// const teclado = notebookPerspC7(...);
//
// Usar teclado.tecladoEsq e teclado.tecladoDir
// como alvos de maosMundo após converter esses
// pontos para o referencial local da pessoa.
//
// Em z=0, sem rotação externa:
//
// alvoLocal = [
//   (alvo[0] - pessoaX) / (s * dir),
//   (alvo[1] - pessoaY) / s
// ];
//
// Se existir o.alt, rotação externa ou escala
// adicional da camada, usar a transformação
// inversa correspondente.
//
// Conferir o alcance da IK.
//
// Para objetos que precisam ocultar partes
// do personagem:
//
// escrivaninhaPersp(x,z,{etapa:'fundo'});
// pessoa(...);
// escrivaninhaPersp(x,z,{etapa:'frente'});
//
// Essa separação serve para personagens
// atrás do móvel. Se estiverem à frente,
// desenhar o móvel inteiro antes da pessoa.
//
// Validar a oclusão no render.
//
// ======================================================
// 13. TESTES
// ======================================================
//
// 1. node --check.
//
// 2. Validar ausência de erros no Chromium.
//
// 3. Conferir as posições antigas de apoio.
//
// 4. Conferir a deformação do colchão.
//
// 5. Conferir telefone e relógio sobre o tampo.
//
// 6. Conferir as mãos no teclado.
//
// 7. Conferir cadeira e pés no chão.
//
// 8. Conferir a perspectiva com fx à esquerda,
//    ao centro e à direita.
//
// 9. Conferir os três planos do quarto.
//
// 10. Conferir continuidade dos objetos,
//     cores, proporções e localização.
//
// 11. Gerar uma única folha com os três planos.
//
// 12. Não renderizar o episódio completo
//     nesta rodada.
//
// Não utilizar Codex.
// Não publicar nas redes sociais.
// Não alterar tarefas agendadas.
//
// Autor da implementação: ChatGPT.
// ======================================================
