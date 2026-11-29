import sys,os,asyncio,base64
from playwright.async_api import async_playwright
async def main(html,ts,out):
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':540,'height':960});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    await pg.goto('file://'+os.path.abspath(html));await pg.wait_for_function('window.STUDIO && document.fonts.status==="loaded" && window.TEXTURAS_OK!==false',timeout=60000)
    for t in ts:
      d=await pg.evaluate("([t])=>{STUDIO.renderAt(t,{});return document.getElementById('c').toDataURL('image/jpeg',0.85)}",[t])
      open(f'{out}_{t:07.2f}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
    print('erros:',errs[:5]);await b.close()
asyncio.run(main(sys.argv[1],[float(x) for x in sys.argv[3].split(',')],sys.argv[2]))
