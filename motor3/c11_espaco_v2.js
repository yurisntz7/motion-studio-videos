// C11.1 + C11.2 (fbm3 e background) + C11.3 (texturaId, rotação para leste, quality .82 no vertical), alterações do ChatGPT — escrito pelo ChatGPT; integrado pelo Claude sem alterações.
// Versão C11.1 aprovada guardada em motor3/referencia/c11_espaco_v2_C11.1.js (recuperação; não é carregada).
// ==========================================================
// C11.1 - Astronomia cinematográfica
// Autor: ChatGPT
// Dependências: nucleo.js, camera.js, c11_espaco.js
// ==========================================================

const C111 = (() => {
  "use strict";

  const PI = Math.PI;
  const TAU = PI * 2;
  const MAPS = new Map();

  const clamp = (v, a = 0, b = 1) =>
    Math.max(a, Math.min(b, v));

  const mix = (a, b, t) =>
    a + (b - a) * t;

  const smooth = t => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };

  function hash3(x, y, z, seed) {
    let n =
      Math.imul(x, 374761393) ^
      Math.imul(y, 668265263) ^
      Math.imul(z, 1274126177) ^
      seed;

    n = Math.imul(
      n ^ (n >>> 13),
      1274126177
    );

    return (
      (n ^ (n >>> 16)) >>> 0
    ) / 4294967295;
  }

  function noise3(x, y, z, seed) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const iz = Math.floor(z);

    const fx = smooth(x - ix);
    const fy = smooth(y - iy);
    const fz = smooth(z - iz);

    const a = mix(
      hash3(ix, iy, iz, seed),
      hash3(ix + 1, iy, iz, seed),
      fx
    );

    const b = mix(
      hash3(ix, iy + 1, iz, seed),
      hash3(ix + 1, iy + 1, iz, seed),
      fx
    );

    const c = mix(
      hash3(ix, iy, iz + 1, seed),
      hash3(ix + 1, iy, iz + 1, seed),
      fx
    );

    const d = mix(
      hash3(ix, iy + 1, iz + 1, seed),
      hash3(ix + 1, iy + 1, iz + 1, seed),
      fx
    );

    return mix(
      mix(a, b, fy),
      mix(c, d, fy),
      fz
    );
  }

  function fbm3(x, y, z, seed, octaves = 5) {
  let value = 0;
  let weight = 0;
  let amp = .5;

  for (let i = 0; i < octaves; i++) {

    value += noise3(
      x, y, z,
      seed + i * 31
    ) * amp;

    weight += amp;

    const nx =
      .8 * x + .6 * y;

    const ny =
      -.36 * x + .48 * y + .8 * z;

    const nz =
      .48 * x - .64 * y + .6 * z;

    x = nx * 2.03 + 17.13;
    y = ny * 2.03 + 9.27;
    z = nz * 2.03 + 13.81;

    amp *= .5;
  }

  return value / weight;
}

  function sphere(u, v) {
    const lon = u * TAU;
    const lat = (v - .5) * PI;

    const c = Math.cos(lat);

    return [
      c * Math.cos(lon),
      Math.sin(lat),
      c * Math.sin(lon)
    ];
  }

  function rgbMix(a, b, k) {
    return [
      mix(a[0], b[0], k),
      mix(a[1], b[1], k),
      mix(a[2], b[2], k)
    ];
  }

  // Mapa esférico.
  // Calculado somente quando necessário.

  function makeMap(type, seed = 37, width = 1024) {
    width = Math.round(clamp(width, 256, 2048));

    const height = Math.floor(width / 2);

    const key = `${type}:${seed}:${width}`;

    if (MAPS.has(key)) {
      return MAPS.get(key);
    }

    const data = new Uint8ClampedArray(
      width * height * 4
    );

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {

        const p = sphere(
          x / width,
          y / (height - 1)
        );

        const [a, b, c] = p;

        let color;
        let alpha = 255;

        if (type === "earth") {

          const terrain = fbm3(
            a * 3.1,
            b * 3.1,
            c * 3.1,
            seed,
            6
          );

          const detail = fbm3(
            a * 13,
            b * 13,
            c * 13,
            seed + 19,
            4
          );

          const coast = smooth(
            (terrain - .505) / .035
          );

          const moisture = fbm3(
            a * 5,
            b * 5,
            c * 5,
            seed + 48,
            4
          );

          const ocean = rgbMix(
            [7, 29, 68],
            [28, 103, 145],
            smooth(terrain * 1.7)
          );

          const vegetation = rgbMix(
            [30, 83, 55],
            [151, 125, 78],
            smooth(
              (moisture - .34) * 3
            )
          );

          color = rgbMix(
            ocean,
            vegetation,
            coast
          );

          const relief =
            (detail - .5) * 30 * coast;

          color = color.map(
            v => v + relief
          );

          const ice = smooth(
            (Math.abs(b) - .85) * 8 +
            (detail - .5) * .5
          );

          color = rgbMix(
            color,
            [221, 235, 244],
            ice
          );

        } else if (type === "clouds") {

          const warp = fbm3(
            a * 4,
            b * 4,
            c * 4,
            seed + 51,
            3
          ) - .5;

          const n = fbm3(
            a * 8 + warp,
            b * 8 + warp * .4,
            c * 8 - warp,
            seed + 112,
            5
          );

          color = [237, 246, 255];

          alpha =
            smooth((n - .49) * 4.8) * 205;

        } else {

          const n = fbm3(
            a * 8,
            b * 8,
            c * 8,
            seed,
            6
          );

          const fine = fbm3(
            a * 38,
            b * 38,
            c * 38,
            seed + 83,
            3
          );

          const gray =
            90 + n * 98 + fine * 25;

          color = [
            gray,
            gray * .97,
            gray * .93
          ];
        }

        const i = (y * width + x) * 4;

        data[i] = color[0];
        data[i + 1] = color[1];
        data[i + 2] = color[2];
        data[i + 3] = alpha;
      }
    }

    const result = {
      width,
      height,
      data
    };

    // Evita crescimento ilimitado da memória.

    if (MAPS.size >= 6) {
      MAPS.delete(
        MAPS.keys().next().value
      );
    }

    MAPS.set(key, result);

    return result;
  }

  // Amostragem bilinear sem descontinuidade
  // no meridiano de fechamento da textura.

  function sample(map, u, v, out) {
    u = ((u % 1) + 1) % 1;
    v = clamp(v);

    const fx = u * map.width;
    const fy = v * (map.height - 1);

    const x0 = Math.floor(fx) % map.width;
    const x1 = (x0 + 1) % map.width;

    const y0 = Math.floor(fy);
    const y1 = Math.min(
      map.height - 1,
      y0 + 1
    );

    const tx = fx - Math.floor(fx);
    const ty = fy - y0;

    const i00 =
      (y0 * map.width + x0) * 4;

    const i10 =
      (y0 * map.width + x1) * 4;

    const i01 =
      (y1 * map.width + x0) * 4;

    const i11 =
      (y1 * map.width + x1) * 4;

    for (let c = 0; c < 4; c++) {
      out[c] = mix(
        mix(
          map.data[i00 + c],
          map.data[i10 + c],
          tx
        ),
        mix(
          map.data[i01 + c],
          map.data[i11 + c],
          tx
        ),
        ty
      );
    }

    return out;
  }

  function normalize(v) {
    const length = Math.hypot(...v) || 1;
    return v.map(n => n / length);
  }

  function sprite(o = {}) {
    const type = o.type || "earth";
    const seed = o.seed ?? 37;
    const T = o.time ?? 0;

    const size = Math.round(clamp(
      o.resolution ?? 640,
      96,
      1200
    ));

    const mapWidth = o.mapWidth ?? 1024;

    const mapaReal = o.texturaId
      ? C113.obter(o.texturaId)
      : null;

    if (o.texturaId && !mapaReal) {
      throw new Error(
        "Textura não preparada: " + o.texturaId
      );
    }

    const map = mapaReal || makeMap(
      type,
      seed,
      mapWidth
    );

    const clouds =
      type === "earth" && o.clouds !== false
        ? makeMap("clouds", seed + 1, mapWidth)
        : null;

    const canvas = tela(size, size);
    const ctx = canvas.getContext("2d");

    const image = ctx.createImageData(
      size,
      size
    );

    const data = image.data;

    const light = normalize(
      o.light || [-.7, -.4, .65]
    );

    const rotation =
      (o.rotation ?? 0) +
      T * (o.rotationSpeed ?? .008);

    const base = new Float64Array(4);
    const cloud = new Float64Array(4);

    const half = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {

        const px =
          (x + .5 - half) / half;

        const py =
          (y + .5 - half) / half;

        const r2 = px * px + py * py;

        if (r2 >= 1) continue;

        const nz = Math.sqrt(1 - r2);

        const u =
          Math.atan2(px, nz) / TAU +
          .5 - rotation;   // C11.3 aprovada: - rotation = Terra gira para leste

        const v =
          Math.asin(clamp(py, -1, 1)) /
          PI + .5;

        sample(map, u, v, base);

        let cr = base[0];
        let cg = base[1];
        let cb = base[2];

        if (clouds) {

          sample(
            clouds,
            u + T * .001,
            v,
            cloud
          );

          const a = cloud[3] / 255 * (o.cloudOpacity ?? (mapaReal ? .32 : 1));   // C11.4: nuvens procedurais mais leves sobre mapa real

          cr = mix(cr, cloud[0], a);
          cg = mix(cg, cloud[1], a);
          cb = mix(cb, cloud[2], a);
        }

        const ndotl =
          px * light[0] +
          py * light[1] +
          nz * light[2];

        const sun = Math.max(0, ndotl);

        const ambient =
          type === "earth" ? .045 : .025;

        const illumination =
          ambient +
          (1 - ambient) * sun ** (mapaReal && type === "earth" ? .65 : .8);   // C11.4: expoente .65 só na Terra real

        const exposicao = o.exposicao ?? (mapaReal && type === "earth" ? 1.22 : 1);   // C11.4: só na superfície, antes da atmosfera
        cr = Math.min(255, cr * illumination * exposicao);
        cg = Math.min(255, cg * illumination * exposicao);
        cb = Math.min(255, cb * illumination * exposicao);

        if (type === "earth") {

          const rim =
            (1 - nz) ** 3 *
            (.10 + sun * .90);

          cr = mix(cr, 55, rim * .65);
          cg = mix(cg, 150, rim * .65);
          cb = mix(cb, 224, rim * .65);
        }

        const i = (y * size + x) * 4;

        data[i] = cr;
        data[i + 1] = cg;
        data[i + 2] = cb;

        data[i + 3] =
          clamp(
            (1 - Math.sqrt(r2)) * half
          ) * 255;
      }
    }

    ctx.putImageData(image, 0, 0);

    return canvas;
  }

  // A partir daqui, os objetos utilizam
  // o referencial de mundo do motor.

  function worldPlanet(o, T) {
    const p = o.p ?? 1;
    const scale = Math.pow(CAM.z, p);

    const radius = Math.max(1, o.radius);

    const projectedDiameter =
      radius * 2 * scale;

    const resolution = Math.round(clamp(
      projectedDiameter *
        (o.quality ?? (H > W ? .82 : 1)),   // C11.3 aprovada: .82 padrão no vertical
      160,
      1200
    ));

    const image =
      o.type === "moon" && !o.texturaId
      ? C11.planetSprite({
          ...o,
          resolution: Math.min(
            resolution,
            640
          ),
          time: T
        })
      : sprite({
          ...o,
          resolution,
          time: T
        });

    camada(p, () => {

      X.save();

      X.globalAlpha = clamp(
        o.opacity ?? 1
      );

      if (o.type === "earth") {

        const glow = X.createRadialGradient(
          o.x, o.y, radius * .97,
          o.x, o.y, radius * 1.065
        );

        glow.addColorStop(
          0,
          "rgba(64,197,232,0)"
        );

        glow.addColorStop(
          .34,
          "rgba(64,197,232,.22)"
        );

        glow.addColorStop(
          1,
          "rgba(64,197,232,0)"
        );

        X.fillStyle = glow;
        X.beginPath();

        X.arc(
          o.x,
          o.y,
          radius * 1.065,
          0,
          TAU
        );

        X.fill();
      }

      X.imageSmoothingEnabled = true;
      X.imageSmoothingQuality = "high";

      X.drawImage(
        image,
        o.x - radius,
        o.y - radius,
        radius * 2,
        radius * 2
      );

      X.restore();
    });
  }

  function background(seed, T) {

  X.save();
  X.setTransform(1, 0, 0, 1, 0, 0);

  const g = X.createRadialGradient(
    W * .36, H * .35, 0,
    W * .36, H * .35,
    Math.max(W, H)
  );

  g.addColorStop(0, "#14263D");
  g.addColorStop(.5, "#081321");
  g.addColorStop(1, "#02050B");

  X.fillStyle = g;
  X.fillRect(0, 0, W, H);
  X.restore();

  const vertical = H > W;
  const S = Math.min(W, H) / 1080;

  for (const p of [.015, .05, .12]) {

    camada(p, () => {

      X.save();

      for (let i = 0; i < 320; i++) {

        const n = seed + i * 17 + p * 100;

        const x =
          (hash(n) - .5) * W * 2;

        const y =
          (hash(n + 1) - .5) * H * 2;

        const b = hash(n + 2);

        const r = S * (
          (vertical ? .85 : .55) +
          b ** 4 * 2.1
        );

        X.globalAlpha =
          .23 + b * .72;

        X.fillStyle =
          i % 11 === 0
            ? "#F6D7AD"
            : i % 7 === 0
            ? "#ACD9FF"
            : "#EAF2FF";

        X.beginPath();
        X.arc(x, y, r, 0, TAU);
        X.fill();

        if (b > .985) {

          X.globalAlpha = .16;

          X.beginPath();
          X.arc(x, y, r * 2.1, 0, TAU);
          X.fill();
        }
      }

      X.restore();
    });
  }
}

  function drawWorld(options = {}) {

    const T = options.time ?? 0;
    const seed = options.seed ?? 37;

    background(seed, T);

    const objects = (
      options.objects || []
    ).filter(
      o => o.visible !== false
    ).slice().sort(
      (a, b) => (a.p ?? 1) - (b.p ?? 1)
    );

    if (options.orbit) {

      const o = options.orbit;

      camada(o.p ?? 1, () => {

        X.save();

        X.strokeStyle =
          "rgba(64,197,232,.40)";

        X.lineWidth = 1.5;
        X.setLineDash([7, 12]);

        X.beginPath();

        X.ellipse(
          o.x,
          o.y,
          o.rx,
          o.ry,
          o.angle ?? -.25,
          0,
          TAU
        );

        X.stroke();
        X.restore();
      });
    }

    for (const o of objects) {

      worldPlanet({
        ...o,
        seed: o.seed ?? seed,
        light:
          o.light ??
          options.light ??
          [-.7, -.4, .65]
      }, T);
    }
  }

  // Textos independentes da câmera.
  // Áreas seguras do formato atual.

  function safeText(title, subtitle) {

    X.save();
    X.setTransform(1, 0, 0, 1, 0, 0);

    const width = SEGURA.x1 - SEGURA.x0;
    const height = SEGURA.y1 - SEGURA.y0;

    const cx =
      (SEGURA.x0 + SEGURA.x1) / 2;

    const titleSize = Math.min(
      Math.min(W, H) * .041,
      width / 15
    );

    const subtitleSize = titleSize * .48;

    const bottom = SEGURA.y1 - height * .035;

    function write(s, y, size, color, weight) {

      X.font =
        `${weight} ${size}px Inter, sans-serif`;

      X.textAlign = "center";
      X.textBaseline = "middle";
      X.fillStyle = color;

      X.fillText(
        s,
        cx,
        y,
        width * .94
      );
    }

    write(
      subtitle,
      bottom - subtitleSize / 2,
      subtitleSize,
      "#40C5E8",
      "500"
    );

    write(
      title,
      bottom - subtitleSize - titleSize,
      titleSize,
      "#EAF2FF",
      "800"
    );

    write(
      "ILLUSTRATION · NOT TO SCALE",
      SEGURA.y0 + subtitleSize,
      subtitleSize * .84,
      "#C1D3E8",
      "500"
    );

    X.restore();
  }

  return {
    noise3,
    fbm3,
    sphere,
    makeMap,
    sample,
    sprite,
    drawWorld,
    worldPlanet,
    safeText
  };
})();
