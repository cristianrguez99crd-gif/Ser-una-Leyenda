"""Lo común a todos los capítulos: voces, efectos, mezcla y exportación. Lo usan cap1.py, cap2.py…"""
import json,subprocess,sys,wave,os
import numpy as np
SR=44100;FPS=24;SAL='salida';motor=sys.argv[1] if len(sys.argv)>1 else 'piper'
rng=np.random.default_rng(7)
# modelo, hablante, velocidad (mayor = más lento), tono, filtros
VOZ={'gabriel':dict(m='es_ES-davefx-medium',h=None,v=1.3,tono=.84,f='bass=g=5:f=130,acompressor=threshold=-20dB:ratio=3:makeup=2'),
     'lapiz':dict(m='es_ES-davefx-medium',h=None,v=1.12,tono=1.24,f='highpass=f=160'),
     'isabel':dict(m='es_ES-sharvard-medium',h=1,v=1.18,tono=1.04,f='highpass=f=120,treble=g=2'),
     'goma':dict(m='es_ES-sharvard-medium',h=1,v=1.0,tono=1.3,f='highpass=f=180')}
def leer(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768
def voz(l):
    # '|' en "voz" parte la frase y mete una pausa
    tr=[trozo(l,x,i) for i,x in enumerate(l.get('voz',l['texto']).split('|'))];o=tr[0]
    for x in tr[1:]:o=np.concatenate([o,np.zeros(int(.38*SR)),x])
    return o
def trozo(l,txt,i):
    q=VOZ[l['quien']];raw=f"{SAL}/{l['id']}_{i}_raw.wav";out=f"{SAL}/{l['id']}_{i}.wav";txt=txt.replace('…','...')
    if motor=='piper':
        c=[sys.executable,'-m','piper','-m',f"voces/{q['m']}.onnx",'-f',raw,'--length-scale',str(q['v'])]
        if q['h'] is not None:c+=['-s',str(q['h'])]
        subprocess.run(c,input=txt.encode(),check=True,capture_output=True)
    else:subprocess.run(['espeak-ng','-v','es','-s',str(int(150/q['v'])),'-p','35','-w',raw,txt],check=True)
    sr=wave.open(raw).getframerate();t=q['tono']
    af=f"asetrate={int(sr*t)},aresample={SR},atempo={1/t:.4f},{q['f']},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',raw,'-af',af,'-ac','1','-ar',str(SR),out],check=True)
    x=leer(out);return x/max(1e-6,abs(x).max())*.82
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

def boing():
    q=T(.5);return np.sin(2*np.pi*(260*q+240*q*q+6*np.sin(2*np.pi*9*q)*np.exp(-q*4)))*np.exp(-q*7)*.8
def brillo():
    x=np.zeros(int(1.1*SR))
    for k,f in enumerate((1568,1976,2349,3136)):
        y=nota(f,.7,6);a=int(k*.06*SR);x[a:a+len(y)]+=y[:len(x)-a]
    return x/abs(x).max()
class Capitulo:
    def __init__(s,guion,sal):
        global SAL
        SAL=s.sal=sal;os.makedirs(sal,exist_ok=True)
        s.G=json.load(open(guion));s.A={l['id']:voz(l) for l in s.G};s.D={k:len(a)/SR for k,a in s.A.items()}
    def montar(s,P):
        G,D=s.G,s.D
        t=0;planos=[];frases=[]
        for n,d,fr in P:
            d=round(d*FPS)/FPS;planos.append(dict(n=n,t=t,d=d))
            for i,o in fr:frases.append(dict(next(l for l in G if l['id']==i),t=t+o,d=D[i]))
            t+=d
        N=int(round(t*FPS));L=int(t*SR)+SR//2;mix=np.zeros(L);at={p['n']:p['t'] for p in planos};du={p['n']:p['d'] for p in planos}
        s.t,s.N,s.mix,s.L,s.at,s.du,s.planos,s.frases=t,N,mix,L,at,du,planos,frases;return s
    def put(s,x,q,g=1):
        a=max(0,int(q*SR));x=x[:max(0,s.L-a)];s.mix[a:a+len(x)]+=x*g
    def ambiente(s,callar=()):
        s.put(ruido(s.t,200,900),0,.012);q=.3
        while q<s.t-1:
            if not any(s.at[n]-.3<q<s.at[n]+s.du[n] for n in callar):
                for k in range(rng.integers(2,5)):s.put(pajaro(),q+k*.17,.05)
            q+=rng.uniform(1.0,2.0)
    def pasos(s,n):
        q=s.at[n]
        while q<s.at[n]+s.du[n]-.05:s.put(paso(),q,.5);q+=np.pi/11
    def exportar(s,zas=-9,**extra):
        boca={}
        for fr in s.frases:
            a=s.A[fr['id']];s.put(a,fr['t'],.95);h=SR//FPS;r=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a),h)])
            r=r/np.percentile(r,92);boca[fr['id']]=[round(float(min(1,max(0,v-.08)*1.05)),3) for v in r]
        mix=np.tanh(s.mix*1.05);w=wave.open(s.sal+'/mezcla.wav','w');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix[:int(s.t*SR)]*32000).astype(np.int16).tobytes())
        json.dump(dict(fps=FPS,n=s.N,dur=s.t,planos=s.planos,frases=s.frases,boca=boca,zas=zas,**extra),open(s.sal+'/plan.json','w'),ensure_ascii=False,indent=1)
        print(s.sal,'duración',round(s.t,2),'s,',s.N,'fotogramas',{k:round(v,2) for k,v in s.D.items()})
