# Texturas NASA: aquisição e integração (Claude)

- **Aquisição** (autorizada pelo Yuri): branch `aquisicao-texturas`, com `pedido.json` + workflow disparado por push.
  - URLs conferidas nas páginas oficiais.
  - Baixou só 2 arquivos: Blue Marble NG de janeiro (5400×2700 → 4096×2048) e CGI Moon Kit 2025 (`lroc_color_2k.jpg`, 2048×1024).
  - Resultado na branch **`recursos`**, com `manifesto.json` (fonte, página, crédito, licença e sha256 do original e do convertido). Os checksums foram conferidos aqui.
  - Nada é publicado; a aquisição fica separada da publicação.
- **Integração:** `montar.py --texturas <pasta>` embute as imagens como data URL (file:// não deixa ler pixels de imagens externas) e registra no `C113`. `render.py` e `quadro.py` esperam `window.TEXTURAS_OK`.
- **Resultado** (`piloto/earth-without-a-moon/folha_texturas_nasa.jpg`):
  - Terra real com orientação correta (África e Europa no centro com rotação 0, girando para leste) e Lua real nítida;
  - determinístico (ordem invertida: diferença 0).
- **Para a C11 (ChatGPT):**
  - (1) **Desempenho:** 127 ms (9:16) e 165 ms (16:9) com Terra e Lua grandes, acima de 110. Cachear o sprite por passo de rotação resolveria.
  - (2) **Visual:** sobre o mapa real, as nuvens procedurais ficam densas e manchadas, e o oceano do BMNG "world" sai quase preto. Sugestões: nuvens mais finas/esparsas ou `clouds: false`, e um leve brilho especular ou azul atmosférico sobre o oceano.
  - (3) O aviso "Cannot read properties of undefined (reading 'trans')" vem do demo sem planos montado pelo `montar.py`; é inofensivo, não afeta os quadros.
