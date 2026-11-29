"""Narração em inglês (marca internacional) — reaproveita narrar.narrar() com o Kokoro em en-us e o Whisper em 'en'.
uso: python -m narracao.narrar_en episodios/<id>/narracao.json --saida saida/<id>/voz [--verificar]
O narracao.json traz "voz" (ex.: am_michael). Mesmo formato de saída do narrar.py (narracao.wav + tempos.json)."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

from narracao import narrar as N
from narracao.kokoro_pt import KokoroPT


class KokoroEN(KokoroPT):
    """Mesmo modelo Kokoro-82M; só troca a fonetização para inglês americano e desliga o léxico PT."""
    def __init__(s, m):
        super().__init__(m); s.lexico = {}

    def _espeak(s, linhas):
        r = subprocess.run([s.espeak, '-v', 'en-us', '-q', '--ipa', '--tie=^', '-b', '1'], input='\n'.join(linhas) + '\n',
                           capture_output=True, text=True, env={**os.environ, 'ESPEAK_DATA_PATH': s.dados}, check=True)
        return [x.strip() for x in r.stdout.splitlines()]


def verificador_en(modelos):
    from narracao.avaliar.asr_whisper import Whisper, wer
    m = Path(modelos); w = Whisper(m / 'sherpa-onnx-whisper-small', filtros_npz=m / 'mel_filters.npz')

    def ouvir(audio48k, texto):
        a = resample_poly(audio48k.astype(np.float32), 1, 3).astype(np.float32)
        a = np.concatenate([np.zeros(3200, np.float32), a, np.zeros(3200, np.float32)])
        hip = w.transcrever(a, idioma='en'); return wer(texto, hip), hip
    return ouvir


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('roteiro'); ap.add_argument('--saida', required=True)
    ap.add_argument('--modelos', default=str(N.AQUI / 'modelos')); ap.add_argument('--verificar', action='store_true')
    a = ap.parse_args(); rot = json.loads(Path(a.roteiro).read_text())
    voz = rot.get('voz', 'am_michael'); narr = rot.get('personagem_narrador', 'narrador')
    N.personagens = lambda: {narr: {'voz': voz, 'velocidade': rot.get('velocidade', 1.0), 'tom': 0.0}}
    audio, tempos = N.narrar(rot, KokoroEN(a.modelos), verificar=verificador_en(a.modelos) if a.verificar else None)
    out = Path(a.saida); out.mkdir(parents=True, exist_ok=True)
    N.salvar_wav(out / 'narracao.wav', audio)
    (out / 'tempos.json').write_text(json.dumps(tempos, ensure_ascii=False, indent=1)); print('ok', tempos['duracao'], 's')


if __name__ == '__main__':
    main()
