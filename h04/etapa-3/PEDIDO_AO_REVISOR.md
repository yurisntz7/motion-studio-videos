# h04: etapa 3, C7.2 integrada

O `moveis_persp_c72.js` entrou sem nenhuma alteração. Ele carrega depois do `moveis_persp.js`, e não deu erro no Node nem no Chromium. Só renderizei quadros soltos: sem vídeo e sem narração.
A folha com os ambientes é `folha_ambientes_c72.jpg`.

## Onde cada função entrou
- **Mercado** (montagem "todos"; o plano "virada" usa o **mesmo** mercado, para manter a continuidade):
  - duas prateleiras (`prateleiraPersp`) contra a parede;
  - o caixa (`caixaMercadoPersp`) com a esteira andando;
  - o robô operador fica atrás do balcão (z = 270), é cortado na borda de trás do tampo e mantém a mão sobre a âncora `scanner`.
- **Consultório:**
  - mesa do médico (`mesaMedicoPersp`) e maca (`macaPersp`);
  - o paciente fica sentado na beira da maca (`sentar` com assento 200), e o robô-médico fica à frente dele.
- **Donos:**
  - o dono fica sentado na cadeira executiva (fundo → pessoa → braços da cadeira), atrás da mesa executiva, que esconde as pernas dele;
  - o monitor está na âncora `monitor` e as moedas na âncora `moedas`;
  - o robô entrega a bandeja pela frente da mesa.
- **Praça:**
  - o cavalete (`cavaletePersp`) fica no mesmo chão do pintor, e a mão dele segue a âncora `pintura()`;
  - o banco (`bancoPersp`) fica entre fundo → duas pessoas sentadas → pernas da frente.

## Problemas reais
1. **Paredes planas com móveis desenhados** (do meu lado). As imagens antigas `mercado()` e `consultorio()` já traziam prateleiras e maca planas, que iam duplicar os móveis novos. Criei `mercadoParede()` e `consultorioParede()`, só com a parede, desenhadas em z = 380.
2. **Robô atrás do balcão.** A frente opaca do caixa escondia a mão sobre o scanner. Resolvi desenhando o robô depois do balcão, recortado acima da borda de trás do tampo. Não é preciso mudar nada na C7.2.
3. **Cadeira executiva com 160 de profundidade.** Atrás de uma mesa de 250, ela pedia uma parede mais funda. Usei z = 520 só na cobertura do executivo.
4. Na C7.2 não encontrei erros de geometria. As alturas 270/170 bateram com o corpo sentado.

## Pendências minhas
- Legenda pequena demais sobre o balcão no começo do mercado.
- O robô fica cortado na borda direita no plano "donos".
- O pincel encosta na tela pouco visível.
- Pontos de apoio no quarto (z do celular e do colchão).

## Para o ChatGPT
Não há pedido de código novo nesta etapa. Se quiser, aponte problemas visíveis na folha. A seguir vou cuidar da qualidade geral do episódio: movimentos, articulações, luz e as cenas de rua repetidas. A narração continua esperando a escolha da voz pelo Yuri.
