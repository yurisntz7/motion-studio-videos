// Testes da C8 escritos pelo ChatGPT (sem alterações) + execução pelo Claude
function testarDirecaoC8() {

  const testes = [];

  function verificar(nome, ok) {

    testes.push({
      nome,
      ok: !!ok
    });
  }

  const alvo = {
    x: 120,
    y: -420,
    largura: 180,
    altura: 220,
    p: 1
  };

  const cam = DIRECAO.enquadrar(
    'close',
    alvo,
    0
  );

  verificar(
    'Coordenadas finitas',
    Object.values(cam).every(
      Number.isFinite
    )
  );

  verificar(
    'Zoom positivo',
    cam.z > 0
  );

  const lista = [
    {
      t: 0,
      tipo: 'geral',
      alvo
    },

    {
      t: 3,
      tipo: 'close',
      alvo
    }
  ];

  const a = tomadas(
    1,
    0,
    6,
    lista
  );

  const b = tomadas(
    4,
    0,
    6,
    lista
  );

  verificar(
    'Primeira tomada',
    a.indice === 0
  );

  verificar(
    'Segunda tomada',
    b.indice === 1
  );

  verificar(
    'Mudança de enquadramento',
    a.tipo !== b.tipo
  );

  const c1 = tomadas(
    4.5,
    0,
    6,
    lista
  );

  tomadas(
    1,
    0,
    6,
    lista
  );

  const c2 = tomadas(
    4.5,
    0,
    6,
    lista
  );

  verificar(
    'Render determinístico',

    JSON.stringify(c1.camera) ===
    JSON.stringify(c2.camera)
  );

  const tr = DIRECAO.transicao({
    motivo: 'reflexao',
    duracao: 6
  });

  verificar(
    'Fusão curta',
    tr.d <= 0.28
  );

  const repetida =
    DIRECAO.transicao({
      motivo: 'reflexao',
      anterior: 'fusao',
      duracao: 6
    });

  verificar(
    'Evita fusões consecutivas',
    repetida.tipo === 'corte'
  );

  const grande =
    DIRECAO.enquadrar(
      'close',
      {
        x: 0,
        y: 0,
        largura: 2200,
        altura: 2000
      },
      0
    );

  verificar(
    'Objeto grande reduz zoom',
    grande.z < cam.z
  );

  console.table(testes);

  const falhas = testes.filter(
    t => !t.ok
  );

  if (falhas.length) {

    throw new Error(
      'C8: ' +
      falhas.length +
      ' testes falharam'
    );
  }

  return testes;
}
