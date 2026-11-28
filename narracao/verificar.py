"""Ouvinte automático (Whisper) para a narração: detecta trechos mal pronunciados.
Mede inteligibilidade, NÃO emoção nem naturalidade."""
from __future__ import annotations

from pathlib import Path

import numpy as np
from scipy.signal import resample_poly

from narracao.avaliar.asr_whisper import Whisper, wer


def verificador(modelos: str | Path):
    m = Path(modelos)
    w = Whisper(m / 'sherpa-onnx-whisper-small', filtros_npz=m / 'mel_filters.npz')

    def ouvir(audio48k: np.ndarray, texto: str):
        a = resample_poly(audio48k.astype(np.float32), 1, 3).astype(np.float32)
        a = np.concatenate([np.zeros(3200, np.float32), a, np.zeros(3200, np.float32)])
        hip = w.transcrever(a)
        return wer(texto, hip), hip
    return ouvir
