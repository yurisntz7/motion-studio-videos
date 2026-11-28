"""Mixagem em 3 grupos: voz (tratada), música (abaixa bastante sob a voz) e efeitos (abaixam pouco).
Master em -14 LUFS integrado com pico verdadeiro <= -1,5 dBTP. Mede o equilíbrio voz x fundo."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
VOZ = ('highpass=f=70,equalizer=f=180:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.0:g=2.0,deesser=i=0.35,'
       'acompressor=threshold=-20dB:ratio=3:attack=5:release=120:makeup=2')
def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)
def mixar(voz, musica, efeitos, saida, dur, pasta):
    pasta = Path(pasta)
    g = (f'[0:a]apad,atrim=0:{dur:.3f},{VOZ},aformat=channel_layouts=stereo,asplit=4[v][sc1][sc2][vst];'
         f'[1:a]apad,atrim=0:{dur:.3f},volume=-3dB[m];[2:a]apad,atrim=0:{dur:.3f},volume=1dB[e];'
         f'[m][sc1]sidechaincompress=threshold=0.015:ratio=6:attack=25:release=450:knee=4,asplit=2[md][mst];'
         f'[e][sc2]sidechaincompress=threshold=0.015:ratio=5:attack=8:release=300:knee=4,asplit=2[ed][est];'
         f'[v][md][ed]amix=inputs=3:normalize=0:duration=first,alimiter=limit=0.89:level=false,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[out]')
    ff('-i', str(voz), '-i', str(musica), '-i', str(efeitos), '-filter_complex', g, '-map', '[out]', '-c:a', 'pcm_s16le', str(saida),
       '-map', '[vst]', '-c:a', 'pcm_s16le', str(pasta / 'stem-voz.wav'), '-map', '[mst]', '-c:a', 'pcm_s16le', str(pasta / 'stem-musica.wav'),
       '-map', '[est]', '-c:a', 'pcm_s16le', str(pasta / 'stem-efeitos.wav'))
    return medir(pasta, saida)
def _pcm(c):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(c), '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768
def lufs(c):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(c), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)[-1]), float(re.findall(r'LRA:\s+(-?[\d.]+) LU', r.stderr)[-1])
def medir(pasta, mix):
    v, m, e = (_pcm(pasta / f'stem-{n}.wav') for n in ('voz', 'musica', 'efeitos'))
    n = min(len(v), len(m), len(e)); jan = 1600; k = n // jan
    rv, rm, re_ = (np.sqrt((x[:k * jan].reshape(k, jan) ** 2).mean(1)) + 1e-9 for x in (v, m, e))
    fala = rv > 10 ** (-30 / 20); fundo = np.sqrt(rm ** 2 + re_ ** 2)
    I, tp, lra = lufs(mix)
    return {'lufs': I, 'pico_verdadeiro_dbtp': tp, 'lra': lra,
            'voz_acima_musica_db': round(float(np.median(20 * np.log10(rv[fala] / rm[fala]))), 1),
            'voz_acima_fundo_db_mediana': round(float(np.median(20 * np.log10(rv[fala] / fundo[fala]))), 1),
            'voz_acima_fundo_db_p10': round(float(np.percentile(20 * np.log10(rv[fala] / fundo[fala]), 10)), 1)}
if __name__ == '__main__':
    voz, mus, efe, saida, dur = sys.argv[1:6]; print(json.dumps(mixar(voz, mus, efe, saida, float(dur), Path(saida).parent)))
