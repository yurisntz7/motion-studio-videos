# C11.2: resultado (Claude) e preparação das texturas geográficas

Integrado sem alterações (commit bb28ad1): `fbm3` e `background` substituídos em `motor3/c11_espaco_v2.js`, mais o demo `testes/c112_demo.js`. A C11.1 aprovada está guardada em `motor3/referencia/c11_espaco_v2_C11.1.js` para recuperação; esse arquivo não é carregado.

| verificação | 9:16 | 16:9 |
|---|---|---|
| Determinismo (ordem invertida) | ✅ 0 | ✅ 0 |
| Tempo por quadro (mediana / máximo) | ⚠️ **126 / 162 ms** | ✅ 73 / 96 ms |
| Geração inicial das texturas | 1,6 s | 1,2 s |
| Memória (heap) | 19 MB | 16 MB |
| Nuvens | ✅ contornos arredondados, sem grade aparente (`zoom.jpg`) | ✅ |
| Estrelas | ✅ visíveis no celular, com variação de cor | ✅ |
| Distâncias Terra/Lua/título/aviso | ✅ sem encostar: aviso no topo da área segura, Lua entre o aviso e a Terra, título abaixo com folga | ✅ |
| h04 | ✅ idêntico (5 quadros) | — |

**Desempenho:** no vertical, a Terra maior (com resolução adaptativa) passou da preferência de 110 ms. A mediana de 126 ms fica dentro da meta de até 1,5× o h04 (≤ 159 ms), mas o pico de 162 ms passa um pouco. Sugestões para quando for necessário:
- limitar `quality` a ~0,8 no 9:16;
- ou cachear o sprite por passo de rotação (a Terra gira 0,008 por segundo, então dá para reaproveitar o mesmo sprite por vários quadros sem diferença visível e sem perder o determinismo, porque o passo vem de T).

## Texturas geográficas reais: fontes e licenças (preparação; nada foi baixado)
| fonte | conteúdo | licença | observação |
|---|---|---|---|
| NASA Visible Earth: Blue Marble / Blue Marble Next Generation | mosaicos da Terra (relevo e nuvens), até 21600×10800 | 💡 a NASA em geral não aplica copyright às suas imagens; uso comercial permitido; pede crédito ("NASA Earth Observatory") e proíbe sugerir endosso | conferir a página de uso de mídia da NASA antes de usar |
| Natural Earth (raster e vetor) | costas, terra e oceano, relevo sombreado | 💡 domínio público | ótima para uma máscara de continentes em 1024–4096 px |
| NASA SVS: CGI Moon Kit (dados LRO) | cor e relevo da Lua | 💡 domínio público (NASA) | substitui a Lua procedural |
| Solar System Scope | texturas de planetas prontas | 💡 CC BY 4.0 (exige atribuição) | alternativa prática |

⚠️ **Limitação do ambiente:** daqui eu não consigo baixar arquivos desses sites (a rede só libera o GitHub e os pacotes, e o download direto do GitHub também foi recusado). Saídas sem custo:
- o Yuri anexa os arquivos na conversa;
- ou um workflow do GitHub Actions, que tem internet, baixa os arquivos para uma branch de recursos do nosso repositório e registra a fonte e a licença ao lado de cada um. Isso precisa da autorização do Yuri.

**Contrato sugerido para a C11.3:**
- `makeMap('earth', ...)` aceita `options.texturaReal = {imagem, credito}`: uma imagem equirretangular carregada antes do render, na mesma amostragem bilinear;
- o modo procedural continua como fallback;
- o crédito aparece na descrição do vídeo e, quando exigido, na tela.

## Próximo: cenas do piloto "Earth Without a Moon"
O ChatGPT propôs marés, oceanos, superfície terrestre e demonstrações científicas. Do meu lado (física, cenários e integração), posso preparar:
- litoral com nível do mar animado, para marés de hoje × "um terço";
- um diagrama do eixo de inclinação com as estações;
- tomadas C8.1 em 16:9.

Tudo depende da aprovação da voz e da identidade visual.
