"""Pixel art for the puzzle scenes: the quicksand pit (+ its lower half, redrawn over the sinking explorer) and a grey-scale
stone cell/key tile (tinted in game). Run from game/:  python tools/make-puzzle.py   (writes public/sprites/qs-*.png, ws-cell.png, updates spritemeta.js)"""
import sys,math;sys.path.insert(0,'tools')
from pixlib import Canvas,register,preview
OUT={}
# ---- quicksand pit: 48x48 art px (3x3 cells at 4 screen px per art px), stepped corners, wet-sand swirl rings -----------
N=48;c=Canvas(N+2,N+2,0,0,4)                       # +2: outline margin
def inside(x,y,cut=6):                              # rounded square, stepped corner
    dx=min(x,N-1-x);dy=min(y,N-1-y);return dx+dy>=cut
for y in range(N):
    for x in range(N):
        if not inside(x,y):continue
        d=math.hypot((x-23.5),(y-23.5)*1.15)
        edge=min(x,y,N-1-x,N-1-y)
        col='T'
        if edge<2:col='C'                           # dry rim
        elif edge<4:col='c' if (x+y)%2 else 'T'     # crumbling edge
        else:
            ring=(d%6.5)
            col='t' if ring<1 else ('+' if 1<=ring<1.6 and (x+y)%2==0 else 'T')
            if d<5:col='H' if d>2.2 else 'h'        # dark centre of the sink
        c.px(x+1,y+1,col)
for x,y in((9,10),(14,38),(36,12),(40,30),(28,20),(19,31),(33,40)):c.px(x+1,y+1,'+')
for x,y in((10,10),(15,38),(37,12),(41,30)):c.px(x+1,y+1,'t')
c.outline()
import copy
top=copy.deepcopy(c.g)
OUT['qs-pit']=c
# the cover = lower half of the same picture (pit rows 24.. + outline), saved without a new outline so it joins up seamlessly
half=Canvas(N+2,N+2-25,0,0,4);half.g=top[25:];OUT['qs-cover']=half
# ---- stone cell / key tile 13x13: light grey-scale, tinted by the game ------------------------------------------------
t=Canvas(13,13,0,0,4)
t.rect(1,1,11,11,'8')
for x,y in((1,1),(11,1),(1,11),(11,11)):t.g[y][x]='.'
t.rect(2,1,9,1,'W');t.rect(1,2,1,9,'W');t.rect(2,11,9,1,'7');t.rect(11,2,1,9,'7')
for x,y in((4,3),(8,5),(5,8),(9,9),(3,6)):t.px(x,y,'w')
t.outline();OUT['ws-cell']=t
meta={n:cv.save(n) for n,cv in OUT.items()};register(meta)
preview(list(OUT),'tools/puzzle-preview.png',zoom=3)
