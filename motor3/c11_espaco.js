// C11 — visual semirrealista escrito pelo ChatGPT; integrado pelo Claude sem alterações.
/**
 * C11 - Visual semirrealista
 * Autor: ChatGPT
 * Integração: Claude
 *
 * Texturas procedurais originais.
 * Escalas ilustrativas, não simulação física.
 */

const C11 = (() => {
  "use strict";

  const TAU11 = Math.PI * 2;
  const textures = new Map();

  const clamp = (v, a = 0, b = 1) =>
    Math.max(a, Math.min(b, v));

  const mix = (a, b, t) =>
    a + (b - a) * t;

  const smooth = t => {
    t = clamp(t);
    return t * t * (3 - 2 * t);
  };

  function h(n) {
    const v = Math.sin(n * 127.1 + 311.7)
      * 43758.5453123;

    return v - Math.floor(v);
  }

  function noise(x, y, seed) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);

    const fx = smooth(x - ix);
    const fy = smooth(y - iy);

    const sample = (a, b) =>
      h(a * 157.31 + b * 311.7 + seed);

    return mix(
      mix(sample(ix, iy), sample(ix + 1, iy), fx),
      mix(sample(ix, iy + 1), sample(ix + 1, iy + 1), fx),
      fy
    );
  }

  function fbm(x, y, seed, octaves = 5) {
    let total = 0;
    let weight = 0;
    let amp = .5;

    for (let i = 0; i < octaves; i++) {
      total += noise(x, y, seed + i * 37) * amp;
      weight += amp;

      x *= 2.03;
      y *= 2.03;
      amp *= .5;
    }

    return total / weight;
  }

  function blend(a, b, t) {
    return a.map((v, i) =>
      mix(v, b[i], clamp(t))
    );
  }

  function normalize(v) {
    const m = Math.hypot(...v) || 1;
    return v.map(n => n / m);
  }

  function dot(a, b) {
    return a.reduce(
      (sum, v, i) => sum + v * b[i],
      0
    );
  }

  // Texturas calculadas uma vez.
  // O cache nunca depende do quadro anterior.

  function texture(type, seed, resolution = 512) {
    const key = `${type}:${seed}:${resolution}`;

    if (textures.has(key)) {
      return textures.get(key);
    }

    const width = resolution * 2;
    const height = resolution;

    const pixels = new Uint8ClampedArray(
      width * height * 4
    );

    const craters = [];

    if (type === "moon") {
      for (let i = 0; i < 95; i++) {
        craters.push({
          u: h(seed + i * 7 + 1),
          v: h(seed + i * 7 + 2),
          r: .004 + h(seed + i * 7 + 3) ** 3 * .055
        });
      }
    }

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const u = x / width;
        const v = y / height;

        // Coordenadas periódicas para evitar emendas.
        const a = u * TAU11;

        const nx = Math.cos(a) * 3;
        const ny = Math.sin(a) * 3;
        const lat = Math.abs(v - .5) * 2;

        const n = fbm(
          nx + v * 8,
          ny - v * 5,
          seed
        );

        let color;

        if (type === "earth") {
          const land = n > .53;

          if (land) {
            const dry = fbm(
              nx * 2 + v * 5,
              ny * 2,
              seed + 95
            );

            color = blend(
              [31, 82, 58],
              [162, 130, 83],
              smooth((dry - .4) * 3)
            );
          } else {
            color = blend(
              [8, 29, 67],
              [22, 95, 143],
              n * 1.4
            );
          }

          const ice = smooth(
            (lat - .79 + n * .08) * 7
          );

          color = blend(
            color,
            [218, 235, 245],
            ice
          );

        } else if (type === "clouds") {
          const c = fbm(
            nx * 1.8 + v * 14,
            ny * 1.8 - v * 5,
            seed + 400
          );

          color = [240, 248, 255];

          const i = (y * width + x) * 4;

          pixels[i] = color[0];
          pixels[i + 1] = color[1];
          pixels[i + 2] = color[2];
          pixels[i + 3] =
            smooth((c - .48) * 5) * 210;

          continue;

        } else {
          let gray = 100 + n * 85;

          for (const crater of craters) {
            const du = Math.min(
              Math.abs(u - crater.u),
              1 - Math.abs(u - crater.u)
            );

            const dv = v - crater.v;
            const d = Math.hypot(du * 2, dv);

            if (d < crater.r) {
              gray -= 25 * (
                1 - d / crater.r
              );
            }

            if (
              d >= crater.r &&
              d < crater.r * 1.15
            ) {
              gray += 18;
            }
          }

          color = [
            gray,
            gray * .97,
            gray * .92
          ];
        }

        const i = (y * width + x) * 4;

        pixels[i] = color[0];
        pixels[i + 1] = color[1];
        pixels[i + 2] = color[2];
        pixels[i + 3] = 255;
      }
    }

    const result = { width, height, pixels };

    // Limite de memória.
    if (textures.size >= 12) {
      textures.delete(
        textures.keys().next().value
      );
    }

    textures.set(key, result);

    return result;
  }

  function sample(tex, u, v) {
    u = ((u % 1) + 1) % 1;
    v = clamp(v);

    const x = Math.floor(
      u * (tex.width - 1)
    );

    const y = Math.floor(
      v * (tex.height - 1)
    );

    const i = (y * tex.width + x) * 4;

    return [
      tex.pixels[i],
      tex.pixels[i + 1],
      tex.pixels[i + 2],
      tex.pixels[i + 3]
    ];
  }

  // Esfera com iluminação direcional.

  function planetSprite(o = {}) {
    const type = o.type || "earth";
    const seed = o.seed ?? 11;
    const time = o.time ?? 0;

    const size = Math.round(clamp(
      o.resolution ?? 320,
      96,
      640
    ));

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

    const tex = texture(type, seed, 256);

    const clouds = type === "earth"
      ? texture("clouds", seed + 1, 256)
      : null;

    const rotation =
      (o.rotation ?? 0) +
      time * (o.rotationSpeed ?? .012);

    const half = size / 2;

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {

        const px = (x + .5 - half) / half;
        const py = (y + .5 - half) / half;

        const r2 = px * px + py * py;

        if (r2 >= 1) continue;

        const nz = Math.sqrt(1 - r2);

        const normal = [px, py, nz];

        const u =
          Math.atan2(px, nz) / TAU11 +
          .5 + rotation;

        const v =
          Math.asin(clamp(py, -1, 1)) /
          Math.PI + .5;

        const base = sample(tex, u, v);

        let color = base.slice(0, 3);

        if (clouds) {
          const c = sample(
            clouds,
            u + time * .004,
            v
          );

          color = blend(
            color,
            c.slice(0, 3),
            c[3] / 255
          );
        }

        const sunlight = Math.max(
          0,
          dot(normal, light)
        );

        const ambient =
          type === "earth" ? .075 : .045;

        const shade =
          ambient +
          (1 - ambient) *
          sunlight ** .8;

        color = color.map(n => n * shade);

        if (type === "earth") {
          const rim =
            (1 - nz) ** 3 *
            (.15 + sunlight * .85);

          color = blend(
            color,
            [65, 173, 230],
            rim * .8
          );
        }

        const i = (y * size + x) * 4;

        data[i] = color[0];
        data[i + 1] = color[1];
        data[i + 2] = color[2];

        data[i + 3] = clamp(
          (1 - Math.sqrt(r2)) * half
        ) * 255;
      }
    }

    ctx.putImageData(image, 0, 0);

    return canvas;
  }

  function stars(ctx, w, hgt, seed) {

    const g = ctx.createRadialGradient(
      w * .4, hgt * .35, 0,
      w * .4, hgt * .35,
      Math.max(w, hgt)
    );

    g.addColorStop(0, "#14263D");
    g.addColorStop(.45, "#081321");
    g.addColorStop(1, "#02050B");

    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, hgt);

    const scale = Math.min(w, hgt) / 1080;

    for (let i = 0; i < 600; i++) {
      const x = h(seed + i * 9 + 1) * w;
      const y = h(seed + i * 9 + 2) * hgt;

      const brightness =
        h(seed + i * 9 + 3);

      const radius =
        (.3 + brightness ** 5 * 1.8) * scale;

      ctx.globalAlpha =
        .1 + brightness * .75;

      ctx.fillStyle =
        i % 9 === 0 ? "#F6B86A" : "#EAF2FF";

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU11);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  function atmosphere(ctx, x, y, r) {
    const g = ctx.createRadialGradient(
      x, y, r * .97,
      x, y, r * 1.07
    );

    g.addColorStop(0, "rgba(64,197,232,0)");
    g.addColorStop(.3, "rgba(64,197,232,.24)");
    g.addColorStop(1, "rgba(64,197,232,0)");

    ctx.fillStyle = g;

    ctx.beginPath();
    ctx.arc(x, y, r * 1.07, 0, TAU11);
    ctx.fill();
  }

  function orbit(ctx, o) {
    ctx.save();

    ctx.strokeStyle = "rgba(64,197,232,.48)";
    ctx.lineWidth = o.lineWidth || 2;

    ctx.setLineDash([8, 12]);

    ctx.beginPath();
    ctx.ellipse(
      o.x,
      o.y,
      o.rx,
      o.ry,
      o.angle || 0,
      0,
      TAU11
    );

    ctx.stroke();
    ctx.restore();
  }

  function particles(ctx, w, hgt, time, seed) {
    ctx.save();

    for (let i = 0; i < 36; i++) {
      const speed = 2 + h(seed + i * 9) * 7;

      const x =
        ((h(seed + i * 7) * w -
          time * speed) % w + w) % w;

      const y =
        h(seed + i * 13 + 5) * hgt;

      ctx.globalAlpha =
        .05 + h(seed + i * 5) * .13;

      ctx.fillStyle = "#A3D5EC";
      ctx.beginPath();
      ctx.arc(x, y, 1.1, 0, TAU11);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawSpaceScene(ctx, options = {}) {
    const w = options.width ?? W;
    const hgt = options.height ?? H;

    const time = options.time ?? 0;
    const seed = options.seed ?? 37;

    const shortSide = Math.min(w, hgt);

    const objects = options.objects || [
      {
        type: "earth",
        x: .46,
        y: .47,
        radius: .27
      },
      {
        type: "moon",
        x: w > hgt ? .79 : .76,
        y: w > hgt ? .30 : .23,
        radius: .075
      }
    ];

    ctx.save();

    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.filter = "none";

      stars(ctx, w, hgt, seed);

      if (options.particles) {
        particles(ctx, w, hgt, time, seed);
      }

      if (options.orbit) {
        const e = objects.find(
          o => o.type === "earth"
        );

        if (e) {
          orbit(ctx, {
            x: e.x * w,
            y: e.y * hgt,
            rx: shortSide * .42,
            ry: shortSide * .16,
            angle: -.25
          });
        }
      }

      for (const o of objects) {
        if (o.visible === false) continue;

        const x = o.x * w;
        const y = o.y * hgt;
        const r = o.radius * shortSide;

        if (
          !Number.isFinite(r) ||
          r <= 0
        ) continue;

        ctx.save();

        try {
          ctx.globalAlpha = clamp(
            o.opacity ?? 1
          );

          if (o.type === "earth") {
            atmosphere(ctx, x, y, r);
          }

          const sprite = planetSprite({
            ...o,
            seed: o.seed ?? seed,
            time,
            light:
              o.light ??
              options.light ??
              [-.7, -.4, .65],

            resolution:
              o.resolution ??
              options.resolution ??
              320
          });

          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";

          ctx.drawImage(
            sprite,
            x - r,
            y - r,
            r * 2,
            r * 2
          );

        } finally {
          ctx.restore();
        }
      }

      if (options.label !== false) {
        ctx.globalAlpha = .8;

        ctx.font =
          `${Math.round(shortSide * .018)}px Inter, sans-serif`;

        ctx.fillStyle = "#EAF2FF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
          "ILLUSTRATION · NOT TO SCALE",
          w / 2,
          hgt * .12
        );
      }

    } finally {
      ctx.restore();
    }
  }

  return {
    drawSpaceScene,
    planetSprite,
    texture,
    normalize,
    dot
  };
})();

function drawSpaceScene(ctx, options) {
  return C11.drawSpaceScene(ctx, options);
}
