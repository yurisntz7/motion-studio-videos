// Demo da C11.1 escrito pelo ChatGPT; integrado pelo Claude sem alterações.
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

    const safeH =
      SEGURA.y1 - SEGURA.y0;

    const safeW =
      SEGURA.x1 - SEGURA.x0;

    const safeX =
      (SEGURA.x0 + SEGURA.x1) / 2;

    const planetY =
      SEGURA.y0 + safeH * .44;

    const targetX =
      horizontal
        ? W * .43
        : safeX;

    const zoom = kf(T, [

      [0, 1],

      [4, 1.07, "inOut"],

      [8, 1.13, "inOut"],

      [12, 1.18, "inOut"]

    ]);

    const radius = Math.min(

      S * .25,

      safeH * .29,

      safeW * .38

    ) / 1.18;

    CAM.z = zoom;

    CAM.x =
      (W / 2 - targetX) / zoom;

    CAM.y =
      (H / 2 - planetY) / zoom;

    CAM.f = 1;
    CAM.ab = 0;

    const moonOpacity = 1 - sm(
      inv(6, 8, T)
    );

    C111.drawWorld({

      time: T,

      seed: 37,

      light: [-.7, -.4, .65],

      orbit: T < 6 ? {

        x: 0,
        y: 0,

        rx: radius * 1.75,
        ry: radius * .65,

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

          quality: 1,

          rotationSpeed: .008
        },

        {
          type: "moon",

          x: horizontal
            ? S * .55
            : S * .25,

          y: horizontal
            ? -S * .12
            : -radius * 1.40,

          p: .85,

          radius: S * .065,

          opacity: moonOpacity,

          visible: moonOpacity > 0,

          rotationSpeed: .001
        }
      ]
    });

    POS.bloom = .07;
    POS.vinheta = .12;
    POS.grao = .012;

    posProcessar(T);

    X = G0;

    C111.safeText(

      T < 6
        ? "EARTH AND ITS MOON"
        : "EARTH WITHOUT A MOON",

      "HYPOTHETICAL SCENARIO"

    );
  }
};
