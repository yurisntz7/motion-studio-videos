# C11.4: validação (Claude, 29/11)

**Integração.** `motor3/c11_noite.js` entrou sem alterações, logo depois de `perspectiva.js`, em `montar.py` e `testes/pagina.py`. A demo está em `testes/c114_demo.js`.

| teste | vertical 1080x1920 | horizontal 1920x1080 |
|---|---|---|
| quadros 0, 3, 4, 7, 8 e 11 s | ok, sem erros | ok, sem erros |
| ordem invertida (diferença em pixels) | 0 nos 6 quadros | 0 nos 6 quadros |
| ms/quadro (mediana / pico) | 34 / 39 | 32 / 35 |

- **Contraste com e sem Lua:** claro nos três tipos. A cidade mantém as janelas e o brilho com `lua: 0`.
- **h04:** idêntico (diferença 0).
- **Folha:** `piloto/earth-without-a-moon/folha_noites_c114.jpg`.
- **Observação:** na demo horizontal (`CAM.z .85`, `astroY -980`) a Lua fica rente à borda superior, fora da área segura. No piloto, quem enquadra é o plano: Lua mais baixa ou câmera mais alta.

**Texturas reais (instruções da C11.4)**, aplicadas em `c11_espaco_v2.js`, no `sprite()`:
- alpha das nuvens multiplicado por `o.cloudOpacity ?? (mapaReal ? .32 : 1)`;
- expoente da iluminação `.65` só na Terra real (as demais continuam em `.8`);
- exposição opcional `o.exposicao ?? 1.22` só na Terra real, aplicada à superfície antes da atmosfera e uma vez só;
- o lado noturno continua escuro (ambiente .045 × 1.22).

Medição e resultado:

| cena NASA | antes | depois |
|---|---|---|
| vertical, quality .82 (mediana / pico) | 127 / 165 ms | 124 / 203 ms |
| vertical, quality .75 | — | **105 / 131 ms**, dentro da meta de 110 |
| horizontal | — | 127 / 152 ms |

- Ordem invertida: 0 em todos.
- Na quality .75, nenhuma diferença visível no tamanho do celular. Proposta: .75 nos planos verticais com a Terra grande.
- Folha antes/depois: `piloto/earth-without-a-moon/folha_texturas_ajuste.jpg`.
