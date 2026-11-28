"""Sonoplastia e trilha geradas por código (sem arquivos de terceiros = livres para monetização).

Entrada: eventos (cues) e trechos de música exportados pelo episódio (STUDIO.cues()/musica()).
Saída: musica.wav e efeitos.wav (48 kHz estéreo), separados para a mixagem abaixar mais a música
que os efeitos quando a voz fala.
"""
from __future__ import annotations

import json
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
R = np.random.default_rng(2026)


# ---------------- utilidades ----------------
def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=.01, r=.2, sus=1.0):
    t = np.arange(n) / SR; d = n / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((d - t) / max(r, 1e-4), 0, 1) * sus
def filtro(x, tipo, f, ordem=2):
    f = np.atleast_1d(f) / (SR / 2); f = np.clip(f, 1e-4, .999)
    return sosfilt(butter(ordem, f if len(f) > 1 else f[0], btype=tipo, output='sos'), x)
def ruido(d): return R.standard_normal(int(SR * d))
def rosa(d):  # ruído rosa aproximado
    w = ruido(d); X = np.fft.rfft(w); f = np.fft.rfftfreq(len(w), 1 / SR); X[1:] /= np.sqrt(f[1:]); X[0] = 0; y = np.fft.irfft(X, len(w)); return y / (np.abs(y).max() + 1e-9)
def _ad(y, s, i):
    if 0 <= i < len(y): j = min(len(y), i + len(s)); y[i:j] += s[:j - i]
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
def ir_sala(d=2.2, brilho=3000, dec=3.0):
    n = int(SR * d); x = R.standard_normal((n, 2)) * np.exp(-np.arange(n) / SR * dec)[:, None]
    for c in range(2): x[:, c] = filtro(x[:, c], 'low', brilho)
    x[:int(SR * .012)] = 0; return x / np.abs(x).max()


class Pista:
    def __init__(self, dur):
        self.n = int(SR * dur); self.L = np.zeros(self.n); self.Rr = np.zeros(self.n)
    def add(self, sig, t0, g=1.0, pan=0.0):
        i = int(t0 * SR)
        if i >= self.n: return
        if i < 0: sig = sig[-i:]; i = 0
        j = min(self.n, i + len(sig)); s = sig[:j - i] * g
        self.L[i:j] += s * np.sqrt((1 - pan) / 2); self.Rr[i:j] += s * np.sqrt((1 + pan) / 2)
    def add_st(self, l, r, t0, g=1.0):
        i = int(t0 * SR); j = min(self.n, i + len(l))
        if j > i: self.L[i:j] += l[:j - i] * g; self.Rr[i:j] += r[:j - i] * g
    def stereo(self): return np.stack([self.L, self.Rr], 1)


# ---------------- efeitos ----------------
def vento(d, f0=400, f1=900, rajada=.5, forca=1.0, cresce=None):
    n = int(SR * d); x = rosa(d); t = np.arange(n) / SR
    mod = 1 + rajada * np.sin(2 * np.pi * (.23 * t + .5 * np.sin(.37 * t))) * np.sin(2 * np.pi * .11 * t + 1)
    lo = filtro(x, 'band', [f0 * .5, f0 * 2]); hi = filtro(x, 'band', [f1 * .7, f1 * 2.4]) * .35
    y = (lo + hi) * mod; g = np.linspace(0, 1, n) ** 1.6 if cresce else 1
    return norm(y) * env(n, .4, .6) * g * forca
def whoosh(d=.6, f=1200, g=.6):
    n = int(SR * d); x = ruido(d); y = filtro(x, 'band', [f * .4, f * 1.6]); e = np.sin(np.pi * np.arange(n) / n) ** 2; return norm(y * e) * g
def impacto(f=55, d=1.4, g=1.0):
    t = t_(d); s = np.sin(2 * np.pi * (f + 70 * np.exp(-t * 18)) * t) * np.exp(-t * 3.2); c = filtro(ruido(d), 'band', [80, 900]) * np.exp(-t * 14) * .5; return norm(s + c) * g
def sub_boom(d=2.5): t = t_(d); return np.sin(2 * np.pi * (34 + 30 * np.exp(-t * 4)) * t) * np.exp(-t * 1.6)
def estalo(d=.25, g=.6): t = t_(d); return filtro(ruido(d), 'high', 1500) * np.exp(-t * 30) * g
def vidro(forca=1.0):
    d = 1.6; t = t_(d); y = np.zeros(len(t))
    for k in range(int(14 * forca) + 4):
        t0 = R.random() * .5; f = 2500 + R.random() * 5500; i = int(t0 * SR); tt = np.arange(len(y) - i) / SR
        y[i:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * (18 + R.random() * 20)) * (.3 + R.random() * .7)
    y += filtro(ruido(d), 'high', 3000) * np.exp(-t * 9) * .6; return norm(y) * .7 * forca
def estrondo_sonico():  # onda N dupla: "bum-bum"
    y = np.zeros(int(SR * 2.4))
    for t0, g in ((0, 1), (.12, .85)):
        t = t_(1.8); s = filtro(ruido(1.8), 'low', 160) * np.exp(-t * 3) * 4 + np.sin(2 * np.pi * 42 * t) * np.exp(-t * 2.5)
        s[:int(SR * .006)] *= np.linspace(0, 1, int(SR * .006)); i = int(t0 * SR); _ad(y, s * g, i)
    return norm(y)
def passo(forca=.5): t = t_(.12); return filtro(ruido(.12), 'band', [200, 2500]) * np.exp(-t * 60) * forca * .5
def passaros(d):
    y = np.zeros(int(SR * d)); t0 = .2
    while t0 < d - .6:
        f0 = 2600 + R.random() * 1400
        for k in range(3):
            dd = .07 + R.random() * .06; t = t_(dd); f = np.linspace(f0, f0 * (1.25 if k < 2 else .8), len(t))
            s = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), .005, dd * .5); i = int((t0 + k * .11) * SR); _ad(y, s, i)
        t0 += .9 + R.random() * 1.6
    return y * .25
def cidade(d):
    tr = filtro(rosa(d), 'band', [60, 400]) * .5; buz = np.zeros(int(SR * d))
    for k in range(int(d / 3)):
        t0 = R.random() * (d - 1); tt = t_(.35); s = (np.sign(np.sin(2 * np.pi * 420 * tt)) * .3 + np.sign(np.sin(2 * np.pi * 530 * tt)) * .3) * env(len(tt), .01, .05); s = filtro(s, 'low', 1800); i = int(t0 * SR); _ad(buz, s * .25, i)
    return (norm(tr) * .5 + buz) * env(int(SR * d), .8, .8)
def veiculo(d=3.0, f=90, perto=.5):  # passagem com efeito Doppler aproximado
    t = t_(d); dop = 1 + .12 * np.tanh((d / 2 - t) * 2.5); fase = 2 * np.pi * np.cumsum(f * dop) / SR
    motor = (np.sin(fase) + .5 * np.sin(2 * fase) + .3 * np.sin(3.1 * fase)); pneu = filtro(ruido(d), 'band', [300, 3000]) * .6
    a = np.exp(-((t - d / 2) / (d / (4 + 4 * perto))) ** 2); return norm((filtro(motor, 'low', 900) + pneu) * a) * (.4 + .5 * perto)
def agua(d, onda=False):
    x = filtro(rosa(d), 'band', [150, 2500]); t = t_(d); m = .6 + .4 * np.sin(2 * np.pi * .18 * t) ** 2
    y = x * m
    if onda: y = y * np.linspace(.2, 1, len(y)) ** 2 + filtro(ruido(d), 'low', 120) * np.linspace(0, 1, len(y)) ** 3 * 2
    return norm(y) * env(len(t), .5, .8)
def riser(d): t = t_(d); f = 80 * (6 ** (t / d)); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + filtro(ruido(d), 'band', [400, 4000]) * (t / d) ** 2; return norm(s) * (t / d) ** 1.5 * .8
def drone(d, base=38): t = t_(d); s = sum(np.sin(2 * np.pi * mtof(base + iv) * t + k) / (k + 1) for k, iv in enumerate([0, 7, 12, 15])); return norm(filtro(s, 'low', 900)) * env(len(t), 1.2, 1.2) * .7
def rebobinar_som(): d = .8; t = t_(d); f = np.linspace(2200, 180, len(t)); s = np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + filtro(ruido(d), 'band', [500, 5000]) * .4; return norm(s) * env(len(t), .05, .2) * .6
def pausa_som(): d = .9; t = t_(d); s = np.sin(2 * np.pi * 880 * t) * np.exp(-t * 6) * .4 + np.sin(2 * np.pi * 1320 * t) * np.exp(-t * 8) * .25; return s + filtro(ruido(d), 'high', 2000) * np.exp(-t * 20) * .3
def tom_congelado(d): t = t_(d); s = np.sin(2 * np.pi * 220 * t) * .2 + np.sin(2 * np.pi * 330.5 * t) * .15 + np.sin(2 * np.pi * 440 * t + np.sin(2 * np.pi * 5 * t)) * .08; return s * env(len(t), .4, .6)
def relogio(d, per=.9):
    y = np.zeros(int(SR * d)); t0 = 0.0
    while t0 < d - .1:
        tt = t_(.05); s = np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 120); i = int(t0 * SR); _ad(y, s * .35, i); t0 += per
    return y
def quebra_madeira(): d = 1.8; t = t_(d); s = filtro(ruido(d), 'band', [120, 1600]) * (np.exp(-t * 4) + .5 * np.exp(-np.abs(t - .25) * 20)); return norm(s + impacto(70, d, .6)) * .9
def metal_capota():
    d = 2.4; y = impacto(60, d, .8); t = t_(d)
    # ressoa metálico
    for f in (311, 467, 733): y = y + np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) * .15
    for k in range(3):
        i = int((.5 + k * .55) * SR); s = impacto(80, .8, .5); _ad(y, s, i)
    return norm(y)


def bip(f=1800, d=.12, g=.4): t = t_(d); return np.sin(2 * np.pi * f * t) * env(len(t), .004, .03) * g
def despertador(d=1.6):
    y = np.zeros(int(SR * d))
    for k in range(int(d / .25)): _ad(y, bip(2600, .1, .5) + bip(3200, .1, .25), int(k * .25 * SR))
    return y
def notificacao(): y = np.zeros(int(SR * .5)); _ad(y, bip(1320, .12, .5), 0); _ad(y, bip(1760, .18, .5), int(.12 * SR)); return y
def teclado(d):
    y = np.zeros(int(SR * d)); t0 = 0
    while t0 < d - .05: tt = t_(.03); _ad(y, filtro(ruido(.03), 'band', [1500, 6000]) * np.exp(-tt * 200) * .5, int(t0 * SR)); t0 += .06 + R.random() * .1
    return y
def brilho_som(): t = t_(1.5); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 3) for f in (1568, 2093, 2637)) * .15
def moedas(d):
    y = np.zeros(int(SR * d))
    for k in range(int(d * 14)):
        tt = t_(.15); f = 3000 + R.random() * 3000; _ad(y, (np.sin(2 * np.pi * f * tt) + .5 * np.sin(2 * np.pi * f * 1.5 * tt)) * np.exp(-tt * 40) * .3, int(R.random() * (d - .2) * SR))
    return y
def chuva_som(d): return filtro(rosa(d), 'band', [800, 7000]) * env(int(SR * d), .6, .8) * .8 + teclado(d) * .15
def caixa_reg(): y = bip(2200, .08, .3); z = np.zeros(int(SR * .6)); _ad(z, y, 0); t = t_(.5); _ad(z, np.sin(2 * np.pi * 3000 * t) * np.exp(-t * 6) * .3, int(.08 * SR)); return z
def violao_som(d, raiz=52):
    y = np.zeros(int(SR * d)); t0 = 0; prog = [0, 5, 7, 0]; b = 0
    while t0 < d - .5:
        for k, iv in enumerate([0, 7, 12, 16, 12, 7]):
            f = mtof(raiz + prog[b % 4] + iv); tt = t_(1.2); s = sum(np.sin(2 * np.pi * f * h * tt) * np.exp(-tt * (3 + h * 2)) / h for h in range(1, 5)); _ad(y, s * .12, int((t0 + k * .18) * SR))
        t0 += 1.1; b += 1
    return y

def sonho_som(d):
    t = t_(d); y = sum(np.sin(2 * np.pi * f * t + np.sin(2 * np.pi * .3 * t) * 2) for f in (523.3, 659.3, 784, 1046.5)) * .08
    return (y + filtro(rosa(d), 'band', [2000, 8000]) * .05) * env(len(t), .8, 1.0)
def vibracao(d):
    t = t_(d); on = (np.floor(t / .45) % 2 == 0).astype(float); return np.sin(2 * np.pi * 150 * t) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 30 * t))) * on * .35
def queda_som(): d = 1.3; t = t_(d); s = whoosh(d, 900, .8) * np.linspace(.3, 1, len(t)); return s + riser(d) * .2
def tv_som(d):
    t = t_(d); voz = filtro(rosa(d), 'band', [300, 2500]) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 3.3 * t) * np.sin(2 * np.pi * .7 * t)))
    return filtro(voz, 'low', 2200) * env(len(t), .3, .5) * .25

def gerar_efeitos(cues, dur):
    p = Pista(dur); rev = Pista(dur)
    for c in cues:
        t, k = c['t'], c['tipo']; d = c.get('dur', 2.0); fz = c.get('forca', 1.0)
        if k == 'drone_suspense': p.add(drone(d, 38), t, .5)
        elif k == 'rebobinar': p.add(rebobinar_som(), t, .7)
        elif k == 'ambiente_cidade': p.add(cidade(d), t, .45)
        elif k == 'onibus_passa': p.add(veiculo(3.5, 70, .4), t, .55, -.3)
        elif k == 'moto_passa': p.add(veiculo(2.2, 140, .5), t, .45, .3)
        elif k == 'carro_passa': p.add(veiculo(1.6, 95, c.get('perto', .6)), t - .5, .7, .2)
        elif k == 'passaros': p.add(passaros(d), t, .5, .3)
        elif k == 'passo': p.add(passo(fz), t, .7, -.1)
        elif k == 'regador': p.add(agua(1.2) * .3, t, .25, .4)
        elif k == 'subida': p.add(whoosh(d, 900, .5), t, .8); p.add(riser(d) * .4, t, .6)
        elif k == 'espaco': p.add(drone(d, 45) * .5, t, .45)
        elif k == 'vento_folhas': p.add(vento(d, 600, 1800, .3, .5), t, .5)
        elif k == 'rio': p.add(agua(d), t, .4, -.2)
        elif k == 'whoosh': p.add(whoosh(.5, 1500, .6), t - .1, .8)
        elif k == 'riser': p.add(riser(d), t, .7); rev.add(riser(d), t, .3)
        elif k == 'vento_para': p.add(vento(d, 500, 1200, .2, .25) * np.linspace(1, 0, int(SR * d)), t, .5)
        elif k == 'impacto_parada': s = impacto(48, 2.2, 1.0); p.add(s, t, 1.0); rev.add(s, t, .6); p.add(estalo(.3, .8), t, .8)
        elif k == 'sub_boom': p.add(sub_boom(), t, .9)
        elif k == 'vidro': p.add(vidro(fz), t, .55, .35); rev.add(vidro(fz), t, .25)
        elif k == 'vento_rajada': p.add(vento(d, 300, 1200, .6, fz), t, .8)
        elif k == 'camera_lenta': p.add(vento(d, 120, 400, .3, .7), t, .6); p.add(drone(d, 31) * .6, t, .5)
        elif k == 'estrondo_sonico': s = estrondo_sonico(); p.add(s, t, 1.0); rev.add(s, t, .5)
        elif k == 'pausa': p.add(pausa_som(), t, .7)
        elif k == 'tom_congelado': p.add(tom_congelado(d), t, .5)
        elif k == 'vento_crescente': p.add(vento(d, 250, 900, .5, 1.0, cresce=True), t, .9)
        elif k == 'rajada_forte': p.add(vento(2.5, 200, 1000, .7, 1.0), t, .9)
        elif k == 'vento_furacao': p.add(vento(d, 250, 1100, .5, .8), t, .7)
        elif k == 'vento_extremo': p.add(vento(d, 160, 900, .6, 1.0), t, 1.0); p.add(filtro(ruido(d), 'low', 90) * .8 * env(int(SR * d), .3, .5), t, .6)
        elif k == 'telhado_arranca': p.add(metal_capota() * .7, t, .7, -.3)
        elif k == 'arvore_quebra': p.add(quebra_madeira(), t, .85, .3)
        elif k == 'carro_capota': p.add(metal_capota(), t, .9); rev.add(metal_capota(), t, .4)
        elif k == 'mar_calmo': p.add(agua(d), t, .45)
        elif k == 'tsunami': p.add(agua(d, True), t, .9); p.add(filtro(rosa(d), 'low', 200) * np.linspace(0, 1, int(SR * d)) ** 2, t, .7)
        elif k == 'onda_quebra': s = impacto(40, 2.5, 1.0) + agua(2.5, True) * .8; p.add(s, t, .9); rev.add(s, t, .5)
        elif k == 'agua_escorre': p.add(agua(d) * .5, t, .35)
        elif k == 'relogio_lento': p.add(relogio(d, .7), t, .5)
        elif k == 'calor': p.add(filtro(rosa(d), 'band', [80, 300]) * env(int(SR * d), .5, .5), t, .35)
        elif k in ('vento_gelado', 'vento_suave'): p.add(vento(d, 700, 2200, .4, .45 if k == 'vento_suave' else .7), t, .6)
        elif k == 'despertador': p.add(despertador(d), t, .35, .2)
        elif k == 'notificacao': p.add(notificacao(), t, .6)
        elif k in ('bip_caixa', 'bip_monitor'): p.add(bip(2400 if k == 'bip_caixa' else 1000, .15, .5), t, .6); p.add(bip(2400 if k == 'bip_caixa' else 1000, .15, .5), t + (.2 if k == 'bip_caixa' else .6), .5)
        elif k == 'teclado': p.add(teclado(d), t, .5)
        elif k == 'brilho': p.add(brilho_som(), t, .5); rev.add(brilho_som(), t, .4)
        elif k == 'impacto_suave': s = impacto(60, 1.4, .6); p.add(s, t, .6); rev.add(s, t, .4)
        elif k == 'flash_som': p.add(whoosh(.4, 2500, .5), t - .15, .6); p.add(estalo(.2, .4), t, .4)
        elif k == 'moedas': p.add(moedas(d), t, .6)
        elif k == 'zumbido_servidor': p.add(filtro(rosa(d), 'band', [80, 400]) * env(int(SR * d), .2, .3) + np.sin(2 * np.pi * 120 * t_(d)) * .1, t, .4)
        elif k == 'chuva': p.add(chuva_som(d), t, .5)
        elif k == 'caixa_registradora': p.add(caixa_reg(), t, .5)
        elif k == 'violao': p.add(violao_som(d), t, .45, .3)
        elif k == 'sonho': p.add(sonho_som(d), t, .5); rev.add(sonho_som(d), t, .4)
        elif k == 'vibracao': p.add(vibracao(d), t, .45, .3)
        elif k == 'queda': p.add(queda_som(), t, .8)
        elif k == 'tv_noticias': p.add(tv_som(d), t, .2, .4)
        else: print('cue sem som:', k, file=sys.stderr)
    out = p.stereo(); ir = ir_sala(1.6, 3500, 3.5)
    wet = np.stack([fftconvolve(rev.L, ir[:, 0])[:p.n], fftconvolve(rev.Rr, ir[:, 1])[:p.n]], 1)
    return out + wet * .35


# ---------------- trilha ----------------
ESCALAS = {'manha': (60, [0, 4, 7, 11, 14]), 'esperanca': (62, [0, 4, 7, 9, 14]), 'final': (60, [0, 4, 7, 12, 16]),
           'suspense': (50, [0, 3, 7, 10]), 'tensao': (50, [0, 3, 7, 8]), 'impacto': (38, [0, 3, 7]), 'maravilha': (62, [0, 2, 6, 7, 11])}
PROG = {'manha': [0, 7, 9, 5], 'esperanca': [0, 5, 9, 7], 'final': [5, 7, 0, 0], 'suspense': [0, 0, 8, 7], 'tensao': [0, 8, 3, 7], 'impacto': [0, 0, 1, 0], 'maravilha': [0, 2, 0, 7]}
def nota_piano(f, d, g=.3):
    t = t_(d); s = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (2.5 + h * 1.6)) / h ** 1.2 for h in range(1, 6)); return s * g * env(len(t), .003, .15)
def pad(freqs, d, g=.15, brilho=1800):
    t = t_(d); s = np.zeros(len(t))
    for f in freqs:
        for det in (-.12, .12): s += np.sin(2 * np.pi * f * (1 + det / 100) * t + R.random() * 6) + .3 * np.sin(4 * np.pi * f * t)
    return filtro(s, 'low', brilho) * g * env(len(t), .8, 1.2) / max(1, len(freqs))
def cordas_ostinato(f, d, bpm, g=.2):
    t = t_(d); passo_ = 60 / bpm / 4; s = (2 * ((t * f) % 1) - 1); s = filtro(s, 'low', 1400); e = np.exp(-((t % passo_) / passo_) * 3.5); return s * e * g
def braam(f, d, g=.5):
    t = t_(d); s = sum((2 * ((t * f * k * (1 + .004 * j)) % 1) - 1) for k in (1, 2) for j in (-1, 1))
    k = np.exp(-t * 1.8); y = filtro(s, 'low', 1800) * k + filtro(s, 'low', 260) * (1 - k)
    return y * env(len(t), .02, .8) * g
def tambor(g=.6): t = t_(.6); return (np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 25)) * t) * np.exp(-t * 7) + filtro(ruido(.6), 'band', [100, 600]) * np.exp(-t * 20) * .4) * g
def sino(f, g=.2): t = t_(2.5); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) + .3 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t * 2) * g

def secao(clima, d, intens):
    if clima == 'silencio' or d <= 0: return np.zeros(int(SR * d))
    raiz, esc = ESCALAS[clima]; prog = PROG[clima]; bpm = {'manha': 96, 'esperanca': 84, 'final': 80, 'suspense': 60, 'tensao': 112, 'impacto': 90, 'maravilha': 70}[clima]
    barra = 4 * 60 / bpm; y = np.zeros(int(SR * d)); t0 = 0.0; b = 0
    while t0 < d:
        g = prog[b % len(prog)]; acorde = [mtof(raiz + g + iv - 12) for iv in esc[:3]]; bd = min(barra + 1.2, d - t0 + 1.2)
        s = pad(acorde, bd, .22 if clima in ('suspense', 'maravilha', 'esperanca', 'final') else .14); i = int(t0 * SR); _ad(y, s, i)
        if clima in ('manha', 'esperanca', 'final', 'maravilha'):
            for k in range(8):
                nt = raiz + g + esc[(k * 2 + b) % len(esc)] + (12 if k % 4 == 3 else 0); s = nota_piano(mtof(nt), .9, .16 if clima != 'maravilha' else .1); i = int((t0 + k * barra / 8) * SR)
                _ad(y, s, i)
        if clima == 'maravilha' and b % 2 == 0: s = sino(mtof(raiz + 24 + g), .12); i = int(t0 * SR); _ad(y, s, i)
        if clima == 'suspense':
            s = drone(min(barra, d - t0) + .5, raiz - 12) * .5; i = int(t0 * SR); _ad(y, s, i)
            if b % 2 == 1: s = sino(mtof(raiz + 27 + g), .08); _ad(y, s, i)
        if clima == 'tensao':
            s = cordas_ostinato(mtof(raiz + g - 12), min(barra, d - t0), bpm, .22); i = int(t0 * SR); _ad(y, s, i)
            for k in (0, 2.5): s = tambor(.35); i = int((t0 + k * barra / 4) * SR); _ad(y, s, i)
        if clima == 'impacto':
            s = braam(mtof(raiz + g), min(barra, d - t0) + .5, .5); i = int(t0 * SR); _ad(y, s, i)
            for k in (0, 1, 1.5, 3): s = tambor(.6); i = int((t0 + k * barra / 4) * SR); _ad(y, s, i)
        t0 += barra; b += 1
    return norm(y) * (.35 + .65 * intens)

def gerar_musica(trechos, dur):
    p = Pista(dur); xf = .6
    for tr in trechos:
        a, b = tr['a'], tr['b']; d = b - a + xf
        s = secao(tr['clima'], d, tr['intens'])
        if len(s): n = len(s); e = np.minimum(1, np.minimum(np.arange(n) / (SR * xf), (n - np.arange(n)) / (SR * xf))); p.add(s * e, a - xf / 2, 1.0)
    ir = ir_sala(2.6, 4200, 2.4); m = p.stereo()
    wet = np.stack([fftconvolve(m[:, 0], ir[:, 0])[:p.n], fftconvolve(m[:, 1], ir[:, 1])[:p.n]], 1)
    out = m * .75 + wet * .3; return out / (np.abs(out).max() + 1e-9) * .9

def salvar(caminho, x):
    x = np.clip(x, -1, 1); pcm = (x * 32767).astype(np.int16)
    with wave.open(str(caminho), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())

if __name__ == '__main__':
    ev = json.loads(Path(sys.argv[1]).read_text()); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    fx = gerar_efeitos(ev['cues'], ev['duracao']); fx = fx / (np.abs(fx).max() + 1e-9) * .95; salvar(out / 'efeitos.wav', fx)
    mu = gerar_musica(ev['musica'], ev['duracao']); salvar(out / 'musica.wav', mu)
    print('ok', ev['duracao'], 's', len(ev['cues']), 'eventos', len(ev['musica']), 'trechos')
