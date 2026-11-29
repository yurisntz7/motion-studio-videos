# Avaliação das vozes PT e EN

Autor: Claude.
Os testes em português foram feitos neste projeto em nov/2026: 10 amostras de 20–30 s com o mesmo roteiro, e Whisper só como piso de inteligibilidade. **A naturalidade é sempre o Yuri quem aprova, ouvindo.**

## O que já sabemos (testado aqui)
| voz | idioma | licença | custo | resultado nos nossos testes |
|---|---|---|---|---|
| ElevenLabs "Roger" (enviada pelo Yuri) | PT | depende do plano da conta | — | ✅ usada no h04; transcrição com 1,8% de erro; aprovada pelo Yuri |
| Kokoro (pm_alex, pm_santa) | PT/EN | Apache-2.0 | grátis, roda aqui | ✅ inteligível. Robótica para o Yuri e com erros pontuais ("e o aluguel?"); serve de régua de tempo e de reserva |
| Piper pt_BR (faber, cadu) | PT | vozes com licenças variadas | grátis, roda aqui | inteligível, mais robótica |
| Supertonic 3 (vozes 0–9) | PT/EN | OpenRAIL-M (uso comercial permitido, com restrições de uso) | grátis, roda aqui | boa clareza; naturalidade intermediária |
| Chatterbox (multilíngue) | PT/EN | MIT | grátis, roda no GitHub Actions (já montado: `narracao-externa.yml`) | a mais expressiva das gratuitas no teste de PT; precisa da GPU/CPU do Actions |
| VoxCPM2 | PT/EN | conferir a licença no repositório antes do uso comercial | grátis, roda no Actions | amostras geradas; ainda não comparadas pelo Yuri |

## ⚠️ Ponto de atenção comercial: ElevenLabs
💡 Até onde sei, o plano **gratuito** do ElevenLabs **não dá licença comercial** e exige atribuição; os planos pagos dão. **Antes de monetizar a conta 01 com a voz do Roger, o Yuri precisa confirmar em qual plano gerou o áudio** (elevenlabs.io → Subscription). Se for o gratuito, temos duas saídas:
- assinar o plano mais barato com licença comercial (gasto que precisa da autorização dele);
- trocar por uma voz gratuita de licença comercial (Chatterbox ou Supertonic).

## Recomendação por marca (para o Yuri ouvir e aprovar)
| marca | narrador | personagens | por quê |
|---|---|---|---|
| E se fosse você? (PT) | Roger (ElevenLabs), se o plano permitir uso comercial; senão, Chatterbox PT | Davi: voz diferente do narrador, gravada separadamente | voz já aprovada e conhecida do público |
| Por Trás do Dinheiro (PT) | voz masculina ou feminina **grave e adulta**, diferente do Roger para a marca ter identidade própria: Chatterbox PT (voz de referência licenciada) ou um segundo narrador do ElevenLabs | — | tom de documentário |
| Beyond Reality (EN) | Chatterbox EN: a qualidade em inglês é o ponto forte dele (treinado principalmente em inglês). Reserva: Kokoro EN (af_heart/am_michael), que é grátis e roda aqui | — | pronúncia natural em inglês sem custo |
| The Final Choice (EN) | Chatterbox EN com **uma voz por personagem recorrente** | elenco fixo de 4–6 vozes registrado em `marcas/the-final-choice.json` | consistência de personagem entre episódios |

**Regras permanentes:**
- Sem clonar voz de ninguém sem autorização escrita.
- As vozes de referência do Chatterbox vêm de bancos com licença comercial ou das vozes padrão do modelo.
- A voz é escolhida e aprovada **antes** do render completo.

## Próximo teste, quando o Yuri autorizar (custo zero)
Gerar no GitHub Actions 3 amostras de 25 s por marca com o mesmo roteiro: Chatterbox, Supertonic e Kokoro em EN; Chatterbox e Supertonic em PT, para a marca nova. O Yuri ouve e escolhe. O fluxo já existe e só falta o roteiro de amostra em inglês.
