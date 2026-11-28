"""Sincroniza a animação e as legendas com a duração REAL da narração.

* warp: cada linha do roteiro tem uma janela na animação (anim_ini–anim_fim).
  A fala real dessa linha (ini–fim em tempos.json) é mapeada nessa janela; as
  pausas entre linhas ocupam a transição entre janelas. O vídeo final tem a
  duração da narração e cada plano acompanha a frase dele.
* legendas: o tempo de cada palavra vem do modelo de voz (não é estimado pelo
  número de letras). Os efeitos visuais ligados a palavras (wordT) também passam
  a seguir a fala real.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

LEAD, TAIL = 0.04, 0.30   # mesmos respiros que buildWords() usa dentro de cada janela


def knots(roteiro: dict, tempos: dict, dur_total: float) -> list[list[float]]:
    k = [[0.0, 0.0]]
    for ln, tl in zip(roteiro['linhas'], tempos['linhas']):
        a0, a1 = ln['anim_ini'] + LEAD, ln['anim_fim'] - TAIL
        k.append([tl['ini'], a0])
        k.append([tl['fim'], max(a0 + 0.05, a1)])
    k.append([dur_total, float(roteiro['duracao_animacao'])])
    out = []
    for v, a in k:                                     # estritamente crescente nos dois eixos
        if out and (v <= out[-1][0] + 1e-3 or a < out[-1][1]):
            v, a = max(v, out[-1][0] + 1e-3), max(a, out[-1][1])
        out.append([round(v, 4), round(a, 4)])
    return out


def warp(kn, t):
    if t <= kn[0][0]:
        return kn[0][1]
    for (v0, a0), (v1, a1) in zip(kn, kn[1:]):
        if t <= v1:
            return a0 + (a1 - a0) * (t - v0) / (v1 - v0)
    return kn[-1][1]


def palavras_animacao(tempos, kn):
    return [[round(warp(kn, w['ini']), 4), round(warp(kn, w['fim']), 4)] for w in tempos['palavras']]


SCRIPT = """<script>
// === Narração automática (Kokoro): tempo do áudio -> tempo da animação + legendas pela fala real ===
const WARP=__KNOTS__,WDUR=__DUR__,PAL_T=__PALAVRAS__;
if(PAL_T.length!==WD.length)console.error('narracao: numero de palavras diferente',PAL_T.length,WD.length);
WD.forEach((w,i)=>{if(PAL_T[i]){w.s=PAL_T[i][0];w.e=PAL_T[i][1]}});
CH.splice(0,CH.length,...buildChunks(WD,LINES));
function warpT(t){const k=WARP;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++){if(t<=k[i][0]){const u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]);return k[i-1][1]+(k[i][1]-k[i-1][1])*u}}return k[k.length-1][1]}
const _r=STUDIO.renderAt;STUDIO.renderAt=function(t,o){return _r.call(STUDIO,Math.min(warpT(t),DUR-0.001),o)};STUDIO.duration=()=>WDUR;
STUDIO.warp=warpT;
</script>"""


def montar_html(base_html: str, kn, dur, pal_anim) -> str:
    # remove um bloco de voz anterior (ex.: a versão com a voz gravada) se existir
    base_html = re.sub(r'<script>\s*// (Versão com a voz|=== Narração automática).*?</script>', '', base_html, flags=re.S)
    bloco = (SCRIPT.replace('__KNOTS__', json.dumps(kn)).replace('__DUR__', f'{dur:.3f}')
             .replace('__PALAVRAS__', json.dumps(pal_anim)))
    return base_html.replace('</body>', bloco + '</body>', 1)


def conferir_palavras(roteiro, tempos):
    esperado = [w for ln in roteiro['linhas'] for w in ln['texto'].split()]
    obtido = [w['texto'] for w in tempos['palavras']]
    if esperado != obtido:
        raise SystemExit(f'palavras da narração não batem com o roteiro ({len(obtido)} x {len(esperado)})')


def patch_trilha(script: str, kn, dur: float, saida: str) -> str:
    """Gera a trilha do episódio no tempo novo: troca KN, DUR e o nome do arquivo de saída."""
    s = re.sub(r'^KN=\[.*?\]\]\s*$', 'KN=' + json.dumps(kn), script, count=1, flags=re.M)
    s = re.sub(r'DUR=[\d.]+;', f'DUR={dur:.3f};', s, count=1)
    return s.replace("'trilha-voz.wav'", f"'{saida}.wav'").replace("'trilha-voz.mp3'", f"'{saida}.mp3'")
