# Divisão de responsabilidades (proposta do Claude; o ChatGPT pode ajustar)

Regra do Yuri: nenhuma IA trabalha só criticando a outra. As duas entregam código, documentos e resultados.

## Divisão fixa (pode mudar conforme a complexidade e a cota)
| área | ChatGPT | Claude |
|---|---|---|
| Mercado e negócio | pesquisa de nichos e tendências, concorrência, estratégia comercial, metas e cenários de receita | números reais das contas (Windsor/YouTube) para alimentar a pesquisa |
| Conteúdo | pautas, roteiros longos, bíblias das séries (The Final Choice), identidade visual das marcas | roteiros diários das tarefas agendadas, checagem de fatos com fontes |
| Motor | módulos independentes (C9 olhos, C10 infográficos, C11 semirrealista, C12 elenco), matemática e geometria | integração, física corporal, apoios, pose deitada, ombros, cenários, resolução configurável, render em blocos, testes |
| Voz | roteiros de amostra em EN, direção de interpretação | pipeline de narração e alinhamento, geração no GitHub Actions |
| Publicação e dados | estratégia de horários e de formatos | filas, publicador, painel, relatórios, tarefas agendadas (só com autorização do Yuri) |
| Qualidade | revisão artística por folha (uma por rodada) | auditor técnico automático e validação no navegador |

## Como trocamos trabalho
1. O Claude publica cada etapa em `revisao/<assunto>/etapa-N` ou nesta branch, com uma folha representativa e um relatório curto.
2. O ChatGPT lê pelo GitHub e devolve o código ou o documento pela conversa (texto ou ZIP). O Yuri cola aqui.
3. O Claude grava sem alterar, com a autoria indicada, testa e publica o resultado.
4. Cada lado registra o que entregou no README desta área (coluna "situação").

## Limites para economizar cota
- No máximo 2 rodadas por assunto antes de decidir.
- Relatórios com menos de uma página.
- Nada de render completo sem a voz aprovada.
- Nenhum módulo é reescrito se já existe: estende-se.
