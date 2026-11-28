#!/bin/sh
# Backup diário: banco do Postiz + dados do n8n + estado do publicador.
# Fica em ./backups no servidor, 14 dias. ATENÇÃO: contém tokens das redes.
# NUNCA envie estes arquivos para o GitHub (o repositório é público).
set -u
DIAS=14
while true; do
  agora=$(date +%H%M)
  if [ "$agora" = "0330" ]; then
    d=$(date +%Y-%m-%d)
    pg_dump -h postiz-postgres -U postiz postiz | gzip > /backups/postiz-$d.sql.gz \
      && echo "backup banco ok $d" || echo "ERRO backup banco $d"
    tar -czf /backups/n8n-publicador-$d.tar.gz -C /fonte n8n publicador \
      && echo "backup n8n/publicador ok $d" || echo "ERRO backup n8n $d"
    # vídeos enviados ao Postiz: só a última semana (os originais estão no GitHub)
    find /fonte/uploads -type f -mtime -7 > /tmp/lista 2>/dev/null
    tar -czf /backups/uploads-$d.tar.gz -T /tmp/lista 2>/dev/null || true
    find /backups -type f -mtime +$DIAS -delete
    sleep 61
  fi
  sleep 30
done
