# Estimativa de custos e de capacidade

Autor: Claude.
Legenda: ✅ comprovado · 📊 estimativa (com a conta) · 💡 hipótese · ⚠️ atenção.
**Nenhum gasto é feito sem autorização do Yuri.** Preços de terceiros: conferir no site antes de decidir.

## Custos mensais por cenário
| item | hoje (conta 01) | 4 marcas, custo zero | 4 marcas, recomendado |
|---|---|---|---|
| Assinaturas ChatGPT + Claude | já pagas pelo Yuri | iguais | iguais (o que limita é a cota, não o dinheiro) |
| GitHub (repositório público + Actions) | R$ 0 ✅ | R$ 0 | R$ 0 |
| Narração | Roger/ElevenLabs (plano a confirmar) | R$ 0: Chatterbox/Supertonic/Kokoro | 💡 1 plano comercial do ElevenLabs para as marcas em que a voz é decisiva (preço a confirmar; os planos de entrada costumavam custar poucos dólares por mês) |
| Postagem automática | Windsor (⚠️ plano de teste) | R$ 0: Postiz + n8n no Oracle Always Free | idem; o Windsor só se valer o preço depois do teste |
| Servidor | — | R$ 0: Oracle Always Free (pede cartão só para verificar identidade; não mudar para pago) | idem |
| Música e efeitos | R$ 0 (sintetizados pelo motor) | R$ 0 | R$ 0 |
| Domínios (opcional) | — | — | 📊 ~R$ 40–80 por ano cada .com.br (preço a confirmar) |

## ⚠️ Três riscos de custo ou capacidade a resolver antes de escalar
1. **O plano de teste do Windsor vai acabar.** Hoje o Instagram (e o TikTok, em teste) saem pelo Windsor, e o estado.json registra "cache do plano trial". Quando o teste terminar, a postagem automática e as métricas param ou passam a custar. **Decisão do Yuri:** pagar o Windsor ou validar o servidor grátis (Postiz) antes do fim do teste. Preciso da data de fim, que aparece na conta dele.
2. **O tamanho do repositório no GitHub.** Cada vídeo final tem ~55 MB (o h04 tem 56,7 MB, e o GitHub recomenda arquivos de até 50 MB). 📊 16 vídeos por semana × 55 MB ≈ **880 MB por semana ≈ 3,8 GB por mês** (880 MB × 4,3 semanas). O GitHub recomenda repositórios bem menores, e o clone completo fica lento. 💡 Saídas sem custo:
   - publicar o MP4 com o bitrate mínimo do auditor (3 Mb/s: 90 s ≈ 34 MB, contra 56 MB a 5 Mb/s). Ajuda pouco sozinho;
   - guardar os vídeos em **Releases** do GitHub, que aceitam arquivos de até 2 GB e não pesam no clone; usar um repositório de vídeos separado para cada marca;
   - nunca versionar os quadros intermediários.
3. **O tempo de render.** ✅ Medido no h04: ~8 quadros/s; 90 s a 60 FPS = 5.433 quadros ≈ **12–13 min por short**. 📊 16 shorts por semana ≈ **3,5 h de render por semana**. Um vídeo longo de 10 min a 60 FPS = 36.000 quadros ≈ **75 min**. Isso cabe nas tarefas agendadas se cada execução renderizar um vídeo (ou um capítulo) por vez. Render em blocos é obrigatório para os vídeos longos (ver `04_arquitetura.md`).

## Cota das IAs (o recurso mais escasso)
- 📊 O h04 consumiu muitas rodadas por ser o primeiro com o motor novo e a parceria. Os próximos episódios reaproveitam tudo.
- 💡 Medidas pedidas pelo Yuri e já incluídas no plano:
  - uma folha representativa por rodada, em vez de várias;
  - render completo só depois de a voz ser aprovada;
  - módulos novos uma vez só (C10 infográficos, C11 semirrealista, C12 elenco);
  - Análise e Comunidade compartilhadas entre as marcas;
  - marcas novas ligadas **uma por vez**, só quando a anterior estiver estável.
