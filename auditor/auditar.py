"""Auditor de qualidade do Motor Cinematográfico V3.

Testes TÉCNICOS automáticos (aprovam/reprovam) e lista de itens ARTÍSTICOS para aprovação humana
(nunca aprovados pela máquina). Regra: produzir -> auditar -> corrigir/re-renderizar -> aprovar -> fila.

uso: python auditor/auditar.py video.mp4 episodio.html tempos.json eventos.json --saida pasta [--modelos narracao/modelos]
"""
from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ))


def sh(*a, **k):
    return subprocess.run(a, capture_output=True, text=True, **k)


def item(nome, ok, valor, criterio, grave=True):
    return {'teste': nome, 'ok': bool(ok), 'valor': valor, 'criterio': criterio, 'bloqueia': grave}


def t_ffprobe(mp4):
    r = json.loads(sh('ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(mp4)).stdout)
    v = next(s for s in r['streams'] if s['codec_type'] == 'video'); a = next(s for s in r['streams'] if s['codec_type'] == 'audio')
    dv, da = float(v['duration']), float(a['duration']); nb = int(v.get('nb_frames', 0))
    return [item('resolução nativa (1080x1920 vertical ou 1920x1080 horizontal)', (v['width'], v['height']) in ((1080, 1920), (1920, 1080)), f"{v['width']}x{v['height']}", '1080x1920 ou 1920x1080'),
            item('60 FPS reais (r e avg)', v['r_frame_rate'] == '60/1' and v['avg_frame_rate'] == '60/1', f"{v['r_frame_rate']} / {v['avg_frame_rate']}", '60/1'),
            item('codecs H.264 + AAC', v['codec_name'] == 'h264' and a['codec_name'] == 'aac', f"{v['codec_name']} + {a['codec_name']}", 'h264 + aac'),
            item('quadros = duração × 60', abs(nb - round(dv * 60)) <= 1, f'{nb} quadros / {dv:.3f} s', '±1 quadro'),
            item('áudio e vídeo com a mesma duração', abs(dv - da) <= 2 / 60, f'vídeo {dv:.3f} s, áudio {da:.3f} s', '≤ 2 quadros'),
            item('pixel yuv420p (compatível com redes)', v.get('pix_fmt') == 'yuv420p', v.get('pix_fmt'), 'yuv420p'),
            item('taxa de bits de vídeo adequada', 3e6 <= float(r['format']['bit_rate']) <= 40e6, f"{float(r['format']['bit_rate']) / 1e6:.1f} Mb/s", '3–40 Mb/s')], dv


def t_integridade(mp4):
    r = sh('ffmpeg', '-v', 'error', '-i', str(mp4), '-f', 'null', '-'); erros = [l for l in r.stderr.splitlines() if l.strip()]
    return [item('decodificação completa sem erros', not erros, erros[:3] or 'sem erros', 'nenhum erro')]


def _energia(mp4):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp4), '-vf', 'scale=108:192', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, 192, 108).astype(np.int16)
    return np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))


def t_movimento(mp4, pausas, planos, dur):
    e = _energia(mp4); fps = 60
    intencional = lambda t: any(a - .1 <= t <= b + .1 for a, b in pausas)
    dup = e < .02; parado = e < .15
    # maiores trechos sem mudança perceptível (excluindo pausas dramáticas declaradas)
    trechos, ini = [], None
    for i, p in enumerate(np.append(parado, False)):
        if p and ini is None: ini = i
        if not p and ini is not None:
            if (i - ini) / fps >= .5: trechos.append((ini / fps, i / fps))
            ini = None
    nao_int = [(round(a, 2), round(b, 2)) for a, b in trechos if not intencional((a + b) / 2) and b < dur - .6]
    pior = max([b - a for a, b in nao_int], default=0)
    cortes = int(np.sum(e > np.median(e) * 8 + 6))
    return [item('sem congelamento não intencional > 1,0 s', pior <= 1.0, {'pior_s': round(pior, 2), 'trechos': nao_int[:8]}, '≤ 1,0 s (pausas declaradas não contam)'),
            item('quadros repetidos (proporção)', dup.mean() < .05, f'{dup.mean() * 100:.2f}% dos quadros', '< 5%'),
            item('movimento médio (dinamismo)', float(e.mean()) > .6, round(float(e.mean()), 3), '> 0,6 (diferença média entre quadros, escala 0–255)', grave=False),
            item('planos', len(planos) >= 15, {'planos': len(planos), 'maior_plano_s': round(max(p['b'] - p['a'] for p in planos if p['b'] < dur + 1), 1)}, '≥ 15 planos; nenhum plano longo sem evolução', grave=False)], e


def t_preto(mp4, dur):
    r = sh('ffmpeg', '-i', str(mp4), '-vf', 'blackdetect=d=0.25:pix_th=0.06', '-an', '-f', 'null', '-')
    bl = [(float(a), float(b)) for a, b in re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', r.stderr)]
    ruins = [x for x in bl if x[0] < dur - .8]  # o fade final é intencional
    return [item('sem tela preta indevida', not ruins, ruins or 'nenhuma', 'só o fade final')]


def t_audio(mp4):
    r = sh('ffmpeg', '-hide_banner', '-i', str(mp4), '-af', 'ebur128=peak=true', '-f', 'null', '-')
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]); tp = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r.stderr)[-1]); lra = float(re.findall(r'LRA:\s+(-?[\d.]+) LU', r.stderr)[-1])
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(mp4), '-f', 's16le', '-ac', '2', '-ar', '48000', '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.int16); clip = int(np.sum(np.abs(x) >= 32700))
    s = sh('ffmpeg', '-i', str(mp4), '-af', 'silencedetect=noise=-55dB:d=1.2', '-vn', '-f', 'null', '-')
    sil = [(float(a), float(b)) for a, b in re.findall(r'silence_start: ([\d.]+)\n.*?silence_end: ([\d.]+)', s.stderr, re.S)]
    return [item('volume integrado −14 LUFS (±1)', abs(I + 14) <= 1, f'{I} LUFS', '−15 a −13 LUFS'),
            item('pico verdadeiro ≤ −1 dBTP', tp <= -1.0, f'{tp} dBTP', '≤ −1,0'),
            item('sem saturação (amostras no limite)', clip == 0, f'{clip} amostras', '0'),
            item('sem silêncio inesperado > 1,2 s', not sil, sil or 'nenhum', 'nenhum'),
            item('variação de loudness (LRA)', lra <= 12, f'{lra} LU', '≤ 12 LU', grave=False)]


def t_narracao(mp4, tempos, modelos, idioma='pt'):
    from narracao.avaliar.asr_whisper import Whisper, carregar_audio, wer
    w = Whisper(Path(modelos) / 'sherpa-onnx-whisper-small', filtros_npz=Path(modelos) / 'mel_filters.npz')
    au = carregar_audio(str(mp4)); res = []
    for l in tempos['linhas']:
        a = au[max(0, int((l['ini'] - .1) * 16000)):int((l['fim'] + .15) * 16000)]; h = w.transcrever(a, idioma=idioma)
        res.append({'linha': l['id'], 'wer': round(wer(l['texto'], h), 3), 'asr': h})
    ruins = [r for r in res if r['wer'] > .15]; media = float(np.mean([r['wer'] for r in res]))
    return [item('pronúncia/inteligibilidade no vídeo final (Whisper)', not ruins, {'wer_medio': round(media, 4), 'linhas_acima_15pct': ruins}, 'nenhuma linha > 15% (mede clareza, não emoção)')], res


async def _pagina(html, tempos, n_amostras=60):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_function('window.STUDIO && document.fonts.status==="loaded"', timeout=60000)
        words = await pg.evaluate('STUDIO.words()')
        ts = sorted({round((p['ini'] + p['fim']) / 2, 3) for p in tempos['palavras']})
        amostra = ts[::max(1, len(ts) // n_amostras)]
        lay = [await pg.evaluate(f'STUDIO.layout({t})') for t in amostra]
        planos = await pg.evaluate('STUDIO.planos()')
        for pl in planos: await pg.evaluate(f"STUDIO.renderAt({(pl['a'] + min(pl['b'], tempos['duracao'])) / 2})")
        pers = await pg.evaluate('STUDIO.personagens()')
        await b.close(); return words, list(zip(amostra, lay)), pers, erros


def t_legendas(html, tempos):
    words, lay, pers, erros = asyncio.run(_pagina(html, tempos))
    dev = max(abs(w[1] - p['ini']) for w, p in zip(words, tempos['palavras'])) if len(words) == len(tempos['palavras']) else 99
    texto_ok = [w[0] for w in words] == [p['texto'] for p in tempos['palavras']]
    fora, cobre, sem = [], [], 0
    for t, L in lay:
        c = L['legenda']; s = L['segura']
        if not c: sem += 1; continue
        if c['x0'] < s['x0'] - 1 or c['x1'] > s['x1'] + 1 or c['y0'] < s['y0'] - 1 or c['y1'] > s['y1'] + 1: fora.append(t)
        for r in L['rostos']:
            if abs(r['y'] - (c['y0'] + c['y1']) / 2) < r['r'] * .8 + (c['y1'] - c['y0']) / 2 and c['x0'] - r['r'] * .8 < r['x'] < c['x1'] + r['r'] * .8: cobre.append((t, r['nome']))
    ident = {k: len(v) for k, v in pers.items()}
    return [item('legenda = texto narrado, palavra por palavra', texto_ok, f'{len(words)} palavras', 'igual ao roteiro'),
            item('sincronia legenda x fala', dev <= .01, f'desvio máximo {dev * 1000:.1f} ms', '≤ 10 ms'),
            item('legendas dentro da área segura (Reels/TikTok/Shorts)', not fora, {'amostras': len(lay), 'fora': fora[:5]}, 'área segura do formato (vertical: x 90–900, y 260–1480; horizontal: x 160–1760, y 90–990)'),
            item('legenda não cobre rosto', not cobre, cobre[:5] or 'nenhum', 'nenhum rosto coberto'),
            item('consistência visual dos personagens', all(v == 1 for v in ident.values()), ident, '1 identidade (pele/cabelo/olhos) por personagem em todos os planos'),
            item('página do episódio sem erros', not erros, erros[:3] or 'sem erros', 'nenhum')]


async def _corpo(html, dur, passo=.1):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page()
        await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_function('window.STUDIO && document.fonts.status==="loaded"', timeout=60000)
        amostras = []
        t = .05
        while t < dur - .05:
            a = await pg.evaluate(f'STUDIO.corpo({t:.4f})'); b2 = await pg.evaluate(f'STUDIO.corpo({t + 1 / 60:.4f})')
            amostras.append((round(t, 3), a, b2)); t += passo
        await b.close(); return amostras


ISENTOS = {'voando', 'sonho', 'caindo', 'correndo'}
def t_fisica_corporal(html, dur, planos=()):
    """Pés no apoio, equilíbrio, sem patinar e joelhos no sentido anatômico (amostras a cada 0,1 s + quadro seguinte)."""
    am = asyncio.run(_corpo(html, dur)); flutua, desequil, patina, joelho, n = [], [], [], [], 0
    corte = lambda t: any(p['a'] - ((p.get('trans') or {}).get('d') or 0) / 2 - .02 <= t + 1 / 60 and t <= p['a'] + ((p.get('trans') or {}).get('d') or 0) / 2 + .02 for p in planos)
    for t, A, B in am:
        for i, c in enumerate(A):
            if c['estado'] in ISENTOS or abs(c.get('rot') or 0) > .05: continue
            n += 1; s = c['s']
            contato = [k for k, y in enumerate(c['contato']) if y >= -3 or c['estado'] in ('subindo',)]
            if c['estado'] in ('em_pe', 'andando', 'agachado', 'levantando', 'subindo'):
                if not contato: flutua.append((t, c['nome'], 'nenhum pé no chão'))
                elif any(c['gap'][k] > 6 for k in contato): flutua.append((t, c['nome'], f"pé não alcança o apoio ({max(c['gap'][k] for k in contato):.0f} px)"))
            if c['estado'] in ('em_pe', 'agachado') and contato:
                xs = [c['pes'][k][0] for k in contato]; marg = 60 * s
                if not (min(xs) - marg <= c['com'][0] <= max(xs) + marg): desequil.append((t, c['nome'], round(c['com'][0] - sum(xs) / len(xs))))
            if c['estado'] in ('sentado', 'deitado'):
                ap = c['apoios'].get('assento', c['apoios'].get('cama'))
                if ap is None: flutua.append((t, c['nome'], f"{c['estado']} sem apoio declarado"))
            if not all(c['joelhos']): joelho.append((t, c['nome']))
            if c['estado'] in ('em_pe', 'andando', 'subindo') and i < len(B) and B[i]['nome'] == c['nome'] and not corte(t):
                for k in contato:
                    if c['contato'][k] >= -1 and B[i]['contato'][k] >= -1:
                        d = abs(B[i]['pes'][k][0] - c['pes'][k][0])
                        if d > 4 * s: patina.append((t, c['nome'], round(d, 1)))
    return [item('física corporal: pés apoiados (sem flutuar)', not flutua, {'amostras': n, 'falhas': flutua[:6], 'total': len(flutua)}, 'pé de apoio a ≤ 6 px do chão/degrau; sentado/deitado com apoio'),
            item('física corporal: equilíbrio (centro de massa sobre a base)', not desequil, {'falhas': desequil[:6], 'total': len(desequil)}, 'em pé/agachado: centro de massa dentro da base dos pés ± margem'),
            item('física corporal: pé de apoio não desliza', not patina, {'falhas': patina[:6], 'total': len(patina)}, '≤ 4 px por quadro com o pé no chão'),
            item('física corporal: articulações no sentido anatômico', not joelho, {'falhas': joelho[:6], 'total': len(joelho)}, 'joelho dobra para a frente')]


ARTISTICO = ['Identidade visual (meta 9)', 'Personagens: anatomia, expressões, continuidade (meta 9)', 'Cenários e profundidade (meta 9)', 'Dinamismo e câmera (meta 9)',
             'Legendas: leitura e estética (meta 9)', 'Narrativa visual e ritmo (meta 9)', 'Estética cinematográfica (meta 9)', 'Naturalidade vocal — escuta comparativa pm_alex × pm_santa (meta 9)',
             'Precisão científica percebida (revisar a lista de fatos)', 'Aprovação final para publicar']


def main():
    ap = argparse.ArgumentParser(); ap.add_argument('mp4'); ap.add_argument('html'); ap.add_argument('tempos'); ap.add_argument('eventos')
    ap.add_argument('--saida', required=True); ap.add_argument('--idioma', default='pt'); ap.add_argument('--modelos', default=str(RAIZ / 'narracao' / 'modelos'))
    a = ap.parse_args(); out = Path(a.saida); out.mkdir(parents=True, exist_ok=True)
    tempos = json.loads(Path(a.tempos).read_text()); ev = json.loads(Path(a.eventos).read_text())
    rel = {'video': str(a.mp4), 'tecnico': [], 'artistico_humano': [{'item': x, 'nota': None, 'aprovado': None} for x in ARTISTICO]}
    r, dur = t_ffprobe(a.mp4); rel['tecnico'] += r
    rel['tecnico'] += t_integridade(a.mp4)
    r, e = t_movimento(a.mp4, ev['pausas'], ev['planos'], dur); rel['tecnico'] += r; np.save(out / 'energia.npy', e)
    rel['tecnico'] += t_preto(a.mp4, dur)
    rel['tecnico'] += t_audio(a.mp4)
    r, rel['narracao_por_linha'] = t_narracao(a.mp4, tempos, a.modelos, a.idioma); rel['tecnico'] += r
    rel['tecnico'] += t_legendas(a.html, tempos)
    rel['tecnico'] += t_fisica_corporal(a.html, dur, ev['planos'])
    bloq = [t for t in rel['tecnico'] if not t['ok'] and t['bloqueia']]
    rel['resultado_tecnico'] = 'APROVADO' if not bloq else 'REPROVADO'
    rel['resultado_final'] = 'AGUARDANDO APROVAÇÃO HUMANA' if not bloq else 'REPROVADO — corrigir e renderizar de novo'
    (out / 'auditoria.json').write_text(json.dumps(rel, ensure_ascii=False, indent=1))
    md = [f"# Auditoria — {Path(a.mp4).name}", '', f"**Técnico (automático): {rel['resultado_tecnico']}** · Final: {rel['resultado_final']}", '', '| Teste | Resultado | Valor | Critério |', '|---|---|---|---|']
    for t in rel['tecnico']: md.append(f"| {t['teste']} | {'✅' if t['ok'] else ('❌' if t['bloqueia'] else '⚠️')} | {json.dumps(t['valor'], ensure_ascii=False) if not isinstance(t['valor'], str) else t['valor']} | {t['criterio']} |")
    md += ['', '## Aprovação artística (humana — a máquina não aprova)', ''] + [f'- [ ] {x}' for x in ARTISTICO]
    (out / 'auditoria.md').write_text('\n'.join(md))
    print('\n'.join(md[:4 + len(rel['tecnico']) + 2]))


if __name__ == '__main__':
    main()
