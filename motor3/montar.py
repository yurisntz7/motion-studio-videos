"""Monta o HTML do episódio: módulos do motor + tempos reais da narração + roteiro de planos.
uso: python motor3/montar.py episodios/h02-v3/h02v3.js saida/voz/tempos.json saida/episodio.html [--cauda 1.2]"""
import argparse, json
from pathlib import Path
AQUI = Path(__file__).resolve().parent
MODULOS = ['nucleo.js', 'camera.js', 'direcao.js', 'direcao_c81.js', 'luz.js', 'perspectiva.js', 'personagens.js', 'acoes.js', 'cenarios.js', 'cenarios2.js', 'moveis_persp.js', 'moveis_persp_c72.js', 'cenas_persp.js', 'fisica.js', 'efeitos.js', 'legendas.js', 'linha_do_tempo.js']
def montar(ep_js, tempos_json, saida, cauda=1.2):
    t = json.loads(Path(tempos_json).read_text()); t['duracao'] = round(t['duracao'] + cauda, 3)
    js = '\n'.join((AQUI / m).read_text() for m in MODULOS)
    html = ('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Motor Cinematográfico V3</title>'
            '<style>html,body{margin:0;background:#000}canvas{display:block;height:100vh;margin:auto}</style></head><body>'
            '<canvas id="c" width="1080" height="1920"></canvas>'
            f'<script>const TEMPOS={json.dumps(t, ensure_ascii=False)};</script>'
            f'<script>{js}\n{Path(ep_js).read_text()}\nrenderAt(0);</script></body></html>')
    Path(saida).write_text(html); return t['duracao']
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('ep'); a.add_argument('tempos'); a.add_argument('saida'); a.add_argument('--cauda', type=float, default=1.2)
    x = a.parse_args(); print('ok', montar(x.ep, x.tempos, x.saida, x.cauda), 's')
