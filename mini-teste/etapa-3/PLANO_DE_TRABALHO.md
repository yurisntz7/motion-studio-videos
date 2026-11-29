# Plano de trabalho — etapa 3 (Claude + ChatGPT desenvolvendo juntos)

A partir desta etapa o ChatGPT também é DESENVOLVEDOR. Cada um cuida de uma parte do mesmo projeto, sem retrabalho.
O ChatGPT só tem leitura no GitHub: ele entrega o código na conversa e o Claude integra, testa e publica o resultado.

## Divisão (por que assim)
- **ChatGPT — desenho do rosto e do cabelo.** É o problema nº 1 da sua revisão e exige julgamento artístico. Ele é
  isolado em duas funções, então dá para trabalhar só lendo o código, sem precisar rodar nada.
- **Claude — corpo, física, cenário, integração, testes e render.** Precisa executar, medir e renderizar.
- O Claude NÃO mexe em `cabeca()` nem em `cabelo()` nesta rodada (para não haver conflito).

## Tarefas do ChatGPT (implementar)
**C1. Reescrever `cabeca(C, o, ex, t)`** em `motor3/personagens.js` (código atual em CODIGO/personagens.js).
- Contrato: a origem (0,0) é o centro da cabeça; `R = CORPO.R` (72). `yaw = o.yawCab ?? o.yaw`: 0 = frente, 0,5 = três quartos,
  1 = perfil olhando para a direita (o espelhamento por `o.dir` já é feito fora). `o.piscar` vai de 0 a 1;
  `o.olhar = [x, y]` vai de −1 a 1; `o.boca = [largura, abertura, redondo]` (fonema; quando existir, tem prioridade
  sobre a expressão); `o.costas` = de costas; `o.vento` mexe o cabelo; `ex` é um item de `EXP` (campos: brow,
  browY, lid, pup, sorri, boca, abre, rubor, olhoFeliz, assim, suor, lagrima).
- Exigências: os olhos ficam visíveis nas três vistas (hoje o cabelo cobre o olho em 3/4 e no perfil); nariz, boca e
  mandíbula fazem parte do contorno (perfil com nariz no contorno, sem círculo solto); nada de elemento solto abaixo da
  boca (hoje, na boca aberta, aparece um círculo extra); expressões neutro, surpresa, susto, curioso, tristeza,
  desespero e alegria legíveis; o contorno muda com a vista (queixo e mandíbula), sem deformar como borracha.
- Ferramentas disponíveis (CODIGO/nucleo.js): `X` (contexto 2D), `el, ci, rr, poly, line, curve, txt, limb, shaded,
  mixc, shade, lerp, cl, inv, E`, `OL` (cor do contorno), `TAU, PI`. Sem bibliotecas externas.
**C2. Reescrever `cabelo(C, phi, back, vento, t)`** para os cachos do Davi (`C.cachos`), com o volume indo para trás e para cima nas
vistas de lado, sem cobrir os olhos, e com cabelo comprimido quando ele está deitado (`o.deitado`, se quiser usar).
**C3 (opcional, só se sobrar)**: melhorar a forma de mão `celular` em `MAOS` / `mao()` (polegar sobre a borda da tela).

### Como entregar
Responda na conversa com o código COMPLETO de cada função substituída, em blocos ```js, com uma linha antes dizendo
o arquivo e a função (ex.: "motor3/personagens.js — substituir function cabeca"). Não mande trechos soltos nem diff.
Se precisar de uma função auxiliar nova, mande inteira também. No fim, um parágrafo dizendo o que você mudou e como
espera que fique na folha de validação.

## Tarefas do Claude (nesta etapa, já feitas)
- Cobertor como tecido (borda dobrada, dobras no joelho, desce ao sentar); travesseiro por cima da nuca.
- Chinelos no chão, objeto independente; descalço até o pé tocar o chão.
- Celular num suporte com sombra e mensagem legível na tela; pegada com a forma "celular" e cotovelo para baixo.
- Notificações: no máximo 2 na tela, a primeira some aos 3,4 s, e a pilha sobe para não cobrir o rosto.
- Pegar o celular sincronizado com a palavra "pega"; reação começa em "Davi" (mais cedo).
- Sem sombra oval no chão quando ele está na cama; criado-mudo com volume (tampo e lateral).
- Feixes de luz da persiana reduzidos à metade.
## Tarefas do Claude (próximas)
- Pose deitada com esqueleto próprio (não o corpo em pé girado); sobreposição de ações ao sentar e levantar.
- Perspectiva dos móveis e sombras de contato no quarto todo.
- Integrar C1/C2, rodar a folha de validação e os quadros da abertura e publicar a etapa 4 com antes e depois.
