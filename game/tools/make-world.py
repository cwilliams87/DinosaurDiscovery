"""Pixel textures and buildings for the modern view: tileable 16x16 floor/wall tiles (grey-scale, tinted per scene by the game),
three flower sprites, and one building sprite per kind and footprint. Run from game/:  python tools/make-world.py"""
import sys,random;sys.path.insert(0,'tools')
from PIL import Image
from pixlib import Canvas,register,preview
meta={};names=[]
# ---- floor and wall tiles: values are brightness (255 = the scene's colour at full strength) ----------------------------
def tile(name,fn,seed):
    r=random.Random(seed);g=[[232]*16 for _ in range(16)]
    fn(g,r);im=Image.new('RGBA',(16,16))
    for y in range(16):
        for x in range(16):v=max(0,min(255,g[y][x]));im.putpixel((x,y),(v,v,v,255))
    im.save(f'public/sprites/{name}.png');meta[name]=[16,16,0,0,3];names.append(name)
def put(g,x,y,v):
    if 0<=x<16 and 0<=y<16:g[y][x]=v
def grass(g,r):
    for _ in range(6):
        x,y=r.randrange(1,13),r.randrange(2,14);[put(g,x+a,y+b,196) for a,b in((0,0),(2,0),(1,1))];put(g,x+1,y-1,214)   # a tuft
    for _ in range(5):put(g,r.randrange(16),r.randrange(16),255)
    for _ in range(3):x,y=r.randrange(15),r.randrange(16);put(g,x,y,214);put(g,x+1,y,214)
def dirt(g,r):
    for _ in range(9):x,y=r.randrange(16),r.randrange(16);put(g,x,y,196);(put(g,x+1,y,204) if r.random()<.4 else None)
    for _ in range(6):put(g,r.randrange(16),r.randrange(16),253)
    x,y=r.randrange(2,12),r.randrange(2,14);[put(g,x+i,y,212) for i in range(3)]
def water(g,r):
    for k in range(3):
        y=2+k*5+r.randrange(2);x=r.randrange(0,9);[put(g,(x+i)%16,y,255) for i in range(4)];[put(g,(x+i+2)%16,y+1,200) for i in range(3)]
    for _ in range(4):put(g,r.randrange(16),r.randrange(16),245)
def plank(g,r):
    for y in (4,9,14):[put(g,x,y,170) for x in range(16)]
    for row,y0 in enumerate((0,5,10)):
        j=r.randrange(3,13);[put(g,j,y0+i,176) for i in range(4)];put(g,j+1,y0+1,250)
        for _ in range(3):x=r.randrange(16);put(g,x,y0+1+r.randrange(3),210);put(g,(x+1)%16,y0+1+r.randrange(3),214)
        put(g,0,y0+1,185);put(g,15,y0+2,185)
def stone(g,r):
    for y in(0,8):[put(g,x,y,176) for x in range(16)]
    for x in(3,11):[put(g,x,y,182) for y in range(1,8)]
    for x in(7,15):[put(g,x,y,182) for y in range(9,16)]
    for x0,y0 in((4,1),(12,1),(8,9),(0,9)):put(g,x0,y0,253);put(g,x0+1,y0,250)
    for _ in range(6):put(g,r.randrange(16),r.randrange(16),205)
def wall(g,r):
    for x in(3,7,11,15):[put(g,x,y,170) for y in range(16)]
    for _ in range(8):x=r.randrange(16);y=r.randrange(14);put(g,x,y,208);put(g,x,y+1,208)
    for x in(1,5,9,13):put(g,x,1,185);put(g,x,14,185);put(g,x+1,3,250)
for kind,fn in(('grass',grass),('dirt',dirt),('water',water),('plank',plank),('stone',stone),('wall',wall)):
    for v in range(4):tile(f'tile-{kind}{v}',fn,hash(kind)%999+v*17)
# ---- set pieces: egg and crystal (grey-scale, tinted in game), lab keypad, signpost ----------------------------------------------------
def egg():
    c=Canvas(12,16,6,15)
    for y,(a,b) in enumerate([(4,8),(3,9),(2,10),(1,11),(1,11),(0,12),(0,12),(0,12),(0,12),(0,12),(1,11),(1,11),(2,10),(3,9),(4,8)]):c.rect(a,y,b-a,1,'8')
    c.rect(3,3,2,2,'W');c.px(2,5,'W');c.rect(8,9,3,4,'7');c.px(5,11,'7');c.px(4,7,'7');c.outline();return c
meta['egg']=egg().save('egg');names.append('egg')
def crystal():
    c=Canvas(9,11,4,10)
    for y,(a,b) in enumerate([(4,5),(3,6),(2,7),(1,8),(1,8),(1,8),(2,7),(2,7),(3,6),(3,6)]):c.rect(a,y,b-a,1,'8')
    c.rect(3,2,1,5,'W');c.rect(5,4,2,4,'7');c.outline();return c
meta['crystal']=crystal().save('crystal');names.append('crystal')
c=Canvas(12,17,6,16);c.rect(0,0,12,17,'6');c.rect(1,1,10,15,'7');c.rect(2,2,8,3,'V')
for i in range(6):c.rect(2+(i%2)*4,6+(i//2)*3,3,2,'G' if 'G' in __import__('pixlib').PAL else 'W')
c.outline();meta['keypad']=c.save('keypad');names.append('keypad')
c=Canvas(5,16,2,15);c.rect(1,3,3,13,'M');c.px(1,3,'y');c.rect(0,0,5,3,'M');c.rect(0,0,5,1,'y');c.rect(0,2,5,1,'m');c.outline();meta['signpost']=c.save('signpost');names.append('signpost')
# ---- mini tiles (8x8) for the big boards: desert, swamp, sea. The game draws them at 2-4 screen px per art pixel -------------------
def tile8(name,fn,seed):
    r=random.Random(seed);g=[[232]*8 for _ in range(8)]
    fn(g,r);im=Image.new('RGBA',(8,8))
    for y in range(8):
        for x in range(8):v=max(0,min(255,g[y][x]));im.putpixel((x,y),(v,v,v,255))
    im.save(f'public/sprites/{name}.png');meta[name]=[8,8,0,0,1];names.append(name)
def p8(g,x,y,v):
    if 0<=x<8 and 0<=y<8:g[y][x]=v
def sand8(g,r):
    for _ in range(4):p8(g,r.randrange(8),r.randrange(8),198)
    for _ in range(3):p8(g,r.randrange(8),r.randrange(8),253)
    x,y=r.randrange(5),r.randrange(8);p8(g,x,y,212);p8(g,x+1,y,212);p8(g,x+2,y,212)
def water8(g,r):
    y=r.randrange(1,3);x=r.randrange(0,4);[p8(g,x+i,y,255) for i in range(3)];[p8(g,x+i+1,y+1,205) for i in range(2)]
    y=r.randrange(5,7);x=r.randrange(0,4);[p8(g,x+i,y,250) for i in range(3)]
def rock8(g,r):
    for i in range(8):p8(g,i,0,255);p8(g,0,i,246)
    for _ in range(2):x,y=r.randrange(1,6),r.randrange(1,7);[p8(g,x+i,y+i,176) for i in range(3)]
    for _ in range(3):p8(g,r.randrange(8),r.randrange(8),208)
def marsh8(g,r):
    for _ in range(2):x,y=r.randrange(1,6),r.randrange(1,7);[p8(g,x+a,y+b,196) for a,b in((0,0),(2,0),(1,1))]
    for _ in range(3):p8(g,r.randrange(8),r.randrange(8),253)
for kind,fn in(('sand',sand8),('water',water8),('rock',rock8),('marsh',marsh8)):
    for v in range(4):tile8(f'mt-{kind}{v}',fn,hash(kind)%999+v*31)
# ---- hedge walls for the swamp: a horizontal piece is 10x6 (2 top + 4 front), a vertical piece 2x13 ---------------------------------
def hedge(name,w,h,top_h,face_h):
    c=Canvas(w,h,0,0,1);r=random.Random(w*h)
    c.rect(0,0,w,top_h,'3');c.rect(0,top_h,w,face_h,'2')
    if w>2:c.rect(1,top_h,w-2,face_h,'2')
    c.rect(0,h-1,w,1,'1') if w>2 else c.rect(0,h-1,w,1,'1')
    for _ in range(max(2,w*h//10)):c.px(r.randrange(w),r.randrange(h),r.choice('4443'))
    meta[name]=c.save(name);names.append(name)
hedge('hedge-h',10,6,2,4)
hedge('hedge-v',2,13,9,4)
# ---- flowers (not tinted) ---------------------------------------------------------------------------------------------------
for n,col in(('w','W'),('y','J'),('r','D')):
    c=Canvas(5,6,2,5);c.px(2,0,col);c.px(1,1,col);c.px(3,1,col);c.px(2,2,col);c.px(2,1,'Y' if n!='y' else 'A');c.px(2,3,'2');c.px(2,4,'2')
    meta['flower-'+n]=c.save('flower-'+n);names.append('flower-'+n)
# ---- buildings: a roof seen from above (the footprint, w x d cells) with the front wall hanging below it (18 px; 9 for the wreck) ---
M=2;WH=18
def roof(c,x,y,w,h,light,mid,dark,line):
    for j in range(h):
        for i in range(w):
            c.px(x+i,y+j,light if i<w//2 else mid)
    for j in range(2,h-1,3):
        for i in range(w):
            if (i+j)%4!=0:c.px(x+i,y+j,line if i<w//2 else dark)
    c.rect(x,y+h-2,w,2,dark);c.rect(x+w//2,y,1,h,dark);c.rect(x,y,w,1,light)
def front(c,x,y,w,h,base,shade_,line,planks=True):
    c.rect(x,y,w,h,base);c.rect(x,y+h-2,w,2,shade_);c.rect(x,y,w,1,shade_)
    if planks:
        for i in range(2,w-1,4):c.rect(x+i,y+1,1,h-3,line)
def door(c,cx,y,w,h,col,frame):
    c.rect(cx-w//2-1,y-1,w+2,h+1,frame);c.rect(cx-w//2,y,w,h,col);c.px(cx+w//2-2,y+h//2,'Y')
def window(c,x,y):
    c.rect(x,y,5,5,'o');c.rect(x+1,y+1,3,3,'V');c.px(x+1,y+1,'Z');c.rect(x+2,y+1,1,3,'o');c.rect(x+1,y+2,3,1,'o')
def building(kind,w,d):
    wc,dc=round(w*16),round(d*16);wh=9 if kind=='wreck' else WH
    c=Canvas(wc+2*M,dc+wh+2*M,0,0);fy=M+dc;cx=M+wc//2
    if kind=='shed':
        roof(c,M,M,wc,dc,'D','F','d','F');front(c,M,fy,wc,wh,'T','t','o');door(c,cx-4,fy+wh-11,6,11,'r','o');window(c,M+wc-11,fy+4)
    elif kind=='museum':
        roof(c,M,M,wc,dc,'7','6','m','6');front(c,M,fy,wc,wh,'+','-','-',False)
        for px_ in(M+2,M+wc-4):c.rect(px_,fy+1,2,wh-2,'W');c.rect(px_,fy+wh-2,2,2,'w')
        door(c,cx,fy+wh-12,8,12,'r','o');window(c,M+6,fy+4);window(c,M+wc-12,fy+4)
    elif kind=='mine':
        roof(c,M,M,wc,dc,'6','m','g','m');front(c,M,fy,wc,wh,'7','6','6',False)
        for j in range(2,wh-2,5):
            for i in range(0 if (j//5)%2 else 3,wc,6):c.rect(M+i,fy+j,1,3,'6')
        c.rect(cx-6,fy+wh-13,12,13,'H');c.rect(cx-5,fy+wh-12,10,12,'K');c.rect(cx-6,fy+wh-14,12,2,'T');c.px(cx+7,fy+4,'J');c.px(cx+7,fy+5,'A')
    elif kind=='hut':
        roof(c,M,M,wc,dc,'y','C','0','0');front(c,M,fy,wc,wh,'M','m','m');door(c,cx,fy+wh-10,6,10,'r','o')
    elif kind=='lab':
        roof(c,M,M,wc,dc,'8','w','7','7');c.rect(M+3,M+3,5,4,'V');c.rect(M+wc-9,M+4,5,4,'V');c.px(cx,M+1,'D');c.rect(cx,M-1,1,3,'6')
        front(c,M,fy,wc,wh,'8','w','w',False);c.rect(M,fy+4,wc,2,'V');door(c,cx,fy+wh-12,8,12,'6','7');window(c,M+5,fy+9) if False else None
    else:  # wreck: a beached hull seen from above
        roof(c,M,M,wc,dc,'0','t','o','o');front(c,M,fy,wc,wh,'t','o','r');c.rect(cx-1,M+2,2,dc-4,'r')
    c.outline();return c
for kind,w,d in(('shed',2,2),('museum',2,2),('mine',2,2),('mine',3,2.4),('hut',2,2),('lab',3,2.4),('wreck',2.2,2.2)):
    key=f"bld-{kind}-{str(w).replace('.','_')}x{str(d).replace('.','_')}";meta[key]=building(kind,w,d).save(key);names.append(key)
register(meta);preview(names,'world-preview.png',4);print(len(names),'sprites')
