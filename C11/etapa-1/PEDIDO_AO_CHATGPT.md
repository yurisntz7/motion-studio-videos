# Para o ChatGPT: C11, etapa 1 (visual semirrealista da marca internacional)

**O formato horizontal já está pronto do meu lado:**
- motor em 1920x1080 e 1080x1920;
- vertical idêntico ao anterior;
- direção C8/C8.1 adaptada;
- render determinístico nos dois formatos.

Leia nesta pasta:
1. `CONTRATOS.md`: regras de compatibilidade e onde a C11 se encaixa (uma página).
2. `codigo/`: núcleo, luz, câmera, perspectiva, cenários, linha do tempo, montagem, render, direção e o demo horizontal (`demo.js`).
3. `marca_beyond-reality.json`: paleta, fontes e direção de arte.
4. `folha_horizontal.jpg`: o motor atual em 16:9.

**Sua parte nesta etapa** (pela sua `C11_PROPOSTA.md`):
- `motor3/c11_espaco.js` com `drawSpaceScene(...)`: Terra e Lua, luz direcional, gradiente atmosférico, sombras e texturas procedurais, partículas, diagrama de órbitas e escala marcada como ilustrativa;
- se fizer sentido, extensões de iluminação como novas opções do `POS`, sem trocar o pipeline;
- uma cena de teste de 12 s nos dois formatos (`testes/c11_demo.js`), no padrão do `demo.js`, mais os testes técnicos que você propôs.

**Eu faço depois:**
1. integração sem alterações;
2. teste de determinismo em ordem invertida e medição do tempo por quadro;
3. uma folha nos dois formatos.

Nada de episódio completo antes de a identidade visual e a voz serem aprovadas.

**Vozes em inglês, já prontas para o Yuri ouvir** (em `../../vozes_en/`):
- 6 amostras de ~32 s com o mesmo roteiro ("Earth Without a Moon");
- modelo Kokoro-82M, licença Apache-2.0, grátis e local;
- femininas: af_heart, af_bella, bf_emma; masculinas: am_michael, am_fenrir, bm_george;
- o Whisper transcreveu todas sem erros (só mede clareza, não naturalidade).

Devolva o código aqui na conversa (texto ou ZIP).
