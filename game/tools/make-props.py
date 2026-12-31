"""Hand-placed pixel sprites for the props: trees, rocks, palm, campfire, snakes, boat, wreck, chests, chart, baby dino, tool icons.
Run from game/:  python tools/make-props.py   (writes public/sprites/*.png, updates src/views/iso/spritemeta.js, makes props-preview.png)"""
import sys,math;sys.path.insert(0,'tools')
from pixlib import Canvas,register,preview
OUT={}
def finish(name,c,shadow=None):
    if shadow:c.shadow(*shadow)
    c.outline();OUT[name]=c
# ---- tree: three tiers of conifer, lit on the left, jagged hems --------------------------------------------------
c=Canvas(22,35,11,30)
def tier(top,bot,hw):
    for y in range(top,bot+1):
        half=round(1+(y-top)/(bot-top)*(hw-1))
        for x in range(11-half,11+half+1):
            c.px(x,y,'3' if x<11 else '2')
        c.px(11-half,y,'4');c.px(11-half+1,y,'4') if (y-top)%3==0 else None
        if y==bot:
            for x in range(11-half,11+half+1):
                if (x+y)%2==0:c.px(x,y,'1')
        if (y-top)%4==3:c.px(11+half-1,y,'1');c.px(11+half-2,y,'1')
for top,bot,hw in((15,27,9),(8,19,7),(1,11,5)):tier(top,bot,hw)
c.rect(10,28,3,3,'R');c.rect(12,28,1,3,'r');c.px(10,28,'T')
finish('tree',c,(11,30.5,8,1.6))
# ---- rock --------------------------------------------------------------------------------------------------------
c=Canvas(18,14,9,11)
c.ell(9,7,7.5,5,'7')
c.ell(9,7,7.5,5,'6',where=lambda x,y:(x-9)+(y-7)>3 or y>9)
c.px(5,4,'8');c.px(6,4,'8');c.px(7,3,'8');c.px(5,5,'8');c.px(10,6,'6');c.px(11,7,'6');c.px(8,8,'6')
finish('rock',c,(9,11,7,1.5))
# ---- palm -------------------------------------------------------------------------------------------------------
c=Canvas(30,36,15,32)
for y in range(30,11,-1):
    x=14+round((30-y)*3/18);c.rect(x,y,3,1,'T');c.px(x+2,y,'t')
    if y%3==0:c.rect(x,y,3,1,'t')
for tip,ctrl in(((3,17),(8,8)),((9,6),(11,4)),((17,3),(16,4)),((26,7),(23,5)),((29,16),(27,8))):
    c.curve((17,12),ctrl,tip,'3',2,'2')
c.ell(16,13,2,2,'R');c.ell(19,13,2,2,'o');c.px(15,12,'T')
for x,y in((7,10),(12,7),(22,8),(25,12)):c.px(x,y,'4')
finish('palm',c,(15,32,9,1.8))
# ---- campfire -----------------------------------------------------------------------------------------------------
c=Canvas(18,18,9,15)
for x,y in((3,14),(5,14),(7,14),(11,14),(13,14),(14,13)):c.px(x,y,'6')
c.line(3,13,14,11,'R',2);c.line(14,13,3,11,'T',2)
for y,w in enumerate((1,2,3,4,5,6,6,6,5,4)):
    y+=1;c.rect(9-w//2,y,w,1,'A') if y>1 else None
for y,w in enumerate((1,2,3,4,4,3)):c.rect(9-w//2,y+5,w,1,'J')
c.px(9,0,'A');c.px(5,2,'J');c.px(13,3,'J')
finish('campfire',c,(9,14,7,1.5))
# ---- snakes: a wavy ribbon with stripes, head and forked tongue on the right --------------------------------------
def snake(name,base,dark):
    c=Canvas(62,26,31,20)
    ys=lambda x:13+round(4*math.sin((x-4)*.26))
    for x in range(4,47):
        r=min(2.6,1+(x-4)/8);y=ys(x);stripe=(x//4)%3==2
        c.ell(x,y+.8,r,r,'y' if stripe else dark);c.ell(x,y,r,r,'y' if stripe else base)
        if r>2:c.px(x,y-1,'5' if base=='n' and not stripe else 'W') if x%5==0 else None
    hy=ys(46)
    c.ell(51,hy,5.5,4,dark);c.ell(51,hy-.7,5.5,3.6,base)
    c.rect(52,hy-3,3,3,'W');c.px(53,hy-2,'K');c.px(54,hy-2,'K')
    c.line(56,hy+1,59,hy+1,'D');c.px(59,hy,'D');c.px(59,hy+2,'D')
    finish(name,c,(30,20,26,2.6))
snake('snake-green','n','k');snake('snake-teal','Q','q');snake('snake-brown','b','d')
# ---- rowboat -------------------------------------------------------------------------------------------------------
c=Canvas(40,18,20,12)
c.poly([(3,5),(37,5),(32,12),(8,12)],'t');c.rect(3,5,34,2,'9');c.rect(5,7,30,1,'0');c.rect(8,10,24,1,'o')
c.rect(6,7,28,1,'o');c.line(10,9,30,1,'R',2);c.px(30,0,'T');c.px(31,0,'T')
finish('rowboat',c,(20,12.5,17,1.6))
# ---- wreck hull ------------------------------------------------------------------------------------------------------
c=Canvas(96,62,48,46)
c.poly([(6,22),(90,10),(82,38),(18,44)],'o')
c.poly([(6,22),(90,10),(89,15),(6,27)],'9')
for k in range(3):c.line(8+k*2,30+k*5,84-k*3,19+k*6,'r')
c.poly([(6,22),(18,44),(24,42),(10,24)],'t')
for x in (14,36,58,80):
    top=22-round((x-6)*12/84);c.line(x,top,x+(-2 if x<40 else 2),top-12,'r',2)
c.line(34,20,38,3,'r',2);c.line(38,3,45,1,'r',2)
c.poly([(39,6),(60,14),(55,26),(36,22)],'W');c.poly([(39,6),(48,9),(44,23),(36,22)],'8')
for x,y in((58,25),(56,28),(60,22)):c.px(x,y,'.')
finish('wreckhull',c,(48,45,40,3.4))
# ---- chests -------------------------------------------------------------------------------------------------------------
def chest(open_):
    c=Canvas(30,28,15,22)
    c.rect(4,12,22,10,'t');c.rect(4,12,22,1,'9');c.rect(4,16,22,1,'0');c.rect(23,12,3,10,'o')
    c.rect(7,12,2,10,'Y');c.rect(21,12,2,10,'Y')
    if open_:
        c.rect(5,9,20,3,'r');c.rect(6,9,18,1,'o')
        for x,y in((8,9),(11,10),(14,9),(18,10),(21,9),(16,8),(10,8)):c.px(x,y,'J');c.px(x+1,y,'Y')
        c.rect(5,1,20,7,'0');c.rect(5,1,20,1,'T');c.rect(7,1,2,7,'Y');c.rect(21,1,2,7,'Y');c.rect(23,1,2,7,'t');c.rect(6,7,18,1,'o')
    else:
        c.rect(4,7,22,5,'0');c.rect(6,5,18,2,'0');c.rect(8,4,14,1,'0');c.rect(8,4,14,1,'T');c.rect(6,5,18,1,'T')
        c.rect(7,5,2,7,'Y');c.rect(21,5,2,7,'Y');c.rect(23,7,3,5,'t')
    c.rect(13,12,4,4,'Y');c.px(14,13,'K');c.px(14,14,'K')
    finish('chest-open' if open_ else 'chest',c,(15,22,13,1.8))
chest(False);chest(True)
# ---- chart ------------------------------------------------------------------------------------------------------------------
c=Canvas(16,13,8,6)
c.rect(2,2,12,9,'+');c.rect(2,2,12,1,'-');c.rect(2,10,12,1,'-')
for x,y in((4,6),(5,5),(6,6),(7,7),(8,6),(9,5),(10,6)):c.px(x,y,'V')
c.px(11,8,'D');c.px(12,9,'D');c.px(12,8,'D') if False else None;c.px(11,9,'D');c.px(12,8,'D')
finish('chart',c)
# ---- baby dino ---------------------------------------------------------------------------------------------------------------
c=Canvas(44,30,22,25)
c.poly([(9,16),(2,22),(11,19)],'f')
c.ell(19,15,12,7,'f');c.ell(19,18,11,3.5,'e',where=lambda x,y:y>=17)
c.ell(33,9,6,5.5,'f');c.rect(34,11,7,3,'f');c.rect(36,13,4,1,'e')
for x in (13,18,23):c.poly([(x-1,9),(x+1,9),(x,5)],'j')
c.rect(15,20,4,5,'j');c.rect(24,20,4,5,'j');c.rect(14,24,6,1,'o');c.rect(23,24,6,1,'o')
c.ell(35,8,2.3,2.3,'W');c.px(36,8,'K');c.px(36,9,'K');c.px(39,13,'K')
finish('babydino',c,(21,25,14,2))
# ---- tool icons (14x14 canvas, drawn 2x on screen) ----------------------------------------------------------------------
def icon(name,fn):c=Canvas(14,14,7,7,2);fn(c);finish(name,c)
def compass(c):
    c.ell(6.5,6.5,5.2,5.2,'Y');c.ell(6.5,6.5,3.8,3.8,'+');c.px(6,3,'D');c.px(7,3,'D');c.px(6,4,'D');c.px(7,4,'D');c.px(6,8,'U');c.px(7,8,'U');c.px(6,9,'U');c.px(7,9,'U');c.px(6,6,'K');c.px(7,6,'K')
def torch(c):
    c.rect(6,7,2,6,'R');c.px(6,7,'T')
    for y,w in enumerate((1,2,4,4,4,3)):c.rect(7-w//2 if w>1 else 6,1+y,w,1,'A')
    c.rect(6,3,2,3,'J')
def rope(c):
    c.ell(6.5,6.5,5,5,'9');c.hole(6.5,6.5,2.5);c.ell(6.5,6.5,5,5,'T',where=lambda x,y:(x+y)%3==0 and 2.6<math.hypot(x-6.5,y-6.5)<5);c.ell(6.5,6.5,1.7,1.7,'o');c.line(10,9,12,12,'9')
def keys(c):
    c.ell(4,4,3,3,'Y');c.hole(4,4,1.3);c.line(6,6,12,12,'Y',2);c.px(10,12,'Y');c.px(11,10,'Y');c.px(8,10,'c');c.px(12,12,'Y')
def watch(c):
    c.ell(6.5,6.5,5.4,5.4,'6');c.ell(6.5,6.5,4,4,'8');c.line(6,6,6,3,'K');c.line(6,6,9,7,'K');c.px(6,6,'D')
def axe(c):
    c.line(3,12,10,3,'R',2);c.poly([(8,1),(13,5),(11,7),(7,5)],'7');c.line(8,1,13,5,'8');c.px(10,6,'6')
def bag(c):
    c.ell(6.5,8,4.8,4.3,'0');c.ell(6.5,8,4.8,4.3,'R',where=lambda x,y:x>7 or y>10);c.rect(5,3,4,3,'t');c.rect(4,4,6,1,'Y');c.px(5,7,'T');c.px(5,8,'T')
for n,f in(('compass',compass),('torch',torch),('rope',rope),('keys',keys),('watch',watch),('axe',axe),('bag',bag)):icon('icon-'+n,f)
register({k:v.save(k) for k,v in OUT.items()});preview(OUT,'props-preview.png',4);print(len(OUT),'sprites')
