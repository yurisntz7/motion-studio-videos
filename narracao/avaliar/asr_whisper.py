"""Whisper (export ONNX do sherpa-onnx) só com numpy + onnxruntime, para medir
inteligibilidade: transcreve o áudio gerado e compara com o texto (WER/CER)."""
from __future__ import annotations

import base64
import re
import subprocess
import unicodedata
from pathlib import Path

import numpy as np
import onnxruntime as ort

N_FFT, HOP, SR = 400, 160, 16000


def carregar_audio(caminho: str) -> np.ndarray:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', caminho, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.int16).astype(np.float32) / 32768


def log_mel(audio: np.ndarray, filtros: np.ndarray) -> np.ndarray:
    """Igual ao whisper.audio.log_mel_spectrogram (STFT centrada, janela de Hann)."""
    pad = N_FFT // 2
    x = np.pad(audio, (pad, pad), mode='reflect')
    janela = np.hanning(N_FFT + 1)[:-1].astype(np.float32)
    n = 1 + (len(x) - N_FFT) // HOP
    quadros = np.lib.stride_tricks.as_strided(x, (n, N_FFT), (x.strides[0] * HOP, x.strides[0]))
    esp = np.abs(np.fft.rfft(quadros * janela, axis=1)) ** 2
    esp = esp[:-1]                       # whisper descarta o último quadro
    mel = filtros @ esp.T
    lg = np.log10(np.clip(mel, 1e-10, None))
    lg = np.maximum(lg, lg.max() - 8.0)
    return ((lg + 4.0) / 4.0).astype(np.float32)   # (n_mels, T)


class Whisper:
    def __init__(self, pasta: str | Path, nome='small', int8=True, filtros_npz: str | Path = None):
        pasta = Path(pasta)
        suf = '.int8.onnx' if int8 else '.onnx'
        so = ort.SessionOptions()
        self.enc = ort.InferenceSession(str(pasta / f'{nome}-encoder{suf}'), so, providers=['CPUExecutionProvider'])
        self.dec = ort.InferenceSession(str(pasta / f'{nome}-decoder{suf}'), so, providers=['CPUExecutionProvider'])
        m = self.enc.get_modelmeta().custom_metadata_map
        self.m = {k: m[k] for k in m}
        g = lambda k: int(m[k])
        self.n_layer, self.n_ctx, self.n_state, self.n_mels = g('n_text_layer'), g('n_text_ctx'), g('n_text_state'), g('n_mels')
        self.sot, self.eot, self.no_ts, self.blank = g('sot'), g('eot'), g('no_timestamps'), g('blank_id')
        self.transcribe = g('transcribe')
        langs = m['all_language_codes'].split(',')
        toks = list(map(int, m['all_language_tokens'].split(',')))
        self.lang = dict(zip(langs, toks))
        self.tokens = {}
        for linha in (pasta / f'{nome}-tokens.txt').read_text().splitlines():
            t, i = linha.rsplit(' ', 1)
            self.tokens[int(i)] = base64.b64decode(t)
        f = np.load(filtros_npz)
        self.filtros = f[f'mel_{self.n_mels}']

    def transcrever(self, audio: np.ndarray, idioma='pt') -> str:
        partes, i = [], 0
        while i < len(audio):                             # janelas de até 28 s, cortadas no trecho mais silencioso
            j = min(len(audio), i + SR * 28)
            if j < len(audio):
                busca = audio[j - SR * 6:j]
                e = np.convolve(busca ** 2, np.ones(1600) / 1600, mode='same')
                j = j - SR * 6 + int(e.argmin())
            partes.append(self._janela(audio[i:j], idioma))
            i = j
        return ' '.join(p for p in partes if p)

    def _janela(self, audio, idioma):
        mel = log_mel(audio, self.filtros)
        mel = np.pad(mel, ((0, 0), (0, 1500)))           # como no test.py do sherpa-onnx
        if mel.shape[1] > 3000:
            mel = np.pad(mel[:, :2950], ((0, 0), (0, 50)))
        k, v = self.enc.run(None, {self.enc.get_inputs()[0].name: mel[None]})
        sk = np.zeros((self.n_layer, 1, self.n_ctx, self.n_state), np.float32)
        sv = np.zeros_like(sk)
        seq = [self.sot, self.lang[idioma], self.transcribe, self.no_ts]
        nomes = [i.name for i in self.dec.get_inputs()]
        def passo(toks, sk, sv, off):
            out = self.dec.run(None, dict(zip(nomes, [np.array([toks], np.int64), sk, sv, k, v, np.array([off], np.int64)])))
            return out[0][0, -1], out[1], out[2]
        lg, sk, sv = passo(seq, sk, sv, 0)
        off = len(seq)
        res = []
        for n in range(200):
            lg[self.no_ts] = -np.inf
            if n == 0:
                lg[self.eot] = -np.inf
                lg[self.blank] = -np.inf
            t = int(lg.argmax())
            if t == self.eot:
                break
            res.append(t)
            lg, sk, sv = passo([t], sk, sv, off)
            off += 1
            if len(res) > 8 and len(set(res[-8:])) == 1:   # trava em repetição
                break
        return b''.join(self.tokens.get(t, b'') for t in res).decode('utf-8', errors='replace').strip()


UN = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove'.split()
DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']


def por_extenso(n: int) -> str:
    if n < 20:
        return UN[n]
    if n < 100:
        return DZ[n // 10] + ('' if n % 10 == 0 else ' e ' + UN[n % 10])
    if n == 100:
        return 'cem'
    if n < 1000:
        return CT[n // 100] + ('' if n % 100 == 0 else ' e ' + por_extenso(n % 100))
    if n < 1_000_000:
        m, r = divmod(n, 1000)
        cab = 'mil' if m == 1 else por_extenso(m) + ' mil'
        return cab + ('' if r == 0 else (' e ' if r < 100 or r % 100 == 0 else ' ') + por_extenso(r))
    return str(n)


def normalizar(s: str) -> list[str]:
    s = s.lower().replace('km/h', ' quilômetros por hora ').replace('%', ' por cento ')
    s = re.sub(r'(\d)\.(\d{3})\b', r'\1\2', s)                       # 1.670 -> 1670
    s = re.sub(r'(\d+),(\d+)', lambda m: f'{m[1]} vírgula {m[2]}', s)  # 4,5
    s = re.sub(r'\d+', lambda m: ' ' + por_extenso(int(m[0])) + ' ', s)
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[^\w\s]", ' ', s)
    return [HOMOFONOS.get(w, w) for w in s.split()]


# palavras que soam iguais em pt-BR (não contam como erro de pronúncia)
HOMOFONOS = {'ha': 'a', 'à': 'a', 'uff': 'ufa', 'ufaa': 'ufa'}


def _ed(a, b):
    d = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        p, d[0] = d[0], i
        for j in range(1, len(b) + 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (a[i - 1] != b[j - 1]))
    return d[len(b)]


def wer(ref: str, hip: str) -> float:
    r, h = normalizar(ref), normalizar(hip)
    return _ed(r, h) / max(1, len(r))


def cer(ref: str, hip: str) -> float:
    r, h = ''.join(normalizar(ref)), ''.join(normalizar(hip))
    return _ed(list(r), list(h)) / max(1, len(r))
