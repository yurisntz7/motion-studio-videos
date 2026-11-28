"""Lê do episódio os eventos de som, a música, as pausas intencionais e os planos (para áudio e auditoria)."""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
async def main(html, saida):
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(); erros = []
        pg.on('pageerror', lambda e: erros.append(str(e)))
        await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_function('window.STUDIO', timeout=60000)
        d = await pg.evaluate('({duracao: STUDIO.duration(), cues: STUDIO.cues(), musica: STUDIO.musica(), pausas: STUDIO.pausas(), planos: STUDIO.planos()})')
        d['erros_pagina'] = erros; open(saida, 'w').write(json.dumps(d, ensure_ascii=False, indent=1)); await b.close()
        print('ok', len(d['cues']), 'eventos', len(d['planos']), 'planos', 'erros:', erros[:3])
asyncio.run(main(sys.argv[1], sys.argv[2]))
