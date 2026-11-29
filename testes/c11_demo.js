// Demo da C11 escrito pelo ChatGPT; integrado pelo Claude sem alterações.
window.STUDIO = {

  width: W,
  height: H,

  duration: () => 12,

  renderAt(T) {

    T = cl(T, 0, 12);

    const horizontal = W > H;

    const zoom = kf(T, [
      [0, 1],
      [4, 1.08, "inOut"],
      [8, 1.16, "inOut"],
      [12, 1.22, "inOut"]
    ]);

    const moonOpacity = 1 - sm(
      inv(6, 8, T)
    );

    posReset();

    drawSpaceScene(G0, {

      width: W,
      height: H,

      time: T,
      seed: 37,

      light: [-.7, -.4, .65],

      particles: true,
      orbit: T < 6,

      resolution: 320,

      objects: [

        {
          type: "earth",
          x: horizontal ? .43 : .46,
          y: .47,

          radius: .25 * zoom,

          rotationSpeed: .008
        },

        {
          type: "moon",
          x: horizontal ? .78 : .76,
          y: horizontal ? .30 : .23,

          radius: .069,

          opacity: moonOpacity,

          rotationSpeed: .001
        }
      ]
    });

    POS.bloom = .09;
    POS.vinheta = .15;
    POS.grao = .015;

    posProcessar(T);

    X = G0;

    const scale = Math.min(W, H);

    const title = T < 6
      ? "EARTH AND ITS MOON"
      : "EARTH WITHOUT A MOON";

    txt(
      title,
      W / 2,
      H * .78,
      scale * .037,
      "#EAF2FF",
      {
        font: "Inter, sans-serif",
        weight: "800"
      }
    );

    txt(
      "HYPOTHETICAL SCENARIO",
      W / 2,
      H * .83,
      scale * .019,
      "#40C5E8",
      {
        font: "Inter, sans-serif"
      }
    );
  }
};
