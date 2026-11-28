"""Episódio completo com narração automática: roteiro -> voz -> sincronia -> trilha -> mix -> MP4 60 FPS.

Pasta do episódio (episodios/<id>/):
  narracao.json   linhas do roteiro com a janela de cada uma na animação + controles de voz
  base.html       animação do episódio (expõe STUDIO, LINES, WD, CH, buildChunks)
  trilha.py       gerador da música/efeitos (usa KN e DUR; opcional)

uso:
  python -m narracao.episodio episodios/h02-terra-parou --saida saida/h02            # tudo, com render
  python -m narracao.episodio episodios/h02-terra-parou --saida saida/h02 --sem-render
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

from narracao import mixar, sincronizar
from narracao.kokoro_pt import KokoroPT
from narracao.narrar import SR, narrar, salvar_wav

RAIZ = Path(__file__).resolve().parent.parent
CAUDA = 1.2   # segundos depois da última fala (cartão final)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('episodio')
    ap.add_argument('--saida', required=True)
    ap.add_argument('--modelos', default=str(RAIZ / 'narracao' / 'modelos'))
    ap.add_argument('--sem-render', action='store_true')
    ap.add_argument('--fps', type=int, default=60)
    ap.add_argument('--workers', type=int, default=2)
    ap.add_argument('--musica-db', type=float, default=-3.0)
    a = ap.parse_args()
    ep, out = Path(a.episodio), Path(a.saida)
    out.mkdir(parents=True, exist_ok=True)
    rot = json.loads((ep / 'narracao.json').read_text())
    rel = {'episodio': rot.get('episodio', ep.name)}
    t0 = time.time()

    print('1/5 narração')
    kok = KokoroPT(a.modelos)
    audio, tempos = narrar(rot, kok)
    sincronizar.conferir_palavras(rot, tempos)
    dur = round(tempos['duracao'] + CAUDA, 3)
    salvar_wav(out / 'narracao.wav', np.concatenate([audio, np.zeros(int(SR * CAUDA), np.float32)]))
    (out / 'tempos.json').write_text(json.dumps(tempos, ensure_ascii=False, indent=1))
    rel['narracao_s'] = tempos['duracao']; rel['geracao_voz_s'] = round(time.time() - t0, 1)

    print('2/5 sincronia')
    kn = sincronizar.knots(rot, tempos, dur)
    pal = sincronizar.palavras_animacao(tempos, kn)
    (out / 'warp.json').write_text(json.dumps({'knots': kn, 'dur': dur}))
    html = sincronizar.montar_html((ep / 'base.html').read_text(), kn, dur, pal)
    (out / 'episodio.html').write_text(html)

    print('3/5 trilha')
    trilha = out / 'trilha.mp3'
    if (ep / 'trilha.py').exists():
        s = sincronizar.patch_trilha((ep / 'trilha.py').read_text(), kn, dur, 'trilha')
        (out / 'trilha_gerada.py').write_text(s)
        subprocess.run([sys.executable, 'trilha_gerada.py'], cwd=out, check=True)
    else:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'anullsrc=r=48000:cl=stereo', '-t', str(dur), str(trilha)], check=True)

    print('4/5 mixagem')
    rel['mix'] = mixar.mixar(out / 'narracao.wav', trilha, out / 'mix.mp3', dur, a.musica_db, out)
    print('   ', rel['mix'])

    if not a.sem_render:
        print('5/5 render 1080x1920 @', a.fps, 'FPS')
        t1 = time.time()
        subprocess.run([sys.executable, str(RAIZ / 'motor' / 'render.py'), '--html', str(out / 'episodio.html'),
                        '--audio', str(out / 'mix.mp3'), '--out', str(out / f"{rel['episodio']}-kokoro.mp4"),
                        '--fps', str(a.fps), '--workers', str(a.workers), '--format', 'jpeg'], check=True)
        rel['render_s'] = round(time.time() - t1, 1)
        rel['video'] = conferir_video(out / f"{rel['episodio']}-kokoro.mp4")
    rel['total_s'] = round(time.time() - t0, 1)
    (out / 'relatorio.json').write_text(json.dumps(rel, ensure_ascii=False, indent=1))
    print(json.dumps(rel, ensure_ascii=False))


def conferir_video(mp4: Path) -> dict:
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name,width,height,r_frame_rate,nb_frames,duration,sample_rate',
                        '-of', 'json', str(mp4)], capture_output=True, text=True, check=True)
    st = json.loads(r.stdout)['streams']
    v = next(s for s in st if s['codec_type'] == 'video')
    au = next(s for s in st if s['codec_type'] == 'audio')
    return {'largura': v['width'], 'altura': v['height'], 'fps': v['r_frame_rate'], 'quadros': int(v.get('nb_frames', 0)),
            'dur_video': float(v['duration']), 'dur_audio': float(au['duration']), 'audio': au['codec_name'], 'tamanho_mb': round(mp4.stat().st_size / 1e6, 1)}


if __name__ == '__main__':
    main()
