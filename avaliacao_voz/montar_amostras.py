"""Gera e monta as amostras locais (Kokoro, Piper, Supertonic 3) e monta também as falas vindas do Actions.
Todas com o mesmo roteiro, as mesmas pausas e a mesma cadeia de áudio (48 kHz, -16 LUFS, sem música)."""
import json, os, sys, subprocess, glob
import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from math import gcd

AQUI = os.path.dirname(os.path.abspath(__file__))
V3 = sys.argv[1]; OUT = sys.argv[2]; MOD = sys.argv[3]
sys.path.insert(0, V3); sys.path.insert(0, AQUI)
R = json.load(open(os.path.join(AQUI, 'roteiro_amostra.json'), encoding='utf-8'))
VEL = {'suspense': .92, 'grave': .9, 'surpresa': 1.1, 'tensao': 1.05, 'intimo': .97}
os.makedirs(OUT, exist_ok=True)

def a48(w, sr):
    w = np.asarray(w, np.float32).reshape(-1)
    if sr != 48000:
        g = gcd(48000, sr); w = resample_poly(w, 48000 // g, sr // g).astype(np.float32)
    # apara silêncio das pontas (mesma regra para todos)
    e = np.abs(w) > 0.01 * max(1e-6, np.abs(w).max())
    i = np.argmax(e); j = len(w) - np.argmax(e[::-1])
    return w[max(0, i - 960):min(len(w), j + 2400)]

def montar(nome, falas):
    partes = []
    for L in R['linhas']:
        w = falas[L['id']]
        w = w / max(1e-6, np.abs(w).max()) * .7
        partes += [w, np.zeros(int(48000 * (L['pausa_depois'] + .15)), np.float32)]
    w = np.concatenate([np.zeros(9600, np.float32)] + partes)
    tmp = os.path.join(OUT, nome + '.raw.wav'); wavfile.write(tmp, 48000, w)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
                    '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(OUT, nome + '.mp3')], check=True)
    os.replace(tmp, os.path.join(OUT, nome + '.wav'))
    print(nome, f'{len(w)/48000:.1f}s', flush=True)

def gerar(nome, fn):
    falas = {}
    for L in R['linhas']:
        w, sr = fn(L)
        falas[L['id']] = a48(w, sr)
    montar(nome, falas)

if __name__ == '__main__':
    so = sys.argv[4].split(',') if len(sys.argv) > 4 else None
    M = MOD
    C = {}
    from narracao.kokoro_pt import KokoroPT
    from narracao.avaliar.piper_pt import PiperPT
    from supertonic_pt import Supertonic
    K = [None]
    def kok(narr, davi):
        def f(L):
            K[0] = K[0] or KokoroPT(os.path.join(M, 'v11'))
            v = narr if L['quem'] == 'narrador' else davi
            return K[0].sintetizar(L['texto'], v, VEL[L['emocao']]).audio, 24000
        return f
    esp = os.path.join(V3, 'narracao/bin/espeak-ng'); dados = os.path.join(V3, 'narracao/bin/espeak-ng-data')
    P = {}
    def pip(narr, davi):
        def f(L):
            n = narr if L['quem'] == 'narrador' else davi
            P.setdefault(n, PiperPT(os.path.join(M, f'vits-piper-pt_BR-{n}-medium', f'pt_BR-{n}-medium.onnx'), esp, dados))
            return P[n].sintetizar(L['texto'], 1 / VEL[L['emocao']] if False else VEL[L['emocao']]), P[n].sr
        return f
    S = [None]
    def sup(narr, davi, passos=10):
        def f(L):
            S[0] = S[0] or Supertonic(os.path.join(M, 'sherpa-onnx-supertonic-3-tts-int8-2026-05-11'))
            return S[0].falar(L['texto'], voz=narr if L['quem'] == 'narrador' else davi, passos=passos,
                              velocidade=VEL[L['emocao']], semente=1)
        return f
    C = {
        '01-kokoro-atual': kok('pm_alex', {'pm_alex': .6, 'pm_santa': .4}),
        '02-kokoro-santa': kok('pm_santa', 'pm_alex'),
        '03-piper-faber': pip('faber', 'cadu'),
        '04-piper-jeff': pip('jeff', 'cadu'),
        '05-supertonic-m2': sup(6, 8),
        '06-supertonic-m5': sup(9, 7),
        '07-supertonic-m1': sup(5, 8),
        '08-supertonic-m4': sup(8, 7),
    }
    for nome, fn in C.items():
        if so and nome not in so: continue
        gerar(nome, fn)
