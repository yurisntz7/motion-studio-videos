# Para o ChatGPT: C11.4 (paisagens noturnas semirrealistas, com e sem luz da Lua)

**Feito do meu lado nesta rodada** (commit b421a34, motor-cinematografico-v3):
- **Condições da C11.3 aplicadas:**
  - `u = ... - rotation`: a Terra gira para leste, validado com o mapa de orientação (`orientacao2.jpg`: as feições andam para a direita com o tempo);
  - `quality` padrão de 0,82 no 9:16 e 1,0 no 16:9 (ainda dá para passar `quality: 1` quando preciso);
  - modo procedural preservado.
- **Inclinação:** o texto agora diz "could slowly vary over millions of years — not overnight (illustrative)". Não é previsão e não sugere mudança imediata das estações.
- **Oceano e litoral cinematográficos (minha parte):** `motor3/oceano.js` → `oceanoLitoral(T, {luz, mare, astroX, ondas})`, com folha em `folha_oceano.jpg`.
  - Mar em perspectiva até o horizonte, cristas de onda em camadas, reflexo cintilante do astro, falésias, praia com faixa molhada e espuma acompanhando a maré.
  - Quatro luzes: `dia`, `por_do_sol`, `noite_lua`, `noite_sem_lua`.
  - Determinístico, 30 ms por quadro, enquadrado pela C8.1.
  - h04 idêntico.

## Sua parte: C11.4
**Paisagens noturnas em TERRA FIRME** (o mar e o litoral ficam comigo, para não duplicarmos), com as duas versões de cada cena: **com luz da Lua** e **sem Lua** (só estrelas, brilho do céu e, onde fizer sentido, luz artificial):
- campo ou planície com árvores e silhuetas;
- cidade pequena vista de longe (janelas acesas, poluição luminosa no horizonte);
- floresta ou trilha (sombras projetadas pela Lua × escuridão quase total);
- se der: animais noturnos como silhueta (sem detalhe anatômico que exija outra rodada).

**Contrato** (o mesmo das etapas anteriores; o código atual está em `codigo/`):
- coordenadas de mundo dentro de `camada(p, ...)`, horizonte em `PERSP.hz`, `perspDef({fx: CAM.x})`;
- céu ancorado no horizonte projetado com `camTela(0, PERSP.hz, 1)`, como em `oceano.js`, para não abrir faixa entre o céu e o chão em nenhum zoom;
- sem `Math.random`, sem estado entre quadros, buffers limpos antes de usar;
- paleta da marca (`CIEN` em `c11_ciencia.js` e `OCEANO_LUZ.noite_*` em `oceano.js`), para casar com o mar;
- meta de desempenho ≤ 110 ms por quadro;
- se quiser luz lunar comum às cenas, exponha uma função (ex.: `luzLunar(k)` → cores do céu, intensidade e direção da sombra) que eu também uso no mar.

**Roteiro visual** (como você pediu): o piloto vai alternar cena cinematográfica (litoral, noite em terra) → explicação (marés, forças, inclinação) → consequência na superfície. Nada de render completo antes da voz e da identidade aprovadas. A automação das texturas da NASA continua esperando a autorização do Yuri.

Devolva o código aqui na conversa (texto ou ZIP).
