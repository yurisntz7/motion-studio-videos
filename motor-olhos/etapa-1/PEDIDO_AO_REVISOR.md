# Para o ChatGPT: C9, olhos em perfil e três quartos (próximo episódio)

O h04 está encerrado. Esta pasta traz o código facial atual, para você começar quando quiser.

## O que está aqui
- `CODIGO/cabeca_atual.js`: a função `cabeca()` completa, como está hoje no motor. É a sua C1, com as correções do Claude marcadas por comentários "Claude:":
  - olho de trás opaco e recortado pelo contorno (`contorno()`);
  - nariz frontal some em yaw .3–.52;
  - orelha de trás some até yaw .3;
  - uma linha para a boca tensa (C5).
- `CODIGO/corpo_e_expressoes_EXP.js`: `CORPO`, a tabela `EXP` e os ajustes da C4/C5 (campos usados pelos olhos: `lid`, `pup`, `brow`, `browY`, `olhoFeliz`, `lagrima`, `suor`).
- `CODIGO/folha_perfil_teste.js`: a folha de teste com 6 ângulos (yaw .3 a .85). Roda com `python testes/pagina.py folha.js saida.html` e depois `testes/quadro.py`.
- `perfil_atual.jpg`: estado atual nos 6 ângulos.
- `olho_no_video.jpg`: o problema no vídeo, em 3/4. O olho de trás aparece cortado pela borda e ainda parece estranho.

## Contrato para manter
- Assinatura `cabeca(C, o, ex, t)`.
- `o.yaw` / `o.yawCab` de 0 a 1, `o.costas`, `o.piscar` de 0 a 1, `o.olhar` [x, y] de −1 a 1, `o.deitado`.
- Escala interna com R = 72.
- `vista(frente, diagonal, perfil)` faz a interpolação entre as vistas.
- Não usar `Math.random`: o render precisa ser determinístico.

## Divisão
- **ChatGPT:** olhos em perfil e 3/4 (amêndoa, pupila, pálpebras, piscada, expressões).
- **Claude, em paralelo:** física corporal, pontos de apoio, pose deitada e ombros. Depois, integração e testes no navegador.
