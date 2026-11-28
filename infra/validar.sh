#!/usr/bin/env bash
# Validação antes de produção. Rode no servidor, na pasta infra/:  bash validar.sh
# 1) toda imagem tem versão para a arquitetura desta máquina (ARM64 na Oracle)
# 2) memória e disco suficientes
# 3) depois do "docker compose up -d": todos os serviços saudáveis e HTTPS respondendo
set -u
ok=0; falhas=0
passo() { printf '%-55s' "$1"; }
bom() { echo "OK ${1:-}"; ok=$((ok+1)); }
ruim() { echo "FALHOU ${1:-}"; falhas=$((falhas+1)); }

arq=$(uname -m); case "$arq" in aarch64|arm64) plat=arm64;; x86_64) plat=amd64;; *) plat=$arq;; esac
echo "Arquitetura desta máquina: $arq ($plat)"; echo

echo "== 1. Imagens para $plat =="
for img in $(docker compose config --images | sort -u); do
  passo "$img"
  if docker manifest inspect "$img" 2>/dev/null | grep -q "\"architecture\": \"$plat\""; then bom
  elif docker pull -q --platform "linux/$plat" "$img" >/dev/null 2>&1; then bom "(baixou)"
  else ruim "sem versão $plat"; fi
done

echo; echo "== 2. Recursos =="
mem=$(awk '/MemTotal/ {printf "%d", $2/1024/1024}' /proc/meminfo)
passo "RAM ${mem} GB (mínimo 6 GB com tudo junto)"; [ "$mem" -ge 6 ] && bom || ruim
disco=$(df -BG --output=avail . | tail -1 | tr -dc 0-9)
passo "Disco livre ${disco} GB (mínimo 30 GB)"; [ "$disco" -ge 30 ] && bom || ruim

if [ "${1:-}" = "--rodando" ]; then
  echo; echo "== 3. Serviços =="
  for s in $(docker compose ps --services); do
    st=$(docker inspect -f '{{.State.Status}} {{if .State.Health}}{{.State.Health.Status}}{{end}}' "$(docker compose ps -q "$s")" 2>/dev/null)
    passo "$s: $st"; case "$st" in *unhealthy*|exited*|"") ruim;; *) bom;; esac
  done
  set -a; . ./.env; set +a
  for u in "https://$POSTIZ_DOMINIO" "https://$N8N_DOMINIO"; do
    passo "$u"; c=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$u"); [ "${c:0:1}" = 2 ] || [ "${c:0:1}" = 3 ] && bom "($c)" || ruim "($c)"
  done
  passo "API do Postiz com a chave"
  c=$(curl -s -o /dev/null -w '%{http_code}' -H "Authorization: $POSTIZ_API_KEY" "https://$POSTIZ_DOMINIO/api/public/v1/integrations")
  [ "$c" = 200 ] && bom || ruim "($c)"
  passo "Publicador (simulação, sem postar)"
  docker compose run --rm publicador python publicador.py --simular >/tmp/sim.txt 2>&1 && bom || ruim "(veja /tmp/sim.txt)"
fi

echo; echo "Resultado: $ok ok, $falhas falha(s)."
[ "$falhas" -eq 0 ] || exit 1
