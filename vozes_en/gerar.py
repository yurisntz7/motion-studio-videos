"""Amostras de voz em inglês (Kokoro-82M, Apache-2.0), grátis e locais. Mesmo roteiro para as 6 vozes."""
import sys, subprocess, os, numpy as np
sys.path.insert(0, sys.argv[1])
from narracao.kokoro_pt import KokoroPT, SR
from narracao.avaliar.asr_whisper import Whisper, wer
from scipy.signal import resample_poly
from scipy.io import wavfile
TEXTO = ["Tonight, look up at the sky.", "Now imagine the Moon is simply gone.",
 "The first thing you would notice is not the darkness.", "It's the ocean.",
 "Tides would shrink to about a third of their size, because only the Sun would still be pulling on the water.",
 "But the real change would take millions of years.", "Without the Moon holding it steady, Earth's tilt could slowly wander, and with it, our seasons.",
 "So what would happen to life on a planet that suddenly lost its partner?"]
VOZES = [('F1_af_heart','af_heart','en-us'),('F2_af_bella','af_bella','en-us'),('F3_bf_emma','bf_emma','en-gb'),
         ('M1_am_michael','am_michael','en-us'),('M2_am_fenrir','am_fenrir','en-us'),('M3_bm_george','bm_george','en-gb')]
class KokoroEN(KokoroPT):
    def __init__(s, modelos, lang): super().__init__(modelos); s.lang = lang; s.lexico = {}
    def _espeak(s, linhas):
        r = subprocess.run([s.espeak, '-v', s.lang, '-q', '--ipa', '--tie=^', '-b', '1'], input='\n'.join(linhas)+'\n',
                           capture_output=True, text=True, env={**os.environ, 'ESPEAK_DATA_PATH': s.dados}, check=True)
        return [x.strip() for x in r.stdout.splitlines()]
mod = os.path.join(sys.argv[1], 'narracao/modelos'); out = sys.argv[2]
w = Whisper(os.path.join(mod, 'sherpa-onnx-whisper-small'), filtros_npz=os.path.join(mod, 'mel_filters.npz'))
eng = {}
for nome, voz, lang in VOZES:
    k = eng.get(lang) or eng.setdefault(lang, KokoroEN(mod, lang))
    partes = []
    for frase in TEXTO:
        a = k.sintetizar(frase, voz, 1.0).audio; partes += [a, np.zeros(int(SR*.32), np.float32)]
    a = np.concatenate(partes); a = a / max(1e-6, np.abs(a).max()) * .85
    wav = f'{out}/{nome}.wav'; wavfile.write(wav, SR, (a*32767).astype(np.int16))
    x = resample_poly(a, 2, 3).astype(np.float32); hip = w.transcrever(np.concatenate([np.zeros(3200,np.float32), x, np.zeros(3200,np.float32)]), idioma='en')
    print(f'{nome}: {len(a)/SR:.1f}s  WER {wer(" ".join(TEXTO), hip):.2f} | {hip[:90]}', flush=True)
    subprocess.run(['ffmpeg','-v','error','-y','-i',wav,'-codec:a','libmp3lame','-b:a','128k',f'{out}/{nome}.mp3'], check=True)
