// Demo da C11.2 com quality = .82 no vertical (ajuste pedido pelo ChatGPT na C11.3, para medir desempenho).
window.STUDIO = {

  width: W,
  height: H,

  duration: () => 12,

  renderAt(T) {

    T = cl(T, 0, 12);

    const S = Math.min(W, H);
    const horizontal = W > H;

    X = G0;

    camSet({});
    posReset();

    const sw = SEGURA.x1 - SEGURA.x0;
    const sh = SEGURA.y1 - SEGURA.y0;

    const sx =
      (SEGURA.x0 + SEGURA.x1) / 2;

    const zoom = kf(T, [
      [0, 1],
      [4, 1.07, "inOut"],
      [8, 1.13, "inOut"],
      [12, 1.18, "inOut"]
    ]);

    const targetX = horizontal
      ? W * .43
      : sx;

    const targetY =
      SEGURA.y0 + sh *
      (horizontal ? .44 : .48);

    const radius = Math.min(
      S * (horizontal ? .25 : .33),
      sh * (horizontal ? .29 : .31),
      sw * .44
    ) / 1.18;

    CAM.z = zoom;

    CAM.x =
      (W / 2 - targetX) / zoom;

    CAM.y =
      (H / 2 - targetY) / zoom;

    CAM.f = 1;
    CAM.ab = 0;

    const moonOpacity =
      1 - sm(inv(6, 8, T));

    // Posicao desejada da Lua na tela.
    const moonSX = horizontal
      ? W * .78
      : SEGURA.x0 + sw * .82;

    const moonSY = horizontal
      ? H * .30
      : SEGURA.y0 + sh * .13;

    const p = .85;
    const moonScale = zoom ** p;

    // Conversao inversa da camera.
    const moonX =
      (moonSX - W / 2) / moonScale
      + CAM.x * p;

    const moonY =
      (moonSY - H / 2) / moonScale
      + CAM.y * p;

    C111.drawWorld({

      time: T,
      seed: 37,

      light: [-.7, -.4, .65],

      orbit: T < 6 ? {
        x: 0,
        y: 0,
        rx: radius * 1.30,
        ry: radius * .54,
        angle: -.25,
        p: 1
      } : null,

      objects: [

        {
          type: "earth",
          x: 0,
          y: 0,
          p: 1,
          radius,
          mapWidth: 1024,
          quality: H > W ? .82 : 1,
          rotationSpeed: .008
        },

        {
          type: "moon",
          x: moonX,
          y: moonY,
          p,
          radius: S * .058,
          opacity: moonOpacity,
          visible: moonOpacity > 0,
          rotationSpeed: .001
        }
      ]
    });

    POS.bloom = .065;
    POS.vinheta = .12;
    POS.grao = .012;

    posProcessar(T);

    X = G0;

    X.save();
    X.setTransform(1, 0, 0, 1, 0, 0);

    function write(text, x, y, size, color, weight) {

      X.font =
        `${weight} ${size}px Inter, sans-serif`;

      X.textAlign = "center";
      X.textBaseline = "middle";
      X.fillStyle = color;

      X.fillText(
        text,
        x,
        y,
        sw * .95
      );
    }

    const title = T < 6
      ? "EARTH AND ITS MOON"
      : "EARTH WITHOUT A MOON";

    write(
      "ILLUSTRATION · NOT TO SCALE",
      sx,
      SEGURA.y0 + 30,
      S * .025,
      "#D5E5F5",
      600
    );

    write(
      title,
      sx,
      SEGURA.y1 - 110,
      S * .044,
      "#EAF2FF",
      800
    );

    write(
      "HYPOTHETICAL SCENARIO",
      sx,
      SEGURA.y1 - 52,
      S * .026,
      "#40C5E8",
      600
    );

    X.restore();
  }
};
