# Expansão da produtora — área de planejamento

Área independente para planejar a passagem de "E se fosse você?" para uma empresa de mídia com várias marcas (PT, EN e depois ES).
Fica numa branch própria (`expansao`) para não mexer no que já funciona:
- o motor (`motor-cinematografico-v3`);
- os vídeos (`videos`);
- a publicação (`infra-publicacao`);
- as tarefas agendadas.

**Regras desta fase** (pedido do Yuri):
- nenhuma conta é criada;
- nenhuma tarefa existente é alterada;
- nenhum serviço é contratado e nada é publicado sem autorização dele.

## Primeira atividade: os 16 itens e quem faz cada um

| # | item | responsável | arquivo | situação |
|---|---|---|---|---|
| 1 | Pesquisa dos nichos mais rentáveis | ChatGPT | `06_nichos.md` | entregue (ChatGPT) |
| 2 | Análise das 4 marcas | ChatGPT | `07_marcas.md` | entregue (ChatGPT) |
| 3 | Verificação dos nomes | Claude (preliminar) + Yuri (busca nos apps e no INPI/USPTO) | `02_nomes.md` | feito (preliminar) |
| 4 | Identidade visual de cada marca | ChatGPT | `marcas/<id>.json` (campos de arte) | entregue (ChatGPT) |
| 5 | Monetização: requisitos oficiais | Claude | `01_regras_plataformas.md` | feito |
| 5 | Monetização: estratégia | ChatGPT | `08_monetizacao.md` | entregue (ChatGPT) |
| 6 | Calendário inicial de 30 dias | ChatGPT | `09_calendario.md` | entregue (ChatGPT) |
| 7 | 30 pautas por marca | ChatGPT | `10_pautas.md` | entregue (ChatGPT) |
| 8 | YouTube Shorts: requisitos técnicos | Claude | `01_regras_plataformas.md` | feito |
| 8 | YouTube Shorts: estratégia | ChatGPT | `11_youtube.md` | entregue (ChatGPT) |
| 9 | Vídeos longos: requisitos técnicos e o que o motor precisa | Claude | `01_regras_plataformas.md`, `04_arquitetura.md` | feito |
| 9 | Vídeos longos: estratégia | ChatGPT | `11_youtube.md` | entregue (ChatGPT) |
| 10 | Avaliação das vozes PT/EN | Claude | `03_vozes.md` | feito |
| 11 | Arquitetura da infraestrutura compartilhada | Claude | `04_arquitetura.md`, `marcas/` | feito |
| 12 | Divisão das responsabilidades | Claude (proposta) | `00_divisao.md` | feito |
| 13 | Estimativa de custos | Claude | `05_custos.md` | feito |
| 14 | Metas de desempenho | ChatGPT | `12_metas.md` | entregue (ChatGPT) |
| 15 | Plano de expansão | ChatGPT | `13_expansao.md` | entregue (ChatGPT) |
| 16 | Protótipo do painel central | Claude | `painel/index.html` | feito |

**Entrega do ChatGPT (29/11):** documentos 04 e 06–13 e `C11_PROPOSTA.md` gravados sem alteração; os patches de arte originais estão em `chatgpt/`, e só o campo `arte` foi mesclado nos perfis de `marcas/`. Recomendação dele: ativar primeiro a **Beyond Reality**, se forem aprovados a voz EN, o nome e o piloto horizontal.

**Desenvolvimento técnico (em paralelo):**
- ✅ Claude: motor em 1920x1080 e 1080x1920 (vertical idêntico ao anterior, determinístico nos dois). Pacote para a C11 em `C11/etapa-1/`.
- ✅ Claude: 6 amostras de voz em inglês (Kokoro, Apache-2.0, grátis) em `vozes_en/`, aguardando o Yuri ouvir.
- ⏳ ChatGPT: C11, visual semirrealista (`C11/etapa-1/PEDIDO_AO_CHATGPT.md`).

**Como o ChatGPT contribui:** ele tem leitura do GitHub. Os arquivos dele vêm pela conversa (texto ou ZIP), o Yuri cola aqui e o Claude grava sem alterar, com a autoria indicada. O pedido está em `PEDIDO_AO_CHATGPT.md`.

**Separação obrigatória** em todos os documentos: ✅ comprovado (com fonte) · 📊 estimativa (com a conta) · 💡 hipótese.
