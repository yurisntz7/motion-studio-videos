// C11.3 — texturas geográficas escritas pelo ChatGPT; integradas pelo Claude sem alterações.
// C11.3 — Texturas geográficas
// Autor: ChatGPT
// Dependência: nucleo.js

const C113 = (() => {

  const mapas = new Map();

  function registrar(id, imagem, meta = {}) {

    if (!id || !imagem) {
      throw new Error("Textura inválida");
    }

    if (!meta.credito || !meta.fonte ||
        !meta.licenca) {
      throw new Error(
        "Textura sem informações de origem"
      );
    }

    const w =
      imagem.naturalWidth || imagem.width;

    const h =
      imagem.naturalHeight || imagem.height;

    if (!w || !h) {
      throw new Error("Imagem não carregada");
    }

    if (Math.abs(w / h - 2) > .02) {
      throw new Error(
        "Esperada textura equirretangular 2:1"
      );
    }

    const width = Math.min(w, 4096);
    const height = Math.round(width / 2);

    const canvas = tela(width, height);
    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      imagem,
      0, 0, width, height
    );

    const data = ctx.getImageData(
      0, 0, width, height
    ).data;

    mapas.set(id, {

      width,
      height,
      data,

      meta: {
        ...meta,
        width,
        height
      }
    });

    return id;
  }

  async function carregar(id, url, meta) {

    const imagem = new Image();

    await new Promise((resolve, reject) => {
      imagem.onload = resolve;
      imagem.onerror = () => reject(
        new Error("Falha ao carregar " + id)
      );

      imagem.src = url;
    });

    return registrar(id, imagem, meta);
  }

  function obter(id) {
    return mapas.get(id) || null;
  }

  function creditos() {
    return Array.from(
      mapas.entries(),
      ([id, mapa]) => ({
        id,
        ...mapa.meta
      })
    );
  }

  return {
    registrar,
    carregar,
    obter,
    creditos
  };

})();
