"""Monta o HTML do episódio: módulos do motor + tempos reais da narração + roteiro de planos.
uso: python motor3/montar.py episodios/h02-v3/h02v3.js saida/voz/tempos.json saida/episodio.html [--cauda 1.2] [--formato 1920x1080]
--formato: 1080x1920 (vertical, padrão: Shorts/Reels/TikTok) ou 1920x1080 (horizontal: YouTube longo)."""
import argparse, json
from pathlib import Path
AQUI = Path(__file__).resolve().parent
MODULOS = ['nucleo.js', 'camera.js', 'direcao.js', 'direcao_c81.js', 'formato.js', 'luz.js', 'perspectiva.js', 'personagens.js', 'acoes.js', 'cenarios.js', 'cenarios2.js', 'moveis_persp.js', 'moveis_persp_c72.js', 'cenas_persp.js', 'c11_espaco.js', 'c11_espaco_v2.js', 'c11_texturas.js', 'c11_ciencia.js', 'oceano.js', 'fisica.js', 'efeitos.js', 'legendas.js', 'linha_do_tempo.js']
def montar(ep_js, tempos_json, saida, cauda=1.2, formato='1080x1920'):
    fw, fh = (int(v) for v in formato.lower().split('x'))
    t = json.loads(Path(tempos_json).read_text()); t['duracao'] = round(t['duracao'] + cauda, 3)
    js = '\n'.join((AQUI / m).read_text() for m in MODULOS)
    html = ('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Motor Cinematográfico V3</title>'
            '<style>html,body{margin:0;background:#000}canvas{display:block;height:100vh;margin:auto}</style></head><body>'
            f'<canvas id="c" width="{fw}" height="{fh}"></canvas>'
            f'<script>const TEMPOS={json.dumps(t, ensure_ascii=False)};window.FORMATO={{w:{fw},h:{fh}}};</script>'
            f'<script>{js}\n{Path(ep_js).read_text()}\nrenderAt(0);</script></body></html>')
    Path(saida).write_text(html); return t['duracao']
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('ep'); a.add_argument('tempos'); a.add_argument('saida'); a.add_argument('--cauda', type=float, default=1.2); a.add_argument('--formato', default='1080x1920')
    x = a.parse_args(); print('ok', montar(x.ep, x.tempos, x.saida, x.cauda, x.formato), 's')
