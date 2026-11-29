# Móveis e objetos do episódio (onde estão no código)
Em perspectiva (C7, para o ChatGPT), por prioridade:
1. **Quarto** (planos quarto, real, davi_fim): cama (`camaV2` em cenarios2.js), criado-mudo (`criadoMudo`), escrivaninha + cadeira + notebook
   (dentro de `quartoDetalhado`), TV de parede (`telaTV`). O quarto antigo `quarto(T,1)` usado em real/davi_fim deve virar o mesmo quarto novo.
2. **Mercado** (todos, virada): prateleiras (`mercado`), balcão do caixa (`caixaMercado`).
3. **Cobertura do executivo** (donos): mesa e ambiente (`cobertura`, mesa desenhada no plano donos em h04.js).
4. **Consultório** (todos): `consultorio`.
5. Praça (tempo): bancos e cavalete (`cavalete`).
Já são figuras sem perspectiva própria (podem ficar): robo, celular, moedas, turbina, painelSolar, carro/ônibus/moto.
Contrato de perspectiva: CODIGO/perspectiva.js (`perspDef`, `persp`, `posPersp`, `caixaPersp`, `poliPersp`, `sombraPersp`, `rodapePersp`)
e o exemplo `demo_persp.jpg` / CODIGO/demo_persp.js. Os personagens continuam em z = 0, ou use `posPersp(x, z)` para posicioná-los mais ao fundo.
