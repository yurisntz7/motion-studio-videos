"""Monta as amostras geradas no Actions (mesmas pausas, mesma normalização) e dá uma nota de naturalidade
UTMOS22 (preditor automático de MOS, pesos no GitHub: tarepan/SpeechMOS). A nota é um SINAL a mais, não decide
sozinha: o modelo foi treinado sobretudo com inglês."""
import glob, json, os, subprocess, sys
import numpy as np, soundfile as sf, torch, torchaudio

AQUI = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(AQUI, 'roteiro_amostra.json'), encoding='utf-8'))
CAND = os.path.join(AQUI, 'candidatos')


def montar(pasta, nome):
    partes = []
    for L in R['linhas']:
        f = os.path.join(pasta, L['id'] + '.wav')
        if not os.path.exists(f):
            return False
        w, sr = sf.read(f, dtype='float32')
        if w.ndim > 1: w = w.mean(1)
        w = torchaudio.functional.resample(torch.from_numpy(w), sr, 48000).numpy()
        e = np.abs(w) > .01 * np.abs(w).max(); i = np.argmax(e); j = len(w) - np.argmax(e[::-1])
        w = w[max(0, i - 960):j + 2400]; w = w / max(1e-6, np.abs(w).max()) * .7
        partes += [w, np.zeros(int(48000 * (L['pausa_depois'] + .15)), np.float32)]
    tmp = f'/tmp/{nome}.wav'
    sf.write(tmp, np.concatenate([np.zeros(9600, np.float32)] + partes), 48000)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000',
                    '-b:a', '192k', os.path.join(CAND, nome + '.mp3')], check=True)
    return True


n = 10
for pasta in sorted(glob.glob(os.path.join(AQUI, 'saida_torch', '*', '*'))):
    if os.path.isdir(pasta) and montar(pasta, f'{n:02d}-' + os.path.basename(pasta)):
        print('montado', os.path.basename(pasta)); n += 1

pred = torch.hub.load('tarepan/SpeechMOS:v1.2.0', 'utmos22_strong', trust_repo=True)
notas = {}
for f in sorted(glob.glob(os.path.join(CAND, '*.mp3'))):
    w, sr = torchaudio.load(f)
    w = torchaudio.functional.resample(w.mean(0), sr, 16000)
    janelas = [w[i:i + 16000 * 6] for i in range(0, max(1, len(w) - 16000 * 3), 16000 * 3)]
    janelas = [j for j in janelas if len(j) > 16000 * 2 and j.abs().max() > .02]
    with torch.no_grad():
        vals = [float(pred(j[None], 16000)) for j in janelas]
    notas[os.path.basename(f)[:-4]] = {'utmos': round(float(np.mean(vals)), 3), 'min': round(min(vals), 3), 'janelas': len(vals)}
    print(os.path.basename(f), notas[os.path.basename(f)[:-4]], flush=True)
json.dump(notas, open(os.path.join(CAND, 'notas_utmos.json'), 'w'), indent=1, ensure_ascii=False)
