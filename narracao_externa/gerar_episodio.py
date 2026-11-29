"""Gera as falas de um episódio com Chatterbox ou VoxCPM2 (PyTorch + Hugging Face) no GitHub Actions.
Cada fala é conferida pelo Whisper (só como piso de inteligibilidade) e refeita até 3 vezes se sair errada.
Lê narracao_externa/pedido.json: {"episodio": "...", "modelo": "chatterbox|chatterbox-ptbr|voxcpm2",
  "roteiro": "<caminho do narracao.json no repositório>", "vozes": {"narrador": "<wav ou descrição>", "davi": ...}}"""
import json, os, re, sys, time, traceback, unicodedata
import numpy as np, soundfile as sf, torch

AQUI = os.path.dirname(os.path.abspath(__file__))
P = json.load(open(os.path.join(AQUI, 'pedido.json'), encoding='utf-8'))
R = json.load(open(os.path.join(AQUI, P['roteiro']), encoding='utf-8'))
SAIDA = os.path.join(AQUI, 'saida', P['episodio'])
os.makedirs(SAIDA, exist_ok=True)
LOG = []
torch.set_num_threads(os.cpu_count() or 4)


def log(*a):
    s = ' '.join(str(x) for x in a); print(s, flush=True); LOG.append(s)


def norm(t):
    t = unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode()
    return re.findall(r'[a-z0-9]+', t)


def wer(ref, hip):
    a, b = norm(ref), norm(hip)
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return d[-1] / max(1, len(a))


from faster_whisper import WhisperModel
asr = WhisperModel('small', device='cpu', compute_type='int8')


def ouvir(w, sr):
    import torchaudio
    x = torchaudio.functional.resample(torch.from_numpy(np.asarray(w, np.float32)), sr, 16000).numpy()
    segs, _ = asr.transcribe(x, language='pt', beam_size=1)
    return ' '.join(s.text for s in segs)


EXAG = {'suspense': .55, 'grave': .6, 'surpresa': .9, 'tensao': .75, 'intimo': .6, 'neutro': .5, 'curioso': .6,
        'alivio': .55, 'calmo': .45, 'empolgado': .85, 'preocupado': .6, 'impacto': .8}
ESTILO = {'suspense': 'tom de suspense, devagar', 'grave': 'tom sério e pesado', 'surpresa': 'chocado e indignado',
          'tensao': 'tensão crescente, ritmo mais rápido', 'neutro': 'tom natural de conversa', 'curioso': 'curioso',
          'alivio': 'aliviado, mais leve', 'calmo': 'calmo e acolhedor', 'empolgado': 'animado e confiante',
          'intimo': 'conversando de perto com quem assiste'}

modelo = P['modelo']
if modelo.startswith('chatterbox'):
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    try:
        m = ChatterboxMultilingualTTS.from_pretrained(device='cpu', t3_model='v3')
    except TypeError:
        m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
    if modelo == 'chatterbox-ptbr':
        from huggingface_hub import snapshot_download
        from safetensors.torch import load_file
        d = snapshot_download('ResembleAI/Chatterbox-Multilingual-pt-br')
        r = m.t3.load_state_dict(load_file(os.path.join(d, 't3_pt_br.safetensors')), strict=False)
        log('pt-br: faltando', len(r.missing_keys), 'inesperadas', len(r.unexpected_keys))
    sr = m.sr

    def falar(L, tent):
        q = L.get('personagem', 'narrador')
        ref = P['vozes'].get(q)
        kw = dict(language_id='pt', exaggeration=EXAG.get(L.get('emocao'), .5) - .05 * tent, cfg_weight=.35 + .1 * tent)
        if ref:
            kw['audio_prompt_path'] = os.path.join(AQUI, ref)
        torch.manual_seed(1000 * tent + 7)
        return m.generate(L['texto'], **kw).squeeze().cpu().numpy()
else:
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False)
    sr = m.tts_model.sample_rate
    refs = {}

    def falar(L, tent):
        q = L.get('personagem', 'narrador')
        est = ESTILO.get(L.get('emocao'), 'tom natural')
        torch.manual_seed(1000 * tent + 7)
        if q not in refs:
            w = m.generate(text=f"({P['vozes'][q]}, {est}){L['texto']}", cfg_value=2.0, inference_timesteps=10)
            p = os.path.join(SAIDA, f'_voz_{q}.wav'); sf.write(p, w, sr); refs[q] = p
            return w
        return m.generate(text=f"({est}){L['texto']}", reference_wav_path=refs[q], cfg_value=2.0, inference_timesteps=10)

relat = []
for L in R['linhas']:
    melhor = None
    for tent in range(3):
        t = time.time()
        try:
            w = np.asarray(falar(L, tent), np.float32)
        except Exception as e:
            log('erro', L['id'], repr(e)[:300]); traceback.print_exc(); continue
        h = ouvir(w, sr); e_ = wer(L['texto'], h)
        log(f"{L['id']} tentativa {tent + 1}: wer {e_:.2f} ({time.time() - t:.0f}s) | {h}")
        if melhor is None or e_ < melhor[0]:
            melhor = (e_, w, h)
        if e_ <= .12:
            break
    if melhor:
        sf.write(os.path.join(SAIDA, L['id'] + '.wav'), melhor[1], sr)
        relat.append({'id': L['id'], 'wer': round(melhor[0], 3), 'asr': melhor[2]})
json.dump({'modelo': modelo, 'falas': relat}, open(os.path.join(SAIDA, 'relatorio.json'), 'w'), ensure_ascii=False, indent=1)
open(os.path.join(SAIDA, 'log.txt'), 'w').write('\n'.join(LOG))
