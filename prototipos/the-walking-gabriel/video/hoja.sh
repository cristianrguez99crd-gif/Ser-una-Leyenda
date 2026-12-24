#!/bin/bash
# hoja.sh cap f1,f2,...: dibuja fotogramas sueltos y los junta en una hoja de contactos
rm -rf salida/$1/f; node render.js $1 540 3 $2
python3 - $1 <<'P'
import sys,glob,math
from PIL import Image
fs=sorted(glob.glob(f'salida/{sys.argv[1]}/f/*.jpg'));n=min(7,len(fs));o=Image.new('RGB',(n*285,math.ceil(len(fs)/n)*507))
for i,f in enumerate(fs):o.paste(Image.open(f).resize((285,507)),(i%n*285,i//n*507))
o.save(f'salida/{sys.argv[1]}/hoja.png')
P
rm -rf salida/$1/f
