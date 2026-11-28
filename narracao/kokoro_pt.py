"""Kokoro-82M (ONNX) em português do Brasil, sem PyTorch e sem pip.

* fonemas: espeak-ng (compilado do código-fonte) com o mesmo mapeamento do
  misaki (EspeakG2P, versão 1.0), que é o que o Kokoro usa para 'pt-br';
* voz: vetor de estilo fixo por personagem (uma voz ou mistura de vozes),
  então a mesma voz sai idêntica em todos os episódios (inferência determinística);
* tempos: o modelo devolve a duração de cada fonema; daí sai o início e o fim
  REAL de cada palavra, usado na legenda e no ritmo da animação.
"""
from __future__ import annotations

import json
import os
import re
import subprocess
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import onnxruntime as ort

SR = 24000
MAX_TOK = 510
AQUI = Path(__file__).resolve().parent
PONT = ',.!?;:…'

# misaki/espeak.py (EspeakG2P, version=None)
E2M = sorted({'a^ɪ': 'I', 'a^ʊ': 'W', 'd^z': 'ʣ', 'd^ʒ': 'ʤ', 'e^ɪ': 'A', 'o^ʊ': 'O',
              'ə^ʊ': 'Q', 's^s': 'S', 't^s': 'ʦ', 't^ʃ': 'ʧ', 'ɔ^ɪ': 'Y'}.items())
# palavras de uma letra que o espeak lê como nome da letra quando isoladas (só p/ alinhar)
SOZINHA = {'é': 'ˈɛ', 'e': 'i', 'o': 'ʊ', 'a': 'a', 'à': 'a', 'ó': 'ˈɔ', 'ao': 'ˈaʊ', 'os': 'ʊs', 'as': 'as'}


def achar_espeak() -> tuple[str, str]:
    cand = [os.environ.get('ESPEAK_NG'), str(AQUI / 'bin' / 'espeak-ng'), 'espeak-ng']
    dados = os.environ.get('ESPEAK_DATA_PATH') or str(AQUI / 'bin' / 'espeak-ng-data')
    for c in cand:
        if c and (Path(c).exists() or subprocess.run(['which', c], capture_output=True).returncode == 0):
            return c, dados
    raise RuntimeError('espeak-ng não encontrado: rode narracao/preparar.sh')


@dataclass
class Palavra:
    texto: str
    ini: float = 0.0
    fim: float = 0.0


@dataclass
class Trecho:
    audio: np.ndarray
    palavras: list[Palavra] = field(default_factory=list)
    fonemas: list = field(default_factory=list)   # [(fonema, ini, fim)] para sincronização labial


class KokoroPT:
    def __init__(self, modelos: str | Path, int8: bool = False, threads: int | None = None):
        modelos = Path(modelos)
        so = ort.SessionOptions()
        so.intra_op_num_threads = threads or (os.cpu_count() or 2)
        nome = 'kokoro-v1.0.int8.onnx' if int8 else 'kokoro-v1.0.onnx'
        self.sess = ort.InferenceSession(str(modelos / nome), so, providers=['CPUExecutionProvider'])
        self.entradas = {i.name: i for i in self.sess.get_inputs()}
        self.tok_nome = 'input_ids' if 'input_ids' in self.entradas else 'tokens'
        self.vozes = dict(np.load(modelos / 'voices-v1.0.bin'))
        self.vocab = json.loads((AQUI / 'kokoro_vocab.json').read_text())
        self.espeak, self.dados = achar_espeak()
        lx = AQUI / 'pronuncia.json'
        self.lexico = {k.lower(): v for k, v in json.loads(lx.read_text()).items() if not k.startswith('_')} if lx.exists() else {}

    # ---------- fonemas ----------
    def _espeak(self, linhas: list[str]) -> list[str]:
        r = subprocess.run([self.espeak, '-v', 'pt-br', '-q', '--ipa', '--tie=^', '-b', '1'],
                           input='\n'.join(linhas) + '\n', capture_output=True, text=True,
                           env={**os.environ, 'ESPEAK_DATA_PATH': self.dados}, check=True)
        saida = [s.strip() for s in r.stdout.splitlines()]
        return saida

    @staticmethod
    def _limpar(ps: str) -> str:
        for a, b in E2M:
            ps = ps.replace(a, b)
        ps = ps.replace('^', '').replace('-', '')
        return unicodedata.normalize('NFD', ps)

    def fonemas(self, texto: str) -> str:
        """Texto -> fonemas do Kokoro, preservando a pontuação (como o phonemizer)."""
        # só conta como pontuação se vier antes de espaço/fim ("1.670" e "4,5" ficam inteiros)
        partes = re.split(r'([,.!?;:…]+)(?=\s|$)', texto)
        segs, ponts = [], []
        for i in range(0, len(partes), 2):
            seg = partes[i].strip()
            p = partes[i + 1] if i + 1 < len(partes) else ''
            if seg:
                segs.append(seg)
                ponts.append(p.replace('...', '…'))
            elif p and ponts:
                ponts[-1] += p
        ipa = []
        for seg in segs:  # um segmento por chamada: o espeak quebra linhas em vírgulas
            ipa.append(self._segmento(seg))
        out = ' '.join(self._limpar(s) + p for s, p in zip(ipa, ponts))
        return ''.join(c for c in out if c in self.vocab).strip()

    def _segmento(self, seg: str) -> str:
        """Fonemas de um trecho sem pontuação, usando o dicionário de pronúncia quando houver."""
        if not self.lexico:
            return ' '.join(x for x in self._espeak([seg]) if x)
        partes, buf = [], []
        for w in seg.split():
            chave = re.sub(r'[^\wÀ-ÿ-]', '', w.lower())
            if chave in self.lexico:
                if buf:
                    partes.append(' '.join(x for x in self._espeak([' '.join(buf)]) if x)); buf = []
                partes.append(self.lexico[chave])
            else:
                buf.append(w)
        if buf:
            partes.append(' '.join(x for x in self._espeak([' '.join(buf)]) if x))
        return ' '.join(partes)

    def _fonemas_palavra(self, w: str) -> str:
        base = re.sub(r'[^\wÀ-ÿ,.]', '', w.lower()).strip(',.')
        if base in self.lexico:
            return ''.join(c for c in self._limpar(self.lexico[base]) if c in self.vocab)
        if base in SOZINHA:
            return unicodedata.normalize('NFD', SOZINHA[base])
        ps = ' '.join(x for x in self._espeak([base]) if x) if base else ''
        return ''.join(c for c in self._limpar(ps) if c in self.vocab)

    # ---------- voz ----------
    def estilo(self, voz: dict[str, float] | str, n: int) -> np.ndarray:
        if isinstance(voz, str):
            voz = {voz: 1.0}
        tot = sum(voz.values())
        v = sum(self.vozes[k] * (p / tot) for k, p in voz.items())
        return v[min(max(n - 1, 0), len(v) - 1)].astype(np.float32)

    # ---------- síntese ----------
    def sintetizar(self, texto: str, voz, velocidade: float = 1.0) -> Trecho:
        ps = self.fonemas(texto)
        toks = [self.vocab[c] for c in ps]
        if len(toks) > MAX_TOK:
            raise ValueError(f'frase longa demais ({len(toks)} fonemas > {MAX_TOK}); divida a linha')
        est = self.estilo(voz, len(toks)).reshape(1, -1)
        ent = {self.tok_nome: np.array([[0, *toks, 0]], dtype=np.int64), 'style': est,
               'speed': np.array([velocidade], dtype=np.float32)}
        saidas = self.sess.run(None, ent)
        audio = np.asarray(saidas[0], dtype=np.float32).ravel()
        dur = np.asarray(saidas[1]).ravel().astype(np.float64) if len(saidas) > 1 else None
        fon = []
        if dur is not None:
            q = np.concatenate([[0], np.cumsum(dur)]) * (len(audio) / max(1e-9, np.sum(dur))) / SR
            fon = [(c, float(q[j + 1]), float(q[j + 2])) for j, c in enumerate(ps) if j + 2 < len(q)]
        return Trecho(audio, self._tempos_palavras(texto, ps, dur, len(audio)), fon)

    def _tempos_palavras(self, texto, ps, dur, n_amostras) -> list[Palavra]:
        palavras = texto.split()
        if dur is None or not palavras:
            return [Palavra(w) for w in palavras]
        quadros = np.concatenate([[0], np.cumsum(dur)])
        bordas = quadros * (n_amostras / quadros[-1]) / SR      # bordas de cada token (com o pad inicial)
        # alinha a sequência real de fonemas com os fonemas de cada palavra isolada
        ref, dono = [], []
        for i, w in enumerate(palavras):
            f = self._fonemas_palavra(w)
            ref.extend(f)
            dono.extend([i] * len(f))
        mapa = alinhar(ps, ''.join(ref))
        ini = [None] * len(palavras)
        fim = [None] * len(palavras)
        for j, k in enumerate(mapa):          # j: índice em ps ; k: índice em ref (ou None)
            if k is None or ps[j] in ' ' + PONT:
                continue
            w = dono[k]
            t0, t1 = bordas[j + 1], bordas[j + 2]   # +1 por causa do pad
            ini[w] = t0 if ini[w] is None else min(ini[w], t0)
            fim[w] = t1 if fim[w] is None else max(fim[w], t1)
        # palavras sem fonema casado herdam a vizinha
        out = []
        for i, w in enumerate(palavras):
            a = ini[i] if ini[i] is not None else (out[-1].fim if out else 0.0)
            b = fim[i] if fim[i] is not None else a + 0.05
            out.append(Palavra(w, float(a), float(b)))
        for i in range(1, len(out)):           # monotônico
            out[i].ini = max(out[i].ini, out[i - 1].ini)
            out[i].fim = max(out[i].fim, out[i].ini + 0.02)
        return out


def alinhar(a: str, b: str) -> list[int | None]:
    """Alinhamento global (Needleman-Wunsch) caractere a caractere: para cada a[j], o índice em b."""
    n, m = len(a), len(b)
    if not m:
        return [None] * n
    INF = 10 ** 9
    D = np.zeros((n + 1, m + 1), dtype=np.int32)
    D[:, 0] = np.arange(n + 1)
    D[0, :] = np.arange(m + 1)
    T = np.zeros((n + 1, m + 1), dtype=np.int8)  # 0 diag, 1 cima (a sem par), 2 esquerda (b sem par)
    for i in range(1, n + 1):
        ai = a[i - 1]
        for j in range(1, m + 1):
            c = 0 if ai == b[j - 1] else 1
            d, u, l = D[i - 1, j - 1] + c, D[i - 1, j] + 1, D[i, j - 1] + 1
            if d <= u and d <= l:
                D[i, j], T[i, j] = d, 0
            elif u <= l:
                D[i, j], T[i, j] = u, 1
            else:
                D[i, j], T[i, j] = l, 2
    res = [None] * n
    i, j = n, m
    while i > 0 and j > 0:
        t = T[i, j]
        if t == 0:
            res[i - 1] = j - 1
            i, j = i - 1, j - 1
        elif t == 1:
            res[i - 1] = j - 1 if j - 1 >= 0 else None  # fonema extra: fica com a palavra vizinha
            i -= 1
        else:
            j -= 1
    return res
