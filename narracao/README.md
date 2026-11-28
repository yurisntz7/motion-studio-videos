# Narração automática (sem ElevenLabs)

> Status: **validado com um episódio completo (h02-terra-parou), não integrado**.
> As tarefas agendadas continuam como estão. A branch `infra-publicacao` não foi tocada.

## O que faz

```
narracao.json (roteiro) ─► Kokoro-82M pt-BR (ONNX) ─► narracao.wav + tempos.json (cada palavra)
                                                   │
base.html (animação) ◄── warp: cada plano estica/encolhe para a fala real
legendas            ◄── tempo real de cada palavra (destaque amarelo na palavra falada)
trilha.py           ◄── efeitos e música recolocados no tempo novo
                         └─► mixagem: voz tratada + música abaixando sozinha (sidechain), -14 LUFS
                              └─► render.py 1080×1920, 60 FPS, H.264 + AAC
```

Comando único: `python -m narracao.episodio episodios/<id> --saida saida/<id>`

## Qual voz foi escolhida e por quê

Teste no roteiro completo do h02 (20 linhas, 216 palavras), medido com um "ouvinte"
independente (Whisper small rodando aqui) — WER = palavras erradas, CER = letras erradas:

| Alternativa | WER | CER | Velocidade (RTF*) | Roda aqui? |
|---|---|---|---|---|
| **Kokoro `pm_alex`** (escolhida p/ narrador) | **1,7%** | **0,5%** | 0,41 | sim |
| Kokoro `pm_santa` | 1,7% | 0,4% | 0,39 | sim |
| Kokoro `pf_dora` (feminina) | 3,0% | 0,9% | 0,40 | sim |
| Kokoro `pm_alex` int8 | 1,7% | 0,5% | 2,07 (mais lento neste CPU) | sim |
| Piper pt_BR `faber` | 6,5% | 2,4% | 0,10 | sim |
| Piper pt_BR `cadu` | 12,1% | 3,2% | 0,10 | sim |
| Piper pt_BR `jeff` | 16,9% | 6,1% | 0,09 | sim |
| ElevenLabs (voz atual do Yuri, referência) | 0,9% | 0,3% | — | — |
| Chatterbox Multilingual / pt-BR | não medido | — | — | **não**: exige PyTorch 2.6 e pesos do Hugging Face, os dois bloqueados aqui (sem pip, sem HF) |
| Kokoro-FastAPI | = Kokoro | = Kokoro | — | é só um servidor HTTP em volta do mesmo modelo; desnecessário, chamamos o ONNX direto |

\*RTF = segundos de processamento por segundo de áudio (0,41 → 100 s de voz em ~41 s), 2 CPUs.

Os "erros" do Kokoro são quase todos homófonos ("há" → "a") e o "Um." isolado (uma
sílaba nasal sozinha, que o ouvinte confunde). Regra para os roteiros: evitar frase de
uma sílaba só ("Um."); usar "Primeiro:" ou "Número um:".

Naturalidade e "cara de cinema" não têm medida automática confiável aqui: os arquivos
de comparação estão em `avaliar/resultados/` para ouvir. A decisão sobre naturalidade
(Kokoro × ElevenLabs) precisa de ouvido humano: só a clareza foi medida.

## Requisitos atendidos (medidos no h02)

| Requisito | Como | Resultado do teste real |
|---|---|---|
| Português brasileiro | espeak-ng `pt-br` + vozes pt-BR do Kokoro | WER 3,5% no MP4 final (voz + música); 15/20 linhas perfeitas |
| Mesma voz sempre | `personagens.json`: vetor de voz fixo por personagem | mesma frase 3×: mesma duração, correlação 0,994 |
| Emoção, pausas, velocidade, entonação | `emocao`, `velocidade`, `tom`, `volume_db`, `pausa_depois` por linha | ver limites abaixo |
| Legenda/animação na duração real | duração por fonema do modelo → tempo de cada palavra → warp | recorte no tempo calculado é o melhor em 33/36 blocos (CER 18% × 45–70% deslocado 0,3 s); desvio página × cálculo 0,5 ms |
| Música × voz | sidechain + master | -14,1 LUFS, pico -1,8 dBTP, voz 12,3 dB acima da música (mediana) |
| 1080×1920, 60 FPS | `motor/render.py` (o mesmo de sempre) | MP4 1080×1920, 60/1 FPS, 6.119 quadros, 102,0 s (vídeo) × 102,0 s (áudio), 19,8 MB, render em 9,5 min |
| Sem envio manual | tudo gerado na tarefa | sim |
| Custo zero | modelos abertos (Apache-2.0), roda na CPU | R$ 0 |

**Limite honesto da emoção:** o Kokoro não tem controle de emoção. As "emoções" são
aproximações por ritmo, tom (rubberband, sem mudar a duração), volume, pausas e
pontuação (`?`, `!`, `…`). Dá suspense, impacto e empolgação moderados; não dá choro,
grito ou sussurro. Para isso, o caminho seria o Chatterbox (tem "exaggeration" e voz
clonada) numa máquina com PyTorch.

## Onde rodar

**No ambiente do Claude (recomendado).** Testado aqui: 2 CPUs, 7 GB de RAM. A voz do
episódio sai em ~40 s; o render de 60 FPS já era feito aqui. Não precisa do servidor
Oracle. O que é preciso por sessão nova: `bash narracao/preparar.sh` (compila o
espeak-ng ~3 min e baixa ~350 MB do GitHub; o GitHub é liberado aqui, o Hugging Face e o
PyPI não).

## Arquivos

- `kokoro_pt.py` — fonemas pt-BR, voz, síntese e tempo de cada palavra
- `narrar.py` — roteiro → narracao.wav + tempos.json (emoções, pausas)
- `sincronizar.py` — warp da animação, legendas pela fala, trilha no tempo novo
- `mixar.py` — tratamento da voz, sidechain, -14 LUFS e medição voz × música
- `episodio.py` — tudo junto + conferência do MP4
- `personagens.json` — voz fixa de cada personagem
- `avaliar/` — Whisper em numpy (inteligibilidade), comparação de vozes, testes de tempo
- `preparar.sh` — instalação sem pip

## Novidades na branch motor-cinematografico-v3

- `pronuncia.json`: dicionário de pronúncia (IPA) para nomes e termos científicos.
- `--verificar`: cada fala é ouvida pelo Whisper; se passar de 12% de erro, é gerada de novo com variações
  moderadas de ritmo/tom (até 4 tentativas) e fica a melhor. O resultado vai para `tempos.json → verificacao`.
- Fonemas com tempo para personagens em cena (`tempos.json → linhas[].fonemas`) → sincronização labial.
- `--voz-narrador pm_santa`: gera a mesma narração com outra voz para comparação A/B.
