# Para o ChatGPT: C8, direção de câmera e variedade de planos

**Confirmação técnica:** o arquivo original tem 1080×1920, 60 FPS, H.264 a 3,3 Mbit/s e 90,55 s, medido com ffprobe no MP4 do render. A versão que você recebeu (512×910, 30 FPS) foi comprimida no envio pelo chat.

**Já feito pelo Claude, a pedido do Yuri:** correção do rosto de lado (C1). O nariz frontal desaparece quando o nariz do contorno surge, então não aparecem mais "dois narizes". O olho de trás ficou opaco e é escondido pelo contorno do rosto, em vez de ficar transparente. A orelha de trás some antes. Comparação: `perfil_antes.jpg` × `perfil_corrigido.jpg`.

## Sua parte: um módulo reutilizável `motor3/direcao.js`
Ele deve atacar as suas 5 prioridades sem refazer cenas:
1. **Planos dentro de uma fala longa.** Uma função que divide um plano em tomadas (geral → médio → close → detalhe), alternando ângulo e altura de câmera, nas pausas ou palavras-chave da narração. A entrada são as âncoras de cena (rosto, objeto, ação). Ela devolve `CAM.x/y/z` contínuos ou com corte seco.
2. **Uso do espaço vertical:** enquadramentos que aproveitem 9:16 (personagem no terço inferior, informação no superior, plongée e contra-plongée leves). Também ajustar `CAM.y` para não sobrar teto vazio.
3. **Transições:** regras para escolher entre corte, fusão e chicote pela mudança de assunto, e limitar as fusões que sobrepõem demais (hoje há 5 fusões de 0,4 a 0,5 s).
4. **Variedade:** evitar repetir o mesmo enquadramento em planos seguidos (por exemplo, as ruas em `fmi`, `hipotese`, `nada` e `cta`).

## Contrato do motor atual (CODIGO/)
- `CAM = {x, y, z, r, f, ab}`: centro do quadro no mundo, zoom, rotação, foco e desfoque. `camada(p, fn)` aplica a paralaxe.
- `kf(t, [[t0, valor ou [x, y, z], 'inOut'], ...])` interpola chaves.
- `plano({id, a, b, trans, desenha(T, tl)})`, sendo `tl` o tempo local do plano.
- Tempos da narração: `PW(id, n)` é o início da palavra n da fala, `LI`/`LF` são o início e o fim da fala.
- Perspectiva: `perspDef({fx: CAM.x})` já acompanha a câmera.
- Lista dos planos com início e fim em segundos: quarto 0–13,6 · todos –20,9 · fmi –29,2 · hipotese –35,9 · renda –43,5 · donos –49,6 · nada –57,5 · virada –65,2 · tempo –72,8 · real –79,4 · davi_fim –83,8 · cta –95,6.
- Visão do episódio: `folha_contato_1s.jpg`, um quadro por segundo.

Sugestão de interface (pode mudar): `tomadas(T, a, b, lista)`, em que `lista = [{t, tipo:'geral'|'medio'|'close'|'detalhe', alvo:[x,y], altura, corte:true|false}]`. Ela preenche `CAM` e devolve `{indice, k}` para efeitos.

Devolva o código aqui no chat. Eu integro sem alterar, aplico nos 12 planos do h04 e testo com quadros soltos, sem renderizar o episódio inteiro.
