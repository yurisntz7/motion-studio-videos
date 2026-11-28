"""Supertonic 3 (ONNX, 44,1 kHz) em onnxruntime puro, sem pip. Pesos: release tts-models do sherpa-onnx (GitHub)."""
import json, os, unicodedata, re
import numpy as np, onnxruntime as ort

class Supertonic:
    def __init__(self, pasta, threads=2):
        o = ort.SessionOptions(); o.intra_op_num_threads = threads
        S = lambda n: ort.InferenceSession(os.path.join(pasta, n + '.int8.onnx'), o)
        self.dp, self.te, self.ve, self.voc = S('duration_predictor'), S('text_encoder'), S('vector_estimator'), S('vocoder')
        cfg = json.load(open(os.path.join(pasta, 'tts.json')))
        self.sr = cfg['ae']['sample_rate']
        self.chunk = cfg['ae']['base_chunk_size'] * cfg['ttl']['chunk_compress_factor']
        self.ldim = cfg['ttl']['latent_dim'] * cfg['ttl']['chunk_compress_factor']
        self.idx = np.fromfile(os.path.join(pasta, 'unicode_indexer.bin'), dtype=np.int32)
        b = open(os.path.join(pasta, 'voice.bin'), 'rb').read()
        h = np.frombuffer(b[:48], dtype=np.int64)
        n1, a, c, n2, d, e = h
        f = np.frombuffer(b[48:], dtype=np.float32)
        self.ttl = f[:n1 * a * c].reshape(n1, a, c)
        self.sdp = f[n1 * a * c:].reshape(n2, d, e)

    def ids(self, texto, lang):
        t = unicodedata.normalize('NFKD', texto)
        t = re.sub(r'\s+', ' ', t).strip()
        if not re.search(r'[.!?…]$', t): t += '.'
        t = f'<{lang}>{t}</{lang}>'
        ids = [int(self.idx[ord(ch)]) if ord(ch) < len(self.idx) else -1 for ch in t]
        return np.array([[i for i in ids if i >= 0]], dtype=np.int64)

    def falar(self, texto, voz=0, lang='pt', passos=8, velocidade=1.0, semente=0):
        ids = self.ids(texto, lang)
        mask = np.ones((1, 1, ids.shape[1]), np.float32)
        ttl, sdp = self.ttl[voz:voz + 1].copy(), self.sdp[voz:voz + 1].copy()
        dur = self.dp.run(None, {'text_ids': ids, 'style_dp': sdp, 'text_mask': mask})[0] / velocidade
        emb = self.te.run(None, {'text_ids': ids, 'style_ttl': ttl, 'text_mask': mask})[0]
        n_wav = int(float(dur.reshape(-1)[0]) * self.sr)
        L = int(np.ceil(n_wav / self.chunk))
        rng = np.random.default_rng(semente)
        x = rng.standard_normal((1, self.ldim, L)).astype(np.float32)
        lm = np.ones((1, 1, L), np.float32)
        for k in range(passos):
            x = self.ve.run(None, {'noisy_latent': x, 'text_emb': emb, 'style_ttl': ttl, 'latent_mask': lm,
                                   'text_mask': mask, 'current_step': np.array([k], np.float32),
                                   'total_step': np.array([passos], np.float32)})[0]
        w = self.voc.run(None, {'latent': x})[0].reshape(-1)[:n_wav]
        return w.astype(np.float32), self.sr
