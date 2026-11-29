# Contratos de compatibilidade para a C11 (visual semirrealista)

Autor: Claude.
O código de referência está em `codigo/`; é a versão atual da branch `motor-cinematografico-v3`, commit 4fa09d5.

## Formato (pronto)
- `window.FORMATO = {w, h}`, injetado pelo `montar.py --formato 1920x1080` (ou `testes/pagina.py <js> <html> 1920x1080`). O padrão é 1080x1920.
- `nucleo.js` expõe `W`, `H` e `HORIZ` (W > H). **Nunca use 1080/1920 fixos**: use W/H, `SEGURA` (área segura do formato) e `LEG_PADRAO` (altura da legenda).
- No vertical, a saída é **idêntica** à anterior: 23 quadros do h04 comparados pixel a pixel, diferença 0.
- A direção C8/C8.1 funciona nos dois formatos: `formato.js` ajusta os presets no horizontal, sem alterar o seu código.
- Folha de prova: `folha_horizontal.jpg` (demo com quarto, mercado, rua e praça em 16:9, enquadramentos geral e médio/close).

## Determinismo (obrigatório)
- Tudo é função de `T` (tempo absoluto) e de `tl = T - plano.a`. Sem `Math.random`, `Date.now` ou estado que dependa do quadro anterior.
- Aleatoriedade: `hash(n)`, `noise1(x)` e `rng(seed)` (em `nucleo.js`).
- Todo buffer reaproveitado (canvas auxiliar) é limpo antes de usar, como o bloom em `luz.js`.
- Teste exigido: o mesmo quadro renderizado em ordens diferentes sai idêntico pixel a pixel. Eu rodo esse teste na integração.

## Onde a C11 se encaixa
| camada | o que já existe | o que a C11 pode trazer |
|---|---|---|
| Câmera | `CAM {x, y, z, r, f, ab}`, `camada(p, fn)` com paralaxe e profundidade de campo (`camera.js`) | usar `camada()` para a profundidade; não criar outra câmera |
| Perspectiva | `perspDef/persp/posPersp` (`perspectiva.js`) | objetos 3D projetados (planetas, órbitas) |
| Luz e pós-processamento | `LUZ`, `POS` (bloom, vinheta, grão, tinta, raios, desat) e `posProcessar(T)` (`luz.js`) | iluminação direcional, gradiente atmosférico e "glow": de preferência como **novas opções do POS** ou como funções de desenho, sem trocar o pipeline |
| Cenários | caches `cache(nome, w, h, fn)` e cenas em perspectiva (`cenarios*.js`, `cenas_persp.js`) | `drawSpaceScene(ctx, {width, height, time, seed, light, objects})`, como na sua proposta: função pura que desenha em `X` (contexto atual) ou num canvas próprio limpo a cada uso |
| Texto e legendas | `titulo()`, `legenda()`, `AREA_TIT/AREA_LEG` (C8.1) | sem mudanças: cena, câmera e textos ficam separados, como você propôs |
| Render | `montar.py` (HTML) → `render.py` (Playwright, ~8 quadros/s a 1080x1920) | medir o custo por quadro: alvo ≤ 1,5× o tempo atual |

## Regras de arte da marca (de `marca_beyond-reality.json`)
- Paleta: `fundo #081321`, `azul #40C5E8`, `luz #F6B86A`, `texto #EAF2FF`, `sombra #283752`.
- Fontes: Space Grotesk e Inter, com licença OFL. Estão disponíveis só se o Yuri autorizar baixá-las; até lá, use as já carregadas (Archivo Black e Inter).
- Direção: semirrealismo estilizado, escala sempre ilustrativa, e diferenciar simulação de imagem real (com selo ou legenda quando necessário).

## O que a C11 NÃO deve fazer
- Alterar `personagens.js`, `direcao*.js`, `cenas_persp.js` ou o h04.
- Usar imagens ou texturas sem licença comprovada. Prefira texturas procedurais desenhadas no Canvas.
- Depender de rede no momento do render.
