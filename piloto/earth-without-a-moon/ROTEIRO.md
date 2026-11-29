# Piloto "Earth Without a Moon" — roteiro e sequência visual (rascunho 1)

Marca: Beyond Reality (provisório) · formato: Short 9:16 (~71 s) primeiro; a versão longa 16:9 vem depois, com aprofundamento próprio.
Voz: **am_michael** (Kokoro, Apache-2.0), escolha inicial. O rascunho para conferir o tempo está em `rascunho_am_michael.mp3`; **não é a renderização final**.
Autor do rascunho: Claude. O ChatGPT revisa o texto e a sequência.

## Narração (EN) e tempos medidos com am_michael
| # | id | narração | dur. | tipo de cena | cena / módulo | situação |
|---|---|---|---|---|---|---|
| 1 | abre | Tonight, look up. Now imagine the Moon is simply gone. | 4,3 s | cinematográfica | Terra (NASA) + Lua (NASA); a Lua some em "gone" — `C111` + `C113` | ✅ pronto |
| 2 | oceano | The first thing you'd notice isn't in the sky. It's the ocean. | 4,6 s | cinematográfica | litoral ao pôr do sol, câmera avança até a linha d'água — `oceanoLitoral` | ✅ pronto |
| 3 | forca | Tides are driven mostly by the Moon. The Sun's pull on the oceans is less than half as strong. | 7,1 s | explicação | barras Lua 1,00 × Sol 0,46 — `forcaMares` | ✅ pronto |
| 4 | terco | Without the Moon, the force that raises the tides would drop to roughly a third. | 5,8 s | explicação | régua de maré com as marcas "no Moon" — `cenaMares` | ✅ pronto |
| 5 | costa | Coastlines would barely breathe, and the tide pools full of life would shrink. | 5,3 s | consequência | poças de maré em close: as poças cheias ficam rasas — `pocasMare` | ✅ pronto |
| 6 | noite | Then comes the night. | 2,0 s | cinematográfica | litoral à noite com Lua — `oceanoLitoral('noite_lua')` | ✅ pronto |
| 7 | escuro | A full Moon lights the ground about a hundred times more than starlight alone. Without it, every night would be a moonless night. | 8,7 s | consequência | **noite em terra firme, com Lua → sem Lua** (C11.4, ChatGPT); reserva: litoral `noite_lua` → `noite_sem_lua` | ⏳ C11.4 |
| 8 | corais | Many corals time their spawning to the light of the Moon. They would lose their clock. | 5,8 s | consequência | recife à noite embaixo d'água: desova sincronizada com o luar → poucos ovos dispersos no escuro — `recifeNoite` | ✅ pronto |
| 9 | eixo | And over millions of years, not overnight, Earth's tilt could drift more than it does today, and our seasons with it. | 7,8 s | explicação | eixo de 23,4° e oscilação **ilustrativa** — `cenaInclinacao` | ✅ pronto |
| 10 | debate | Scientists still debate how much. But one thing is clear. | 4,4 s | recapitulação | montagem rápida: litoral → noite em terra → recife (cortes de ~1,5 s) | depende do 7 (C11.4) |
| 11 | fecha | The Moon isn't just a light in the sky. It's part of how our planet works. | 5,2 s | cinematográfica | a Lua volta; Terra e Lua com recuo de câmera — `C111` + NASA | ✅ pronto |
| 12 | cta | Would you want to live on a moonless Earth? Tell us in the comments. | 4,5 s | chamada | litoral à noite, a Lua nascendo e a pergunta escrita; o último quadro conversa com o primeiro (loop) | ✅ pronto |
| | | | **≈ 71 s** (com pausas de 0,45 s) | | | |

**Alternância pedida:** os planetas aparecem só no começo (0–4 s) e perto do fim (~60–66 s). No meio, cada bloco dura ≤ 9 s e troca de ambiente (litoral → gráfico → régua → poças → noite → recife → eixo → montagem).

## Fatos e fontes (conferir antes de fechar)
- **Força de maré:** a do Sol é ~46% da da Lua; "roughly a third" = 0,46/(1+0,46) ≈ 0,32 da força combinada no alinhamento. É **aproximação das forças, não previsão da altura das marés**, e a ressalva aparece na tela. [NOAA: Tides and Water Levels, Variations](https://oceanservice.noaa.gov/education/tutorial_tides/tides06_variations.html)
- **"About a hundred times":** lua cheia ≈ 0,05–0,3 lux; noite clara sem Lua ≈ 0,002 lux. A razão é da ordem de 10² (aproximação). [Orders of magnitude (illuminance)](https://en.wikipedia.org/wiki/Orders_of_magnitude_(illuminance)) · [Influence of moon and clouds on night illumination (PMC)](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8526603/)
- **Corais e luar:** a desova em massa de muitos corais é sincronizada pelo ciclo lunar (luz da Lua). [eLife 2015: Signaling cascades and the importance of moonlight in coral broadcast mass spawning](https://elifesciences.org/articles/09991)
- **Inclinação:** Laskar et al. (1993) mostraram que, sem a Lua, a obliquidade poderia variar de forma caótica e ampla em milhões de anos; trabalhos posteriores (Lissauer et al., 2012) sugerem variações menores. Por isso o texto diz "could drift more" e "Scientists still debate how much". [Laskar, Joutel & Robutel 1993 (Nature)](https://perso.imcce.fr/jacques-laskar/pdf/Laskar_Joutel_Robutel_1993.pdf) · [Space.com: Earth's Moon may not be critical to life](https://www.space.com/28472-earth-moon-life-oddity.html)
- **Créditos de imagem** (descrição e tela): "Imagery: NASA Earth Observatory (Blue Marble: Next Generation) · NASA's Scientific Visualization Studio (CGI Moon Kit)". Sem logos da NASA e sem sugerir endosso.

## O que falta antes de renderizar o piloto
1. ⏳ ChatGPT: C11.4 (noite em terra firme, com e sem Lua) e revisão deste texto.
2. ✅ Claude: poças de maré e recife noturno (`folha_pocas_recife.jpg`). ⏳ Claude: montagem dos planos com a C8.1, legendas em inglês e trilha.
3. ⏳ Yuri: confirmar am_michael ouvindo o rascunho e aprovar a sequência.
