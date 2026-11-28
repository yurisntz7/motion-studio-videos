# Motion Studio IA — publicação automática (custo R$ 0/mês)

> **Status: preparado, NÃO validado em produção.** Nada aqui está ligado às tarefas
> agendadas ainda. Enquanto o servidor não passar pela validação, o Instagram continua
> saindo pelo Windsor (como hoje) e o TikTok continua manual.

## Como as peças se ligam

```
Claude (tarefas agendadas)            GitHub (público)                 Servidor grátis (Oracle ARM)
roteiro → animação 60 FPS → MP4  ──►  branch videos/AAAA-MM/<id>.mp4    publicador (a cada 10 min)
aprovação da Qualidade           ──►  main/publicacao/fila.json  ◄────  lê a fila, confere sha256,
                                      main/publicacao/resultados.json ◄─ sobe o MP4 no Postiz e agenda
                                                                         │
                                                                   Postiz ──► Instagram + YouTube
                                                                   n8n    ──► automações extras
                                                                   ntfy   ──► alertas no celular
```

Por que um "publicador" e não só o n8n: o Claude não consegue chamar o seu servidor
(a internet do ambiente dele só libera alguns sites), então o servidor é quem busca a
fila no GitHub. A lógica crítica (não duplicar, ordem, novas tentativas) ficou em Python
com testes automáticos (`publicador/test_publicador.py`, 14 testes passando), em vez de
num fluxo do n8n que não dá para testar aqui. O n8n fica disponível para o resto.

## O que cada pedido virou

| Pedido | Onde está | Como funciona |
|---|---|---|
| Impedir duplicadas | `publicador/regras.py` | Chave `id + rede`, e também o **sha256 do vídeo**: o mesmo arquivo nunca sai duas vezes na mesma rede, mesmo com outro id. O estado é gravado a cada envio. |
| Nova tentativa | `regras.registrar` | Falhou → tenta de novo em 10, 30 e 90 min. Na 4ª falha para e manda alerta (sem loop). |
| Relatório diário | `regras.relatorio_diario` | Às 21h (Brasília) chega no celular pelo ntfy: o que foi agendado, o que falhou, o que travou. |
| Análise semanal | setor de Análise do Claude (já existe) | Lê visualizações e engajamento pelo Windsor/YouTube e grava no `estado.json`. Sem custo extra. |
| Sequência dos episódios | campo `depende_de` | A Parte 2 só é agendada depois que a Parte 1 saiu **naquela rede**. Se a Parte 1 falhar, a 2 trava e avisa. Também bloqueia Parte 2 marcada para antes da Parte 1. |
| Atraso | `JANELA_ATRASO` | Passou mais de 6 h do horário sem sair → não posta sozinho, avisa. |
| Backup automático | `infra/backup.sh` | Todo dia 03:30: banco do Postiz, n8n e estado do publicador, 14 dias. O código e os vídeos já estão no GitHub. |
| Painel central | Postiz (calendário de todas as redes) + `resultados.json` | O Postiz mostra tudo que foi agendado/publicado. Um painel próprio com métricas pode vir depois, lendo `resultados.json`. |
| Vídeo errado | `video_sha256` | Se o arquivo baixado não bate com o sha256 da fila, não publica. |

## Custo zero: onde está cada coisa

| Item | Serviço | Limite grátis |
|---|---|---|
| Servidor | Oracle Cloud **Always Free**, VM Ampere A1 (ARM) | até 4 OCPU e 24 GB de RAM, 200 GB de disco |
| Domínio + HTTPS | DuckDNS (subdomínio) + Caddy (Let's Encrypt) | grátis |
| Código e vídeos | GitHub (repositório público) | arquivos de até 100 MB |
| Alertas | app ntfy (ntfy.sh) | grátis |
| Produção dos vídeos | Claude (já usado) | — |

Riscos conhecidos do plano grátis:
- **Oracle pede cartão** no cadastro só para confirmar identidade. Não mude a conta para "Pay As You Go", ou passa a poder cobrar.
- **A Oracle pode recuperar VMs grátis ociosas** (uso muito baixo por 7 dias). O backup diário existe para isso. Se acontecer, recria a VM e restaura.
- Às vezes falta capacidade de ARM grátis na região; tente outra zona/horário.

## Passo a passo (você faz os cadastros; eu não digito senhas nem cartão)

1. **Oracle**: crie a conta, crie a VM *Ampere A1* com Ubuntu 24.04 (recomendo 4 OCPU / 24 GB). Abra as portas 80 e 443 na *Security List* da VCN.
2. No servidor:
   ```bash
   sudo apt update && sudo apt install -y docker.io docker-compose-v2 git iptables-persistent
   sudo iptables -I INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT && sudo netfilter-persistent save
   git clone -b infra-publicacao https://github.com/yurisntz7/motion-studio-videos && cd motion-studio-videos/infra
   cp .env.example .env && nano .env      # preencha (segredos: openssl rand -hex 32)
   bash validar.sh                        # 1ª validação: imagens ARM64, RAM, disco
   ```
3. **DuckDNS**: crie os 2 subdomínios do `.env` apontando para o IP público da VM.
4. `sudo docker compose up -d` e aguarde uns 3 minutos.
5. Abra `https://<POSTIZ_DOMINIO>`, crie a sua conta e depois mude `POSTIZ_FECHAR_CADASTRO=true` e rode `docker compose up -d` de novo.
6. Conecte Instagram e YouTube no Postiz (seções abaixo), gere a chave em **Configurações → Developers** e coloque em `POSTIZ_API_KEY`.
7. **Descobrir os IDs dos canais**:
   `curl -s -H "Authorization: SUA_CHAVE" https://<POSTIZ_DOMINIO>/api/public/v1/integrations` → copie o `id` do Instagram e do YouTube para o `.env`.
8. `bash validar.sh --rodando` → tudo OK? Só então o servidor está pronto.

## Aprovações das APIs

**Instagram (mais fácil)** — conta profissional (já é).
- developers.facebook.com → criar app (tipo *Business*) → produto **Instagram** → "API com login do Instagram".
- Redirect: `https://<POSTIZ_DOMINIO>/integrations/social/instagram-standalone`
- Em **Funções do app → Testadores do Instagram**, adicione @esefossevoce.anima e aceite o convite no app do Instagram. Sem revisão da Meta, o app publica para contas de testador — é o nosso caso (só a nossa conta).
- Copie ID/segredo do app do Instagram para `INSTAGRAM_APP_ID/SECRET`.
- Observação da doc do Postiz: áudio em Reels é garantido só no modo Facebook Business (`INSTAGRAM_TIPO=instagram`, exige página do Facebook ligada). **Testar com um post antes**, porque os nossos vídeos dependem da voz.

**YouTube (mais demorado)**
- console.cloud.google.com → projeto → ativar **YouTube Data API v3** (a doc do Postiz também pede YouTube Analytics API e YouTube Reporting API).
- Tela de consentimento OAuth: tipo *Externo*, com os links do site abaixo (página inicial, privacidade, termos).
- Credencial OAuth "Aplicativo da Web" com redirect `https://<POSTIZ_DOMINIO>/integrations/social/youtube`.
- ⚠️ Em modo **Teste**, o Google derruba o acesso a cada **7 dias**. Para não reconectar toda semana, mude o app para **Em produção** (aparece o aviso "app não verificado", você continua mesmo assim — é o seu próprio app).
- ⚠️ Projetos de API **não auditados só publicam vídeo como privado**. Para sair público é preciso pedir a auditoria da API do YouTube (formulário de *YouTube API Services – Audit and Quota Extension*). Até aprovar, o publicador agenda como privado e você muda para público no app. Cota padrão: 10.000 unidades/dia; cada upload custa cerca de 1.600 (dá uns 6 por dia).

**Site de privacidade e termos** — pasta `docs/` (GitHub Pages, grátis).
- Troque `CONTATO_EMAIL` pelo seu e-mail nos 3 arquivos.
- No GitHub: Settings → Pages → *Deploy from a branch* → `main` / `docs`.
- Links: `https://yurisntz7.github.io/motion-studio-videos/`, `.../privacidade.html`, `.../termos.html`.
- Para a verificação do Google pode ser exigido comprovar o domínio no Search Console; isso precisa ser conferido na hora do pedido.

**TikTok** — etapa separada, fora deste servidor por enquanto (posts de apps não auditados saem privados). Continua com o alerta e a postagem manual.

## Validação obrigatória antes de produção

- [ ] `bash validar.sh` sem falhas (todas as imagens existem para ARM64 — **ainda não verificado**, o ambiente do Claude não acessa os registros de imagens)
- [ ] `bash validar.sh --rodando` sem falhas
- [ ] Post de teste no Instagram **com áudio** saiu certo
- [ ] Post de teste no YouTube saiu (privado, se ainda sem auditoria)
- [ ] Teste de duplicada: rodar o publicador duas vezes com o mesmo item → 1 post só
- [ ] Restaurar um backup numa VM de teste (ou ao menos abrir o `.sql.gz`)
- [ ] Fixar `POSTIZ_VERSAO` e `N8N_VERSAO` nas versões validadas
- [ ] Só então: mudar as tarefas do Claude para gravar `publicacao/fila.json` e deixar de postar pelo Windsor (para não postar duas vezes)

## Testes locais (sem servidor)

```bash
cd publicador && python3 -m unittest test_publicador -v
```
