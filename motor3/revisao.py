"""Ciclo "quem faz / quem revisa" pelo GitHub (branch revisao).

  python motor3/revisao.py publicar ETAPA_DIR --episodio h04 --etapa 1
  python motor3/revisao.py pacote VIDEO.mp4 EVENTOS.json TEMPOS.json AUDITORIA.json CHECKLIST.md --saida DIR

- `pacote` monta o que a outra IA precisa para revisar de verdade sem "assistir": folha de contato (1 quadro a cada
  0,5 s), quadros dos momentos críticos em tamanho grande, transcrição com tempos, medições do auditor e o checklist.
- `publicar` coloca a etapa em revisao/<episodio>/etapa-N, APAGA as etapas anteriores da pasta (continuam no
  histórico do Git) e imprime os links para colar no ChatGPT.
"""
import argparse
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[1]
REPO = "yurisntz7/motion-studio-videos"


def sh(*a, cwd=None):
    r = subprocess.run([str(x) for x in a], cwd=cwd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"falhou: {' '.join(map(str, a))}\n{r.stderr[-800:]}")
    return r.stdout.strip()


def pacote(video, html, tempos, auditoria, checklist, saida):
    saida = Path(saida); (saida / "quadros").mkdir(parents=True, exist_ok=True)
    dur = float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video))
    # folha de contato: 1 quadro a cada 0,5 s, em várias imagens de 6x5
    tmp = Path(tempfile.mkdtemp())
    sh("ffmpeg", "-v", "error", "-i", video, "-vf", "fps=2,scale=216:384", str(tmp / "q%04d.jpg"))
    qs = sorted(tmp.glob("q*.jpg"))
    from PIL import Image, ImageDraw
    por = 30
    for n in range(0, len(qs), por):
        folha = Image.new("RGB", (216 * 6, 384 * 5), "black"); d = ImageDraw.Draw(folha)
        for i, q in enumerate(qs[n:n + por]):
            x, y = (i % 6) * 216, (i // 6) * 384
            folha.paste(Image.open(q), (x, y)); d.rectangle([x, y, x + 64, y + 18], fill="black")
            d.text((x + 3, y + 3), f"{(n + i) / 2:5.1f}s", fill="white")
        folha.save(saida / f"folha_contato_{n // por + 1:02d}.jpg", quality=82)
    shutil.rmtree(tmp, ignore_errors=True)
    # momentos críticos: 0,3 s / 1,5 s / 3 s (gancho) + começo de cada plano
    T = json.loads(Path(tempos).read_text(encoding="utf-8"))
    momentos = [.3, 1.5, 3.0]
    try:  # `html` aqui é o eventos.json do episódio (tem os planos)
        momentos += [p["a"] + .4 for p in json.loads(Path(html).read_text())["planos"]]
    except (OSError, KeyError, ValueError):
        pass
    for t in sorted(set(round(m, 1) for m in momentos if m < dur)):
        sh("ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", video, "-frames:v", "1", "-vf", "scale=540:960",
           str(saida / "quadros" / f"t{t:06.1f}.jpg"))
    # transcrição com tempos
    linhas = [f"| {l['ini']:.1f}–{l['fim']:.1f} s | {l.get('personagem', 'narrador')} | {l['texto']} |" for l in T["linhas"]]
    (saida / "TRANSCRICAO.md").write_text("# Narração com tempos\n\n| tempo | quem | fala |\n|---|---|---|\n" + "\n".join(linhas) + "\n", encoding="utf-8")
    shutil.copy2(checklist, saida / "CHECKLIST.md")
    if auditoria and Path(auditoria).exists():
        shutil.copy2(auditoria, saida / "AUDITORIA.json")
    shutil.copy2(video, saida / Path(video).name)
    print("pacote pronto:", saida, f"({len(qs)} quadros na folha de contato)")


PROMPT = """Você é o REVISOR de um vídeo curto (Reels/Shorts, 1080x1920, 60 FPS) feito pelo Claude. Você não faz o vídeo: você aponta tudo o que precisa ser corrigido.

Leia, nesta ordem (todos os links são públicos):
1. CHECKLIST.md — o que o Claude diz que fez e como conferiu: {base}/CHECKLIST.md
2. TRANSCRICAO.md — a narração com tempos: {base}/TRANSCRICAO.md
3. As folhas de contato (um quadro a cada 0,5 s, com o tempo no canto): {folhas}
4. Os quadros grandes dos momentos críticos estão em {pasta}/quadros
5. AUDITORIA.json — medições técnicas automáticas: {base}/AUDITORIA.json
O vídeo está em {base}/{video} (se você não conseguir assistir, revise pelas imagens e diga isso).

IMPORTANTE SOBRE A DEVOLUÇÃO: não tente gravar nada no GitHub (o seu acesso é só de leitura e isso vai dar erro 403).
Escreva o CORRECOES.md completo aqui mesmo na conversa, dentro de um único bloco de texto, para o usuário copiar e colar para o Claude.

Responda SÓ com um arquivo CORRECOES.md neste formato:
# Correções — etapa {etapa}
## Veredito: APROVADO ou REPROVADO
## Erros (do mais grave ao menos grave)
- [tempo ou cena] o problema → o que fazer
## Itens do checklist que você não conseguiu confirmar
## O que está bom (para não estragar)
Seja específico e honesto. Não aprove se houver erro visível de animação, corte, legenda ou fato errado.
"""


def publicar(etapa_dir, episodio, etapa):
    etapa_dir = Path(etapa_dir).resolve()
    wt = Path(tempfile.mkdtemp(prefix="revisao-"))
    existe = subprocess.run(["git", "ls-remote", "--exit-code", "--heads", "origin", "revisao"], cwd=RAIZ, capture_output=True).returncode == 0
    if existe:
        sh("git", "fetch", "-q", "origin", "revisao", cwd=RAIZ)
        sh("git", "worktree", "add", "-q", "-B", "revisao", wt, "origin/revisao", cwd=RAIZ)
    else:
        sh("git", "worktree", "add", "-q", "--detach", wt, cwd=RAIZ)
        sh("git", "checkout", "-q", "--orphan", "revisao", cwd=wt)
        sh("git", "rm", "-rq", "--cached", ".", cwd=wt)
        for x in wt.iterdir():
            if x.name != ".git":
                shutil.rmtree(x) if x.is_dir() else x.unlink()
    try:
        ep = wt / episodio
        if ep.exists():
            for velho in ep.glob("etapa-*"):
                sh("git", "rm", "-rq", "--ignore-unmatch", velho.relative_to(wt), cwd=wt)
                shutil.rmtree(velho, ignore_errors=True)
        destino = ep / f"etapa-{etapa}"
        shutil.copytree(etapa_dir, destino)
        video = next((p.name for p in destino.glob("*.mp4")), "")
        base = f"https://raw.githubusercontent.com/{REPO}/revisao/{episodio}/etapa-{etapa}"
        pasta = f"https://github.com/{REPO}/tree/revisao/{episodio}/etapa-{etapa}"
        folhas = " ".join(f"{base}/{p.name}" for p in sorted(destino.glob("folha_contato_*.jpg")))
        if (destino / "PEDIDO_AO_REVISOR.md").exists():
            pass  # a etapa já trouxe o próprio pedido
        else:
            (destino / "PEDIDO_AO_REVISOR.md").write_text(PROMPT.format(base=base, pasta=pasta, folhas=folhas, video=video, etapa=etapa), encoding="utf-8")
        (wt / "README.md").write_text("# Revisão\n\nSó a etapa atual de cada episódio fica aqui; as anteriores são apagadas da pasta "
                                      "(continuam no histórico do Git).\n", encoding="utf-8")
        sh("git", "add", "-A", cwd=wt)
        sh("git", "-c", "user.name=Claude", "-c", "user.email=noreply@anthropic.com", "commit", "-q", "-m",
           f"Revisão {episodio}: etapa {etapa} (etapas anteriores removidas da pasta)", cwd=wt)
        sh("git", "push", "-q", "origin", "HEAD:refs/heads/revisao", cwd=wt)
        print("PASTA:", pasta)
        print("PEDIDO:", f"{base}/PEDIDO_AO_REVISOR.md")
    finally:
        subprocess.run(["git", "worktree", "remove", "--force", str(wt)], cwd=RAIZ, capture_output=True)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p1 = sub.add_parser("pacote"); [p1.add_argument(x) for x in ("video", "html", "tempos", "auditoria", "checklist")]; p1.add_argument("--saida", required=True)
    p2 = sub.add_parser("publicar"); p2.add_argument("etapa_dir"); p2.add_argument("--episodio", required=True); p2.add_argument("--etapa", type=int, required=True)
    a = ap.parse_args()
    if a.cmd == "pacote":
        pacote(a.video, a.html, a.tempos, a.auditoria, a.checklist, a.saida)
    else:
        publicar(a.etapa_dir, a.episodio, a.etapa)
