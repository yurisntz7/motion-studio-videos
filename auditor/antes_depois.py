"""Comparação antes/depois de um episódio: quadros dos mesmos momentos da história lado a lado
e métricas objetivas (movimento entre quadros, cortes de cena, trechos parados, formato).
uso: python auditor/antes_depois.py antes.mp4 depois.mp4 pares.json --saida pasta
pares.json: [["rótulo", t_antes, t_depois], ...]"""
import argparse, json, subprocess
from pathlib import Path
import numpy as np


def energia(mp4):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp4), '-vf', 'scale=108:192,fps=60', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108).astype(np.int16); return np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))


def cortes(mp4):
    r = subprocess.run(['ffmpeg', '-i', str(mp4), '-vf', "select='gt(scene,0.25)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True)
    return r.stderr.count('pts_time:')


def metricas(mp4):
    p = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,duration', '-of', 'json', str(mp4)], capture_output=True, text=True).stdout)['streams'][0]
    e = energia(mp4); fps = 60; parado = e < .15
    runs, ini = [], None
    for i, x in enumerate(np.append(parado, False)):
        if x and ini is None: ini = i
        if not x and ini is not None: runs.append((i - ini) / fps); ini = None
    return {'formato': f"{p['width']}x{p['height']} @ {p['r_frame_rate']}", 'duracao_s': round(float(p['duration']), 1), 'cortes_de_cena': cortes(mp4),
            'movimento_medio': round(float(e.mean()), 3), 'movimento_mediano': round(float(np.median(e)), 3),
            'pct_quadros_quase_parados': round(float(parado.mean() * 100), 1), 'maior_trecho_parado_s': round(max(runs, default=0), 2)}


def quadro(mp4, t, out):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', str(mp4), '-frames:v', '1', '-vf', 'scale=360:640', str(out)], check=True)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('antes'); ap.add_argument('depois'); ap.add_argument('pares'); ap.add_argument('--saida', required=True)
    a = ap.parse_args(); out = Path(a.saida); out.mkdir(parents=True, exist_ok=True); pares = json.loads(Path(a.pares).read_text())
    ins = []
    for i, (rot, ta, td) in enumerate(pares):
        quadro(a.antes, ta, out / f'a{i}.jpg'); quadro(a.depois, td, out / f'd{i}.jpg'); ins += [out / f'a{i}.jpg', out / f'd{i}.jpg']
    n = len(pares); args = sum([['-i', str(x)] for x in ins], [])
    filt = ''.join(f"[{2 * i}]drawtext=text='ANTES · {rot}':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@.65[a{i}];[{2 * i + 1}]drawtext=text='DEPOIS · {rot}':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=0x1d6b3a@.85[d{i}];" for i, (rot, _, _) in enumerate(pares))
    lay = '|'.join([f'{i * 360}_0' for i in range(n)] + [f'{i * 360}_640' for i in range(n)])
    filt += ''.join(f'[a{i}]' for i in range(n)) + ''.join(f'[d{i}]' for i in range(n)) + f'xstack=inputs={2 * n}:layout={lay}'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *args, '-filter_complex', filt, '-q:v', '3', str(out / 'antes_depois.jpg')], check=True)
    m = {'antes': metricas(a.antes), 'depois': metricas(a.depois)}
    (out / 'antes_depois.json').write_text(json.dumps(m, ensure_ascii=False, indent=1)); print(json.dumps(m, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
