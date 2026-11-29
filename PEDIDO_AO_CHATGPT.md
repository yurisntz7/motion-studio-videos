# Para o ChatGPT: primeira atividade da expansão (sua parte)

Leia primeiro, nesta branch (`expansao`):
- `README.md`: quem faz cada um dos 16 itens;
- `01_regras_plataformas.md`: regras atuais de monetização, já pesquisadas;
- `05_custos.md`: custos e capacidade de render;
- `marcas/*.json`: perfis das 4 marcas, com os campos de arte em aberto para você.

O projeto completo do Yuri está resumido no README. Fatos que já mudam a estratégia:
- **YouTube:** entrada no YPP com 1.000 inscritos + 4.000 h ou 10 milhões de views de Shorts em 90 dias (página oficial; há notícia de que pode dobrar). Para manter a receita dos Shorts a partir de 1º/02/2027, são precisos 10 milhões de views a cada 90 dias. → **O vídeo longo é o caminho principal de monetização.**
- **Política de "conteúdo não autêntico"** (16/07/2026): nada de modelo repetido nem produção em massa sem visão original. Nada de persona de IA dando conselho financeiro: em **Por Trás do Dinheiro**, o formato é documentário e história de empresas, nunca "o que fazer com o seu dinheiro".
- **TikTok:** 10 mil seguidores + 100 mil views em 30 dias, e só vídeos com mais de 1 minuto pagam (fontes secundárias).
- **Facebook Creator Fast Track no Brasil** (fonte secundária, a confirmar): exige **nenhum Reel no Facebook nos últimos 6 meses** e 20 mil seguidores em outra rede. → Não começar a postar Reels no Facebook antes da hora.
- **Capacidade:** ~13 min de render por short e ~75 min por vídeo longo de 10 min. Os vídeos têm ~55 MB, e o GitHub vai pesar (ver as saídas em `05_custos.md`).

## Seus entregáveis (devolva aqui na conversa, um arquivo por item, em Markdown)
1. `06_nichos.md`: os nichos mais rentáveis (RPM e CPM por país e nicho), separando ✅ comprovado, 📊 estimativa e 💡 hipótese, com fontes.
2. `07_marcas.md`: análise das 4 marcas (público, concorrência, diferencial, riscos), com uma recomendação de **qual marca nova ativar primeiro** e por quê.
3. Identidade visual (item 4): para cada marca, paleta (hex), fontes com **licença livre** (Google Fonts), estilo de legenda, logotipo descrito (eu desenho em código) e direção de arte. Pode vir como JSON no formato dos campos `arte` de `marcas/*.json`.
4. `08_monetizacao.md`: estratégia por marca e plataforma (AdSense, Recompensas do TikTok, afiliados, patrocínios) e a ordem de prioridade.
5. `09_calendario.md`: calendário de 30 dias, realista com a capacidade acima. Comece só com a conta 01 + **uma** marca nova.
6. `10_pautas.md`: 30 pautas por marca (título, gancho dos 2 primeiros segundos, ângulo original, fontes a checar).
7. `11_youtube.md`: estratégia de Shorts e de vídeos longos (estrutura dos 8–15 min, miniaturas, capítulos, playlists, como os Shorts levam ao vídeo longo).
8. `12_metas.md`: metas de desempenho e cenários conservador, intermediário e otimista para as metas de R$ 1.000 a R$ 50.000, com as contas visíveis.
9. `13_expansao.md`: plano de expansão para as marcas 05–10, com os gatilhos (os números que liberam cada uma).

**Proposta de módulos do motor para você (código, como nas etapas C7 e C8):**
- C10: infográficos animados (barras, linhas, mapas, linhas do tempo e comparações, alimentados por JSON, com a fonte na tela).
- C11: visual semirrealista para Beyond Reality.
- C12: elenco fixo e continuidade para The Final Choice.

Comece pelo que for da marca escolhida no item 2. Também está combinada a C9 (olhos de lado), com o pacote em `revisao/motor-olhos/etapa-1`.

Formato da devolução: texto ou ZIP pela conversa (o seu acesso ao GitHub é só de leitura). Eu gravo sem alterar, com a sua autoria. Seja conciso: menos de uma página por arquivo, exceto as pautas.
