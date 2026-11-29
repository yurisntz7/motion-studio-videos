// Testes da C8.1 escritos pelo ChatGPT (sem alterações)
function testarDirecaoC81() {

  const testes = [];

  function verificar(nome, ok) {

    testes.push({
      nome,
      ok: !!ok
    });
  }

  const alvo = {
    x: 80,
    y: -225,
    z: 270,
    p: 1,
    largura: 260,
    altura: 430
  };

  const anterior = { ...CAM };

  try {

    // 1. Projeção na profundidade zero.

    verificar(
      'Escala em z=0',
      DIRECAO_C81.escalaPersp(0) === 1
    );

    // 2. Projeção conhecida.

    verificar(
      'Escala em z=270',
      Math.abs(
        DIRECAO_C81.escalaPersp(270) -
        1600 / 1870
      ) < 1e-9
    );

    // 3. Determinismo.

    CAM.x = -900;

    const a = DIRECAO_C81.enquadrar(
      'medio',
      alvo,
      3
    );

    CAM.x = 900;

    const b = DIRECAO_C81.enquadrar(
      'medio',
      alvo,
      3
    );

    verificar(
      'Independência da câmera anterior',

      JSON.stringify(a.camera) ===
      JSON.stringify(b.camera)
    );

    // 4. Conferir o centro projetado.

    const p = DIRECAO_C81.projetar(
      alvo.x,
      alvo.y,
      alvo.z,
      {
        fx: a.camera.x,
        hz: -560,
        d: 1600
      }
    );

    const sx =
      W / 2 +
      (p.x - a.camera.x) * a.camera.z;

    verificar(
      'Projeção coincide com enquadramento',
      Math.abs(sx - a.caixa.cx) < 1e-6
    );

    // 5. Área reservada.

    const rosto = {
      x: 0,
      y: -500,
      largura: 140,
      altura: 150
    };

    const protegido =
      DIRECAO_C81.enquadrar(
        'close',
        rosto,
        2,
        {
          areas: [
            {
              x0: 80,
              y0: 600,
              x1: 1000,
              y1: 1000
            }
          ]
        }
      );

    verificar(
      'Evita título sobre o rosto',
      protegido.colisao < 1e-6
    );

    // 6. Áreas inativas.

    verificar(
      'Ignora título fora do intervalo',

      DIRECAO_C81.areasAtivas(
        [{
          a: 10,
          b: 15,
          x0: 0,
          y0: 0,
          x1: 100,
          y1: 100
        }],
        2
      ).length === 0
    );

    // 7. Compatibilidade 2D.

    const antigo = DIRECAO.enquadrar(
      'medio',
      rosto,
      2
    );

    const novo = DIRECAO_C81.enquadrar(
      'medio',
      rosto,
      2
    );

    verificar(
      'Compatibilidade com âncora 2D',

      JSON.stringify(antigo) ===
      JSON.stringify(novo.camera)
    );

    // 8. Presets por ambiente.

    const rua = DIRECAO_C81.enquadrar(
      'geral',
      {
        x: 0,
        y: -300
      },
      0,
      {
        ambiente: 'rua'
      }
    );

    const interior = DIRECAO_C81.enquadrar(
      'geral',
      {
        x: 0,
        y: -300
      },
      0,
      {
        ambiente: 'interior'
      }
    );

    verificar(
      'Presets diferentes',

      rua.camera.z !==
      interior.camera.z
    );

    // 9. Registro de conflito impossível.

    const conflito = DIRECAO_C81.enquadrar(
      'close',
      rosto,
      2,
      {
        areas: [
          {
            x0: 0,
            y0: 0,
            x1: W,
            y1: H
          }
        ]
      }
    );

    verificar(
      'Não esconde conflito impossível',
      conflito.conflito === true
    );

    // 10. Ordem aleatória dos quadros.

    const lista = [
      {
        t: 0,
        tipo: 'medio',
        alvo
      },
      {
        t: 3,
        tipo: 'close',
        alvo,
        corte: false
      }
    ];

    const r1 = tomadasC81(
      3.2,
      0,
      6,
      lista
    );

    tomadasC81(
      1.1,
      0,
      6,
      lista
    );

    const r2 = tomadasC81(
      3.2,
      0,
      6,
      lista
    );

    verificar(
      'Determinismo durante interpolação',

      JSON.stringify(r1.camera) ===
      JSON.stringify(r2.camera)
    );

  } finally {

    Object.assign(CAM, anterior);
  }

  console.table(testes);

  const falhas = testes.filter(
    t => !t.ok
  );

  if (falhas.length) {

    throw new Error(
      `C8.1: ${falhas.length} testes falharam`
    );
  }

  return testes;
}
