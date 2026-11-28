"""Publicador do Motion Studio IA: lê a fila no GitHub e agenda no Postiz.

Roda dentro de um contêiner python:3.12-alpine (sem pip, só biblioteca padrão).
A cada INTERVALO_MIN minutos:
  1. baixa a fila pública (FILA_URL, publicacao/fila.json no GitHub);
  2. usa regras.decidir() para saber o que enviar (sem duplicar, em ordem);
  3. envia o MP4 ao Postiz (upload) e agenda o post de cada rede;
  4. registra o resultado, tenta de novo se falhar e manda alertas;
  5. uma vez por dia manda o relatório; opcionalmente grava
     publicacao/resultados.json no GitHub para os setores do Claude lerem.

Uso:
  python publicador.py               # laço infinito
  python publicador.py --uma-vez     # uma rodada e sai
  python publicador.py --simular     # mostra o que faria, sem enviar nada
"""
from __future__ import annotations

import base64
import json
import os
import sys
import tempfile
import time
import traceback
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

import regras

BRT = timezone(timedelta(hours=-3))
ENV = os.environ.get


def cfg():
    return {
        "fila_url": ENV("FILA_URL", "https://raw.githubusercontent.com/yurisntz7/motion-studio-videos/main/publicacao/fila.json"),
        "postiz": ENV("POSTIZ_API", "http://postiz:5000/api/public/v1").rstrip("/"),
        "chave": ENV("POSTIZ_API_KEY", ""),
        "integ": {"instagram": ENV("POSTIZ_INSTAGRAM_ID", ""), "youtube": ENV("POSTIZ_YOUTUBE_ID", "")},
        "ig_tipo": ENV("INSTAGRAM_TIPO", "instagram-standalone"),
        "yt_visib": ENV("YOUTUBE_VISIBILIDADE", "public"),
        "estado": Path(ENV("ESTADO_ARQUIVO", "/data/estado-publicador.json")),
        "alerta": ENV("ALERTA_URL", ""),
        "relatorio_hora": int(ENV("RELATORIO_HORA", "21")),
        "intervalo": int(ENV("INTERVALO_MIN", "10")),
        "gh_token": ENV("GITHUB_TOKEN", ""),
        "gh_repo": ENV("GITHUB_REPO", "yurisntz7/motion-studio-videos"),
        "gh_branch": ENV("GITHUB_BRANCH", "main"),
    }


# ---------- HTTP ----------
def http(metodo, url, dados=None, cab=None, timeout=120):
    req = urllib.request.Request(url, data=dados, method=metodo, headers=cab or {})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


def json_req(metodo, url, corpo=None, cab=None):
    cab = dict(cab or {})
    dados = None
    if corpo is not None:
        dados = json.dumps(corpo).encode()
        cab["Content-Type"] = "application/json"
    st, b = http(metodo, url, dados, cab)
    try:
        return st, json.loads(b or b"null")
    except ValueError:
        return st, b.decode(errors="replace")[:500]


# ---------- Postiz ----------
class Postiz:
    def __init__(self, c):
        self.base, self.cab = c["postiz"], {"Authorization": c["chave"]}

    def upload(self, caminho: Path) -> dict:
        borda = uuid.uuid4().hex
        corpo = (f"--{borda}\r\nContent-Disposition: form-data; name=\"file\"; filename=\"{caminho.name}\"\r\n"
                 "Content-Type: video/mp4\r\n\r\n").encode() + caminho.read_bytes() + f"\r\n--{borda}--\r\n".encode()
        st, b = http("POST", f"{self.base}/upload", corpo,
                     {**self.cab, "Content-Type": f"multipart/form-data; boundary={borda}"}, timeout=600)
        if st >= 300:
            raise RuntimeError(f"upload {st}: {b[:300]!r}")
        d = json.loads(b)
        return {"id": d["id"], "path": d["path"]}

    def agendar(self, corpo: dict) -> list:
        st, d = json_req("POST", f"{self.base}/posts", corpo, self.cab)
        if st >= 300:
            raise RuntimeError(f"posts {st}: {str(d)[:300]}")
        return d


def corpo_post(c, item, rede, midia, agora):
    quando = regras.ler_data(item["publicar_em"])
    if rede == "instagram":
        settings = {"__type": c["ig_tipo"], "post_type": "post", "is_trial_reel": False, "collaborators": []}
        texto = item["legenda"]
    else:
        tags = [w.lstrip("#") for w in item["legenda"].split() if w.startswith("#")][:10]
        settings = {"__type": "youtube", "title": (item.get("titulo_youtube") or item["titulo"])[:100],
                    "type": c["yt_visib"], "selfDeclaredMadeForKids": "no",
                    "tags": [{"value": t, "label": t} for t in tags]}
        texto = item.get("descricao_youtube") or item["legenda"]
    agora_mesmo = quando <= agora
    return {
        "type": "now" if agora_mesmo else "schedule",
        "date": quando.strftime("%Y-%m-%dT%H:%M:%S.000Z"),
        "shortLink": False, "tags": [],
        "posts": [{"integration": {"id": c["integ"][rede]},
                   "value": [{"content": texto, "image": [midia]}],
                   "settings": settings}],
    }


# ---------- estado ----------
def carregar(p: Path) -> dict:
    try:
        return json.loads(p.read_text())
    except FileNotFoundError:
        return {"envios": {}, "midias": {}}


def salvar(p: Path, estado: dict):
    p.parent.mkdir(parents=True, exist_ok=True)
    tmp = p.with_suffix(".tmp")
    tmp.write_text(json.dumps(estado, ensure_ascii=False, indent=2))
    tmp.replace(p)


def alertar(c, texto, simular=False):
    print("ALERTA:", texto, flush=True)
    if c["alerta"] and not simular:
        try:
            http("POST", c["alerta"], texto.encode(), {"Title": "Motion Studio IA"}, timeout=20)
        except Exception as e:  # alerta nunca derruba o publicador
            print("falha ao alertar:", e, flush=True)


def gravar_github(c, estado):
    if not c["gh_token"]:
        return
    url = f"https://api.github.com/repos/{c['gh_repo']}/contents/publicacao/resultados.json"
    cab = {"Authorization": f"Bearer {c['gh_token']}", "Accept": "application/vnd.github+json"}
    st, atual = json_req("GET", f"{url}?ref={c['gh_branch']}", cab=cab)
    conteudo = json.dumps({"atualizado_em": datetime.now(BRT).isoformat(), "envios": estado["envios"]},
                          ensure_ascii=False, indent=2)
    if st == 200 and base64.b64decode(atual.get("content", "")).decode() == conteudo:
        return
    corpo = {"message": "publicador: resultados", "branch": c["gh_branch"],
             "content": base64.b64encode(conteudo.encode()).decode()}
    if st == 200:
        corpo["sha"] = atual["sha"]
    st, d = json_req("PUT", url, corpo, cab)
    if st >= 300:
        print("GitHub resultados.json:", st, str(d)[:200], flush=True)


# ---------- rodada ----------
def rodada(c, simular=False, agora=None, postiz=None, baixar=None):
    agora = agora or datetime.now(timezone.utc)
    estado = carregar(c["estado"])
    st, fila = json_req("GET", c["fila_url"] + f"?t={int(time.time())}")
    if st != 200 or not isinstance(fila, dict):
        alertar(c, f"Não consegui ler a fila ({st}).", simular)
        return estado
    itens = fila.get("itens", [])
    enviar, avisos = regras.decidir(itens, estado, agora)
    for a in avisos:
        alertar(c, a, simular)
    postiz = postiz or Postiz(c)
    baixar = baixar or baixar_video
    for item, rede in enviar:
        if not c["integ"].get(rede):
            print(f"sem integração configurada para {rede}; pulando", flush=True)
            continue
        if simular:
            print(f"[simular] enviaria {item['id']} -> {rede} em {item['publicar_em']}", flush=True)
            continue
        try:
            midia = estado.setdefault("midias", {}).get(item["id"])
            if not midia:
                with tempfile.TemporaryDirectory() as d:
                    arq = baixar(item["video_url"], Path(d) / f"{item['id']}.mp4", item.get("video_sha256"))
                    midia = postiz.upload(arq)
                estado["midias"][item["id"]] = midia
                salvar(c["estado"], estado)
            resp = postiz.agendar(corpo_post(c, item, rede, midia, agora))
            post_id = (resp[0] or {}).get("postId") if isinstance(resp, list) and resp else None
            _, aviso = regras.registrar(estado, item, rede, agora, True, post_id=post_id)
            print(f"agendado {item['id']} -> {rede} ({post_id})", flush=True)
        except Exception as e:
            _, aviso = regras.registrar(estado, item, rede, agora, False, erro=str(e)[:300])
            print(f"falha {item['id']} -> {rede}: {e}", flush=True)
        salvar(c["estado"], estado)  # grava a cada envio: se cair, não duplica
        if aviso:
            alertar(c, aviso)
    # relatório diário
    hoje = agora.astimezone(BRT)
    if hoje.hour >= c["relatorio_hora"] and estado.get("ultimo_relatorio") != hoje.date().isoformat():
        alertar(c, regras.relatorio_diario(estado, hoje.date().isoformat()), simular)
        if not simular:
            estado["ultimo_relatorio"] = hoje.date().isoformat()
    if not simular:
        salvar(c["estado"], estado)
        try:
            gravar_github(c, estado)
        except Exception as e:
            print("GitHub:", e, flush=True)
    return estado


def baixar_video(url, destino: Path, sha=None) -> Path:
    import hashlib
    st, b = http("GET", url, timeout=600)
    if st != 200:
        raise RuntimeError(f"download do vídeo {st}")
    if sha and hashlib.sha256(b).hexdigest() != sha:
        raise RuntimeError("sha256 do vídeo não confere (arquivo errado ou incompleto)")
    destino.write_bytes(b)
    return destino


def main():
    c = cfg()
    simular = "--simular" in sys.argv
    if not c["chave"] and not simular:
        sys.exit("POSTIZ_API_KEY vazio: gere a chave em Postiz > Configurações > Developers.")
    while True:
        try:
            rodada(c, simular)
        except Exception:
            traceback.print_exc()
            alertar(c, "Publicador: erro inesperado na rodada (veja os logs).", simular)
        if "--uma-vez" in sys.argv or simular:
            break
        time.sleep(c["intervalo"] * 60)


if __name__ == "__main__":
    main()
