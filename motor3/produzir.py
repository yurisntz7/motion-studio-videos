"""Produção completa de um episódio no Motor Cinematográfico V3 (um comando):

  roteiro (narracao.json) -> narração Kokoro verificada pelo Whisper -> HTML do episódio com os tempos
  reais -> eventos de som -> sonoplastia + trilha -> mixagem -14 LUFS -> render 1080x1920 60 FPS
  -> auditoria técnica. Se a auditoria reprovar, NÃO vai para a fila.

uso:
  python motor3/produzir.py episodios/h02-v3 --saida saida/h02-v3
  python motor3/produzir.py episodios/h02-v3 --saida saida/h02-v3 --pular-voz   # reaproveita a narração
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
import time
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
PY = sys.executable


def rodar(*a, **k):
    print('  $', ' '.join(str(x) for x in a)[:160], flush=True)
    subprocess.run([str(x) for x in a], check=True, cwd=RAIZ, **k)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episodio'); ap.add_argument('--saida', required=True)
    ap.add_argument('--pular-voz', action='store_true'); ap.add_argument('--sem-render', action='store_true')
    ap.add_argument('--workers', type=int, default=2); ap.add_argument('--formato', default='jpeg'); ap.add_argument('--crf', type=int, default=20)
    a = ap.parse_args()
    ep, out = (RAIZ / a.episodio).resolve(), Path(a.saida).resolve(); out.mkdir(parents=True, exist_ok=True)
    js = next(ep.glob('*.js')); t0 = time.time(); etapas = {}
    if not a.pular_voz:
        print('1/6 narração (Kokoro + verificação Whisper)'); rodar(PY, '-m', 'narracao.narrar', ep / 'narracao.json', '--saida', out / 'voz', '--verificar')
    etapas['voz'] = round(time.time() - t0, 1)
    print('2/6 montagem do episódio'); rodar(PY, 'motor3/montar.py', js, out / 'voz' / 'tempos.json', out / 'episodio.html')
    print('3/6 eventos de som'); rodar(PY, 'motor3/exportar.py', out / 'episodio.html', out / 'eventos.json')
    dur = json.loads((out / 'eventos.json').read_text())['duracao']
    print('4/6 sonoplastia e trilha'); rodar(PY, 'audio3/sonoplastia.py', out / 'eventos.json', out / 'audio')
    print('5/6 mixagem'); rodar(PY, 'audio3/mixar3.py', out / 'voz' / 'narracao.wav', out / 'audio' / 'musica.wav', out / 'audio' / 'efeitos.wav', out / 'audio' / 'mix.wav', dur)
    etapas['audio'] = round(time.time() - t0, 1)
    if a.sem_render: return
    nome = ep.name + '.mp4'
    print('6/6 render 1080x1920 60 FPS + auditoria')
    rodar(PY, 'motor/render.py', '--html', out / 'episodio.html', '--audio', out / 'audio' / 'mix.wav', '--out', out / nome, '--fps', 60, '--workers', a.workers, '--format', a.formato, '--crf', a.crf)
    etapas['render'] = round(time.time() - t0, 1)
    rodar(PY, 'auditor/auditar.py', out / nome, out / 'episodio.html', out / 'voz' / 'tempos.json', out / 'eventos.json', '--saida', out / 'auditoria')
    etapas['total'] = round(time.time() - t0, 1)
    aud = json.loads((out / 'auditoria' / 'auditoria.json').read_text())
    (out / 'producao.json').write_text(json.dumps({'etapas_s': etapas, 'resultado': aud['resultado_final']}, ensure_ascii=False, indent=1))
    print('resultado:', aud['resultado_final'])
    sys.exit(0 if aud['resultado_tecnico'] == 'APROVADO' else 2)


if __name__ == '__main__':
    main()
