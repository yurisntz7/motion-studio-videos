"""Gera as falas da amostra com modelos que precisam de PyTorch + Hugging Face.
Roda no GitHub Actions (CPU, gratuito em repositório público). Uso:
    python gerar_torch.py chatterbox|voxcpm saida/
Cada fala vira um WAV separado; a montagem (pausas, mixagem) é feita igual para todos os modelos.
"""
import json, sys, os, time, traceback
import numpy as np
import soundfile as sf

AQUI = os.path.dirname(os.path.abspath(__file__))
R = json.load(open(os.path.join(AQUI, 'roteiro_amostra.json'), encoding='utf-8'))
LOG = []


def log(*a):
    s = ' '.join(str(x) for x in a)
    print(s, flush=True)
    LOG.append(s)


def salvar(pasta, nome, wav, sr):
    os.makedirs(pasta, exist_ok=True)
    wav = np.asarray(wav, dtype=np.float32).reshape(-1)
    sf.write(os.path.join(pasta, nome + '.wav'), wav, sr)
    log('  ok', pasta, nome, f'{len(wav)/sr:.2f}s')


def chatterbox(saida):
    import torch
    torch.set_num_threads(os.cpu_count() or 4)
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from huggingface_hub import snapshot_download
    refs = {q: os.path.join(AQUI, 'referencias', f'{q}.wav') for q in ('narrador', 'davi')}
    variantes = []
    # 1) pacote dedicado pt-BR, se existir e carregar
    try:
        from safetensors.torch import load_file
        d = snapshot_download('ResembleAI/Chatterbox-Multilingual-pt-br')
        log('pt-br arquivos:', sorted(os.listdir(d)))
        try:
            m = ChatterboxMultilingualTTS.from_pretrained(device='cpu', t3_model='v3')
        except TypeError:
            m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
        sd = load_file(os.path.join(d, 't3_pt_br.safetensors'))
        r = m.t3.load_state_dict(sd, strict=False)
        log('pt-br t3: faltando', len(r.missing_keys), 'inesperadas', len(r.unexpected_keys), list(r.missing_keys)[:5], list(r.unexpected_keys)[:5])
        if os.path.exists(os.path.join(d, 's3gen_v3.safetensors')):
            r2 = m.s3gen.load_state_dict(load_file(os.path.join(d, 's3gen_v3.safetensors')), strict=False)
            log('pt-br s3gen: faltando', len(r2.missing_keys), 'inesperadas', len(r2.unexpected_keys))
        if len(r.missing_keys) < 20:
            variantes.append(('chatterbox-ptbr', m))
    except Exception as e:
        log('pt-br falhou:', repr(e)[:400])
    # 2) modelo multilíngue geral (já avaliado na rodada 1; repete só com mais expressão)
    try:
        if os.environ.get('SO_PTBR'):
            raise RuntimeError('pulado')
        try:
            m = ChatterboxMultilingualTTS.from_pretrained(device='cpu', t3_model='v3')
        except TypeError:
            m = ChatterboxMultilingualTTS.from_pretrained(device='cpu')
        variantes.append(('chatterbox-multi', m))
    except Exception as e:
        log('multi falhou:', repr(e)[:400])
    EXAG = {'suspense': .55, 'grave': .6, 'surpresa': .9, 'tensao': .75, 'intimo': .6}
    for nome, m in variantes:
        for modo in ('ref', 'padrao'):
            for L in R['linhas']:
                kw = dict(language_id='pt', exaggeration=EXAG[L['emocao']], cfg_weight=.35)
                if modo == 'ref' and os.path.exists(refs[L['quem']]):
                    kw['audio_prompt_path'] = refs[L['quem']]
                elif modo == 'ref':
                    continue
                t = time.time()
                try:
                    w = m.generate(L['texto'], **kw)
                    salvar(os.path.join(saida, f'{nome}-{modo}-r2'), L['id'], w.squeeze().cpu().numpy(), m.sr)
                    log('  tempo', round(time.time() - t, 1))
                except Exception as e:
                    log('  erro', nome, modo, L['id'], repr(e)[:300])


def voxcpm(saida):
    import torch
    torch.set_num_threads(os.cpu_count() or 4)
    from voxcpm import VoxCPM
    m = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False)
    sr = m.tts_model.sample_rate
    D, E = R['direcao'], R['estilo_por_emocao']
    for semente in (42, 7):
        pasta = os.path.join(saida, f'voxcpm2-s{semente}')
        ref = {}
        for L in R['linhas']:
            q = L['quem']
            t = time.time()
            try:
                if q not in ref:  # 1ª fala do personagem: desenha a voz pela descrição
                    torch.manual_seed(semente)
                    w = m.generate(text=f"({D[q]}, {E[L['emocao']]}){L['texto']}",
                                   cfg_value=2.0, inference_timesteps=10)
                    p = os.path.join(pasta, f'_voz_{q}.wav')
                    salvar(pasta, f'_voz_{q}', w, sr)
                    ref[q] = p
                else:  # falas seguintes: clona a própria voz desenhada, mudando só o estilo
                    torch.manual_seed(semente)
                    w = m.generate(text=f"({E[L['emocao']]}){L['texto']}", reference_wav_path=ref[q],
                                   cfg_value=2.0, inference_timesteps=10)
                salvar(pasta, L['id'], w, sr)
                log('  tempo', round(time.time() - t, 1))
            except Exception as e:
                log('  erro voxcpm', L['id'], repr(e)[:400])
                traceback.print_exc()


if __name__ == '__main__':
    qual, saida = sys.argv[1], sys.argv[2]
    try:
        {'chatterbox': chatterbox, 'voxcpm': voxcpm}[qual](saida)
    except Exception as e:
        log('FALHA GERAL', repr(e)[:800])
        traceback.print_exc()
    os.makedirs(saida, exist_ok=True)
    open(os.path.join(saida, f'log-{qual}.txt'), 'w', encoding='utf-8').write('\n'.join(LOG))
