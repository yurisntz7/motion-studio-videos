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
| 1 | Pesquisa dos nichos mais rentáveis | ChatGPT | `06_nichos.md` | pedido |
| 2 | Análise das 4 marcas | ChatGPT | `07_marcas.md` | pedido |
| 3 | Verificação dos nomes | Claude (preliminar) + Yuri (busca nos apps e no INPI/USPTO) | `02_nomes.md` | feito (preliminar) |
| 4 | Identidade visual de cada marca | ChatGPT | `marcas/<id>.json` (campos de arte) | pedido |
| 5 | Monetização: requisitos oficiais | Claude | `01_regras_plataformas.md` | feito |
| 5 | Monetização: estratégia | ChatGPT | `08_monetizacao.md` | pedido |
| 6 | Calendário inicial de 30 dias | ChatGPT | `09_calendario.md` | pedido |
| 7 | 30 pautas por marca | ChatGPT | `10_pautas.md` | pedido |
| 8 | YouTube Shorts: requisitos técnicos | Claude | `01_regras_plataformas.md` | feito |
| 8 | YouTube Shorts: estratégia | ChatGPT | `11_youtube.md` | pedido |
| 9 | Vídeos longos: requisitos técnicos e o que o motor precisa | Claude | `01_regras_plataformas.md`, `04_arquitetura.md` | feito |
| 9 | Vídeos longos: estratégia | ChatGPT | `11_youtube.md` | pedido |
| 10 | Avaliação das vozes PT/EN | Claude | `03_vozes.md` | feito |
| 11 | Arquitetura da infraestrutura compartilhada | Claude | `04_arquitetura.md`, `marcas/` | feito |
| 12 | Divisão das responsabilidades | Claude (proposta) | `00_divisao.md` | feito |
| 13 | Estimativa de custos | Claude | `05_custos.md` | feito |
| 14 | Metas de desempenho | ChatGPT | `12_metas.md` | pedido |
| 15 | Plano de expansão | ChatGPT | `13_expansao.md` | pedido |
| 16 | Protótipo do painel central | Claude | `painel/index.html` | feito |

**Como o ChatGPT contribui:** ele tem leitura do GitHub. Os arquivos dele vêm pela conversa (texto ou ZIP), o Yuri cola aqui e o Claude grava sem alterar, com a autoria indicada. O pedido está em `PEDIDO_AO_CHATGPT.md`.

**Separação obrigatória** em todos os documentos: ✅ comprovado (com fonte) · 📊 estimativa (com a conta) · 💡 hipótese.
