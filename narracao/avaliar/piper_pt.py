"""Piper (VITS) pt_BR via onnxruntime + espeak-ng — candidato de comparação."""
from __future__ import annotations

import json
import os
import re
import subprocess
import unicodedata
from pathlib import Path

import numpy as np
import onnxruntime as ort


class PiperPT:
    def __init__(self, onnx: str | Path, espeak: str, dados: str):
        self.sess = ort.InferenceSession(str(onnx), providers=['CPUExecutionProvider'])
        c = json.loads(Path(str(onnx) + '.json').read_text())
        self.mapa, self.sr, self.inf = c['phoneme_id_map'], c['audio']['sample_rate'], c['inference']
        self.espeak, self.dados = espeak, dados

    def fonemas(self, texto: str) -> str:
        partes = re.split(r'([,.!?;:…]+)(?=\s|$)', texto)
        out = []
        for i in range(0, len(partes), 2):
            seg, p = partes[i].strip(), (partes[i + 1] if i + 1 < len(partes) else '')
            if not seg:
                continue
            r = subprocess.run([self.espeak, '-v', 'pt-br', '-q', '--ipa', '-b', '1'], input=seg + '\n',
                               capture_output=True, text=True, env={**os.environ, 'ESPEAK_DATA_PATH': self.dados}, check=True)
            out.append(' '.join(x.strip() for x in r.stdout.splitlines() if x.strip()) + p)
        return unicodedata.normalize('NFD', ' '.join(out))

    def sintetizar(self, texto: str, velocidade: float = 1.0) -> np.ndarray:
        ids = [self.mapa['^'][0]]
        for ch in self.fonemas(texto):
            if ch in self.mapa:
                ids += self.mapa[ch] + self.mapa['_']
        ids += self.mapa['$']
        esc = np.array([self.inf['noise_scale'], self.inf['length_scale'] / velocidade, self.inf['noise_w']], np.float32)
        a = self.sess.run(None, {'input': np.array([ids], np.int64), 'input_lengths': np.array([len(ids)], np.int64),
                                 'scales': esc})[0]
        return a.ravel().astype(np.float32)
