import numpy as np, subprocess, wave, os, sys
SR=44100; DUR=23.4; N=int(SR*DUR); rng=np.random.default_rng(5)
here=os.path.dirname(os.path.abspath(__file__)); FF=os.environ.get('FFMPEG','/home/claude/bin/ffmpeg')
def load(f):
    r=subprocess.run([FF,'-v','quiet','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout; return np.frombuffer(r,dtype=np.float32)
def put(buf,x,t,g=1.0):
    i=int(t*SR); n=min(len(x),len(buf)-i); 
    if n>0: buf[i:i+n]+=x[:n]*g
def env(n,a=.005,d=1.0):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def bell(f,dur=1.8,g=.5):
    t=np.arange(int(SR*dur))/SR; x=sum(a*np.sin(2*np.pi*f*m*t) for m,a in [(1,1),(2.76,.35),(5.4,.15)]); return x*env(len(t),.003,.5)*g
def box(f,dur=1.4):
    t=np.arange(int(SR*dur))/SR; x=np.sin(2*np.pi*f*t)+.4*np.sin(2*np.pi*f*3*t)+.15*np.sin(2*np.pi*f*5.02*t); return x*env(len(t),.002,.35)
# música: caja de música original (6/8, sol mayor)
mus=np.zeros(N); beat=60/84/1.0
mel=[(0,392,1),(1,440,.5),(1.5,392,.5),(2,330,1.5),(4,392,1),(5,440,.5),(5.5,392,.5),(6,330,1.5),(8,587,1.5),(9.5,587,.5),(10,494,1.5),(12,523,1.5),(13.5,523,.5),(14,392,1.5),(16,440,1.5),(17.5,440,.5),(18,523,1),(19,494,.5),(19.5,440,.5),(20,392,1),(21,440,.5),(21.5,392,.5),(22,330,1.5)]
for b,f,d in mel:
    t=b*beat*1.0
    if t<6.1: put(mus,box(f),t,.35)
    if 12.6<=t+12.6-0 and False: pass
# reentrada: una sola nota y luego tres notas que acompañan a las luces
put(mus,box(392,2.4),12.6,.3)
for t,f in zip([14.2,15.8,17.4],[392,494,587]): put(mus,box(f,2.0),t+.05,.28)
for t,f in [(18.7,784),(19.5,587),(20.0,784),(20.6,988)]: put(mus,box(f,2.4),t,.32)
mus*=np.minimum(1,np.arange(N)/(SR*1.0))
# ambiente: viento suave filtrado
w=rng.standard_normal(N); k=np.ones(400)/400; w=np.convolve(w,k,'same'); w=np.convolve(w,np.ones(40)/40,'same')*8
w*= (.5+.5*np.sin(np.arange(N)/SR*.6))*0.05+0.03
amb=w.copy(); amb[int(10*SR):int(12*SR)]*=.5
# foley
fx=np.zeros(N)
def whoosh(dur=1.6):
    n=int(SR*dur); x=rng.standard_normal(n); x=np.convolve(x,np.ones(60)/60,'same'); t=np.arange(n)/SR; return x*np.sin(np.pi*t/dur)**2*6
put(fx,whoosh(),2.3,.5)
n=int(SR*.5); t=np.arange(n)/SR; gulp=np.sin(2*np.pi*(120-100*t)*t)*np.exp(-t*7); put(fx,gulp,6.25,.9)
for i in range(8):
    tt=7.6+(9.9-7.6)*i/7; c=np.zeros(int(SR*.08)); c[:200]=rng.standard_normal(200)*np.exp(-np.arange(200)/40); put(fx,np.convolve(c,np.hanning(20),'same')*3,tt,.45)
for tt in [14.2,15.8,17.4]: put(fx,bell(1568),tt,.35)
put(fx,bell(2093,2.5),18.7,.3); put(fx,bell(2637,2.5),19.5,.25)
# voz
v=np.zeros(N); put(v,load(os.path.join(here,'es_intro1.mp3')),2.0,1.0); put(v,load(os.path.join(here,'es_intro2.mp3')),12.2,1.0)
env_v=np.convolve(np.abs(v),np.ones(int(SR*.25))/(SR*.25),'same'); duck=1-.55*np.minimum(1,env_v*12)
mix=v*1.0+mus*duck*.7+amb*.8+fx*.9
mix[int((DUR-.8)*SR):]*=np.linspace(1,0,N-int((DUR-.8)*SR))
mix/= max(1e-6,np.abs(mix).max())/0.8
os.makedirs(os.path.join(here,'out'),exist_ok=True)
with wave.open(os.path.join(here,'out','mix.wav'),'wb') as wf: wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((mix*32767).astype(np.int16).tobytes())
print('mix ok')
