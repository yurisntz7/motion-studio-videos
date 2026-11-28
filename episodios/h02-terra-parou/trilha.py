# Trilha + efeitos sintetizados (numpy) para h02 — sem chiado contínuo; som ambiente só na rua de Manaus
import numpy as np, subprocess, wave
KN=[[0.0, 0.15], [3.67, 2.7], [4.43, 3.04], [9.38, 7.7], [9.71, 8.04], [15.55, 11.7], [16.04, 12.04], [20.12, 15.2], [20.75, 15.54], [22.47, 16.7], [22.81, 17.04], [29.41, 22.0], [29.63, 22.34], [33.33, 24.7], [33.830000000000005, 25.04], [35.38, 26.7], [35.88, 27.04], [42.48, 31.7], [42.7, 32.04], [46.83, 35.7], [47.25, 36.04], [49.18, 37.7], [49.57, 38.04], [53.16, 41.7], [53.38, 42.04], [60.85, 48.7], [61.410000000000004, 49.04], [62.93, 50.7], [63.230000000000004, 51.04], [66.91, 54.300000000000004], [67.17, 54.64], [72.23, 57.7], [72.58, 58.04], [74.71, 60.7], [74.92, 61.04], [80.58, 67.2], [81.03999999999999, 67.54], [89.99, 73.7], [90.36, 74.04], [94.93, 79.7], [95.73, 80.0]]
def VA(v):  # tempo da animação -> tempo da voz
    for i in range(1,len(KN)):
        if v<=KN[i][1]:
            a0,v0=KN[i-1];a1,v1=KN[i];return max(0.0,a0+(a1-a0)*(v-v0)/max(v1-v0,1e-6))
    return KN[-1][0]
SR=48000; DUR=95.73; N=int(SR*DUR)
L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def t_(d): return np.arange(int(SR*d))/SR
def add(sig,t0,g=1.0,pan=0.0):
    i=int(VA(t0)*SR); j=min(N,i+len(sig))
    if j<=i: return
    s=sig[:j-i]*g
    L[i:j]+=s*np.sqrt((1-pan)/2); R[i:j]+=s*np.sqrt((1+pan)/2)
def env(n,a=.01,r=.2):
    t=np.arange(n)/SR; d=n/SR; e=np.minimum(1,t/max(a,1e-4))*np.minimum(1,np.maximum(0,(d-t)/max(r,1e-4))); return e
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
    for k in range(len(x)): s=a*s+(1-a)*x[k]; y[k]=s
    return y
def lpf(x,fc):  # filtro rápido por FFT
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=1/(1+(f/fc)**4); return np.fft.irfft(X,len(x))
def bpf(x,f0,bw):
    X=np.fft.rfft(x); f=np.fft.rfftfreq(len(x),1/SR); X*=np.exp(-((f-f0)/bw)**2); return np.fft.irfft(X,len(x))
def tone(f,d,a=.005,r=.3,wav='sine'):
    t=t_(d); ph=2*np.pi*np.cumsum(np.full(len(t),f) if np.isscalar(f) else f)/SR
    s=np.sin(ph) if wav=='sine' else (np.sin(ph)+.3*np.sin(2*ph)+.15*np.sin(3*ph))
    return s*env(len(t),a,r)
# ---------- música: pad suave + arpejo leve (Am F C G), 100 BPM ----------
bpm=100; beat=60/bpm; bar=4*beat
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]
mid=lambda m:440*2**((m-69)/12)
mus=np.zeros(N)
t=0.0;ci_=0
while t<DUR:
    ch=chords[ci_%4]; d=bar
    for m in ch:
        s=tone(mid(m-12),d+.6,a=.6,r=.8)*.10+tone(mid(m),d+.6,a=.6,r=.8)*.05
        i=int(t*SR); j=min(N,i+len(s))
        if j>i: mus[i:j]+=s[:j-i]
    # arpejo
    for k in range(8):
        m=ch[k%3]+12+(12 if k in(3,7) else 0); tt=t+k*beat/2
        s=tone(mid(m),.35,a=.004,r=.3,wav='tri')*.05*np.exp(-t_(.35)*6)
        i=int(tt*SR); j=min(N,i+len(s))
        if j>i: mus[i:j]+=s[:j-i]
    # pulso grave
    for k in range(4):
        s=np.sin(2*np.pi*55*t_(.25))*np.exp(-t_(.25)*14)*.18; i=int((t+k*beat)*SR); j=min(N,i+len(s))
        if j>i: mus[i:j]+=s[:j-i]
    t+=bar; ci_+=1
# dinâmica da música: entra cheia, some no tranco e volta; mais baixa nas explicações
g=np.ones(N); tt=np.arange(N)/SR
g*=np.where((tt>VA(2.0))&(tt<VA(3.0)),np.clip((tt-VA(2.2))/0.8,0.05,1),1)
g*=np.interp(tt,[0,1,VA(74),VA(77),DUR-.4,DUR],[.8,1,1,1.15,1,0])
L+=mus*g*.9; R+=mus*g*.9
# ---------- efeitos ----------
def whoosh(d=.6,f0=300,f1=1800,g=.5):
    n=int(d*SR); x=rng.standard_normal(n); x=bpf(x,(f0+f1)/2,(f1-f0)/2); e=np.sin(np.pi*np.arange(n)/n)**2; return x*e/ (np.abs(x).max()+1e-9)*g
def thud(f=60,d=.5,g=.9): t=t_(d); return np.sin(2*np.pi*(f+80*np.exp(-t*30))*t)*np.exp(-t*7)*g
def pop(g=.35): t=t_(.12); return np.sin(2*np.pi*(500+900*np.exp(-t*40))*t)*np.exp(-t*30)*g
def ding(f=1320,g=.3): t=t_(1.0); return (np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*2.01*t))*np.exp(-t*4)*g
def chirp(f0,f1,d,g=.3): t=t_(d); f=np.linspace(f0,f1,len(t)); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(len(t),.01,d*.4)*g
def gust(d,fc=500,g=.5,shape=None):
    n=int(d*SR); x=lpf(rng.standard_normal(n),fc); x/=np.abs(x).max()+1e-9; tt=np.arange(n)/n
    e=shape(tt) if shape else np.sin(np.pi*tt); mod=.7+.3*np.sin(2*np.pi*np.arange(n)/SR*1.3); return x*e*mod*g
# 0–2 s: globo girando (whoosh cíclico) e o TRANCO aos 2,0
for k in range(4): add(whoosh(.5,200,900,.18),k*.5,pan=-.4+k*.25)
add(thud(45,.9,1.0),2.0); add(whoosh(.35,400,3000,.5),1.95); add(chirp(300,80,.5,.3),2.0)
# rua de Manaus (3–8 s e 15,5–17 s): cigarras, bem-te-vi, carro longe
def cicada(d,g=.06):
    t=t_(d); s=np.sin(2*np.pi*4300*t)*(.5+.5*np.sin(2*np.pi*42*t))*(.6+.4*np.sin(2*np.pi*.7*t)); return s*env(len(t),.4,.4)*g
add(cicada(5.0),3.0,pan=.3); add(cicada(1.5),15.5,pan=.3)
def bemtevi(g=.18):
    out=np.concatenate([chirp(2600,3400,.09,1),np.zeros(int(.05*SR)),chirp(2400,3000,.08,1),np.zeros(int(.05*SR)),chirp(3200,2200,.22,1)]); return out*g
add(bemtevi(),3.7,pan=-.5); add(bemtevi(.12),6.4,pan=.6)
add(gust(2.2,700,.10),5.2,pan=.5)  # carro passando longe (curto, filtrado)
add(pop(.28),4.62); add(pop(.25),5.75)
# 8–12: rotação + velocímetro subindo
add(whoosh(.8,150,600,.25),8.3); add(chirp(220,880,2.0,.12),9.5); add(ding(1760,.18),11.55)
# 12: "ué?" e painel
add(chirp(500,900,.18,.2),12.15); add(chirp(900,500,.25,.15),12.4); add(pop(.3),12.6); add(chirp(600,400,.4,.12),13.0)
# 15,5: título + copo escorregando
add(pop(.35),15.55); add(whoosh(.7,500,2500,.4),16.0,pan=.4)
# 17,7: o chão freia — whoosh forte; 23,8: fiiiu cômico
add(chirp(1200,300,.6,.12),17.65); add(thud(55,.6,.7),17.7); add(whoosh(1.0,300,2400,.6),17.75)
add(chirp(400,1400,1.0,.08),22.5); add(chirp(2200,500,.9,.25),23.8,pan=.6); add(whoosh(.6,800,3000,.35),23.85,pan=.7)
# 25–36: vento em rajadas graves (sem chiado contínuo)
add(pop(.35),25.05)
add(gust(3.0,300,.35,lambda u:np.minimum(1,u*3)*np.minimum(1,(1-u)*3)),25.6,pan=-.2)
add(gust(5.5,420,.55,lambda u:np.minimum(1,u*2)*np.minimum(1,(1-u)*4)),27.2,pan=.2)
add(gust(4.0,350,.35,lambda u:np.minimum(1,u*2)*np.minimum(1,(1-u)*3)),31.8)
add(chirp(200,700,2.1,.12),33.2); add(thud(70,.5,.5),35.3)
# 36–49: gota, tsunami, água escorrendo
add(chirp(1400,500,.12,.3),36.45); add(pop(.3),36.5)
add(gust(4.0,250,.6,lambda u:np.minimum(1,u*1.5)*np.minimum(1,(1-u)*2.5)),38.0); add(thud(40,1.2,.6),40.2)
for k in range(40):
    tt0=43.4+k*.12+rng.random()*.06; f=500+rng.random()*700; add(chirp(f,f*1.8,.06,.06),tt0,pan=rng.random()-.5)
# 49–58: tique-taque acelerando
add(pop(.35),49.05)
tt0=51.2; per=.5
while tt0<58.0:
    add(chirp(2400,2300,.025,.22) ,tt0,pan=-.3); add(chirp(1800,1700,.025,.18),tt0+per/2,pan=.3); tt0+=per; per=max(.12,per*.93)
add(ding(1320,.22),58.05)
# 58–67,5: virada, velocímetros e alívio no polo
add(chirp(300,900,.8,.12),58.2)
add(ding(1046,.22),61.25); add(ding(1318,.22),62.2); add(ding(1568,.25),63.15)
add(gust(2.4,600,.10),64.6,pan=.3); add(ding(2093,.28),65.6); add(pop(.3),64.55)
# 67,5–80: calma e cartão final
add(pop(.3),67.6); add(pop(.3),71.2)
add(thud(80,.4,.4),74.05); add(pop(.32),74.9); add(pop(.32),76.6)
# master
mx=np.stack([L,R],1); mx/=max(1.0,np.abs(mx).max()/0.89)
pcm=(mx*32767).astype(np.int16)
with wave.open('trilha-voz.wav','wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(['ffmpeg','-v','error','-y','-i','trilha-voz.wav','-af','loudnorm=I=-15:TP=-1.5:LRA=9','-ar','48000','-b:a','192k','trilha-voz.mp3'],check=True)
print('ok')
