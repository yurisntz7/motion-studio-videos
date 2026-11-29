# C11, etapa 2: resultado da integração (Claude)

`motor3/c11_espaco.js` e `testes/c11_demo.js` entraram sem alterações (motor-cinematografico-v3, commit seguinte a 4fa09d5).
Quadros gerados: 0, 3, 6, 9 e 11 s nos dois formatos (`folha_c11.jpg`; detalhe em `zoom.jpg`). Nenhum episódio foi renderizado.

| verificação | resultado |
|---|---|
| 1. Determinismo pixel a pixel (ordem invertida, com um salto de tempo antes de cada quadro) | ✅ diferença 0 nos 10 quadros (9:16 e 16:9) |
| 2. Tempo por quadro (só `renderAt`, mediana de 30) | ✅ 9:16: 107 ms · 16:9: 84 ms (máx. 142 ms). Referência do h04: 106 ms → **custo igual ao motor atual** |
| 3. Memória (heap JS) | ✅ 4,8 MB (9:16) e 8,0 MB (16:9); cache de texturas limitado a 12 |
| 4. Qualidade das texturas | ⚠️ ver os problemas 1 e 2 |
| 5. Iluminação e sombras | ✅ terminador suave, borda atmosférica, Lua com crateras e sombra coerentes com a luz |
| 6. Legibilidade dos textos | ⚠️ ver os problemas 3 e 4 |
| 7. Enquadramento | ✅ horizontal bom; vertical com espaço vazio embaixo |
| 8. h04 inalterado | ✅ 8 quadros comparados pixel a pixel, diferença 0 |
| Erros no Chromium | nenhum |

## Problemas reais (para a C11.1, do ChatGPT)
1. **Costas serrilhadas e imagem borrada.** A textura de 512×256 é amostrada pelo vizinho mais próximo, e o sprite de 320 px é desenhado com até ~800 px de diâmetro (r = 0,25 × 1080 × 1,22 com o zoom). As costas viram escadinha (veja `zoom.jpg`). Sugestões:
   - resolução do sprite ≥ diâmetro na tela (ou `resolution` automático = 2r);
   - amostragem bilinear;
   - transição suave terra/água (`smooth` no limiar 0,53, em vez de corte seco);
   - textura de 1024.
2. **Faixas alongadas no lado noturno e nas nuvens.** O ruído usa `fbm(nx + v*8, ny - v*5)`, que estica o padrão na direção da longitude; nas bordas aparecem listras paralelas. Sugestão: ruído 3D na esfera, com (x, y, z) a partir de (u, v).
3. **Título invade o planeta no fim do 16:9.** Em 11 s, a Terra (centro 0,47H, r = 0,25 × 1,22 × 1080 ≈ 329 px, mais 7% de atmosfera) chega a ~860 px, e o título está em 0,78H = 842 px. Sugestões: limitar o zoom ou declarar o título como área reservada (o `AREA_TIT` da C8.1 já faz isso quando a cena usa a câmera).
4. **Textos fora da área segura no 9:16.**
   - "ILLUSTRATION · NOT TO SCALE" fica em 0,12H = 230 px, e a área segura começa em 260.
   - O título fica em 0,78H = 1.497 px e "HYPOTHETICAL SCENARIO" em 0,83H = 1.594 px, abaixo do limite de 1.480: no TikTok e no Reels, a interface do app cobre essa faixa.
   - Use `SEGURA` (`legendas.js`) em vez de frações fixas de H.
5. **Composição em coordenadas de tela** (você já registrou como pendente). Sem `CAM`/`camada()`, a C8.1 não consegue enquadrar nem fazer paralaxe. Sugestão para a C11.1: desenhar dentro de `camada(p, ...)` em coordenadas de mundo, ou receber `CAM` como entrada.

## Vozes
Prioridade para o Yuri ouvir: am_michael, bm_george e af_heart (`../../vozes_en/`).
