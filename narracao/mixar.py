"""Mixagem: tratamento da voz + música abaixando sozinha quando a voz fala (sidechain),
master em -14 LUFS (padrão de Reels/Shorts). Também mede o equilíbrio voz x música."""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

import numpy as np

VOZ_FX = ('highpass=f=70,'
          'equalizer=f=180:t=q:w=1.2:g=1.5,'          # corpo
          'equalizer=f=3200:t=q:w=1.0:g=2.0,'         # presença / clareza
          'deesser=i=0.35,'
          'acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2')


def ff(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)


def mixar(voz_wav, trilha, saida_mp3, dur, musica_db=-3.0, pasta=None):
    pasta = Path(pasta or Path(saida_mp3).parent)
    graf = (f'[0:a]apad,atrim=0:{dur:.3f},{VOZ_FX},aformat=channel_layouts=stereo,asplit=3[v][sc][vstem];'
            f'[1:a]apad,atrim=0:{dur:.3f},aformat=channel_layouts=stereo,volume={musica_db}dB[m];'
            f'[m][sc]sidechaincompress=threshold=0.015:ratio=10:attack=20:release=450:knee=4:makeup=1,asplit=2[md][mstem];'
            f'[v][md]amix=inputs=2:normalize=0:duration=first,'
            f'loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]')
    ff('-i', str(voz_wav), '-i', str(trilha), '-filter_complex', graf,
       '-map', '[out]', '-c:a', 'libmp3lame', '-b:a', '192k', str(saida_mp3),
       '-map', '[vstem]', '-c:a', 'pcm_s16le', str(pasta / 'stem-voz.wav'),
       '-map', '[mstem]', '-c:a', 'pcm_s16le', str(pasta / 'stem-musica.wav'))
    return medir(pasta / 'stem-voz.wav', pasta / 'stem-musica.wav', saida_mp3)


def _pcm(c):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(c), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768


def lufs(c):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(c), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)
    p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)
    return float(i[-1]), (float(p[-1]) if p else None)


def medir(voz, mus, mix):
    v, m = _pcm(voz), _pcm(mus)
    n = min(len(v), len(m)); v, m = v[:n], m[:n]
    jan = 1600  # 100 ms
    k = n // jan
    rv = np.sqrt((v[:k * jan].reshape(k, jan) ** 2).mean(1)) + 1e-9
    rm = np.sqrt((m[:k * jan].reshape(k, jan) ** 2).mean(1)) + 1e-9
    fala = rv > 10 ** (-30 / 20)   # trechos com fala clara (> -30 dBFS)
    dif = 20 * np.log10(rv[fala] / rm[fala])
    I, pico = lufs(mix)
    return {'lufs_mix': I, 'pico_dbtp': pico,
            'voz_acima_da_musica_db_mediana': round(float(np.median(dif)), 1),
            'voz_acima_da_musica_db_p10': round(float(np.percentile(dif, 10)), 1),
            'musica_na_fala_db': round(float(20 * np.log10(np.median(rm[fala]))), 1),
            'musica_nas_pausas_db': round(float(20 * np.log10(np.median(rm[~fala]))), 1) if (~fala).any() else None}
