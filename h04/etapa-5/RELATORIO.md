# h04: etapa 5, C8 (direção) integrada

O `motor3/direcao.js` entrou sem nenhuma alteração. Ele carrega depois de `camera.js`, e `camera.js` e `linha_do_tempo.js` continuam como estavam.
Não renderizei o episódio inteiro: comparei só quadros soltos, um no meio de cada tomada. A narração do Roger não foi alterada.

## Testes (`testarDirecaoC8`, rodados no Chromium): 9 de 9 passaram
Coordenadas finitas ✔ · zoom positivo ✔ · 1ª tomada ✔ · 2ª tomada ✔ · mudança de enquadramento ✔ · render determinístico ✔ · fusão curta ✔ · evita fusões seguidas ✔ · objeto grande reduz zoom ✔. Nenhum erro na página.

## Tomadas por plano (cada uma começa no tempo indicado, em segundos, com a voz do Roger)
| plano | tomadas | transição de entrada |
|---|---|---|
| fmi 20,9–29,2 | geral 20,9 · médio seguindo uma pessoa da multidão em "Fundo" 22,2 · close no rosto dela em "inteligência" 24,4 · geral para os 40% e o título 25,9 (telaY 1150) | corte (motivo "revelação"; antes era fusão 0,4) |
| hipotese 29,2–35,9 | geral 29,2 · médio da multidão acendendo em "todos" 30,7 (dolly .04) · médio do Davi parado no meio da multidão em "o Davi" 33,3 · close no rosto dele em "e o aluguel?" 34,5 (telaY 1130, abaixo do título) | corte |
| nada 49,6–57,5 | médio do Davi 49,6 · close em "nada" 50,4 · médio à esquerda (telaX 290) quando a tela divide 52,6 · close em "desigualdade" 55,3 (telaX 270) | fusão 0,28 (motivo "reflexão"; antes 0,5) |
| virada 57,5–65,2 | geral do mercado 57,5 · médio do robô do caixa em "máquinas fazendo tudo" 58,9 · cliente e preços em "comida" 60,6 · close no sorriso em "baratos" 63,5 | corte (motivo "contraste"; antes fusão 0,5) |
| tempo 65,2–72,8 | geral da praça 65,2 · "cuidar" (Davi e dona Rosa) 66,9 · "criar" (pintura) 70,6 · "conversar" (banco, dolly .05) 71,3 | chicote 0,22 (antes 0,3) |

Os planos `todos` e `donos` foram preservados (montagens internas).

## Melhorias visuais (`folha_comparativa_c8.jpg`, antes × depois)
- As quatro cenas de rua (fmi, hipotese, nada e o começo do cta) deixaram de usar o mesmo enquadramento aberto e alternam geral, médio e close.
- O Davi agora aparece no "E o aluguel?", em close, embaixo do título.
- No "nada", o Davi fica na metade esquerda quando a tela se divide (antes ficava atrás da divisão).
- Os preços da virada entram junto com "comida" e não disputam mais espaço com o título.
- As fusões caíram de 0,4–0,5 s para no máximo 0,28 s, e três viraram cortes.

## Problemas técnicos reais
1. **Âncora em cenário com perspectiva × determinismo.** `tomadas()` roda antes do desenho. Se a âncora chamar `persp()`, ela usa o `PERSP.fx` do quadro anterior, que depende da câmera anterior, e o resultado deixa de ser determinístico. Resolvi projetando a âncora do robô com constantes (z 270 → escala 0,856).
   → Sugestão para a C8: aceitar âncoras em 3D (`{x, y, z}`) e projetar internamente com o mesmo fx que a câmera vai usar.
2. **Larguras grandes deixavam os planos gerais pequenos demais** (1.500 de largura dava zoom 0,59). Ajustei as âncoras para larguras próximas de 1.000. Funciona, mas o preset "geral" com zoom 0,82 ainda deixa muito asfalto e piso embaixo nas ruas.
3. O telaY 820 do close bate com títulos colocados em y 380–760. Precisei sobrescrever com `telaY` (1130–1150) quando há título na tela.

## Limitações
- Seguir uma pessoa da multidão funciona, mas outras pessoas passam na frente dela; o módulo não sabe nada de oclusão.
- `DIRECAO.auditar()` ainda não está ligado: precisa do campo `cenario` em cada tomada e de um ponto do motor que colete as tomadas.
- Não verifiquei movimento contínuo (`corte: false`), porque todas as tomadas usam corte seco.
- Os outros planos (quarto, renda, real, davi_fim, cta) ainda não usam a C8.
