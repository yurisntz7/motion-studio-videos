import sys,os
S=os.path.dirname(os.path.abspath(__file__));M=os.path.join(S,'..','motor3')
ordem=['nucleo.js','camera.js','direcao.js','direcao_c81.js','formato.js','luz.js','perspectiva.js','c11_noite.js','personagens.js','acoes.js','cenarios.js','cenarios2.js','moveis_persp.js','moveis_persp_c72.js','cenas_persp.js','c11_espaco.js','c11_espaco_v2.js','c11_texturas.js','c11_ciencia.js','oceano.js','litoral_vida.js','fisica.js','efeitos.js','legendas.js']
js='\n'.join(open(os.path.join(M,f)).read() for f in ordem if os.path.exists(os.path.join(M,f)))
js+='\n'+open(sys.argv[1]).read()
fw,fh=(int(v) for v in (sys.argv[3] if len(sys.argv)>3 else '1080x1920').split('x'))   # 3º argumento opcional: 1920x1080
open(sys.argv[2],'w').write('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><canvas id="c" width="%d" height="%d"></canvas><script>window.FORMATO={w:%d,h:%d};'%(fw,fh,fw,fh)+js+'</script></body></html>')
