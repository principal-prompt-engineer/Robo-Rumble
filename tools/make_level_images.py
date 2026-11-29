#!/usr/bin/env python3
"""Turns the raw screenshots in art_src/levels/raw/ (made by tools/make_level_images.js) into art/lvl_<id>.jpg (480 x 270) and builds the
three mode collages (Boot Camp, Buzzer Rush, Arena Bash). Run, then `node tools/build.js`."""
import os
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');RAW=os.path.join(ROOT,'art_src/levels/raw');OUT=os.path.join(ROOT,'art')
GAMES=['bolt','surge','dash','stamp','copy','catch','bump','paint','rush','goal','hot','laser','tug','crown','ice','relay','mines']
W,H=480,270
def load(i):return Image.open(os.path.join(RAW,i+'.png')).convert('RGB').resize((W,H),Image.LANCZOS)
for g in GAMES:
    load(g).save(os.path.join(OUT,'lvl_'+g+'.jpg'),quality=74,optimize=True,progressive=True)
def collage(name,ids):
    c=Image.new('RGB',(W,H),(14,22,48));g=5;cw,ch=(W-3*g)//2,(H-3*g)//2
    for k,i in enumerate(ids):c.paste(load(i).resize((cw,ch),Image.LANCZOS),(g+(k%2)*(cw+g),g+(k//2)*(ch+g)))
    c.save(os.path.join(OUT,'lvl_'+name+'.jpg'),quality=74,optimize=True,progressive=True)
collage('bootcamp',['bolt','bump','copy','goal']);collage('buzzer',['bolt','surge','dash','stamp']);collage('arena',['bump','rush','ice','laser'])
tot=sum(os.path.getsize(os.path.join(OUT,f)) for f in os.listdir(OUT) if f.startswith('lvl_'))
print('wrote 20 level pictures, %d KB in all'%(tot//1024))
