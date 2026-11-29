#!/usr/bin/env python3
"""Motion Studio IA — renderizador determinístico.

Abre um episódio em HTML que expõe window.STUDIO.renderAt(t, opcoes), calcula cada
quadro pelo tempo exato t = inicio + n / fps, e codifica em MP4 (H.264; 1080x1920 ou 1920x1080, conforme o canvas do episódio).
Não usa requestAnimationFrame: o quadro n sempre sai igual, em qualquer máquina.

Exemplos:
  python3 render.py --html ep.html --audio narracao.mp3 --out ep.mp4
  python3 render.py --html ep.html --audio narracao.mp3 --start 0 --end 19.4 --out amostra.mp4
  python3 render.py --html ep.html --audio trilha.mp3 --no-captions --out sem-narracao.mp4
"""
import argparse, asyncio, base64, os, subprocess, sys, tempfile, time

def ff(*a):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *a], check=True)

async def worker(idx, html, t0, fps, frames, opts, seg_path, fmt, quality, progress):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 540, 'height': 960})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath(html))
        await pg.wait_for_function('window.STUDIO && document.fonts.status==="loaded" && window.TEXTURAS_OK!==false', timeout=20000)
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', str(fps),
                                '-c:v', 'png' if fmt == 'png' else 'mjpeg', '-i', '-',
                                '-c:v', 'libx264', '-preset', 'slow', '-crf', str(quality), '-tune', 'animation', '-pix_fmt', 'yuv420p',
                                '-r', str(fps), seg_path], stdin=subprocess.PIPE)
        mime = 'image/png' if fmt == 'png' else 'image/jpeg'
        for n in frames:
            t = t0 + n / fps
            d = await pg.evaluate(f"""([t,o])=>{{STUDIO.renderAt(t,o);return document.getElementById('c').toDataURL('{mime}',0.95)}}""", [t, opts])
            enc.stdin.write(base64.b64decode(d.split(',', 1)[1]))
            progress[idx] += 1
        enc.stdin.close(); enc.wait()
        await b.close()
        if errs:
            print(f'[worker {idx}] erros na página:', errs[:3], file=sys.stderr)
        if enc.returncode:
            raise SystemExit(f'ffmpeg falhou no segmento {idx}')

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--html', required=True)
    ap.add_argument('--audio', help='trilha a mixar (com ou sem narração)')
    ap.add_argument('--out', required=True)
    ap.add_argument('--start', type=float, default=0)
    ap.add_argument('--end', type=float, help='padrão: duração do episódio')
    ap.add_argument('--fps', type=int, default=60)
    ap.add_argument('--workers', type=int, default=max(1, os.cpu_count() or 1))
    ap.add_argument('--format', choices=['png', 'jpeg'], default='png', help='captura sem perda (png) ou mais rápida (jpeg)')
    ap.add_argument('--crf', type=int, default=22)
    ap.add_argument('--no-captions', action='store_true')
    ap.add_argument('--fade-out', type=float, default=0.4)
    a = ap.parse_args()

    if a.end is None:
        from playwright.async_api import async_playwright
        async with async_playwright() as p:
            b = await p.chromium.launch(); pg = await b.new_page()
            await pg.goto('file://' + os.path.abspath(a.html))
            await pg.wait_for_function('window.STUDIO')
            a.end = await pg.evaluate('STUDIO.duration()'); await b.close()

    total = int(round((a.end - a.start) * a.fps))
    opts = {'captions': not a.no_captions}
    tmp = tempfile.mkdtemp(prefix='render_')
    k = max(1, min(a.workers, total))
    chunks = [list(range(i * total // k, (i + 1) * total // k)) for i in range(k)]
    segs = [os.path.join(tmp, f'seg{i}.mp4') for i in range(k)]
    progress = [0] * k
    t_ini = time.time()

    async def report():
        while True:
            await asyncio.sleep(10)
            done = sum(progress)
            el = time.time() - t_ini
            print(f'  {done}/{total} quadros ({done / max(el, 1e-6):.1f} q/s)', flush=True)

    rep = asyncio.create_task(report())
    await asyncio.gather(*[worker(i, a.html, a.start, a.fps, chunks[i], opts, segs[i], a.format, a.crf, progress) for i in range(k)])
    rep.cancel()

    lst = os.path.join(tmp, 'list.txt')
    open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
    video = os.path.join(tmp, 'video.mp4')
    ff('-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', video)
    dur = total / a.fps
    if a.audio:
        af = f'afade=t=out:st={max(0, dur - a.fade_out):.3f}:d={a.fade_out}' if a.fade_out > 0 else 'anull'
        ff('-i', video, '-ss', f'{a.start:.3f}', '-t', f'{dur:.3f}', '-i', a.audio,
           '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', af, '-c:a', 'aac', '-b:a', '192k',
           '-shortest', '-movflags', '+faststart', a.out)
    else:
        ff('-i', video, '-c', 'copy', '-movflags', '+faststart', a.out)
    print(f'Pronto: {a.out}  ({total} quadros, {dur:.2f} s, {time.time() - t_ini:.0f} s de render)')

if __name__ == '__main__':
    asyncio.run(main())
