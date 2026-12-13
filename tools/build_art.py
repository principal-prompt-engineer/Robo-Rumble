#!/usr/bin/env python3
"""Turns the raw art in art_src/ into the optimised, game-ready files in art/ and writes src/js/77-art-atlas.js
(the cell rectangles of every multi-item sheet).  Run:  python3 tools/build_art.py   (needs Pillow, numpy, scipy, opencv-python)
 art_src/NN_name.jpg      round-1 pictures (black background or opaque) -> keyed + sized here
 art_src/final/name.png   round-2/3 pictures that are already transparent and sized"""
import os, json, glob, cv2, numpy as np
from scipy import ndimage as ndi
from PIL import Image
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); SRC=os.path.join(ROOT,'art_src'); OUT=os.path.join(ROOT,'art')
os.makedirs(OUT,exist_ok=True); ATLAS={}

def black_key(bgr):
    f=bgr.astype(np.float32); mx=f.max(axis=2)
    h,w=mx.shape; fg=ndi.binary_fill_holes(mx>28)
    r=max(2,int(round(w*0.0022))); core=cv2.dilate(fg.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))>0
    a_solid=cv2.GaussianBlur(core.astype(np.float32),(0,0),1.1)
    ga=np.clip((mx-14)/120.0,0,1)*(1-a_solid)
    a=np.maximum(a_solid,ga)
    unp=np.clip(f/np.maximum(mx[...,None],1)*255,0,255)
    rgb=np.where(core[...,None],f,unp)[...,::-1]
    return np.dstack([rgb,a*255]).astype(np.float32)

def resize(rgba,w,h):
    p=rgba.copy(); al=p[...,3:4]/255.0; p[...,:3]*=al
    r=cv2.resize(p,(max(1,int(w)),max(1,int(h))),interpolation=cv2.INTER_AREA)
    ra=r[...,3:4]/255.0; r[...,:3]=np.where(ra>1e-4,r[...,:3]/np.maximum(ra,1e-4),0); return np.clip(r,0,255)

def trim(rgba,pad=2,thr=10):
    ys,xs=np.where(rgba[...,3]>thr); y0,y1,x0,x1=max(0,ys.min()-pad),min(rgba.shape[0],ys.max()+1+pad),max(0,xs.min()-pad),min(rgba.shape[1],xs.max()+1+pad)
    return rgba[y0:y1,x0:x1]

def cells_of(rgba,n,order='x'):
    a=(rgba[...,3]>40).astype(np.uint8); d=cv2.dilate(a,np.ones((5,5),np.uint8))
    k,lab,st,cen=cv2.connectedComponentsWithStats(d,connectivity=8)
    comps=[i for i in range(1,k) if st[i,cv2.CC_STAT_AREA]>20]
    comps.sort(key=lambda i:-st[i,cv2.CC_STAT_AREA]); comps=comps[:n]
    out=[]
    for i in comps:
        m=(lab==i)&(rgba[...,3]>20); ys,xs=np.where(m)
        out.append([int(xs.min()),int(ys.min()),int(xs.max()-xs.min()+1),int(ys.max()-ys.min()+1)])
    key=(lambda c:c[0]) if order=='x' else (lambda c:c[1])
    return sorted(out,key=key)

def pal(im,path):
    im.quantize(256,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE).save(path,optimize=True)

def save_png(rgba,name):
    im=Image.fromarray(np.clip(rgba,0,255).astype(np.uint8),'RGBA'); pal(im,os.path.join(OUT,name+'.png')); return im.size
def save_jpg(path,name,size,q=74):
    im=Image.open(path).convert('RGB').resize(size,Image.LANCZOS); im.save(os.path.join(OUT,name+'.jpg'),quality=q,optimize=True,progressive=True); return im.size

def keyed(srcname,name,width,n=1,order='x'):
    bgr=cv2.imread(os.path.join(SRC,srcname)); rgba=trim(black_key(bgr),4)
    s=width/rgba.shape[1]; rgba=resize(rgba,width,rgba.shape[0]*s)
    sz=save_png(rgba,name)
    if n>1: ATLAS[name]=cells_of(rgba,n,order)
    else: ATLAS[name]=[[0,0,sz[0],sz[1]]]
    print(name,sz,ATLAS[name])
    return rgba

# ---- backgrounds, floors (opaque JPEG)
for src,name,size in [('07_bg_title.jpg','bg_title',(1280,720)),('08_bg_station.jpg','bg_station',(1280,720)),('09_bg_podium.jpg','bg_podium',(1280,720)),
                      ('10_floor_metal.jpg','floor_metal',(1280,720)),('12_floor_ice.jpg','floor_ice',(1280,720)),('13_floor_goal.jpg','floor_goal',(1280,720)),
                      ('14_tile_floor.jpg','tile_floor',(512,256)),('15_tile_crater.jpg','tile_crater',(256,256))]:
    print(name,save_jpg(os.path.join(SRC,src),name,size))
ATLAS['tile_floor']=[[0,0,256,256],[256,0,256,256]]; ATLAS['tile_crater']=[[0,0,256,256]]
# ---- round-1 keyed pictures
keyed('11_floor_platform.jpg','floor_platform',420)
# keyed('05_logo.jpg','logo',640)   # disabled: art/logo.png is now the hand-drawn ROBO RUMBLE logo; re-enabling this would bring back the old ROBO JAM image
keyed('16_ui_button.jpg','ui_button',512,2,'y')
keyed('17_ui_timer.jpg','ui_timer',480)
keyed('06_prop_gremlins.jpg','prop_gremlins',600,3)
keyed('18_prop_hole.jpg','prop_hole',640,2)
keyed('19_prop_mallet.jpg','prop_mallet',256)
keyed('20_prop_battery.jpg','prop_battery',300,2)
r=keyed('21_prop_rocket_scenery.jpg','prop_rocket_scenery',800,4,'x'); k=800/1024
ATLAS['prop_rocket_scenery']=[[int(v*k) for v in c] for c in ([0,35,555,370],[565,5,210,205],[805,35,215,150],[625,235,380,199])]
ATLAS['prop_rocket_scenery']=[[min(c[0],r.shape[1]-1),min(c[1],r.shape[0]-1),min(c[2],r.shape[1]-c[0]),min(c[3],r.shape[0]-c[1])] for c in ATLAS['prop_rocket_scenery']]
keyed('22_prop_stamp.jpg','prop_stamp',600,3)
keyed('23_prop_parts.jpg','prop_parts',600,3)
# ---- round-2/3 pictures (already transparent): copy, with equal-cell atlases
def eq(w,h,cols,rows): return [[c*(w//cols),r*(h//rows),w//cols,h//rows] for r in range(rows) for c in range(cols)]
FINAL={'ui_panel':None,'ui_chip':None,'ui_buzzer':(2,1),'ui_pads':(4,2),'ui_badges':(8,1),'prop_cargo':None,'prop_ball':None,'prop_bomb':(4,1),'prop_crown':None,
 'prop_battery_small':(2,1),'prop_crate_tug':None,'prop_laser':None,'prop_junk':(2,1),'prop_pillar':None,'prop_cell':None,'prop_checkpoint':None,'prop_baton':None,
 'prop_mine':(2,1),'fx_burst':(8,1),'fx_confetti':(8,1)}
for name,grid in FINAL.items():
    src=os.path.join(SRC,'final','ui_chip@2x.png' if name=='ui_chip' else name+'.png')
    im=Image.open(src).convert('RGBA')
    if name=='prop_cargo': im=im.resize((900,int(im.height*900/im.width)),Image.LANCZOS)
    pal(im,os.path.join(OUT,name+'.png'))
    ATLAS[name]=eq(im.width,im.height,*grid) if grid else [[0,0,im.width,im.height]]
    print(name,im.size,len(ATLAS[name]))
open(os.path.join(ROOT,'src','js','77-art-atlas.js'),'w').write('/* GENERATED by tools/build_art.py: cell rectangles [x,y,w,h] of every picture in art/ (a single picture has one cell). Do not edit. */\nconst ART_ATLAS='+json.dumps(ATLAS,separators=(',',':'))+';\n')
tot=sum(os.path.getsize(f) for f in glob.glob(OUT+'/*') if not f.endswith('robot_master_red.png'))
print('art/ total (without the robot sheet): %d KB'%(tot//1024))
