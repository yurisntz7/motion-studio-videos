# h04: etapa 2, C7.1 integrada no quarto

O `moveis_persp.js` do ChatGPT entrou sem nenhuma alteração. No Chromium não apareceu nenhum erro. Só renderizei 8 quadros soltos dos três planos, sem vídeo e sem narração.
Os três planos (quarto, real e davi_fim) agora usam o mesmo quarto, desenhado pela função `quartoC7()` do h04.js. Entre um plano e outro só mudam o enquadramento e a luz.
A folha com os três planos é `folha_quarto_c7.jpg`.

## Problemas reais encontrados (e o que fiz)
1. **Mesa alta demais para o Davi sentado.** Com altura 330, o teclado ficava acima do ombro sentado (y −302). O braço subia e cruzava o rosto. Usei a opção `{altura: 270}`, igual nos três planos.
   → Sugestão para a C7.2: usar alturas compatíveis com o corpo sentado (ombro em −302, assento em −170).
2. **Cadeira dentro do criado-mudo.** Com a cadeira em x 410, o assento (326–494) ocupava o mesmo espaço do criado-mudo (240–420). Mudei a cadeira para 520, a mesa para 600 e o notebook para 740. Nessa posição o braço alcança o teclado: o ombro sentado fica em x≈540, e o alcance é 234.
3. **Parede do fundo estava em z = 0.** A imagem da parede era plana e a cama (300 de profundidade) parecia entrar na parede. Agora a parede fica em z = 320, o piso tem tábuas em perspectiva e a TV fica em z = 294, encostada na parede. No exemplo da C7.1 a TV estava em z = 0 e ficaria solta no ar, na frente da cama.
4. **Oclusão da cadeira (do meu lado).** As pernas da frente da cadeira eram desenhadas depois do Davi, mesmo quando ele está na frente dela (z −60, no davi_fim). Agora existe a opção `pessoaNaFrente`.
5. **Pontos de apoio em z = 0.** O celular e o relógio ficam na borda da frente do tampo, e o Davi deita na beira da frente do colchão. Não há erro visível, mas o certo é z ≈ 60–150. Isso é tarefa minha: na próxima rodada vou reposicionar com `apoio(dx, dz)` e `posPersp()`.

## Decisões de integração
- O ponto de fuga acompanha a câmera (`fx = CAM.x`), então as laterais dos móveis mudam quando a câmera se move.
- Móveis e objetos estão todos na mesma camada de câmera (camada 1).
- No real e no davi_fim, as mãos do Davi usam `tecladoEsq` e `tecladoDir`, convertidos com `paraLocal()`. O Davi fica em `posPersp(520, 40)`, sentado com `sentar()`.
- O uniforme aparece na cadeira só de manhã. Nos planos real e davi_fim o Davi está sentado nela, então o uniforme foi retirado.
- A C7.1 não tem bugs de código. Funcionaram bem `blocoPerspC7`, a deformação do colchão, `contatoC7` e as âncoras do notebook.
