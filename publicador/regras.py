"""Regras de publicação do Motion Studio IA (sem dependências externas).

Decide O QUE pode ser enviado ao Postiz agora e registra cada tentativa.
Garante:
  * sem duplicar: um mesmo episódio (id) ou o mesmo arquivo (sha256)
    nunca é enviado duas vezes para a mesma rede;
  * nova tentativa automática: falhou -> tenta de novo em 10, 30 e 90 min;
    depois disso fica "falhou" e gera alerta (não tenta em loop);
  * sequência: um item com "depende_de" só sai depois que o episódio
    anterior já saiu NAQUELA rede;
  * nada atrasado demais: se passou do horário há mais de JANELA_ATRASO,
    não publica sozinho (avisa para decidir).

O "estado" do publicador é um dicionário simples, salvo em JSON:
  {"envios": {"<id>|<rede>": {...}}}
"""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

ESPERAS_MIN = [10, 30, 90]          # minutos entre as tentativas
MAX_TENTATIVAS = len(ESPERAS_MIN) + 1
JANELA_ATRASO = timedelta(hours=6)
ANTECEDENCIA = timedelta(hours=24)  # agenda no Postiz até 24 h antes
REDES_ATIVAS = ("instagram", "youtube")  # TikTok fica de fora por enquanto

# status de um envio
AGENDADO = "agendado"    # Postiz aceitou e vai publicar no horário
FALHA = "falha"          # falhou, ainda vai tentar de novo
FALHOU = "falhou"        # esgotou as tentativas: precisa do Yuri
BLOQUEADO = "bloqueado"  # não enviado de propósito (atraso, sequência...)
OK_STATUS = {AGENDADO, "publicado"}


def chave(item_id: str, rede: str) -> str:
    return f"{item_id}|{rede}"


def ler_data(texto: str) -> datetime:
    d = datetime.fromisoformat(texto.replace("Z", "+00:00"))
    if d.tzinfo is None:
        raise ValueError(f"data sem fuso horário: {texto!r}")
    return d.astimezone(timezone.utc)


def _envio(estado: dict, item_id: str, rede: str) -> dict | None:
    return estado.setdefault("envios", {}).get(chave(item_id, rede))


def ja_enviado(estado: dict, item: dict, rede: str) -> str | None:
    """Motivo pelo qual o item já conta como enviado nesta rede, ou None."""
    e = _envio(estado, item["id"], rede)
    if e and e.get("status") in OK_STATUS:
        return f"{item['id']} já está {e['status']} no {rede}"
    sha = item.get("video_sha256")
    if sha:
        for k, e in estado.get("envios", {}).items():
            if k.endswith("|" + rede) and e.get("video_sha256") == sha \
                    and e.get("status") in OK_STATUS and not k.startswith(item["id"] + "|"):
                return f"mesmo vídeo (sha256) já enviado como {k.split('|')[0]} no {rede}"
    return None


def decidir(fila: list[dict], estado: dict, agora: datetime) -> tuple[list[tuple[dict, str]], list[str]]:
    """Retorna ([(item, rede) para enviar agora], [avisos])."""
    enviar, avisos = [], []
    ids = {i["id"] for i in fila}
    for item in sorted(fila, key=lambda i: i["publicar_em"]):
        quando = ler_data(item["publicar_em"])
        for rede in item.get("redes", REDES_ATIVAS):
            if rede not in REDES_ATIVAS:
                continue
            if ja_enviado(estado, item, rede):
                continue
            e = _envio(estado, item["id"], rede) or {}
            if e.get("status") in (FALHOU, BLOQUEADO):
                continue
            if e.get("status") == FALHA and agora < ler_data(e["proxima_tentativa"]):
                continue
            if quando - agora > ANTECEDENCIA:
                continue  # ainda é cedo para agendar
            if agora - quando > JANELA_ATRASO:
                _marcar(estado, item, rede, BLOQUEADO, agora,
                        erro=f"horário {item['publicar_em']} passou há mais de 6 h")
                avisos.append(f"⚠️ {item['id']} ({rede}) não foi publicado: passou do horário. Decida se ainda posta.")
                continue
            dep = item.get("depende_de")
            if dep:
                de = _envio(estado, dep, rede)
                if not de or de.get("status") not in OK_STATUS:
                    if de and de.get("status") in (FALHOU, BLOQUEADO):
                        _marcar(estado, item, rede, BLOQUEADO, agora, erro=f"o anterior ({dep}) não saiu")
                        avisos.append(f"⚠️ {item['id']} ({rede}) travado: o episódio anterior {dep} não saiu.")
                    elif dep not in ids:
                        avisos.append(f"⚠️ {item['id']} ({rede}) espera {dep}, que não está na fila nem foi enviado.")
                    continue
                if ler_data(de["publicar_em"]) >= quando:
                    _marcar(estado, item, rede, BLOQUEADO, agora, erro=f"sairia antes/junto de {dep}")
                    avisos.append(f"⚠️ {item['id']} ({rede}) está marcado para antes do episódio anterior {dep}.")
                    continue
            enviar.append((item, rede))
    return enviar, avisos


def _marcar(estado, item, rede, status, agora, **extra):
    e = estado.setdefault("envios", {}).setdefault(chave(item["id"], rede), {"tentativas": 0})
    e.update(status=status, rede=rede, id=item["id"], publicar_em=item["publicar_em"],
             video_sha256=item.get("video_sha256"), atualizado_em=agora.isoformat(), **extra)
    return e


def registrar(estado: dict, item: dict, rede: str, agora: datetime, ok: bool,
              post_id: str | None = None, erro: str | None = None) -> tuple[dict, str | None]:
    """Registra uma tentativa. Retorna (envio, aviso_ou_None)."""
    e = estado.setdefault("envios", {}).setdefault(chave(item["id"], rede), {"tentativas": 0})
    e["tentativas"] = e.get("tentativas", 0) + 1
    if ok:
        _marcar(estado, item, rede, AGENDADO, agora, post_id=post_id, erro=None, proxima_tentativa=None)
        return e, None
    if e["tentativas"] >= MAX_TENTATIVAS:
        _marcar(estado, item, rede, FALHOU, agora, erro=erro, proxima_tentativa=None)
        return e, f"❌ {item['id']} ({rede}) falhou {e['tentativas']}x e parou. Último erro: {erro}"
    espera = ESPERAS_MIN[e["tentativas"] - 1]
    _marcar(estado, item, rede, FALHA, agora, erro=erro,
            proxima_tentativa=(agora + timedelta(minutes=espera)).isoformat())
    return e, None


def relatorio_diario(estado: dict, dia: str, fuso=timezone(timedelta(hours=-3))) -> str:
    """Resumo do dia (data AAAA-MM-DD no horário de Brasília)."""
    linhas = []
    for e in sorted(estado.get("envios", {}).values(), key=lambda e: e.get("publicar_em", "")):
        if ler_data(e["publicar_em"]).astimezone(fuso).date().isoformat() != dia:
            continue
        hora = ler_data(e["publicar_em"]).astimezone(fuso).strftime("%H:%M")
        icone = {"agendado": "✅", "publicado": "✅", "falha": "🔁", "falhou": "❌", "bloqueado": "⛔"}.get(e["status"], "•")
        extra = f" — {e['erro']}" if e.get("erro") else ""
        linhas.append(f"{icone} {hora} {e['rede']}: {e['id']} ({e['status']}, {e['tentativas']} tentativa(s)){extra}")
    return f"Relatório {dia}\n" + ("\n".join(linhas) if linhas else "Nada programado para hoje.")
