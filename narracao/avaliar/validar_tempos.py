"""Valida a narração gerada com um ouvinte independente (Whisper):
1. texto inteiro: WER/CER;
2. cada linha recortada pelos tempos calculados: o recorte contém exatamente a linha?
3. cada bloco de legenda (2–3 palavras) recortado pelos tempos das palavras;
4. pausas entre linhas são silêncio de verdade.
uso: python -m narracao.avaliar.validar_tempos pasta_com_narracao.wav_e_tempos.json --whisper .. --mel ..
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import numpy as np

from narracao.avaliar.asr_whisper import SR, Whisper, carregar_audio, cer, wer


def blocos(palavras):
    out, cur = [], []
    for i, w in enumerate(palavras):
        cur.append(w)
        nx = palavras[i + 1] if i + 1 < len(palavras) else None
        if len(cur) >= 3 or w['texto'][-1] in '.,:?!…' or not nx or nx['linha'] != w['linha']:
            out.append(cur); cur = []
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pasta'); ap.add_argument('--whisper', required=True); ap.add_argument('--mel', required=True)
    ap.add_argument('--audio', default='narracao.wav')
    a = ap.parse_args()
    p = Path(a.pasta)
    tempos = json.loads((p / 'tempos.json').read_text())
    au = carregar_audio(str(p / a.audio))
    asr = Whisper(a.whisper, filtros_npz=a.mel)
    corte = lambda i, f, m=0.06: au[max(0, int((i - m) * SR)):int((f + m) * SR)]
    res = {}
    texto = ' '.join(l['texto'] for l in tempos['linhas'])
    hip = asr.transcrever(au)
    res['texto_inteiro'] = {'wer': round(wer(texto, hip), 4), 'cer': round(cer(texto, hip), 4), 'asr': hip}
    lin = []
    for l in tempos['linhas']:
        h = asr.transcrever(corte(l['ini'], l['fim'], 0.12))
        lin.append({'linha': l['linha'], 'ref': l['texto'], 'asr': h, 'wer': round(wer(l['texto'], h), 3)})
    res['linhas'] = {'wer_medio': round(float(np.mean([x['wer'] for x in lin])), 4),
                     'perfeitas': sum(x['wer'] == 0 for x in lin), 'total': len(lin),
                     'com_erro': [x for x in lin if x['wer'] > 0]}
    bl = []
    for b in blocos(tempos['palavras']):
        ref = ' '.join(w['texto'] for w in b)
        h = asr.transcrever(corte(b[0]['ini'], b[-1]['fim']))
        bl.append({'ref': ref, 'asr': h, 'ini': b[0]['ini'], 'fim': b[-1]['fim'], 'wer': round(wer(ref, h), 3), 'cer': round(cer(ref, h), 3)})
    res['blocos_legenda'] = {'total': len(bl), 'cer_medio': round(float(np.mean([x['cer'] for x in bl])), 4),
                             'ok_cer_ate_20pct': sum(x['cer'] <= .2 for x in bl),
                             'piores': sorted(bl, key=lambda x: -x['cer'])[:8]}
    # silêncio nas pausas entre linhas (RMS em dBFS)
    rms = []
    for l0, l1 in zip(tempos['linhas'], tempos['linhas'][1:]):
        s = au[int((l0['fim'] + .03) * SR):int((l1['ini'] - .03) * SR)]
        if len(s) > 160:
            rms.append(20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9))
    fala = 20 * np.log10(np.sqrt((au ** 2).mean()) + 1e-9)
    res['pausas'] = {'rms_fala_db': round(float(fala), 1), 'rms_pausa_pior_db': round(float(max(rms)), 1), 'n': len(rms)}
    (p / 'validacao.json').write_text(json.dumps(res, ensure_ascii=False, indent=1))
    print(json.dumps({k: ({kk: vv for kk, vv in v.items() if kk not in ('asr', 'com_erro', 'piores')}) for k, v in res.items()}, ensure_ascii=False))
    for x in res['linhas']['com_erro']:
        print('LINHA', x['ref'], '=>', x['asr'])
    for x in res['blocos_legenda']['piores']:
        print('BLOCO', x['ref'], '=>', x['asr'], x['cer'])


if __name__ == '__main__':
    main()
