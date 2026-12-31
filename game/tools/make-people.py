"""Hand-placed pixel sprites for the people: explorer (down/up/right x stand + two strides), librarian, hermit.
Every pixel is placed here (no conversion from vector art). Run from game/ AFTER node tools/pixelize.mjs:  python tools/make-people.py
Writes public/sprites/*.png and adds their entries to src/views/iso/spritemeta.js. Canvas is 20x26, origin (10,23) = ground under the feet."""
import json,re
from PIL import Image
W,H,OX,OY=20,26,10,23
PAL={'K':'1b1420','H':'8f6c35','h':'5a3d1c','S':'f2cba0','s':'d9a070','E':'2a1a10','C':'dcb55f','c':'a98430','B':'4a3216','Y':'e0b020',
 'R':'6a4a22','r':'4a3216','P':'4f70a8','p':'2d4a7a','O':'3a2614','o':'5a3c20','G':'6a3d22','g':'4a2a16','L':'8a62ac','l':'5f3f82',
 'Z':'cfe8ff','W':'f8f8f8','w':'c4c6ca','M':'7a6650','m':'5a4a3a','T':'a37a45','t':'7a5230','N':'e3b080'}
class Canvas:
    def __init__(s):s.g=[['.']*W for _ in range(H)]
    def px(s,x,y,c):
        if 0<=x<W and 0<=y<H:s.g[y][x]=c
    def rect(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w):s.px(x+i,y+j,c)
    def row(s,x,y,string):                       # a run of pixels; '.' leaves what is there
        for i,c in enumerate(string):
            if c!='.':s.px(x+i,y,c)
    def outline(s):
        solid=[[c not in '.x' for c in r] for r in s.g]
        for y in range(H):
            for x in range(W):
                if s.g[y][x] in '.x' and any(0<=x+dx<W and 0<=y+dy<H and solid[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))):s.g[y][x]='K'
    def shadow(s):
        for y,(a,b) in{24:(5,14),23:(4,15)}.items():
            for x in range(a,b+1):
                if s.g[y][x]=='.':s.g[y][x]='x'
    def save(s,name):
        im=Image.new('RGBA',(W,H),(0,0,0,0))
        for y in range(H):
            for x in range(W):
                c=s.g[y][x]
                if c=='x':im.putpixel((x,y),(0,0,0,70))
                elif c!='.':im.putpixel((x,y),tuple(int(PAL[c][i:i+2],16) for i in(0,2,4))+(255,))
        im.save(f'public/sprites/{name}.png')
def hat(c):
    c.rect(7,1,6,2,'H');c.rect(7,3,6,1,'h');c.rect(8,1,2,1,'T')          # crown, band, a highlight
    c.rect(4,4,12,1,'H');c.rect(4,5,12,1,'h');c.px(4,4,'T')              # brim
def front_back(step,back):
    c=Canvas();L=1 if step==1 else 0;Rr=1 if step==2 else 0          # which leg is lifted
    for x,lift in((6,L),(10,Rr)):                                        # legs
        c.rect(x,18,4,3-lift,'P');c.rect(x,18,1,3-lift,'p') if x==10 else c.rect(x+3,18,1,3-lift,'p')
        c.rect(x-1 if x==6 else x,21-lift,5,2,'O');c.px(x+1 if x==6 else x+1,21-lift,'o')
    aL=-1 if step==2 else 1 if step==1 else 0                            # arms swing against the legs
    for x,a in((4,aL),(14,-aL)):
        c.rect(x,12+a,2,5,'C');c.rect(x+(0 if x==4 else 1),12+a,1,5,'c');c.rect(x,17+a,2,1,'S')
    c.rect(6,12,8,5,'C');c.rect(13,12,1,5,'c');c.rect(6,17,8,1,'B')
    if back:
        c.rect(7,12,6,4,'R');c.rect(7,15,6,1,'r');c.rect(7,12,6,1,'T')
        c.rect(6,6,8,5,'G');c.rect(6,9,8,2,'g');c.rect(7,11,6,1,'s')
    else:
        for i in range(5):c.px(7+i,12+i,'R')                              # strap
        c.rect(10,14,3,3,'R');c.rect(10,14,3,1,'T');c.px(9,17,'Y');c.px(10,17,'Y')
        c.rect(6,6,8,5,'S');c.rect(7,10,6,1,'s');c.px(8,8,'E');c.px(11,8,'E');c.px(9,10,'N');c.rect(6,6,1,5,'s') if False else None
        c.rect(7,11,6,1,'s')
    hat(c);c.shadow();c.outline();return c
def side(step):
    c=Canvas();d={0:(0,0),1:(3,-3),2:(-3,3)}[step]                      # (near leg, far leg) swing in px at the foot
    for dx,col,sh in((d[1],'p','o'),(d[0],'P','O')):                    # far leg first, then the near one
        for y in range(18,21):c.rect(9+round(dx*(y-17)/4),y,3,1,col)
        c.rect(9+dx,21,5,2,sh);c.px(9+dx+3,21,'o' if col=='p' else 'o')
    c.rect(8,12,6,5,'C');c.rect(8,17,6,1,'B');c.rect(6,12,2,4,'R');c.rect(6,12,2,1,'T');c.rect(7,16,1,1,'r')   # coat, belt, pack on the back
    ax={0:0,1:-2,2:2}[step]
    c.rect(9+ax,12,2,4,'c');c.rect(9+ax,16,2,1,'S')                     # the near arm swings
    c.rect(8,6,7,5,'S');c.rect(8,6,2,4,'G');c.px(13,8,'E');c.px(15,9,'N');c.rect(10,11,3,1,'s')
    c.rect(7,1,6,2,'H');c.rect(7,3,6,1,'h');c.rect(8,1,2,1,'T');c.rect(6,4,12,1,'H');c.rect(6,5,12,1,'h')
    c.shadow();c.outline();return c
def librarian():
    c=Canvas()
    for x in(6,10):c.rect(x,18,4,3,'P');c.rect(x-1 if x==6 else x,21,5,2,'O')
    c.rect(10,18,1,3,'p')
    for x in(4,14):c.rect(x,12,2,5,'L');c.rect(x,17,2,1,'S')
    c.rect(6,12,8,6,'L');c.rect(13,12,1,6,'l');c.rect(6,17,8,1,'l');c.rect(9,13,2,2,'W')       # purple coat, a white collar patch
    c.rect(6,6,8,5,'S');c.rect(7,10,6,1,'s');c.rect(9,10,2,1,'N')
    c.rect(6,3,8,4,'G');c.rect(6,7,1,3,'G');c.rect(13,7,1,3,'G');c.rect(8,0,4,3,'G');c.px(8,0,'g')     # hair with a bun
    for x in(7,11):c.rect(x,8,2,2,'Z');c.rect(x,7,2,1,'E');c.rect(x,10,2,1,'E')
    c.px(9,8,'E');c.px(10,8,'E');c.px(7,8,'E');c.px(12,8,'E')
    c.shadow();c.outline();return c
def hermit():
    c=Canvas()
    for y in range(11,23):                                               # robe widens towards the hem
        w=8+(y-11)//2;c.rect(10-w//2,y,w,1,'M');c.px(10-w//2+w-1,y,'m')
    c.rect(6,16,8,1,'B');c.rect(8,17,1,3,'B')                            # rope belt with a hanging end
    for x in(5,14):c.rect(x,12,2,4,'M');c.rect(x,16,2,1,'S')
    c.rect(7,5,6,6,'S');c.rect(6,4,8,3,'W');c.rect(6,7,1,6,'W');c.rect(13,7,1,6,'W')                   # head, white hair
    c.rect(7,10,6,5,'W');c.rect(8,14,4,1,'w');c.rect(7,13,1,1,'w')                                      # beard
    c.px(8,8,'E');c.px(11,8,'E');c.px(9,9,'N');c.px(10,9,'N')
    c.rect(17,1,2,22,'t');c.rect(17,1,1,22,'T');c.rect(16,0,4,3,'t');c.px(16,0,'T')                     # staff with a knob
    c.shadow();c.outline();return c
OUT={}
for st in(0,1,2):
    OUT[f'explorer-d{st}']=front_back(st,False);OUT[f'explorer-u{st}']=front_back(st,True);OUT[f'explorer-s{st}']=side(st)
OUT['librarian']=librarian();OUT['hermit']=hermit()
for k,v in OUT.items():v.save(k)
p='src/views/iso/spritemeta.js';s=open(p,encoding='utf8').read()
m=json.loads(s[s.index('{'):s.rindex('}')+1])
for k in OUT:m[k]=[W,H,OX,OY,3]
open(p,'w',encoding='utf8').write(s[:s.index('export const META=')]+'export const META='+json.dumps(m)+';\n')
im=Image.new('RGB',(13*84,120),(200,185,120))
for i,(k,v) in enumerate(OUT.items()):
    a=Image.open(f'public/sprites/{k}.png');a=a.resize((a.width*4,a.height*4),Image.NEAREST);im.paste(a,(i*84,5),a)
im.save('people-preview.png');print(len(OUT),'sprites')
