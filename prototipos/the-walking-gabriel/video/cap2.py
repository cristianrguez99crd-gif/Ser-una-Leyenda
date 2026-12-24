"""Capítulo 2: Isabel. Uso: python3 cap2.py [piper|espeak]"""
from sonido import *
c=Capitulo('cap2.json','salida/cap2');D=c.D
P=[('isa_entra',D['i1']+3.6,[('i1',1.35)]),
   ('isa_flota',D['g1']+D['i2']+1.6,[('g1',.6),('i2',.95+D['g1'])]),
   ('isa_mote',D['l1']+.9,[('l1',.4)]),('isa_monisima',D['i3']+1.5,[('i3',.4)]),
   ('isa_corre',D['g2']+D['i4']+2.2,[('g2',.4),('i4',.75+D['g2'])]),
   ('isa_robo',D['i5']+D['g3']+2.3,[('i5',.75),('g3',1.75+D['i5'])]),('isa_final',3.9,[('i6',1.5)])]
c.montar(P);at,du,put=c.at,c.du,c.put
c.ambiente(['isa_corre'])
def saltos(n,per,o=0,g=.3):
    q=-o
    while q<du[n]-.2:
        if q>=0:put(boing(),at[n]+q,g)
        q+=per
saltos('isa_entra',.9,.1);saltos('isa_flota',1.7,.5,.22);saltos('isa_corre',1.5,0,.28)
put(brillo(),at['isa_entra']+1.35+D['i1']+.1,.28);put(golpe(),at['isa_entra']+1.35+D['i1']+.05,.4)
put(brillo(),at['isa_monisima']+.4+D['i3']-.35,.3)
c.pasos('isa_corre');zas=at['isa_corre']+du['isa_corre']-.7
put(zumbido(.35),zas-.27,.55);put(golpe(),zas,.5)
for f,o in ((233,.12),(196,.3)):put(nota(f,.6,5),zas+o,.25)
robo=at['isa_robo']+.75+D['i5']+.45;put(zumbido(.3),robo-.1,.6);put(boing(),robo+.15,.35)
put(ruido(du['isa_final'],150,700),at['isa_final'],.05)
put(mordisco(),at['isa_final']+.35,.5)
for k in range(4):put(mordisco(),at['isa_final']+.65+k*.2,.15)
put(brillo(),at['isa_final']+2.35,.25)
c.exportar(zas,fallo='¡FALLO!')
