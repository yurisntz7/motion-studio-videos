# Motor Cinematográfico V3

> **Status:** piloto h02 produzido e auditado tecnicamente. **Aguardando aprovação artística humana.**
> Nada foi integrado à produção: tarefas agendadas, `infra-narracao` e `infra-publicacao` estão intactas.

## Um comando

```bash
bash narracao/preparar.sh --avaliar          # 1ª vez numa máquina: espeak-ng, Kokoro e Whisper (sem pip)
python motor3/produzir.py episodios/h02-v3 --saida saida/h02-v3
```

Etapas: roteiro → narração Kokoro verificada pelo Whisper (refaz falas mal entendidas) → HTML do episódio com
os **tempos reais** de cada fala e palavra → eventos de som → sonoplastia + trilha → mixagem −14 LUFS →
render 1080×1920 a 60 FPS → auditoria técnica. Se reprovar, sai com código 2 e não segue para publicação.

## Arquitetura (módulos)

| Módulo | Arquivo | O que faz |
|---|---|---|
| Núcleo | `motor3/nucleo.js` | tempo determinístico, easing, quadros-chave, molas, ruído, cores, primitivas, cache de camadas |
| Câmera | `motor3/camera.js` | câmera 2.5D por profundidade (paralaxe e dolly reais, não só zoom), foco/desfoque por camada, tremor por impacto, transições (corte, fusão, chicote, flash, preto) |
| Iluminação | `motor3/luz.js` | paletas por clima/hora, sombras de contato, gradação de cor, bloom, raios de luz, vinheta, grão, dessaturação |
| Personagens | `motor3/personagens.js` | esqueleto com IK, 4 vistas contínuas, olhos com piscada, respiração, 10 expressões, mãos com dedos (6 formas), bocas por fonema (sincronização labial), cabelo/roupa com vento |
| Ações com física corporal | `motor3/acoes.js` | andar sem patinar (pêndulo invertido), correr, sentar, levantar (tronco à frente antes de subir), acordar e sair da cama em etapas, pegar objeto agachando, abrir porta, subir escada; regras em `EXIGENCIAS.md` |
| Cenários | `motor3/cenarios.js` | céu e nuvens, Manaus ao fundo (rio, ponte, cúpula genérica), prédios intermediários, casas destrutíveis, árvores que dobram, carros/ônibus/moto, fios, mar e onda gigante, planeta com lado noturno, deserto, cidade congelada, polo |
| Física | `motor3/fisica.js` | corpos rígidos (gravidade, arrasto do vento, turbulência, colisão e atrito com o chão), partículas (poeira, fumaça, folhas, detritos, gotas), campo de vento com rajadas, chuva |
| Efeitos | `motor3/efeitos.js` | linhas de velocidade, onda de choque, rastro, calor, "simulação pausada", rebobinar, títulos e selos |
| Legendas | `motor3/legendas.js` | palavra por palavra pelos tempos da fala, blocos curtos, área segura das redes, desvio automático de rostos |
| Linha do tempo | `motor3/linha_do_tempo.js` | planos ancorados nas falas (LI/LF/PW), transições, eventos de som, música, API `STUDIO` para render e auditoria |
| Narração | `narracao/` | Kokoro pt-BR, voz fixa por personagem, dicionário de pronúncia, verificação Whisper com regeneração, fonemas para a boca |
| Áudio | `audio3/` | efeitos e trilha sintetizados por código, reverb, mixagem em 3 grupos com ducking |
| Renderizador | `motor/render.py` | quadro a quadro em t = n/60, H.264 + AAC |
| Auditor | `auditor/` | testes técnicos automáticos (inclui física corporal: pés apoiados, equilíbrio, sem patinar, joelhos) + checklist humano; comparação antes/depois |

Por que Canvas 2D e não 3D/WebGL: o ambiente do Claude não tem GPU; WebGL cairia em renderização por software
(lenta em 1080×1920) e personagens 3D procedurais sem arquivos de modelo ficariam piores que o 2D estilizado.
O 2.5D com camadas, paralaxe, desfoque por profundidade e física dá profundidade real com custo zero.

## Licenças das dependências (verificadas)

| Item | Licença | Uso |
|---|---|---|
| Kokoro-82M (modelo e vozes) | Apache-2.0 | narração |
| espeak-ng | GPL-3.0 | programa externo para fonemas (não é embutido no código) |
| Whisper (OpenAI) / export sherpa-onnx | MIT / Apache-2.0 | verificação de pronúncia |
| Playwright + Chromium | Apache-2.0 / BSD | renderização |
| FFmpeg | LGPL/GPL | codificação e mixagem |
| Archivo Black, Inter | SIL OFL 1.1 | tipografia |
| Músicas e efeitos | gerados por código neste repositório | **sem terceiros: livres para monetização** |
| Desenhos | gerados por código neste repositório | identidade própria; a cúpula e a ponte de Manaus são formas genéricas |

## Fatos do roteiro e fontes

| Afirmação | Fonte |
|---|---|
| Equador gira a ~1.670 km/h (≈465 m/s) | 40.075 km ÷ 23 h 56 min (cálculo) |
| 465 m/s é mais rápido que o som (~343 m/s ao nível do mar) | física básica |
| Vento da atmosfera parada > 1.600 km/h | IFLScience; Astronomy.com |
| Furacão mais forte já medido: 345 km/h (Patricia, 2015) | NOAA/NHC, relatório do furacão Patricia |
| 1.600 ÷ 345 ≈ 4,6 ("quase cinco vezes") | cálculo |
| Água seguindo para o leste invade costas viradas para o **oeste** | inércia (consequência direta da hipótese) |
| Sem rotação, oceanos migram para os polos e surge um continente no Equador | Esri ArcUser (W. Fraczek) |
| Sem rotação, o dia solar dura um ano | Science Notes |
| Nos polos a velocidade de rotação é ~0 | geometria (cos 90° = 0) |
| Terra com ~4,5 bilhões de anos; dia ~2 ms mais longo por século | consenso; CORDIS |

## Limitações (honestas)

- **Hardware:** 2 CPUs, 7 GB. Render do h02 (131 s) leva ~23 min; narração ~2,5 min (com verificação).
- **Voz:** o Kokoro não tem controle real de emoção (aproximação por ritmo, tom, volume e pausas) e tem um
  pequeno ruído interno: a mesma fala pode sair levemente diferente. A refação automática cobre os casos ruins.
  Naturalidade só se avalia ouvindo (há as versões A/B pm_alex × pm_santa).
- **Arte:** o estilo é 2D vetorial estilizado. Personagens, cenários e física são procedurais (sem artistas
  nem bibliotecas de assets); a meta 9 nos critérios artísticos depende do seu julgamento, não da máquina.
- **Rede:** sem pip, PyPI e Hugging Face neste ambiente; tudo vem de releases do GitHub e do código-fonte.
- **Chatterbox:** continua inviável aqui (PyTorch + Hugging Face).
- **TikTok:** fora desta etapa.

## Depois da aprovação do piloto (não feito ainda)

1. Mesclar esta branch, gerar os próximos episódios com `produzir.py`.
2. Gravar o MP4 aprovado na branch `videos` e acrescentar o item em `publicacao/fila.json` (formato da
   `infra-publicacao`: deduplicação por id + sha256, sequência, novas tentativas e alertas preservados).
3. Só então desligar a postagem pelo Windsor para não postar duas vezes. Vídeo reprovado nunca entra na fila.

## Recursos permanentes do motor (desenvolvidos com o ChatGPT no h04)

Todos são carregados por `montar.py`, então qualquer episódio novo já pode usar.

| módulo | autor | o que oferece |
|---|---|---|
| `personagens.js` (C1–C6) | ChatGPT + correções do Claude | rosto com 3 vistas, cabelos, celular na mão, expressões com boca tensa, mãos com dedos. O rosto de lado tem nariz único, olho de trás escondido pelo contorno e orelha de trás ocultada |
| `perspectiva.js` | Claude | `perspDef/persp/posPersp/caixaPersp`: perspectiva de um ponto, com `fx = CAM.x` |
| `moveis_persp.js` (C7.1) | ChatGPT | cama, criado-mudo, escrivaninha, cadeira, uniforme, notebook (âncoras do teclado) e TV em perspectiva |
| `moveis_persp_c72.js` (C7.2) | ChatGPT | prateleiras, caixa com esteira e scanner, monitor, mesa e cadeira executivas, maca, mesa médica, banco e cavalete |
| `cenas_persp.js` | Claude | `quartoC7` (quarto do Davi, um único ambiente), `interiorPersp` (parede no fundo + piso em perspectiva), `mercadoCena`, `consultorioCena`, `roboAtras`, `paraLocal`, `AREA_LEG/AREA_TIT` |
| `direcao.js` (C8) | ChatGPT | `tomadas()`: geral, médio, close e detalhe sincronizados com palavras; dolly; transições pela intenção (`DIRECAO.transicao`) |
| `direcao_c81.js` (C8.1) | ChatGPT | `tomadasC81()`: âncoras 3D com `z`, áreas reservadas (títulos e legenda), presets por ambiente (`rua`, `interior`, `mercado`, `praca`, `multidao`, `quarto`) e diagnóstico de conflito |
| `luz.js` | Claude | o buffer do bloom é limpo a cada quadro, então o render sai idêntico em qualquer ordem |
| `efeitos.js` | Claude | `titulo()` aceita `'TEXTO'`, `['TEXTO']` ou partes coloridas (antes `['TEXTO']` mostrava só a 1ª letra) |

Testes: `testes/teste_direcao.js` (9) e `testes/teste_direcao_c81.js` (10).
Regra de uso da câmera: chamar `tomadas`/`tomadasC81` com o tempo absoluto `T`, sem mexer em `CAM` depois. Âncoras em cenário com perspectiva usam `z` (nunca `persp()`, que depende do quadro anterior). Títulos, notificações e legenda são declarados como áreas antes do desenho.
