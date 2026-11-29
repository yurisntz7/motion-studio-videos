"""Gera a narração de um episódio a partir do roteiro (sem ElevenLabs, sem envio manual).

Entrada: episodios/<id>/narracao.json
  {"personagem_narrador": "narrador",
   "linhas": [{"texto": "...", "anim_ini": 0.2, "anim_fim": 3.0,
               "emocao": "suspense", "velocidade": 1.0, "tom": 0, "pausa_depois": 0.4,
               "personagem": "narrador"}]}
Saída: narracao.wav (48 kHz) + tempos.json (início/fim de cada linha e de cada palavra).

Controles por linha (todos opcionais):
  emocao        predefinição de ritmo, tom, volume e pausas (EMOCOES abaixo)
  velocidade    multiplica a velocidade da emoção (0.5–2.0)
  tom           semitons extras (+ agudo / - grave), sem mudar a duração
  volume_db     ganho extra
  pausa_depois  segundos de silêncio depois da linha
O Kokoro não tem um botão de "emoção": ela é aproximada com ritmo, tom, volume,
pausas e pontuação (?, !, …). Isso está medido e documentado no README.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np

from narracao.kokoro_pt import SR as SR_K, KokoroPT

SR = 48000
AQUI = Path(__file__).resolve().parent

#            velocidade, tom (st), volume (dB), pausa extra depois (s)
EMOCOES = {
    'neutro':     (1.00, 0.0, 0.0, 0.00),
    'calmo':      (0.93, -0.5, -1.0, 0.10),
    'curioso':    (1.00, 0.5, 0.0, 0.00),
    'suspense':   (0.88, -1.0, -1.0, 0.25),
    'preocupado': (0.95, -0.5, 0.0, 0.05),
    'impacto':    (0.90, -1.0, 1.5, 0.20),
    'tensao':     (1.06, 0.3, 1.0, 0.00),
    'empolgado':  (1.08, 1.0, 1.5, 0.00),
    'surpresa':   (1.04, 1.5, 1.0, 0.05),
    'alivio':     (0.95, 0.3, 0.0, 0.10),
    'grave':      (0.90, -0.8, 0.5, 0.15),
}
PAUSA_FRASE = {'.': 0.28, '?': 0.34, '!': 0.30, '…': 0.45, ':': 0.22}
PAUSA_LINHA = 0.35


def personagens() -> dict:
    return json.loads((AQUI / 'personagens.json').read_text())


def frases(texto: str) -> list[str]:
    """Divide a linha em frases (cada frase é gerada separada, com pausa real entre elas)."""
    partes = re.split(r'(?<=[.!?…:])\s+(?=\S)', texto.strip())
    return [p for p in partes if p]


def _ffmpeg_np(audio: np.ndarray, sr_in: int, filtros: str) -> np.ndarray:
    with tempfile.TemporaryDirectory() as d:
        ent = Path(d) / 'e.raw'
        ent.write_bytes(audio.astype(np.float32).tobytes())
        r = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(sr_in), '-ac', '1', '-i', str(ent),
                            '-af', filtros, '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        return np.frombuffer(r.stdout, np.float32).copy()


def processar(audio: np.ndarray, tom: float, ganho_db: float) -> np.ndarray:
    """Reamostra para 48 kHz e aplica tom (rubberband, mantém duração e formantes) e ganho."""
    f = [f'aresample={SR}']
    if abs(tom) > 1e-3:
        f.append(f'rubberband=pitch={2 ** (tom / 12):.5f}:formant=preserved:pitchq=quality')
    if abs(ganho_db) > 1e-3:
        f.append(f'volume={ganho_db:.2f}dB')
    return _ffmpeg_np(audio, SR_K, ','.join(f))


def _linha(kok, ln, p, vel, tom, gan):
    """Gera uma linha (várias frases com pausas). Retorna áudio 48 kHz e tempos relativos."""
    pedacos, palavras, fonemas, t = [], [], [], 0.0
    fs = frases(ln['texto'])
    for fi, fr in enumerate(fs):
        tr = kok.sintetizar(fr, p['voz'], velocidade=max(.5, min(2.0, vel)))
        au = processar(tr.audio, tom, gan)
        esc = len(au) / SR / max(1e-6, len(tr.audio) / SR_K)   # ≈1 (rubberband mantém a duração)
        palavras += [(w.texto, t + w.ini * esc, t + w.fim * esc) for w in tr.palavras]
        fonemas += [(c, t + a * esc, t + b * esc) for c, a, b in tr.fonemas]
        pedacos.append(au)
        t += len(au) / SR
        if fi < len(fs) - 1:
            pz = PAUSA_FRASE.get(fr.rstrip()[-1], 0.25) + (0.12 if len(fr.split()) <= 2 else 0)
            pedacos.append(np.zeros(int(SR * pz), np.float32))
            t += pz
    return np.concatenate(pedacos), palavras, fonemas, t


def narrar(roteiro: dict, kok: KokoroPT, log=print, verificar=None, wer_max=0.12) -> tuple[np.ndarray, dict]:
    """verificar(audio48k, texto) -> (wer, transcricao). Se a linha sair mal entendida,
    é gerada de novo com variações moderadas de ritmo/tom e fica a melhor."""
    pers = personagens()
    pedacos, linhas_t, palavras, verif = [], [], [], []
    t = 0.25                                   # respiro inicial
    pedacos.append(np.zeros(int(SR * t), np.float32))
    padrao = roteiro.get('personagem_narrador', 'narrador')
    for li, ln in enumerate(roteiro['linhas']):
        quem = ln.get('personagem', padrao)
        p = pers[quem]
        vel0, tom0, gan0, pausa_extra = EMOCOES[ln.get('emocao', 'neutro')]
        vel = p.get('velocidade', 1.0) * vel0 * ln.get('velocidade', 1.0)
        tom = p.get('tom', 0.0) + tom0 + ln.get('tom', 0.0)
        gan = gan0 + ln.get('volume_db', 0.0)
        tentativas = [(vel, tom), (vel * 0.94, tom), (vel * 0.9, p.get('tom', 0.0)), (vel * 1.05, tom)]
        melhor = None
        for k, (v, tm) in enumerate(tentativas):
            au, pal, fon, dur = _linha(kok, ln, p, v, tm, gan)
            if verificar is None:
                melhor = (0.0, '', au, pal, fon, dur, k); break
            w, hip = verificar(au, ln['texto'])
            if melhor is None or w < melhor[0]:
                melhor = (w, hip, au, pal, fon, dur, k)
            if w <= ln.get('wer_max', wer_max):
                break
        w, hip, au, pal, fon, dur, k = melhor
        if verificar is not None:
            verif.append({'linha': li, 'wer': round(w, 3), 'tentativas': k + 1 if w <= ln.get('wer_max', wer_max) else len(tentativas),
                          'asr': hip, 'ok': w <= ln.get('wer_max', wer_max)})
        ini_linha = t
        palavras += [{'texto': a, 'ini': round(t + b, 3), 'fim': round(t + c, 3), 'linha': li} for a, b, c in pal]
        reg = {'linha': li, 'id': ln.get('id', str(li)), 'personagem': quem, 'ini': round(ini_linha, 3),
               'fim': round(ini_linha + dur, 3), 'texto': ln['texto']}
        if quem != padrao:                     # personagem em cena: fonemas para a boca
            reg['fonemas'] = [[c, round(t + a, 3), round(t + b, 3)] for c, a, b in fon]
        pedacos.append(au)
        t += dur
        pz = ln.get('pausa_depois', PAUSA_LINHA) + pausa_extra
        pedacos.append(np.zeros(int(SR * pz), np.float32))
        t += pz
        linhas_t.append(reg)
        log(f'  linha {li + 1:2d}/{len(roteiro["linhas"])}  {dur:5.2f} s  {quem:9s} {ln["texto"][:46]}'
            + (f'  [whisper {w:.2f}, {verif[-1]["tentativas"]}x]' if verificar else ''))
    audio = np.concatenate(pedacos)
    out = {'duracao': round(len(audio) / SR, 3), 'linhas': linhas_t, 'palavras': palavras}
    if verif:
        out['verificacao'] = verif
    return audio, out


def salvar_wav(caminho, audio, sr=SR):
    pcm = (np.clip(audio, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(caminho), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('roteiro')
    ap.add_argument('--modelos', default=str(AQUI / 'modelos'))
    ap.add_argument('--saida', required=True)
    ap.add_argument('--verificar', action='store_true', help='ouvir cada linha com o Whisper e refazer as mal entendidas')
    ap.add_argument('--voz-narrador', help='troca a voz do narrador só nesta geração (comparação A/B)')
    a = ap.parse_args()
    rot = json.loads(Path(a.roteiro).read_text())
    kok = KokoroPT(a.modelos)
    if a.voz_narrador:
        global personagens
        base = personagens()
        base[rot.get('personagem_narrador', 'narrador')]['voz'] = a.voz_narrador
        personagens = lambda: base
    ver = None
    if a.verificar:
        from narracao.verificar import verificador
        ver = verificador(a.modelos)
    audio, tempos = narrar(rot, kok, verificar=ver)
    out = Path(a.saida); out.mkdir(parents=True, exist_ok=True)
    salvar_wav(out / 'narracao.wav', audio)
    (out / 'tempos.json').write_text(json.dumps(tempos, ensure_ascii=False, indent=1))
    print('ok', tempos['duracao'], 's')


if __name__ == '__main__':
    main()
