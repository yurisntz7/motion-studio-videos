"""Compara as alternativas de voz no roteiro completo de um episódio.

Mede, para cada candidato: tempo de geração (RTF), inteligibilidade (Whisper ->
WER/CER contra o texto), ritmo (palavras/s), pico e loudness. Salva um MP3 de
cada candidato para ouvir.

uso: python -m narracao.avaliar.comparar --roteiro episodio.json --saida pasta
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import time
import wave
from pathlib import Path

import numpy as np

from narracao.avaliar.asr_whisper import Whisper, carregar_audio, cer, wer
from narracao.avaliar.piper_pt import PiperPT
from narracao.kokoro_pt import KokoroPT


def salvar_wav(caminho, audio, sr):
    pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(caminho), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())


def loudness(caminho) -> float:
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(caminho), '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True, text=True)
    m = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    return float(m[-1]) if m else float('nan')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--roteiro', required=True)
    ap.add_argument('--saida', required=True)
    ap.add_argument('--modelos', required=True)
    ap.add_argument('--whisper', required=True)
    ap.add_argument('--mel', required=True)
    ap.add_argument('--referencia', help='áudio da narração atual (ElevenLabs) para comparar')
    ap.add_argument('--so', help='rodar só estes candidatos (vírgulas)')
    a = ap.parse_args()
    out = Path(a.saida); out.mkdir(parents=True, exist_ok=True)
    linhas = [l['texto'] for l in json.loads(Path(a.roteiro).read_text())['linhas']]
    texto = ' '.join(linhas)
    M = Path(a.modelos)
    esp, dados = os.environ['ESPEAK_NG'], os.environ['ESPEAK_DATA_PATH']

    kok = {}
    def kokoro(voz, int8=False):
        k = kok.setdefault(int8, KokoroPT(M / 'v11', int8=int8))
        return lambda t: (k.sintetizar(t, voz).audio, 24000)
    def piper(nome):
        p = PiperPT(M / f'vits-piper-pt_BR-{nome}-medium' / f'pt_BR-{nome}-medium.onnx', esp, dados)
        return lambda t: (p.sintetizar(t), p.sr)
    cands = {
        'kokoro-pm_alex': lambda: kokoro('pm_alex'),
        'kokoro-pm_santa': lambda: kokoro('pm_santa'),
        'kokoro-pf_dora': lambda: kokoro('pf_dora'),
        'kokoro-pm_alex-int8': lambda: kokoro('pm_alex', True),
        'piper-faber': lambda: piper('faber'),
        'piper-cadu': lambda: piper('cadu'),
        'piper-jeff': lambda: piper('jeff'),
    }
    if a.so:
        cands = {k: v for k, v in cands.items() if k in a.so.split(',')}
    asr = Whisper(a.whisper, filtros_npz=a.mel)
    res = {}
    for nome, fab in cands.items():
        f = fab()
        partes, sr, t_ger, hips = [], None, 0.0, []
        for ln in linhas:
            t0 = time.time(); au, sr = f(ln); t_ger += time.time() - t0
            partes.append(au)
            hips.append(asr.transcrever(np.interp(np.arange(0, len(au) / sr, 1 / 16000), np.arange(len(au)) / sr, au).astype(np.float32)))
        gap = np.zeros(int(sr * .35), np.float32)
        tudo = np.concatenate([x for p in partes for x in (p, gap)])
        wav = out / f'{nome}.wav'; salvar_wav(wav, tudo, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-b:a', '128k', str(out / f'{nome}.mp3')], check=True)
        dur = len(tudo) / sr
        hip = ' '.join(hips)
        res[nome] = {'wer': round(wer(texto, hip), 4), 'cer': round(cer(texto, hip), 4),
                     'rtf': round(t_ger / sum(len(p) / sr for p in partes), 3), 'duracao_s': round(dur, 1),
                     'palavras_por_s': round(len(texto.split()) / sum(len(p) / sr for p in partes), 2),
                     'pico': round(float(np.abs(tudo).max()), 3), 'lufs': loudness(wav),
                     'erros_por_linha': [{'ref': r, 'asr': h, 'wer': round(wer(r, h), 2)} for r, h in zip(linhas, hips) if wer(r, h) > 0]}
        print(nome, {k: v for k, v in res[nome].items() if k != 'erros_por_linha'}, flush=True)
    if a.referencia:
        au = carregar_audio(a.referencia)
        hip = asr.transcrever(au)
        res['referencia-elevenlabs'] = {'wer': round(wer(texto, hip), 4), 'cer': round(cer(texto, hip), 4),
                                        'duracao_s': round(len(au) / 16000, 1), 'lufs': loudness(a.referencia), 'asr': hip}
        print('referencia', res['referencia-elevenlabs']['wer'], res['referencia-elevenlabs']['cer'], flush=True)
    (out / 'resultado.json').write_text(json.dumps(res, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
