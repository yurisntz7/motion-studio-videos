# Arquitetura da infraestrutura compartilhada

Autor: Claude. Princípio pedido pelo Yuri: **uma infraestrutura central para várias marcas**, aproveitando o que já existe, sem quatro sistemas.

## O que já existe e continua igual
```
motion-studio-videos (GitHub, público)
├── motor-cinematografico-v3   motor 2.5D: personagens C1–C6 (+C9 olhos), móveis C7, direção C8/C8.1,
│                              física, legendas, render determinístico 60 FPS, auditor, testes
├── videos                     MP4 finais (link público usado para postar)
├── infra-publicacao           publicador com fila, sha256, novas tentativas, alertas (Postiz/n8n/Oracle, ainda não ligado)
├── revisao                    troca de etapas com o ChatGPT
└── expansao                   ESTA área de planejamento
Artefato estado.json           fila/publicados/métricas da conta 01 (tarefas agendadas)
Tarefas agendadas              Roteiro → Animação → Qualidade → Publicação → Comunidade → Análise (conta 01)
```

## O que muda: a "marca" vira um parâmetro do sistema
```
marcas/<id>.json          perfil da marca (um arquivo por marca, ver os exemplos em marcas/)
  ├── idioma, público, nicho, regras de conteúdo
  ├── formatos: shorts {1080x1920, 60fps, 60–120 s}, longo {1920x1080, 60fps, 8–15 min}
  ├── arte: paleta, fontes, estilo de legenda, presets de direção C8.1 (ambiente), personagens fixos
  ├── voz: narrador + elenco (id da voz, motor, licença)
  └── publicação: redes, horários, fila própria, conta de cada rede (só ids, nunca senhas)
episodios/<marca>/<id>/    roteiro, narração, código do episódio (como o h04 hoje)
publicacao/<marca>/fila.json   uma fila por marca; o publicador já sabe tratar id + rede + sha256
```

**Mudanças no motor, em ordem de prioridade (tarefa do Claude, uma por vez e testada):**
1. **Resolução configurável.** `nucleo.js` deixa de ter W/H fixos e lê do perfil (1080×1920 ou 1920×1080). A direção C8/C8.1 já usa W e H, então os enquadramentos horizontais saem do mesmo código, com presets novos para 16:9. Legendas, `SEGURA` e o auditor também passam a usar W/H.
2. **`produzir.py --marca <id>`.** Lê o perfil e aplica idioma, voz, paleta e formato. Sem `--marca`, continua como hoje (conta 01).
3. **Biblioteca de "infográficos animados"** para Por Trás do Dinheiro: gráficos de barras e linhas, mapas, linhas do tempo e comparações, com dados de um JSON e a fonte escrita na tela. Candidato a módulo do ChatGPT (C10).
4. **Estilo semirrealista** para Beyond Reality: espaço, planetas, partículas e luz volumétrica em Canvas. É o maior trabalho novo e o que mais pede validação artística antes.
5. **Elenco fixo e continuidade** para The Final Choice: personagens salvos por id, guarda-roupa e temporada.
6. **Vídeo longo:** capítulos (`chapters.json` → descrição do YouTube), miniatura renderizada pelo próprio motor (1280×720) e render em blocos (cada capítulo em paralelo, depois concatenados) para não estourar o tempo do ambiente.

## Publicação por marca
- O publicador (`infra-publicacao`) já trabalha com chave `id + rede` e sha256. Basta: (a) uma fila por marca; (b) um bloco de contas por marca na configuração (ids do Postiz/Windsor); (c) um botão de parada de emergência por marca (`pausado: true` na fila).
- **Enquanto o servidor grátis não estiver validado**, a conta 01 continua como hoje: Windsor para Instagram e TikTok (o TikTok via Windsor ainda está em teste). As marcas novas entram depois e uma de cada vez, porque o Windsor está no plano de teste (ver `05_custos.md`).
- **Tarefas agendadas:** nenhuma das atuais muda. Quando o Yuri aprovar uma marca nova, a proposta é **um conjunto enxuto de tarefas por marca**, com o menor número possível de setores. A Comunidade e a Análise podem ser compartilhadas e ler todas as marcas de uma vez, para economizar cota.

## Setores (organização pedida no item 11 do projeto)
| setor | quem | como roda |
|---|---|---|
| Administração | Yuri | aprovações, contas, senhas, gastos |
| Pesquisa e tendências | ChatGPT (pesquisa) + tarefa semanal do Claude (dados do Windsor/YouTube) | semanal |
| Roteiros | tarefa diária por marca (Claude); pautas e roteiros longos com o ChatGPT | diário |
| Direção artística | ChatGPT (identidade, revisão artística) + Claude (aplicação) | por marca/temporada |
| Desenvolvimento do motor | Claude (integração, física) + ChatGPT (módulos) | contínuo, por etapas |
| Narração | Claude (pipeline) + Yuri (aprovação da voz) | por episódio |
| Produção audiovisual | tarefa de Animação (Claude) | diário |
| Controle de qualidade | tarefa de Qualidade (Claude) + auditor automático | diário |
| Publicação | tarefa de Publicação / publicador do servidor | nos horários |
| Análise de desempenho | tarefa de Análise (compartilhada) | diário + relatório semanal |
| Monetização | ChatGPT (estratégia) + Análise (números) | mensal |
| Segurança e backups | GitHub + backup do servidor; credenciais só com o Yuri | contínuo |

## Painel central
`painel/index.html` lê um `painel/dados.json` com o mesmo formato para todas as marcas. Hoje os dados são os reais da conta 01, copiados do estado.json; as outras marcas aparecem com "ainda não criada". Depois, a tarefa de Análise grava esse JSON todos os dias e o painel vira um artefato com dados ao vivo.
