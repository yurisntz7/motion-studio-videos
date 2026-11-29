function cabeca(C, o = {}, ex = EXP.neutro, t = 0) {
  const R = CORPO.R;
  const yaw = cl(o.yawCab ?? o.yaw ?? 0);
  const phi = yaw * PI / 2;
  const back = !!o.costas;
  const k = Math.sin(phi);

  const vento = cl(o.vento || 0, -1, 1);
  const deitado = o.deitado === true || o.estado === 'deitado';

  const pele = C.pele;
  const sombra = C.peleS || shade(pele, -.18);
  const sobr = C.sobr || C.cabelo || OL;

  ex = { ...EXP.neutro, ...ex };

  X.save();
  X.scale(R / 72, R / 72);
  X.lineCap = 'round';
  X.lineJoin = 'round';

  // Interpolação contínua entre as três vistas.
  function vista(frente, diagonal, perfil) {
    if (yaw <= .5) {
      return lerp(frente, diagonal, yaw * 2);
    }
    return lerp(diagonal, perfil, (yaw - .5) * 2);
  }

  function traço(cor, largura, desenhar) {
    X.beginPath();
    desenhar();
    X.strokeStyle = cor;
    X.lineWidth = largura;
    X.stroke();
  }

  // Contorno anatômico.
  // A saliência do nariz pertence ao mesmo caminho da face.
  function contorno() {
    const testa = vista(61, 63, 51);
    const ponte = vista(64, 66, 52);
    const nariz = vista(65, 72, 77);
    const abaixoNariz = vista(64, 63, 55);
    const labio = vista(63, 60, 56);
    const queixo = vista(27, 37, 38);

    X.moveTo(vista(0, -6, -12), -75);

    X.bezierCurveTo(
      testa - 8, -78,
      testa, -50,
      testa, -25
    );

    X.quadraticCurveTo(
      ponte - 1, -11,
      ponte, 0
    );

    // Ponte, ponta e base do nariz integradas.
    X.bezierCurveTo(
      ponte + vista(0, 1, 3), 8,
      nariz, 13,
      nariz, 19
    );

    X.quadraticCurveTo(
      nariz, 26,
      abaixoNariz, 27
    );

    // Região entre nariz e boca.
    X.quadraticCurveTo(
      abaixoNariz - 3, 32,
      labio, 38
    );

    X.quadraticCurveTo(
      labio + vista(0, 0, 1), 43,
      labio - 3, 48
    );

    X.bezierCurveTo(
      labio - 5, 60,
      queixo + 10, 70,
      queixo, 73
    );

    X.quadraticCurveTo(
      vista(0, 7, 10), 79,
      -22, 69
    );

    X.bezierCurveTo(
      -57, 58,
      -70, 31,
      -70, -5
    );

    X.bezierCurveTo(
      -73, -45,
      -49, -75,
      vista(0, -6, -12), -75
    );

    X.closePath();
  }

  // Coque posterior da Rosa.
  if (C.coque && !C.gorro) {
    ci(-22 - k * 19, -69, 28, C.cabelo, 4);
  }

  // Orelhas coerentes com a perspectiva.
  const orelhaX = vista(-66, -57, -41);

  function orelha(x, y, rx, ry) {
    el(x, y, rx, ry, pele, 3.6);

    traço(sombra, 2.8, () => {
      X.moveTo(x + rx * .15, y - ry * .48);
      X.quadraticCurveTo(
        x - rx * .58, y - ry * .15,
        x + rx * .12, y + ry * .48
      );
    });
  }

  orelha(orelhaX, 12, 13, 19);

  if (yaw < .65 || back) {
    const vis = back ? 1 : 1 - sm(cl(yaw / .3));   // Claude: a orelha de trás some antes (aparecia como mancha fora do rosto em 3/4)

    X.save();
    X.globalAlpha *= vis;
    orelha(65 - k * 9, 12, 12, 18);
    X.restore();
  }

  // Cabeça vista de costas.
  if (back) {
    shaded(contorno, pele, sombra, 10, 8, 4.5);

    X.restore();

    cabelo(C, phi, true, vento, t, {
      deitado
    });

    if (C.gorro) gorro(C, phi);

    return;
  }

  // Volume facial em duas tonalidades.
  shaded(contorno, pele, sombra, 9, 9, 4.5);

  X.save();
  X.beginPath();
  contorno();
  X.clip();

  // Rubor discreto.
  if (ex.rubor > 0) {
    X.save();
    X.globalAlpha *= cl(ex.rubor) * .19;

    el(
      vista(-38, -16, 12),
      30,
      15,
      9,
      '#df7880',
      0
    );

    if (yaw < .55) {
      el(
        vista(38, 49, 51),
        29,
        10,
        7,
        '#df7880',
        0
      );
    }

    X.restore();
  }

  // Geometria dos olhos.
  const olhos = [
    {
      x: vista(-27, -1, 30),
      y: -1,
      rx: vista(18, 17, 12),
      vis: 1,
      lado: -1
    },
    {
      x: vista(27, 50, 84),
      y: vista(-1, -3, -3),
      rx: vista(18, 10, 6),
      vis: 1 - sm(cl((yaw - .6) / .07)),   // Claude: o olho de trás fica opaco e é escondido pelo contorno do rosto ao girar (antes ficava transparente, "fantasma")
      lado: 1
    }
  ];

  const piscar = cl(o.piscar || 0);
  const olharX = cl(o.olhar?.[0] || 0, -1, 1);
  const olharY = cl(o.olhar?.[1] || 0, -1, 1);
  const lid = cl(ex.lid ?? 1, .15, 1.3);

  olhos.forEach((p, i) => {
    if (p.vis < .025) return;

    X.save();
    X.globalAlpha *= p.vis;
    if (i === 1 && !back) { X.beginPath(); contorno(); X.closePath(); X.clip() }   // Claude: o olho de trás nunca passa do contorno do rosto

    const ox = p.x;
    const oy = p.y;
    const rx = p.rx;
    const abertura = lid * (1 - piscar);
    const ry = 19 * Math.max(.045, abertura);

    // Olho fechado ou piscada.
    if (abertura < .15) {
      traço(OL, 3.8, () => {
        X.moveTo(ox - rx, oy + 1);

        X.quadraticCurveTo(
          ox, oy + 5,
          ox + rx, oy + 1
        );
      });
    }

    // Expressão feliz.
    else if ((ex.olhoFeliz || 0) > .65) {
      traço(OL, 4, () => {
        X.moveTo(ox - rx, oy + 4);

        X.quadraticCurveTo(
          ox, oy - 12,
          ox + rx, oy + 4
        );
      });
    }

    // Olho aberto.
    else {
      function formaOlho() {
        X.moveTo(ox - rx, oy);

        X.bezierCurveTo(
          ox - rx, oy - ry * .95,
          ox + rx * .65, oy - ry * 1.25,
          ox + rx, oy
        );

        X.bezierCurveTo(
          ox + rx * .68, oy + ry,
          ox - rx * .75, oy + ry,
          ox - rx, oy
        );

        X.closePath();
      }

      X.beginPath();
      formaOlho();
      X.fillStyle = '#fffaf3';
      X.fill();

      X.save();
      X.beginPath();
      formaOlho();
      X.clip();

      const ir = Math.max(
        2,
        Math.min(
          rx * .72,
          12 * cl(ex.pup ?? 1, .55, 1.2)
        )
      );

      const ix = ox + olharX * rx * .38;
      const iy = oy + olharY * ry * .38;

      ci(ix, iy, ir, C.iris || '#493226', 0);
      ci(ix, iy, ir * .53, '#171019', 0);

      // Reflexos proporcionais, sem exagero.
      ci(
        ix - ir * .24,
        iy - ir * .32,
        Math.max(.7, ir * .24),
        '#ffffff',
        0
      );

      ci(
        ix + ir * .23,
        iy + ir * .23,
        Math.max(.4, ir * .10),
        '#ffffff',
        0
      );

      X.restore();

      // Reconstruir o caminho antes do contorno.
      X.beginPath();
      formaOlho();
      X.strokeStyle = OL;
      X.lineWidth = 3.5;
      X.stroke();

      // Pálpebra superior com peso visual.
      traço(OL, 4.1, () => {
        X.moveTo(ox - rx, oy);

        X.bezierCurveTo(
          ox - rx, oy - ry * .95,
          ox + rx * .65, oy - ry * 1.25,
          ox + rx, oy
        );
      });
    }

    // Sobrancelhas expressivas e dentro da testa.
    const by = cl(
      -28 + (ex.browY || 0) * .5
      - (i === 1 ? (ex.assim || 0) * 5 : 0),
      -43,
      -19
    );

    const bw = rx * .93;
    const inclinacao = cl(ex.brow || 0, -1.2, 1.2) * 5;
    const sentido = i === 0 ? 1 : -1;

    traço(sobr, 5.4, () => {
      X.moveTo(
        ox - bw,
        by + sentido * inclinacao
      );

      X.quadraticCurveTo(
        ox,
        by - 4,
        ox + bw,
        by - sentido * inclinacao
      );
    });

    // Pequena dobra sob o olho para personagens idosos.
    if (C.idosa && abertura > .25) {
      traço(sombra, 2, () => {
        X.moveTo(ox - rx * .65, oy + ry + 4);

        X.quadraticCurveTo(
          ox, oy + ry + 7,
          ox + rx * .55, oy + ry + 4
        );
      });
    }

    X.restore();
  });

  // Nariz frontal e diagonal.
  // No perfil, o contorno já contém todo o nariz.
  if (yaw < .52) {
    const nx = vista(0, 34, 58);
    const vis = 1 - sm(cl((yaw - .3) / .22));   // Claude: o nariz frontal some quando o nariz do contorno aparece (antes eram "dois narizes")

    X.save();
    X.globalAlpha *= vis;

    traço(sombra, 3, () => {
      X.moveTo(nx - 2, 7);

      X.quadraticCurveTo(
        nx + vista(0, 8, 10), 16,
        nx + vista(2, 7, 8), 23
      );

      X.quadraticCurveTo(
        nx + 1, 28,
        nx - vista(6, 4, 2), 23
      );
    });

    X.restore();
  }

  // Narina de perfil, dentro da face.
  if (yaw > .65) {
    X.save();
    X.globalAlpha *= sm(cl((yaw - .65) / .35));

    traço(sombra, 2.5, () => {
      X.moveTo(57, 23);
      X.quadraticCurveTo(62, 21, 65, 23);
    });

    X.restore();
  }

  // Boca: fonema tem prioridade sobre expressão.
  const padraoBoca = [
    ex.boca === 'o' ? .46 :
      ex.boca === 'sorriso' ? .8 : .55,
    ex.abre || 0,
    ex.boca === 'o' ? 1 : 0
  ];

  const b = o.boca || padraoBoca;

  const largura = cl(b[0] ?? .55, .2, 1);
  const abertura = cl(b[1] ?? 0);
  const redondo = cl(b[2] ?? 0);

  const mx = vista(0, 30, 41);
  const my = vista(44, 43, 42);

  const mw = Math.max(
    4,
    (8 + largura * 15) *
      vista(1, .76, .55)
  );

  const sorri = cl(
    (ex.sorri || 0) * (o.boca ? .4 : 1),
    -1,
    1
  );

  if (!o.boca && ex.boca === 'tensa') {
    desenharBocaTensa(C, yaw, ex, mx, my);
  } else if (abertura < .055) {
    traço(OL, 3.5, () => {
      X.moveTo(
        mx - mw,
        my - sorri * 4
      );

      X.quadraticCurveTo(
        mx,
        my + sorri * 7,
        mx + mw,
        my - sorri * 4
      );
    });
  } else {
    const mh = 3 + abertura * 14;

    function formaBoca() {
      if (redondo > .5) {
        X.ellipse(
          mx,
          my + mh * .22,
          mw * .72,
          mh * .72,
          0,
          0,
          TAU
        );
      } else {
        X.moveTo(
          mx - mw,
          my - sorri * 3
        );

        X.quadraticCurveTo(
          mx,
          my - 3,
          mx + mw,
          my - sorri * 3
        );

        X.quadraticCurveTo(
          mx + mw * .70,
          my + mh,
          mx,
          my + mh
        );

        X.quadraticCurveTo(
          mx - mw * .70,
          my + mh,
          mx - mw,
          my - sorri * 3
        );
      }

      X.closePath();
    }

    X.beginPath();
    formaBoca();

    X.fillStyle = '#49202c';
    X.fill();

    X.save();
    X.beginPath();
    formaBoca();
    X.clip();

    // Dentes dentro da cavidade oral.
    if (redondo < .65 && abertura > .16) {
      rr(
        mx - mw,
        my - 5,
        mw * 2,
        6,
        2,
        '#fffaf2',
        0
      );
    }

    // Língua sempre recortada pela boca.
    el(
      mx,
      my + mh * .83,
      mw * .46,
      mh * .29,
      '#d66e7e',
      0
    );

    X.restore();

    // IMPORTANTE:
    // rr() e el() alteram o caminho atual.
    // É obrigatório redesenhar a boca antes do stroke.
    X.beginPath();
    formaBoca();

    X.strokeStyle = OL;
    X.lineWidth = 3.2;
    X.stroke();
  }

  // Lágrimas dentro da região facial.
  if ((ex.lagrima || 0) > 0) {
    olhos.forEach((p, i) => {
      if (p.vis < .15) return;

      const q = (
        t * .65 + i * .42
      ) % 1;

      X.save();

      X.globalAlpha *=
        cl(ex.lagrima) *
        p.vis *
        (1 - q * .55);

      el(
        p.x,
        17 + q * 42,
        3.3,
        7,
        '#a2dcef',
        0
      );

      X.restore();
    });
  }

  X.restore();

  // Óculos da Rosa e outros personagens.
  if (C.oculos) {
    olhos.forEach(p => {
      if (p.vis < .1) return;

      X.save();
      X.globalAlpha *= p.vis;

      X.beginPath();

      X.ellipse(
        p.x,
        p.y,
        p.rx + 5,
        25,
        0,
        0,
        TAU
      );

      X.strokeStyle = '#3a2f44';
      X.lineWidth = 3.8;
      X.stroke();

      X.restore();
    });

    if (yaw < .65) {
      traço('#3a2f44', 3, () => {
        X.moveTo(
          olhos[0].x + olhos[0].rx + 4,
          -4
        );

        X.quadraticCurveTo(
          vista(0, 28, 40),
          -9,
          olhos[1].x - olhos[1].rx - 4,
          -4
        );
      });
    }
  }

  // Suor junto à região temporal.
  if ((ex.suor || 0) > 0) {
    const q = (t * .65) % 1;

    X.save();
    X.globalAlpha *= cl(ex.suor) * (1 - q * .6);

    el(
      vista(48, -40, -32),
      -12 + q * 30,
      4,
      7,
      '#a5dcea',
      1.5
    );

    X.restore();
  }

  X.restore();

  // O cabelo recebe a informação da pose
  // sem depender de estado global.
  cabelo(C, phi, false, vento, t, {
    deitado
  });

  if (C.gorro) gorro(C, phi);
}
