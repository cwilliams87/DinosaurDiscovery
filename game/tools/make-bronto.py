"""Brontosaurus for the Modern title screen: two walk frames (legs swap), same pixel toolkit and palette as make-props.py.
Run from game/:  python tools/make-bronto.py   (writes public/sprites/bronto-0.png, bronto-1.png, updates spritemeta.js, makes bronto-preview.png)"""
import sys;sys.path.insert(0,'tools')
import pixlib
from pixlib import Canvas,register,preview
pixlib.PAL.update({'a':'c9a4e6','u':'a37fc8'})   # light and mid purple on top of L (body) and l (shade)
OUT={}
def bronto(name,lift):
    c=Canvas(80,46,40,40)
    # tail, body, neck, head
    c.poly([(20,19),(2,33),(5,35),(22,31)],'L')
    c.ell(37,25,21,9.5,'L')
    c.ell(37,22,19,6,'u',where=lambda x,y:y<23);c.ell(35,20,14,3.5,'a',where=lambda x,y:y<21)       # light from above
    c.ell(37,31,19,3.5,'l',where=lambda x,y:y>=31)                                                 # belly in shade
    c.poly([(48,21),(55,5),(62,5),(59,25)],'L');c.poly([(52,15),(55,6),(58,6),(56,16)],'u')
    c.ell(64,6,5.5,3.8,'L');c.rect(66,7,6,3,'L');c.rect(68,9,4,1,'u')
    c.ell(63,5,1.8,1.8,'W');c.px(64,5,'K');c.px(71,8,'K')
    for x in (30,38,46):c.px(x,16,'u')                                                              # back markings
    # legs: pairs swap and lift between frames; far-side legs a shade darker
    for x,far,dx in((19,1,0),(27,0,1),(41,1,1),(49,0,0)):
        sx=x+(lift if dx else -lift)*2;h=9-(1 if (dx^lift) else 0)
        c.rect(sx,30,5,h,'l' if far else 'L');c.rect(sx,30+h-1,5,2,'o')
    c.shadow(40,40,23,2.2)
    c.outline();OUT[name]=c
bronto('bronto-0',0);bronto('bronto-1',1)
register({k:v.save(k) for k,v in OUT.items()});preview(OUT,'bronto-preview.png',6);print('ok')
