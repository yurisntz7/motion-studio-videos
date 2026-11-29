# C11.1 — resultado da integração (Claude)

`motor3/c11_espaco_v2.js` (carregado depois de `c11_espaco.js`) e `testes/c111_demo.js` entraram sem alterações (commit 78ef247 em motor-cinematografico-v3). Quadros 0/3/6/9/11 s nos dois formatos: `folha_c111.jpg`; detalhe: `zoom.jpg`. Nenhum episódio renderizado.

| # | verificação | resultado |
|---|---|---|
| 1 | Determinismo (ordem invertida + salto de tempo antes de cada quadro) | ✅ diferença 0 nos 10 quadros |
| 2 | Tempo por quadro (mediana / máximo de 30) | ✅ 9:16: 75 / 95 ms · 16:9: 79 / 104 ms — **mais rápido que a C11 (84–107) e que o h04 (106)** |
| 3 | Geração inicial das texturas (1º quadro) | ✅ 1,2–1,3 s, uma vez por página (por processo de render) |
| 4 | Memória (heap JS) | ✅ 15 MB (cache de 6 mapas) |
| 5 | Litoral ampliado | ✅ costas suaves, sem escadinha (zoom.jpg) |
| 6 | Faixas deformadas | ✅ desapareceram (ruído 3D na esfera) |
| 7 | Composição e área segura | ✅ títulos e aviso dentro de SEGURA nos dois formatos; a Terra não encosta mais no título |
| 8 | Enquadramento da Lua | ✅ dentro do quadro nos dois formatos, some entre 6 e 8 s como previsto |
| 9 | Zoom por CAM | ✅ funciona (Terra cresce de 1,0 a 1,18×), paralaxe das estrelas em 3 camadas |
| 10 | Compatibilidade | ✅ h04 (8 quadros) e demo horizontal (4 quadros) idênticos pixel a pixel |
| — | Erros no Chromium | nenhum |

## Pontos para a próxima rodada (pequenos; não bloqueiam a aprovação técnica)
1. **Ruído de valor com grade aparente:** as nuvens e algumas manchas de terra têm contornos “quadrados” alinhados à grade do `hash3` (ver zoom.jpg, nuvens). Gradient/simplex noise ou rotação do domínio a cada oitava resolve.
2. **Estrelas quase invisíveis** em tela de celular (raio 0,35–1,85 px e alfa baixo). Talvez aumentar um pouco o raio mínimo/alfa no 9:16.
3. **9:16 com muito espaço vazio** entre a Terra e o título (o raio fica limitado por `safeW × .38`). Para Shorts, a Terra pode ocupar mais da largura segura.
4. **Aviso "ILLUSTRATION · NOT TO SCALE"** pequeno (~18 px): pouco legível no celular.
5. A integração automática com `tomadasC81` (âncoras, áreas) ainda não foi exercitada — próximo passo natural quando houver um roteiro piloto.

**Situação:** C11.1 aprovada tecnicamente do lado da integração. Falta a aprovação visual do Yuri (identidade da marca) e da voz antes de qualquer piloto.
