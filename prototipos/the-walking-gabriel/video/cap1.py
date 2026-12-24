"""Capítulo 1: La taza. Uso: python3 cap1.py [piper|espeak]"""
from sonido import *
c=Capitulo('cap1.json','salida/cap1');D=c.D
# --- planos: (nombre, duración, [(frase, inicio dentro del plano)])
P=[('titulo',1.9,[]),('lee',D['g1']+1.1,[('g1',.55)]),('sorbito',D['l1']+1.5,[('l1',.5)]),
   ('asoma',D['g2']+2.0,[('g2',1.55)]),('nogires',D['o1']+.7,[('o1',.3)]),
   ('corre',D['g3']+D['l2']+1.75,[('g3',.35),('l2',.6+D['g3'])]),
   ('tema',D['g4']+2.3,[('g4',.5)]),('librazo',D['o2']+.75,[('o2',.35)]),('final',3.2,[])]
c.montar(P);at,du,put=c.at,c.du,c.put
c.ambiente(['corre'])
for n in ('titulo','corre'):c.pasos(n)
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
c.exportar(zas)
