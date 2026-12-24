#!/usr/bin/env python3
"""Turns the Gemini pictures in art_src/gemini/ into game art (run from the project folder: python3 tools/build_kits.py).
   lobby/<id>.jpg  ->  art/lvl_tt_<id>.jpg  (480x270, cover-cropped)
   kits/<name>.jpg ->  art/kit_<name>.png   (one atlas of trimmed sprites on a transparent background) and src/js/77b-kit-atlas.js (the cell list of every atlas)
   The key colour (flat magenta or green) is removed with a colour-ratio key, a de-spill and a tiny-speck filter. Cells are numbered row by row, as in the task prompts."""
import os,json,sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));SRC=R+'/art_src/gemini';ART=R+'/art'
LOBBY_IDS=['rainbow','dig','rocket','whale','snowman','taxi','dragon','carnival','puffling','climb','butterfly','fishing','hub','cops','skydive','jungle','mission','ambulance','fire','linecrew','tightrope','pizza','moon','delivery','sub','tower','garden','cats','bakery','ducks','bridge','space','treasure','boat','shape','sheep','crew']
for i in LOBBY_IDS:
    f=SRC+'/lobby/'+i+'.jpg'
    if not os.path.exists(f):continue
    im=Image.open(f).convert('RGB');w,h=im.size;s=max(480/w,270/h);im=im.resize((max(480,round(w*s)),max(270,round(h*s))),Image.LANCZOS)
    l=(im.width-480)//2;t=(im.height-270)//2;im.crop((l,t,l+480,t+270)).save(ART+'/lvl_tt_'+i+'.jpg',quality=90)
# wide pictures without a key colour: art_src/gemini/bg/<name>.jpg -> art/bg_<name>.jpg (1280x720)
for i in ['skydive_ground','skydive_landing','sub_cave']:
    f=SRC+'/bg/'+i+'.jpg'
    if not os.path.exists(f):continue
    im=Image.open(f).convert('RGB');s_=max(1280/im.width,720/im.height);im=im.resize((max(1280,round(im.width*s_)),max(720,round(im.height*s_))),Image.LANCZOS)
    l=(im.width-1280)//2;t=(im.height-720)//2;im.crop((l,t,l+1280,t+720)).save(ART+'/bg_'+i+'.jpg',quality=86)
# name: (file, cols, rows, cells, key, max side in px of the biggest sprite)
KITS={'animals':('animals',5,2,10,'G',190),'dragon':('dragon',2,2,4,'M',400),'whale':('whale',2,2,4,'M',440),'pizza':('pizza',4,3,11,'M',210),'snowman':('snowman',4,3,12,'M',230),'moon':('moon',4,3,12,'M',230),
 'rocket':('rocket',4,3,12,'M',250),'taxi':('taxi',3,2,6,'M',230),'treasure':('treasure',4,2,8,'M',230),'ambulance':('ambulance',4,3,12,'M',210),'jungle':('jungle',4,3,12,'M',270),
 'carnival':('carnival',3,2,6,'M',300),'cops':('cops',4,2,8,'M',210),'mission':('mission',4,3,12,'M',230),
 'skydive':('skydive',3,2,6,'M',330),'sky':('sky',4,2,8,'M',300),
 'linecrew':('linecrew',4,3,12,'M',300),'tightrope':('tightrope',4,2,8,'M',340),
 'sub':('sub',4,3,12,'M',300)}
HARSH={'moon':(6,9),'treasure':(5,),'mission':(2,),'tightrope':(3,),'linecrew':(11,),'sub':(8,11)}   # cells with a glow
def alpha_of(a,key,hard=False):
    r,g,b=a[:,:,0],a[:,:,1],a[:,:,2]
    if key=='M':hi=np.minimum(r,b);M=np.where(hi>40,(hi-g)/np.maximum(hi,1),0);K=np.array([230,0,230.])
    else:hi=np.maximum(r,b);M=np.where(g>40,(g-hi)/np.maximum(g,1),0);K=np.array([0,250,0.])
    al=np.clip(((0.62 if hard else 0.93)-M)/(0.18 if hard else 0.38),0,1)   # hard: a tighter key for glowing items, so no pink halo is left (the game draws its own glow)
    out=a.copy();m=al<1;aa=np.maximum(al[m],.25)[:,None]
    out[m]=np.clip((a[m]-(1-aa)*K)/aa,0,255)
    return out,al
def cut(img,cols,rows,ncells,key,harsh=()):
    a=np.array(img.convert('RGB')).astype(float);H,W,_=a.shape;rgb,al=alpha_of(a,key);rgbH,alH=alpha_of(a,key,True)
    solid=al>.5;solid=ndi.binary_opening(solid,iterations=1)
    lab,n=ndi.label(ndi.binary_dilation(solid,iterations=5));cells={}
    for i in range(1,n+1):
        ys,xs=np.where((lab==i)&solid)
        if len(xs)<300:continue
        cx,cy=xs.mean(),ys.mean();idx=min(rows-1,int(cy/H*rows))*cols+min(cols-1,int(cx/W*cols));cells.setdefault(idx,[]).append(i)
    out={}
    for idx,ids in cells.items():
        m=np.isin(lab,ids);rg,aa=(rgbH,alH) if idx in harsh else (rgb,al);ys,xs=np.where(m&(aa>.02));x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
        rgba=np.dstack([rg,aa*255*m]).astype(np.uint8)[y0:y1,x0:x1];out[idx]=Image.fromarray(rgba,'RGBA')
    return out
atl={};
for name,(fn,cols,rows,ncells,key,S) in KITS.items():
    f=SRC+'/kits/'+fn+'.jpg'
    if not os.path.exists(f):continue
    sp=cut(Image.open(f),cols,rows,ncells,key,HARSH.get(name,()))
    if name=='pizza':   # the 12th item (the table) came separately; it is scaled to the height of the brick oven (cell 6)
        t=cut(Image.open(SRC+'/kits/pizza_table.jpg'),1,1,1,'M')
        if 0 in t and 6 in sp:
            im=t[0];th=sp[6].height;sp[11]=im.resize((round(im.width*th/im.height),th),Image.LANCZOS)
    mx=max(max(s.width,s.height) for s in sp.values());sc=S/mx
    spr={i:(s.resize((max(2,round(s.width*sc)),max(2,round(s.height*sc))),Image.LANCZOS)) for i,s in sp.items()}
    # shelf packing
    AW=1400;x=y=rowh=0;pos={}
    for i in sorted(spr):
        s=spr[i]
        if x+s.width+4>AW:x=0;y+=rowh+4;rowh=0
        pos[i]=(x,y);x+=s.width+4;rowh=max(rowh,s.height)
    AH=y+rowh+2;at=Image.new('RGBA',(AW,AH),(0,0,0,0))
    for i,s in spr.items():at.alpha_composite(s,pos[i])
    # trim the empty right side
    wmax=max(pos[i][0]+spr[i].width for i in spr)+2;at=at.crop((0,0,wmax,AH))
    q=at.quantize(colors=250,method=Image.Quantize.FASTOCTREE,dither=Image.Dither.NONE);q.save(ART+'/kit_'+name+'.png',optimize=True)
    n=max(spr)+1;atl['kit_'+name]=[[pos[i][0],pos[i][1],spr[i].width,spr[i].height] if i in spr else [0,0,1,1] for i in range(n)]
    print(name,'cells',len(spr),'of',ncells,'atlas',wmax,'x',AH,'png',os.path.getsize(ART+'/kit_'+name+'.png')//1024,'KB')
open(R+'/src/js/77b-kit-atlas.js','w').write('/* generated by tools/build_kits.py: the cells (x,y,w,h) of every kit_* atlas (sprites cut from the Gemini sheets), numbered row by row as in the task prompts */\nObject.assign(ART_ATLAS,'+json.dumps(atl,separators=(',',':'))+');\n')
