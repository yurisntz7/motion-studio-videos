"""Narração com uma voz gerada fora do Kokoro (Chatterbox, VoxCPM2, Supertonic…), mantendo legendas e boca sincronizadas.

Uso:
  python -m narracao.externa ROTEIRO.json PASTA_FALAS MODELO_TEMPOS.json --saida PASTA [--verificar]

- PASTA_FALAS tem um WAV por fala, com o id da linha do roteiro (abertura.wav, acorda.wav…).
- MODELO_TEMPOS.json é o tempos.json de uma narração Kokoro do MESMO roteiro: serve só como "régua" das
  palavras e fonemas dentro de cada fala. Os tempos são reajustados para a voz nova por trechos, usando as
  pausas reais detectadas no áudio novo (vírgulas, pontos), para a legenda palavra a palavra continuar certa.
- Pausas entre falas seguem as mesmas regras da narração normal (pausa_depois + emoção).
"""
import argparse
import json
import wave
from math import gcd
from pathlib import Path

import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly

from .narrar import EMOCOES, PAUSA_LINHA, SR, salvar_wav

LEAD = 0.25


def carregar(f):
    sr, a = wavfile.read(f)
    a = a.astype(np.float32)
    if a.ndim > 1:
        a = a.mean(1)
    if np.abs(a).max() > 1.5:
        a /= 32768.0
    if sr != SR:
        g = gcd(SR, sr); a = resample_poly(a, SR // g, sr // g).astype(np.float32)
    return a


def fala_e_pausas(a, min_pausa=.16):
    """Início e fim da fala e as pausas internas (em s), por energia em janelas de 10 ms."""
    h = SR // 100
    rms = np.sqrt(np.convolve(a ** 2, np.ones(h) / h, 'same'))[::h]
    thr = max(.02 * rms.max(), 1e-4)
    voz = rms > thr
    idx = np.flatnonzero(voz)
    s0, s1 = idx[0] / 100, (idx[-1] + 1) / 100
    pausas, i = [], idx[0]
    while i < idx[-1]:
        if not voz[i]:
            j = i
            while j < len(voz) and not voz[j]:
                j += 1
            if (j - i) / 100 >= min_pausa:
                pausas.append((i / 100, j / 100))
            i = j
        else:
            i += 1
    return s0, s1, pausas


def mapa(ancoras):
    xs = np.array([a for a, _ in ancoras]); ys = np.array([b for _, b in ancoras])
    return lambda t: float(np.interp(t, xs, ys))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('roteiro'); ap.add_argument('falas'); ap.add_argument('modelo'); ap.add_argument('--saida', required=True)
    ap.add_argument('--verificar', action='store_true')
    a = ap.parse_args()
    rot = json.loads(Path(a.roteiro).read_text(encoding='utf-8'))
    mod = json.loads(Path(a.modelo).read_text(encoding='utf-8'))
    out = Path(a.saida); out.mkdir(parents=True, exist_ok=True)
    pal_mod = mod['palavras']
    pedacos, t = [np.zeros(int(SR * LEAD), np.float32)], LEAD
    linhas, palavras, relatorio = [], [], []
    for li, ln in enumerate(rot['linhas']):
        au = carregar(Path(a.falas) / f"{ln['id']}.wav")
        s0, s1, _ = fala_e_pausas(au)
        au = au[max(0, int((s0 - .06) * SR)):int((s1 + .12) * SR)]   # apara o silêncio das pontas
        au = au / max(1e-6, np.abs(au).max()) * .8
        s0b, s1b, pz = fala_e_pausas(au)
        ws = [w for w in pal_mod if w['linha'] == li]
        if not ws:
            raise SystemExit(f"o modelo de tempos não tem a linha {li} ({ln['id']})")
        k0 = ws[0]['ini']
        gaps = [(ws[i]['fim'] - k0, ws[i + 1]['ini'] - k0) for i in range(len(ws) - 1) if ws[i + 1]['ini'] - ws[i]['fim'] > .18]
        anc = [(0.0, s0b), (ws[-1]['fim'] - k0, s1b)]
        usou = 'linear'
        if gaps and len(gaps) == len(pz):
            for (ga, gb), (pa, pb) in zip(gaps, pz):
                anc += [(ga, pa), (gb, pb)]
            usou = f'{len(gaps)} pausas casadas'
        elif gaps and pz:  # casa as maiores pausas do áudio com as maiores do modelo, em ordem
            n = min(len(gaps), len(pz))
            gs = sorted(sorted(gaps, key=lambda g: g[0] - g[1])[:n]); ps = sorted(sorted(pz, key=lambda p: p[0] - p[1])[:n])
            for (ga, gb), (pa, pb) in zip(gs, ps):
                anc += [(ga, pa), (gb, pb)]
            usou = f'{n} de {len(gaps)} pausas casadas'
        anc.sort()
        f = mapa(anc)
        for w in ws:
            palavras.append({'texto': w['texto'], 'ini': round(t + f(w['ini'] - k0), 3), 'fim': round(t + f(w['fim'] - k0), 3), 'linha': li})
        reg = {'linha': li, 'id': ln['id'], 'personagem': ln.get('personagem', 'narrador'), 'ini': round(t, 3),
               'fim': round(t + len(au) / SR, 3), 'texto': ln['texto']}
        lm = next((x for x in mod['linhas'] if x['linha'] == li), {})
        if lm.get('fonemas'):
            reg['fonemas'] = [[p, round(t + f(i0 - k0), 3), round(t + f(i1 - k0), 3)] for p, i0, i1 in lm['fonemas']]
        linhas.append(reg)
        relatorio.append({'linha': li, 'id': ln['id'], 'duracao': round(len(au) / SR, 2), 'alinhamento': usou})
        pedacos.append(au); t += len(au) / SR
        pausa = ln.get('pausa_depois', PAUSA_LINHA) + EMOCOES.get(ln.get('emocao', 'neutro'), EMOCOES['neutro'])[3]
        pedacos.append(np.zeros(int(SR * pausa), np.float32)); t += pausa
    audio = np.concatenate(pedacos)
    salvar_wav(out / 'narracao.wav', audio)
    verif = []
    if a.verificar:
        from .verificar import verificador
        ouvir = verificador(Path(__file__).parent / 'modelos')
        for reg in linhas:
            w, hip = ouvir(audio[int(reg['ini'] * SR):int(reg['fim'] * SR)], reg['texto'])
            verif.append({'linha': reg['linha'], 'wer': round(w, 3), 'asr': hip, 'ok': w <= .15})
    (out / 'tempos.json').write_text(json.dumps({'duracao': round(len(audio) / SR, 3), 'linhas': linhas, 'palavras': palavras,
                                                 'verificacao': verif, 'alinhamento': relatorio}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('ok', round(len(audio) / SR, 2), 's ·', sum(1 for r in relatorio if 'casadas' in r['alinhamento']), 'falas com pausas casadas')
    for v in verif:
        print(f"  linha {v['linha']:2d} wer {v['wer']:.2f}  {v['asr']}")


if __name__ == '__main__':
    main()
