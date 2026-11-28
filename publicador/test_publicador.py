"""Testes: python -m unittest test_publicador -v  (sem dependências)."""
import hashlib
import json
import tempfile
import threading
import unittest
from datetime import datetime, timedelta, timezone
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

import publicador
import regras

UTC = timezone.utc
T0 = datetime(2026, 12, 1, 17, 0, tzinfo=UTC)  # 14:00 BRT


def item(id_, quando, **kw):
    d = {"id": id_, "titulo": f"Título {id_}", "legenda": "Legenda #ciencia #terra",
         "video_url": "VIDEO", "publicar_em": quando, "redes": ["instagram", "youtube", "tiktok"]}
    d.update(kw)
    return d


class Regras(unittest.TestCase):
    def test_nao_duplica_por_id(self):
        est = {"envios": {}}
        fila = [item("a", "2026-12-01T15:00:00-03:00")]
        env, _ = regras.decidir(fila, est, T0)
        self.assertEqual([(i["id"], r) for i, r in env], [("a", "instagram"), ("a", "youtube")])
        for i, r in env:
            regras.registrar(est, i, r, T0, True, post_id="p")
        env, _ = regras.decidir(fila, est, T0 + timedelta(minutes=10))
        self.assertEqual(env, [])

    def test_nao_duplica_mesmo_video_com_outro_id(self):
        est = {"envios": {}}
        a = item("a", "2026-12-01T15:00:00-03:00", video_sha256="x", redes=["instagram"])
        regras.registrar(est, a, "instagram", T0, True)
        b = item("a-copia", "2026-12-01T16:00:00-03:00", video_sha256="x", redes=["instagram"])
        env, _ = regras.decidir([b], est, T0)
        self.assertEqual(env, [])

    def test_tiktok_fica_de_fora(self):
        env, _ = regras.decidir([item("a", "2026-12-01T15:00:00-03:00")], {"envios": {}}, T0)
        self.assertNotIn("tiktok", [r for _, r in env])

    def test_novas_tentativas_e_para(self):
        est, it = {"envios": {}}, item("a", "2026-12-01T15:00:00-03:00", redes=["youtube"])
        agora, avisos = T0, []
        for n in range(regras.MAX_TENTATIVAS):
            env, _ = regras.decidir([it], est, agora)
            self.assertEqual(len(env), 1, f"tentativa {n + 1}")
            e, aviso = regras.registrar(est, it, "youtube", agora, False, erro="500")
            avisos.append(aviso)
            # antes do tempo de espera não tenta de novo
            self.assertEqual(regras.decidir([it], est, agora + timedelta(minutes=1))[0], [])
            agora += timedelta(minutes=95)
        self.assertEqual(e["status"], regras.FALHOU)
        self.assertIsNotNone(avisos[-1])
        self.assertEqual(regras.decidir([it], est, agora)[0], [])

    def test_sequencia_parte2_espera_parte1(self):
        est = {"envios": {}}
        p1 = item("ep-p1", "2026-12-01T15:00:00-03:00", redes=["instagram"])
        p2 = item("ep-p2", "2026-12-01T19:00:00-03:00", redes=["instagram"], depende_de="ep-p1")
        env, _ = regras.decidir([p2, p1], est, T0)
        self.assertEqual([i["id"] for i, _ in env], ["ep-p1"])
        regras.registrar(est, p1, "instagram", T0, True)
        env, _ = regras.decidir([p1, p2], est, T0)
        self.assertEqual([i["id"] for i, _ in env], ["ep-p2"])

    def test_parte2_trava_se_parte1_falhou(self):
        est = {"envios": {}}
        p1 = item("ep-p1", "2026-12-01T15:00:00-03:00", redes=["instagram"])
        p2 = item("ep-p2", "2026-12-01T19:00:00-03:00", redes=["instagram"], depende_de="ep-p1")
        for _ in range(regras.MAX_TENTATIVAS):
            regras.registrar(est, p1, "instagram", T0, False, erro="x")
        env, avisos = regras.decidir([p1, p2], est, T0)
        self.assertEqual(env, [])
        self.assertTrue(any("travado" in a for a in avisos))

    def test_parte2_antes_da_parte1_bloqueia(self):
        est = {"envios": {}}
        p1 = item("ep-p1", "2026-12-01T19:00:00-03:00", redes=["instagram"])
        regras.registrar(est, p1, "instagram", T0, True)
        p2 = item("ep-p2", "2026-12-01T15:00:00-03:00", redes=["instagram"], depende_de="ep-p1")
        env, avisos = regras.decidir([p2], est, T0)
        self.assertEqual(env, [])
        self.assertTrue(avisos)

    def test_atrasado_nao_publica_sozinho(self):
        est = {"envios": {}}
        env, avisos = regras.decidir([item("a", "2026-12-01T05:00:00-03:00")], est, T0)
        self.assertEqual(env, [])
        self.assertEqual(len(avisos), 2)
        env, avisos = regras.decidir([item("a", "2026-12-01T05:00:00-03:00")], est, T0)
        self.assertEqual(avisos, [])  # avisa uma vez só

    def test_cedo_demais_espera(self):
        env, _ = regras.decidir([item("a", "2026-12-03T15:00:00-03:00")], {"envios": {}}, T0)
        self.assertEqual(env, [])

    def test_relatorio(self):
        est = {"envios": {}}
        regras.registrar(est, item("a", "2026-12-01T15:00:00-03:00"), "instagram", T0, True)
        r = regras.relatorio_diario(est, "2026-12-01")
        self.assertIn("✅ 15:00 instagram: a", r)
        self.assertIn("Nada", regras.relatorio_diario(est, "2026-12-02"))


# ---------- ponta a ponta com servidores falsos ----------
class Falso(BaseHTTPRequestHandler):
    log = []
    fila = {}
    falhar_posts = 0
    video = b"\x00\x00\x00\x18ftypmp42" + b"0" * 1000

    def log_message(self, *a):
        pass

    def _resp(self, st, obj, raw=False):
        b = obj if raw else json.dumps(obj).encode()
        self.send_response(st)
        self.end_headers()
        self.wfile.write(b)

    def do_GET(self):
        if self.path.startswith("/fila.json"):
            return self._resp(200, Falso.fila)
        if self.path == "/video.mp4":
            return self._resp(200, Falso.video, raw=True)
        self._resp(404, {})

    def do_POST(self):
        n = int(self.headers["Content-Length"])
        corpo = self.rfile.read(n)
        Falso.log.append((self.path, self.headers.get("Authorization"), corpo))
        if self.path == "/api/public/v1/upload":
            assert b'name="file"' in corpo and Falso.video in corpo
            return self._resp(200, {"id": "m1", "path": "http://x/uploads/v.mp4", "status": "ready"})
        if self.path == "/api/public/v1/posts":
            if Falso.falhar_posts > 0:
                Falso.falhar_posts -= 1
                return self._resp(500, {"erro": "instável"})
            return self._resp(200, [{"postId": f"post{len(Falso.log)}", "integration": "i"}])
        if self.path == "/alerta":
            return self._resp(200, {})
        self._resp(404, {})


class PontaAPonta(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.srv = HTTPServer(("127.0.0.1", 0), Falso)
        cls.url = f"http://127.0.0.1:{cls.srv.server_port}"
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()

    @classmethod
    def tearDownClass(cls):
        cls.srv.shutdown()

    def setUp(self):
        Falso.log.clear()
        self.tmp = tempfile.TemporaryDirectory()
        sha = hashlib.sha256(Falso.video).hexdigest()
        Falso.fila = {"itens": [item("h03", "2026-12-01T15:00:00-03:00", video_url=self.url + "/video.mp4",
                                     video_sha256=sha, titulo_youtube="E se...? #Shorts")]}
        self.c = publicador.cfg()
        self.c.update(fila_url=self.url + "/fila.json", postiz=self.url + "/api/public/v1", chave="CHAVE",
                      integ={"instagram": "ig1", "youtube": "yt1"},
                      estado=Path(self.tmp.name) / "estado.json", alerta=self.url + "/alerta", gh_token="")

    def tearDown(self):
        self.tmp.cleanup()

    def posts(self):
        return [json.loads(c) for p, _, c in Falso.log if p.endswith("/posts")]

    def test_agenda_uma_vez_cada_rede_e_sobe_video_uma_vez(self):
        publicador.rodada(self.c, agora=T0)
        publicador.rodada(self.c, agora=T0 + timedelta(minutes=10))
        uploads = [1 for p, _, _ in Falso.log if p.endswith("/upload")]
        self.assertEqual(len(uploads), 1)
        ps = self.posts()
        self.assertEqual(len(ps), 2)
        self.assertTrue(all(a == "CHAVE" for p, a, _ in Falso.log if "/api/" in p))
        ig, yt = ps
        self.assertEqual(ig["type"], "schedule")
        self.assertEqual(ig["date"], "2026-12-01T18:00:00.000Z")
        self.assertEqual(ig["posts"][0]["integration"]["id"], "ig1")
        self.assertEqual(ig["posts"][0]["settings"]["__type"], "instagram-standalone")
        self.assertEqual(ig["posts"][0]["value"][0]["image"], [{"id": "m1", "path": "http://x/uploads/v.mp4"}])
        self.assertEqual(yt["posts"][0]["settings"]["title"], "E se...? #Shorts")
        self.assertEqual(yt["posts"][0]["settings"]["tags"][0], {"value": "ciencia", "label": "ciencia"})
        est = json.loads(self.c["estado"].read_text())
        self.assertEqual(est["envios"]["h03|instagram"]["status"], "agendado")

    def test_falha_e_tenta_de_novo(self):
        Falso.falhar_posts = 1
        publicador.rodada(self.c, agora=T0)
        est = json.loads(self.c["estado"].read_text())
        self.assertEqual(est["envios"]["h03|instagram"]["status"], "falha")
        self.assertEqual(est["envios"]["h03|youtube"]["status"], "agendado")
        publicador.rodada(self.c, agora=T0 + timedelta(minutes=5))   # cedo: não tenta
        self.assertEqual(len(self.posts()), 2)
        publicador.rodada(self.c, agora=T0 + timedelta(minutes=11))  # tenta de novo
        est = json.loads(self.c["estado"].read_text())
        self.assertEqual(est["envios"]["h03|instagram"]["status"], "agendado")
        self.assertEqual(len(self.posts()), 3)

    def test_video_errado_nao_publica(self):
        Falso.fila["itens"][0]["video_sha256"] = "0" * 64
        publicador.rodada(self.c, agora=T0)
        self.assertEqual(self.posts(), [])
        est = json.loads(self.c["estado"].read_text())
        self.assertIn("sha256", est["envios"]["h03|instagram"]["erro"])

    def test_simular_nao_envia(self):
        publicador.rodada(self.c, simular=True, agora=T0)
        self.assertEqual([p for p, _, _ in Falso.log if "/api/" in p], [])


if __name__ == "__main__":
    unittest.main()
