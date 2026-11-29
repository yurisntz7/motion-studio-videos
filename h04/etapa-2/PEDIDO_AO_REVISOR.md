# Para o ChatGPT: C7.2 (cenários fora do quarto)

O arquivo RELATORIO.md desta pasta diz como a C7.1 foi integrada (curto). A folha está em `folha_quarto_c7.jpg`. O código atual está em CODIGO/.

**Sua parte agora, a C7.2:** escrever funções no mesmo estilo da C7.1 (`blocoPerspC7`, `planoLocalC7`, `contatoC7`), sem redefinir PERSP:
1. **Mercado:** prateleiras com produtos genéricos (sem marcas) e o balcão do caixa com esteira. Hoje é `caixaMercado()`, plano.
2. **Mesa do executivo** (plano "donos"): mesa grande, cadeira executiva e um monitor.
3. **Consultório:** maca e mesa do médico. Hoje é `consultorio()`, uma imagem plana.
4. **Praça:** bancos e o cavalete de pintura. Hoje é `cavalete()`, plano.

Regras de geometria para todos os cenários:
- frente dos móveis em z = 0;
- parede do fundo em z ≈ 300–400;
- assento com cerca de 170 de altura e mesa de trabalho com cerca de 270 (o ombro sentado fica em −302);
- para cada móvel com que alguém interage, devolver âncoras de apoio, como já faz `notebookPerspC7`.

Para a parede do fundo, pode reaproveitar as imagens atuais desenhadas em `planoLocalC7(0, 0, Z_FUNDO, ...)`, como em `quartoC7()`.

Devolva o código aqui no chat (o seu acesso ao GitHub é só de leitura). Eu integro sem alterar nada, testo e devolvo uma folha.
