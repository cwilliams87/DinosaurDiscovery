"""Set pieces for the lab interior, lock panel, sea board and desert: machine window/lamp/switch/top plate, egg pad, label chips,
lock letter boxes, sub marker, current arrows, tombstone, trail dot. Run from game/:  python tools/make-setpieces.py"""
import sys,math;sys.path.insert(0,'tools')
from pixlib import Canvas,register,preview
meta={};names=[]
def out(key,c,outline=True):
    if outline:c.outline()
    meta[key]=c.save(key);names.append(key)
# machine glass window (29x22, origin centre): frame, pane, diagonal glints
c=Canvas(29,22,14,11)
c.rect(0,0,29,22,'6');c.rect(1,1,27,20,'7');c.rect(2,2,25,18,'U');c.rect(2,2,25,9,'V');c.rect(2,2,25,1,'Z')
for i in range(5):c.px(5+i,17-i,'Z');c.px(6+i,17-i,'Z')
for i in range(3):c.px(13+i,17-i,'Z')
c.rect(2,19,25,1,'p');c.rect(1,21,27,1,'6')
out('lab-window',c,False)
# lamp on / off (7x7)
for k,(a,b,d) in{'on':('e','f','j'),'off':('D','F','F')}.items():
    c=Canvas(9,9,4,4);c.ell(4,4,3.5,3.5,b);c.ell(4,4,2.5,2.5,a if k=='on' else 'D');c.px(3,3,'W' if k=='on' else 'Z');out('lab-lamp-'+k,c)
# switch plate with a lever (9x7)
c=Canvas(9,7,4,3);c.rect(0,0,9,7,'m');c.rect(0,0,9,1,'6');c.rect(2,2,5,3,'K');c.rect(2,1,2,3,'w');c.px(2,1,'W');c.rect(6,0,1,1,'D');out('lab-switch',c)
# top plate of the machine (21x10 ellipse, origin centre)
c=Canvas(23,12,11,6);c.ell(11,5.5,11,5.5,'m');c.ell(11,5,10,4.5,'6');c.ell(11,4,8,3,'m');c.ell(11,4,5,2,'6');c.px(9,3,'7');c.px(10,3,'7');out('lab-top',c)
# egg pad (24x7 ellipse)
c=Canvas(25,9,12,4);c.ell(12,4,12,4,'m');c.ell(12,3.5,10.5,3,'6');c.ell(12,3,8,2,'7');c.row(8,2,'w.....w'.replace('.','7'));out('lab-pad',c)
# label chip pieces: left cap, middle (stretched by repeating), right cap; 3 art px per side, 9 tall
for n,w in(('l',3),('m',1),('r',3)):
    c=Canvas(w,9,0,0);c.rect(0,0,w,9,'W');c.rect(0,0,w,1,'K');c.rect(0,8,w,1,'K');c.rect(0,7,w,1,'w')
    e=0 if n=='l' else w-1
    if n!='m':c.rect(e,0,1,9,'K');c.px(e,0,'.');c.px(e,8,'.');c.px(1 if n=='l' else w-2,0,'K');c.px(1 if n=='l' else w-2,8,'K')
    out('chip-'+n,c,False)
# lock letter boxes (30x27, origin centre): red cabinet, plain and selected
for k in('','-sel'):
    c=Canvas(32,29,16,14);c.rect(1,1,30,27,'K')
    c.rect(2,2,28,25,'W' if k else '7');c.rect(3,3,26,23,'F');c.rect(3,3,26,2,'D');c.rect(3,3,2,23,'D');c.rect(3,24,26,2,'K');c.rect(27,3,2,23,'F')
    c.rect(3,3,26,1,'A') if k else None
    out('lock-box'+k,c,False)
# submerged-rock/submarine marker (12x9 red hull with tower, origin centre)
c=Canvas(14,10,7,5);c.ell(7,6,6.5,3.2,'D');c.ell(7,5.5,5.5,2,'A',lambda x,y:y<5);c.rect(6,0,3,3,'D');c.rect(9,0,2,1,'F');c.rect(5,2,5,1,'F')
for x in(3,6,9):c.px(x,5,'Z')
c.rect(2,8,10,1,'F');out('sub',c)
# current arrows, 8 directions (16x16, origin centre)
DIRS={'e':(1,0),'se':(1,1),'s':(0,1),'sw':(-1,1),'w':(-1,0),'nw':(-1,-1),'n':(0,-1),'ne':(1,-1)}
for k,(dx,dy) in DIRS.items():
    c=Canvas(16,16,8,8);n=math.hypot(dx,dy);ux,uy=dx/n,dy/n;cx=cy=7.5
    c.line(round(cx-ux*6),round(cy-uy*6),round(cx+ux*3),round(cy+uy*3),'W',2)
    tip=(cx+ux*7,cy+uy*7);bx,by=cx+ux*2,cy+uy*2
    c.poly([tip,(bx-uy*4.5,by+ux*4.5),(bx+uy*4.5,by-ux*4.5)],'W');out('arrow-'+k,c)
# tombstone (8x11, origin bottom centre) and a 2x2 trail dot
c=Canvas(10,13,5,12);c.shadow(5,11,5,1.5)
c.rect(1,3,8,8,'7');c.rect(2,2,6,1,'7');c.rect(3,1,4,1,'7');c.rect(1,3,2,8,'8');c.rect(7,3,2,8,'6');c.rect(2,9,6,2,'6')
c.rect(4,4,2,5,'m');c.rect(3,5,4,1,'m');c.rect(0,10,10,1,'4');c.rect(0,11,10,1,'3');out('tomb',c)
c=Canvas(3,3,1,1);c.rect(0,0,3,3,'j');c.px(1,1,'e');out('trail-dot',c,False)
register(meta);preview(names,'setpieces-preview.png',6);print(len(names),'sprites')
