import sys,os
S=os.path.dirname(os.path.abspath(__file__));M=os.path.join(S,'..','motor3')
ordem=['nucleo.js','camera.js','direcao.js','direcao_c81.js','luz.js','perspectiva.js','personagens.js','acoes.js','cenarios.js','cenarios2.js','moveis_persp.js','moveis_persp_c72.js','cenas_persp.js','fisica.js','efeitos.js','legendas.js']
js='\n'.join(open(os.path.join(M,f)).read() for f in ordem if os.path.exists(os.path.join(M,f)))
js+='\n'+open(sys.argv[1]).read()
open(sys.argv[2],'w').write('<!doctype html><html><head><meta charset="utf-8"></head><body style="margin:0"><canvas id="c" width="1080" height="1920"></canvas><script>'+js+'</script></body></html>')
