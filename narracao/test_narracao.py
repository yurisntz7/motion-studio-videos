"""Testes rápidos (sem modelos): python -m unittest narracao.test_narracao -v
Teste com modelo: NARRACAO_MODELOS=narracao/modelos python -m unittest narracao.test_narracao -v"""
import json
import os
import unittest
from pathlib import Path

from narracao import sincronizar
from narracao.avaliar.asr_whisper import normalizar, por_extenso, wer
from narracao.kokoro_pt import alinhar
from narracao.narrar import EMOCOES, frases

ROT = {'duracao_animacao': 10, 'linhas': [
    {'texto': 'Um. Tudo voa.', 'anim_ini': 0.2, 'anim_fim': 3.0},
    {'texto': 'São 465 metros.', 'anim_ini': 3.0, 'anim_fim': 10.0}]}
TEMPOS = {'duracao': 6.0, 'linhas': [{'ini': 0.25, 'fim': 2.4}, {'ini': 2.9, 'fim': 5.6}],
          'palavras': [{'texto': 'Um.', 'ini': .25, 'fim': .6, 'linha': 0}, {'texto': 'Tudo', 'ini': 1.2, 'fim': 1.6, 'linha': 0},
                       {'texto': 'voa.', 'ini': 1.7, 'fim': 2.4, 'linha': 0}, {'texto': 'São', 'ini': 2.9, 'fim': 3.2, 'linha': 1},
                       {'texto': '465', 'ini': 3.3, 'fim': 4.6, 'linha': 1}, {'texto': 'metros.', 'ini': 4.7, 'fim': 5.6, 'linha': 1}]}


class Sincronia(unittest.TestCase):
    def test_knots_monotonicos_e_janelas(self):
        kn = sincronizar.knots(ROT, TEMPOS, 7.0)
        self.assertEqual(kn[0], [0.0, 0.0]); self.assertEqual(kn[-1], [7.0, 10.0])
        for (v0, a0), (v1, a1) in zip(kn, kn[1:]):
            self.assertGreater(v1, v0); self.assertGreaterEqual(a1, a0)
        # o início da fala de cada linha cai no início da janela dela na animação
        self.assertAlmostEqual(sincronizar.warp(kn, 2.9), 3.04, places=3)
        self.assertAlmostEqual(sincronizar.warp(kn, 2.4), 2.70, places=3)

    def test_palavras_ficam_na_janela_da_linha(self):
        kn = sincronizar.knots(ROT, TEMPOS, 7.0)
        pal = sincronizar.palavras_animacao(TEMPOS, kn)
        for w, (s, e) in zip(TEMPOS['palavras'], pal):
            ln = ROT['linhas'][w['linha']]
            self.assertTrue(ln['anim_ini'] <= s <= e <= ln['anim_fim'], (w, s, e))

    def test_conferir_palavras(self):
        sincronizar.conferir_palavras(ROT, TEMPOS)
        ruim = json.loads(json.dumps(TEMPOS)); ruim['palavras'].pop()
        with self.assertRaises(SystemExit):
            sincronizar.conferir_palavras(ROT, ruim)

    def test_html_troca_bloco_antigo(self):
        base = '<body><script>x</script><script>\n// Versão com a voz do Yuri\nconst WARP=[];</script></body>'
        h = sincronizar.montar_html(base, [[0, 0], [1, 1]], 1.0, [[0, 1]])
        self.assertNotIn('Versão com a voz', h); self.assertIn('Narração automática', h); self.assertEqual(h.count('WARP='), 1)

    def test_patch_trilha(self):
        s = "import x\nKN=[[0.0, 0.15], [3.67, 2.7]]\nSR=48000; DUR=95.73; N=1\nopen('trilha-voz.wav')\n'trilha-voz.mp3'"
        p = sincronizar.patch_trilha(s, [[0, 0], [5, 10]], 5.5, 'trilha')
        self.assertIn('KN=[[0, 0], [5, 10]]', p); self.assertIn('DUR=5.500;', p); self.assertIn("'trilha.mp3'", p)


class Texto(unittest.TestCase):
    def test_frases(self):
        self.assertEqual(frases('Um. Tudo voa.'), ['Um.', 'Tudo voa.'])
        self.assertEqual(frases('São 1.670 km. E 4,5 anos!'), ['São 1.670 km.', 'E 4,5 anos!'])
        self.assertEqual(frases('E se... em 1 segundo?'), ['E se...', 'em 1 segundo?'])

    def test_alinhar(self):
        m = alinhar('abXcd', 'abcd')
        self.assertEqual([m[0], m[1], m[3], m[4]], [0, 1, 2, 3])

    def test_extenso_e_wer(self):
        self.assertEqual(por_extenso(1670), 'mil seiscentos e setenta')
        self.assertEqual(por_extenso(252), 'duzentos e cinquenta e dois')
        self.assertEqual(wer('ele está a 1.670 quilômetros por hora', 'Ele está a 1670 km/h.'), 0.0)
        self.assertEqual(normalizar('4,5 bilhões'), ['quatro', 'virgula', 'cinco', 'bilhoes'])

    def test_emocoes_validas(self):
        for k, (v, t, g, p) in EMOCOES.items():
            self.assertTrue(0.5 <= v <= 2.0 and -6 <= t <= 6 and p >= 0, k)


@unittest.skipUnless(os.environ.get('NARRACAO_MODELOS'), 'defina NARRACAO_MODELOS para testar com o modelo')
class ComModelo(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from narracao.kokoro_pt import KokoroPT
        cls.k = KokoroPT(os.environ['NARRACAO_MODELOS'])

    def test_mesma_voz_e_mesmo_ritmo(self):
        import numpy as np
        a, b = (self.k.sintetizar('Este é o Davi.', 'pm_alex') for _ in range(2))
        self.assertEqual(len(a.audio), len(b.audio))
        self.assertGreater(float(np.corrcoef(a.audio, b.audio)[0, 1]), 0.98)

    def test_tempos_das_palavras(self):
        r = self.k.sintetizar('Agora mesmo, ele está a 1.670 quilômetros por hora.', 'pm_alex')
        self.assertEqual([w.texto for w in r.palavras], 'Agora mesmo, ele está a 1.670 quilômetros por hora.'.split())
        dur = len(r.audio) / 24000
        for a, b in zip(r.palavras, r.palavras[1:]):
            self.assertLessEqual(a.ini, b.ini)
        self.assertEqual(r.palavras[5].texto, "1.670")
        self.assertGreater(r.palavras[5].fim - r.palavras[5].ini, 0.8)   # "1.670" é longo: mil seiscentos e setenta
        self.assertLessEqual(r.palavras[-1].fim, dur + 1e-3)

    def test_numero_nao_quebra_na_pontuacao(self):
        self.assertIn('mˈiʊ', self.k.fonemas('ele está a 1.670 quilômetros.'))


if __name__ == '__main__':
    unittest.main()
