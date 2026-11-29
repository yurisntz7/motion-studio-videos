# Piloto "Earth Without a Moon" — roteiro e sequência visual (rascunho 2 — texto revisado pelo ChatGPT)

Marca: Beyond Reality (provisório) · formato: Short 9:16 (~76 s) primeiro; a versão longa 16:9 vem depois, com aprofundamento próprio.
Voz: **am_michael** (Kokoro, Apache-2.0), escolha inicial. O rascunho para conferir o tempo está em `rascunho_am_michael.mp3`; **não é a renderização final**.
Texto: revisão do ChatGPT (29/11), usado sem alterações. Sequência visual: Claude.

## Narração (EN) e tempos medidos com am_michael
| # | id | narração | dur. | tipo de cena | cena / módulo | situação |
|---|---|---|---|---|---|---|
| 1 | abre | Imagine looking up tonight and discovering that the Moon has vanished. | 4,9 s | cinematográfica | Terra (NASA) + Lua (NASA); a Lua some em "vanished" — `C111` + `C113` | ✅ pronto |
| 2 | oceano | One of the biggest changes would happen right here on Earth: in our oceans. | 5,2 s | cinematográfica | litoral ao pôr do sol, câmera avança até a linha d'água — `oceanoLitoral` | ✅ pronto |
| 3 | forca | The Moon is the main driver of Earth's tides. The Sun generates less than half as much tidal force. | 7,6 s | explicação | barras Lua 1,00 × Sol 0,46 — `forcaMares` | ✅ pronto |
| 4 | terco | Without the Moon, only about a third of their combined tidal force at alignment would remain. | 6,6 s | explicação | régua de maré com as marcas "no Moon" — `cenaMares` | ✅ pronto |
| 5 | costa | Weaker tides could reshape coastal habitats and disrupt the creatures that depend on them. | 6,5 s | consequência (ilustrativa) | poças de maré em close: as poças cheias ficam rasas — `pocasMare`; selo "ILLUSTRATIVE" na tela | ✅ pronto |
| 6 | noite | Then, darkness falls. | 2,3 s | cinematográfica | litoral à noite com Lua — `oceanoLitoral('noite_lua')` | ✅ pronto |
| 7 | escuro | Without moonlight, even clear nights in remote places would become dramatically darker. Cities, however, would still glow. | 8,7 s | consequência | campo com Lua → sem Lua, depois a cidade pequena que continua iluminada — `noiteTerra` (C11.4) | ✅ integrado |
| 8 | corais | Many corals use lunar cycles to synchronize reproduction. Losing that signal could disrupt their spawning. | 7,9 s | consequência (ilustrativa) | recife à noite: desova sincronizada com o luar → poucos ovos dispersos — `recifeNoite`; selo "ILLUSTRATIVE" | ✅ pronto |
| 9 | eixo | Over millions of years, Earth's axial tilt could become less stable, potentially changing the pattern of our seasons. | 8,1 s | explicação | eixo de 23,4° e oscilação **ilustrativa** — `cenaInclinacao` | ✅ pronto |
| 10 | debate | Scientists still debate how dramatic those changes might be. | 4,4 s | recapitulação | montagem rápida: litoral → floresta sem Lua (`noiteTerra`) → recife (cortes de ~1,5 s) | ✅ pronto |
| 11 | fecha | The Moon is more than a light in the sky. It helps shape the world we live in. | 5,5 s | cinematográfica | a Lua volta; Terra e Lua com recuo de câmera — `C111` + NASA | ✅ pronto |
| 12 | cta | Would you want to live on an Earth without the Moon? | 3,4 s | chamada | litoral à noite, a Lua nascendo e a pergunta escrita; o último quadro conversa com o primeiro (loop) | ✅ pronto |
| | | | **≈ 76 s** (com pausas de 0,45 s) | | | |

**Consequências ilustrativas:** as cenas 5 e 8 mostram efeitos **possíveis** ("could"), nunca inevitáveis. Na tela aparece o selo "ILLUSTRATIVE", e o texto não afirma resultado certo.

**Alternância pedida:** os planetas aparecem só no começo (0–4 s) e perto do fim (~60–66 s). No meio, cada bloco dura ≤ 9 s e troca de ambiente (litoral → gráfico → régua → poças → noite → recife → eixo → montagem).

## Fatos e fontes (conferir antes de fechar)
- **Força de maré:** a do Sol é ~46% da da Lua; "roughly a third" = 0,46/(1+0,46) ≈ 0,32 da força combinada no alinhamento. É **aproximação das forças, não previsão da altura das marés**, e a ressalva aparece na tela. [NOAA: Tides and Water Levels, Variations](https://oceanservice.noaa.gov/education/tutorial_tides/tides06_variations.html)
- **Noites mais escuras:** lua cheia ≈ 0,05–0,3 lux; noite clara sem Lua ≈ 0,002 lux (ordem de 10²). O texto revisado não cita número ("dramatically darker"), e a cena da C11.4 é estilizada, sem calibração em lux. [Orders of magnitude (illuminance)](https://en.wikipedia.org/wiki/Orders_of_magnitude_(illuminance)) · [Influence of moon and clouds on night illumination (PMC)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8526603/)
- **Corais e luar:** a desova em massa de muitos corais é sincronizada pelo ciclo lunar (luz da Lua). [eLife 2015: Signaling cascades and the importance of moonlight in coral broadcast mass spawning](https://elifesciences.org/articles/09991)
- **Inclinação:** Laskar et al. (1993) mostraram que, sem a Lua, a obliquidade poderia variar de forma caótica e ampla em milhões de anos; trabalhos posteriores (Lissauer et al., 2012) sugerem variações menores. Por isso o texto diz "could drift more" e "Scientists still debate how much". [Laskar, Joutel & Robutel 1993 (Nature)](https://perso.imcce.fr/jacques-laskar/pdf/Laskar_Joutel_Robutel_1993.pdf) · [Space.com: Earth's Moon may not be critical to life](https://www.space.com/28472-earth-moon-life-oddity.html)
- **Créditos de imagem** (descrição e tela): "Imagery: NASA Earth Observatory (Blue Marble: Next Generation) · NASA's Scientific Visualization Studio (CGI Moon Kit)". Sem logos da NASA e sem sugerir endosso.

## Situação (29/11)
1. ✅ ChatGPT: C11.4 e revisão do texto, integrados.
2. ✅ Claude: montagem com 16 planos, legendas em inglês, trilha e efeitos. Voz am_michael com emoções leves (82 s; Whisper sem erros).
3. ✅ Yuri: "Está bom" ao rascunho da voz e às folhas.
4. ✅ Render vertical 1080x1920, 60 FPS, 83,5 s, 7,1 Mb/s, −14,6 LUFS. Auditoria técnica **APROVADA**; falta a aprovação humana.
   - A escuridão do campo sem luar está declarada como pausa intencional.
   - O vídeo fica fora do Git (72 MB) e foi enviado ao Yuri pela conversa. Folha: `folha_piloto_v1.jpg`.
5. ⏳ Nada foi publicado. Antes de publicar: aprovação do Yuri, criação do canal Beyond Reality (ele cria) e a autorização dele.
