# h04: etapa 6, C8.1 integrada

O `motor3/direcao_c81.js` entrou sem nenhuma alteração. Ele carrega depois de `direcao.js`, e a C8 original continua no lugar.

## Testes no Chromium: 19 de 19 passaram
- **C8:** 9/9.
- **C8.1:** 10/10. Escala em z=0 ✔ · escala em z=270 ✔ · independência da câmera anterior ✔ · projeção coincide com o enquadramento ✔ · evita título sobre o rosto ✔ · ignora título fora do intervalo ✔ · compatível com âncora 2D ✔ · presets diferentes ✔ · não esconde conflito impossível ✔ · determinismo durante a interpolação ✔.

## Determinismo: um erro real encontrado e corrigido (no meu lado)
Renderizei os mesmos 18 instantes duas vezes, na ordem normal e depois invertida, com um quadro de outro plano entre cada um.
- **Antes:** todos os quadros saíam diferentes (até 15/255 por pixel). O defeito já existia antes da C8: o brilho difuso (bloom) reaproveitava uma área de memória sem limpá-la, e as bordas do quadro anterior vazavam para o seguinte.
- **Depois:** `luz.js` limpa o buffer a cada quadro, e os 18 quadros saem idênticos pixel a pixel em qualquer ordem.

## Planos migrados para `tomadasC81`
- fmi: multidão, com o título dos 40% reservado.
- hipotese: rua; selo, título "E O ALUGUEL?" e legenda reservados.
- nada: a metade direita (torre) fica reservada a partir de "dessa divisão", e o Davi vai sozinho para a esquerda, sem `telaX` manual.
- virada: mercado; o robô usa âncora 3D `{x: 80, y: -225, z: 270}`, sem projeção à mão.
- tempo: praça.
- **Novos:**
  - renda: geral → fábrica em "cobrar impostos" → aberto para o fluxo → pessoas recebendo em "dividir";
  - cta: close em "E você?" → Davi e o robô → Davi apontando com o pedido de comentário.

A folha `folha_tomadas_c81.jpg` mostra uma linha por plano e uma coluna por tomada.

## O que conferi
- Âncora 3D no mercado: o robô fica centrado no médio, e o resultado não depende do quadro anterior.
- O rosto do "E o aluguel?" fica entre o título e a legenda; o sistema reduziu o zoom sozinho para caber.
- A multidão e as ruas aproveitam melhor o espaço vertical.
- Não há colisão de título com o alvo principal nos planos com áreas declaradas.

## Limitações
- Na renda, o chão liso ainda deixa um vazio embaixo. É um problema do cenário, não da câmera.
- Movimento contínuo (`corte: false`) não foi usado no episódio, só nos testes.
- Planos não migrados: quarto (coreografia própria, sincronizada com a física da cama), todos/donos (montagens) e real/davi_fim (interiores já enquadrados).

**Próximo passo:** render final do h04 com a voz do Roger, para aprovação do Yuri. Nada é publicado sem autorização.
