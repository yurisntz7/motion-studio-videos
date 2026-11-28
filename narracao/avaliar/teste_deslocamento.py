"""Teste de precisão dos tempos das palavras: cada bloco de legenda (>=2 palavras) é
recortado no tempo calculado e deslocado ±DESL s. Se os tempos estão certos, o recorte
no tempo calculado é o que o Whisper reconhece melhor (menor CER)."""
import json, sys
from pathlib import Path
import numpy as np
from narracao.avaliar.asr_whisper import SR, Whisper, carregar_audio, cer
from narracao.avaliar.validar_tempos import blocos
p, wh, mel = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
DESL = float(sys.argv[4]) if len(sys.argv) > 4 else 0.3
N = int(sys.argv[5]) if len(sys.argv) > 5 else 40
t = json.loads((p / 'tempos.json').read_text()); au = carregar_audio(str(p / 'narracao.wav'))
asr = Whisper(wh, filtros_npz=mel)
bl = [b for b in blocos(t['palavras']) if len(b) >= 2][:N]
res = {'0': [], '-': [], '+': []}
for b in bl:
    ref = ' '.join(w['texto'] for w in b)
    for k, d in (('0', 0), ('-', -DESL), ('+', DESL)):
        i, f = b[0]['ini'] + d - .06, b[-1]['fim'] + d + .06
        res[k].append(cer(ref, asr.transcrever(au[max(0, int(i * SR)):int(f * SR)])))
m = {k: round(float(np.mean(v)), 4) for k, v in res.items()}
melhor = sum(res['0'][i] <= min(res['-'][i], res['+'][i]) for i in range(len(bl)))
out = {'blocos': len(bl), 'deslocamento_s': DESL, 'cer_medio': m, 'tempo_calculado_e_o_melhor_em': melhor}
(p / 'teste_deslocamento.json').write_text(json.dumps(out, indent=1)); print(out)
