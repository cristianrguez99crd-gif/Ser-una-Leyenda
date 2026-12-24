"""Voces, efectos y mezcla. Uso: python3 audio.py [piper|espeak]
Escribe salida/plan.json (tiempos y apertura de boca por fotograma) y salida/mezcla.wav."""
import json,subprocess,sys,wave,os
import numpy as np
SR=44100;FPS=24;os.makedirs('salida',exist_ok=True);motor=sys.argv[1] if len(sys.argv)>1 else 'piper'
rng=np.random.default_rng(7)
# modelo, hablante, velocidad (mayor = más lento), tono, filtros
VOZ={'gabriel':dict(m='es_ES-davefx-medium',h=None,v=1.3,tono=.84,f='bass=g=5:f=130,acompressor=threshold=-20dB:ratio=3:makeup=2'),
     'lapiz':dict(m='es_ES-davefx-medium',h=None,v=1.0,tono=1.38,f='highpass=f=160'),
     'goma':dict(m='es_ES-sharvard-medium',h=1,v=1.0,tono=1.3,f='highpass=f=180')}
def leer(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
def voz(l):
    # '|' en "voz" parte la frase y mete una pausa
    tr=[trozo(l,x,i) for i,x in enumerate(l.get('voz',l['texto']).split('|'))];o=tr[0]
    for x in tr[1:]:o=np.concatenate([o,np.zeros(int(.38*SR)),x])
    return o
def trozo(l,txt,i):
    q=VOZ[l['quien']];raw=f"salida/{l['id']}_{i}_raw.wav";out=f"salida/{l['id']}_{i}.wav";txt=txt.replace('…','...')
    if motor=='piper':
        c=[sys.executable,'-m','piper','-m',f"voces/{q['m']}.onnx",'-f',raw,'--length-scale',str(q['v'])]
        if q['h'] is not None:c+=['-s',str(q['h'])]
        subprocess.run(c,input=txt.encode(),check=True,capture_output=True)
    else:subprocess.run(['espeak-ng','-v','es','-s',str(int(150/q['v'])),'-p','35','-w',raw,txt],check=True)
    sr=wave.open(raw).getframerate();t=q['tono']
    af=f"asetrate={int(sr*t)},aresample={SR},atempo={1/t:.4f},{q['f']},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',af,'-ac','1','-ar',str(SR),out],check=True)
    x=leer(out);return x/max(1e-6,abs(x).max())*.82
G=json.load(open('guion.json'));A={l['id']:voz(l) for l in G};D={k:len(a)/SR for k,a in A.items()}
# --- planos: (nombre, duración, [(frase, inicio dentro del plano)])
P=[('titulo',1.9,[]),('lee',D['g1']+1.1,[('g1',.55)]),('sorbito',D['l1']+1.5,[('l1',.5)]),
   ('asoma',D['g2']+2.0,[('g2',1.55)]),('nogires',D['o1']+.7,[('o1',.3)]),
   ('corre',D['g3']+D['l2']+1.75,[('g3',.35),('l2',.6+D['g3'])]),
   ('tema',D['g4']+2.3,[('g4',.5)]),('librazo',D['o2']+.75,[('o2',.35)]),('final',3.2,[])]
t=0;planos=[];frases=[]
for n,d,fr in P:
    d=round(d*FPS)/FPS;planos.append(dict(n=n,t=t,d=d))
    for i,o in fr:frases.append(dict(next(l for l in G if l['id']==i),t=t+o,d=D[i]))
    t+=d
N=int(round(t*FPS));L=int(t*SR)+SR//2;mix=np.zeros(L);at={p['n']:p['t'] for p in planos};du={p['n']:p['d'] for p in planos}
def put(x,s,g=1):
    a=int(s*SR);x=x[:max(0,L-a)];mix[a:a+len(x)]+=x*g
T=lambda d:np.arange(int(d*SR))/SR
def banda(x,a,b):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F[(f<a)|(f>b)]=0;return np.fft.irfft(F,len(x))
ruido=lambda d,a,b:(lambda y:y/abs(y).max())(banda(rng.normal(size=int(d*SR)),a,b))
def golpe():
    q=T(.55);return np.tanh(2.2*(np.sin(2*np.pi*(55*q+22*(1-np.exp(-q*28))))*np.exp(-q*9)+.8*ruido(.55,300,6000)*np.exp(-q*30)))
def zumbido(d=.4):
    q=T(d);return ruido(d,350,2600)*np.sin(np.pi*q/d)**2
def paso():
    q=T(.11);return np.sin(2*np.pi*(95-250*q)*q)*np.exp(-q*45)+.25*ruido(.11,500,3000)*np.exp(-q*70)
def sorbo(d=.75):
    q=T(d);return ruido(d,900,4200)*np.sin(np.pi*q/d)**.7*(.55+.45*np.sin(2*np.pi*(24+16*q)*q))
def mordisco():
    x=np.zeros(int(.3*SR))
    for k in range(9):
        y=ruido(.03,700,6500)*np.exp(-T(.03)*130);a=int(rng.uniform(0,.2)*SR);x[a:a+len(y)]+=y[:len(x)-a]
    return x/abs(x).max()
def nota(f,d,k=5):
    q=T(d);return (np.sin(2*np.pi*f*q)+.35*np.sin(4*np.pi*f*q)+.15*np.sin(6*np.pi*f*q))*np.exp(-q*k)*np.minimum(1,q*200)
def pajaro():
    q=T(.13);f=rng.uniform(2500,3600);return np.sin(2*np.pi*(f*q+rng.uniform(-3000,4000)*q*q))*np.sin(np.pi*q/.13)**2
put(ruido(t,200,900),0,.012)
s=.3
while s<t-1:
    if not at['corre']-.3<s<at['corre']+du['corre']:
        for k in range(rng.integers(2,5)):put(pajaro(),s+k*.17,.05)
    s+=rng.uniform(1.0,2.0)
for n in ('titulo','corre'):
    s=at[n]
    while s<at[n]+du[n]-.05:put(paso(),s,.5);s+=np.pi/11
for f,o in ((196,0),(233,.13),(294,.26),(392,.42)):put(nota(f,.9,4),at['titulo']+.15+o,.2)
put(zumbido(),at['titulo']+1.25,.3)
put(sorbo(.6),at['asoma']+.1,.4)
for k,f in enumerate((147,139,147,139,131)):put(nota(f,1.1,2.4),at['asoma']+.55+k*.16,.2)
zas=at['corre']+du['corre']-.62
put(zumbido(.35),zas-.27,.55);put(golpe(),zas,.95)
for k in range(6):put(nota(1319*2**(rng.integers(0,8)/12),.5,8),at['tema']+.05+k*.12,.055)
put(mordisco(),at['tema']+D['g4']+1.05,.5)
for k in range(4):put(mordisco(),at['tema']+D['g4']+1.45+k*.21,.16)
put(sorbo(.95),at['final']+.55,.5)
for f,o in ((392,0),(330,.18),(262,.36)):put(nota(f,1.1,3.5),at['final']+1.95+o,.2)
boca={}
for fr in frases:
    a=A[fr['id']];put(a,fr['t'],.95);h=SR//FPS;r=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a),h)])
    r=r/np.percentile(r,92);boca[fr['id']]=[round(float(min(1,max(0,v-.08)*1.05)),3) for v in r]
mix=np.tanh(mix*1.05);w=wave.open('salida/mezcla.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix[:int(t*SR)]*32000).astype(np.int16).tobytes())
json.dump(dict(fps=FPS,n=N,dur=t,planos=planos,frases=frases,boca=boca,zas=zas),open('salida/plan.json','w'),ensure_ascii=False,indent=1)
print(motor,'duración',round(t,2),'s,',N,'fotogramas',{k:round(v,2) for k,v in D.items()})
