"""Tiny pixel-art toolkit shared by make-people.py and make-props.py (Pillow only). Sprites are drawn pixel by pixel into a Canvas,
outlined, saved as PNG and registered in src/views/iso/spritemeta.js as key -> [w, h, originX, originY, screen px per art px]."""
import json,math
from PIL import Image
PAL={'K':'1b1420','H':'8f6c35','h':'5a3d1c','S':'f2cba0','s':'d9a070','E':'2a1a10','C':'dcb55f','c':'a98430','B':'4a3216','Y':'e0b020',
 'R':'6a4a22','r':'4a3216','P':'4f70a8','p':'2d4a7a','O':'3a2614','o':'5a3c20','G':'6a3d22','g':'4a2a16','L':'8a62ac','l':'5f3f82',
 'Z':'cfe8ff','W':'f8f8f8','w':'c4c6ca','M':'7a6650','m':'5a4a3a','T':'a37a45','t':'7a5230','N':'e3b080',
 '1':'1f4a2a','2':'2f7a3a','3':'4aa04a','4':'7ccf5a','5':'a8e07a','6':'6b6f7a','7':'a0a4ae','8':'ececf0','9':'c9a06a','0':'946032',
 'A':'ff8c1a','J':'ffe066','D':'c23a2e','F':'8a2a22','V':'7fb0e0','U':'3470ae','Q':'4f9aa8','q':'2f6f7c','n':'6aa84f','k':'45782f',
 'b':'a86a4f','d':'7a4a35','y':'e2cd55','f':'58b85a','e':'6bd06c','j':'3f8a42','+':'f0e2b8','-':'c9b06a'}
class Canvas:
    def __init__(s,w,h,ox,oy,k=3):s.w,s.h,s.ox,s.oy,s.k=w,h,ox,oy,k;s.g=[['.']*w for _ in range(h)]
    def px(s,x,y,c):
        if 0<=x<s.w and 0<=y<s.h and c!='.':s.g[y][x]=c
    def rect(s,x,y,w,h,c):
        for j in range(h):
            for i in range(w):s.px(x+i,y+j,c)
    def row(s,x,y,string):
        for i,c in enumerate(string):s.px(x+i,y,c)
    def ell(s,cx,cy,rx,ry,c,where=None):
        for y in range(s.h):
            for x in range(s.w):
                if ((x-cx)/rx)**2+((y-cy)/ry)**2<=1 and(where is None or where(x,y)):s.px(x,y,c)
    def hole(s,cx,cy,r):
        for y in range(s.h):
            for x in range(s.w):
                if math.hypot(x-cx,y-cy)<=r:s.g[y][x]='.'
    def poly(s,pts,c):                                       # even-odd fill on pixel centres
        for y in range(s.h):
            xs=[]
            for (x0,y0),(x1,y1) in zip(pts,pts[1:]+pts[:1]):
                if (y0<=y+.5<y1) or (y1<=y+.5<y0):xs.append(x0+(y+.5-y0)*(x1-x0)/(y1-y0))
            xs.sort()
            for a,b in zip(xs[::2],xs[1::2]):
                for x in range(math.ceil(a-.5),math.ceil(b-.5)):s.px(x,y,c)
    def line(s,x0,y0,x1,y1,c,t=1):
        n=max(abs(x1-x0),abs(y1-y0),1)
        for i in range(n+1):s.rect(round(x0+(x1-x0)*i/n),round(y0+(y1-y0)*i/n),t,t,c)
    def curve(s,p0,p1,p2,c,t=1,under=None):                  # quadratic bezier, optionally with a shade row beneath
        for i in range(25):
            u=i/24;x=(1-u)**2*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0];y=(1-u)**2*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]
            if under:s.rect(round(x),round(y)+t,t,1,under)
            s.rect(round(x),round(y),t,t,c)
    def shadow(s,cx,cy,rx,ry):
        for y in range(s.h):
            for x in range(s.w):
                if((x-cx)/rx)**2+((y-cy)/ry)**2<=1 and s.g[y][x]=='.':s.g[y][x]='x'
    def outline(s):
        solid=[[c not in '.x' for c in r] for r in s.g]
        for y in range(s.h):
            for x in range(s.w):
                if s.g[y][x] in '.x' and any(0<=x+dx<s.w and 0<=y+dy<s.h and solid[y+dy][x+dx] for dx,dy in((1,0),(-1,0),(0,1),(0,-1))):s.g[y][x]='K'
    def save(s,name):
        im=Image.new('RGBA',(s.w,s.h),(0,0,0,0))
        for y in range(s.h):
            for x in range(s.w):
                c=s.g[y][x]
                if c=='x':im.putpixel((x,y),(0,0,0,70))
                elif c!='.':im.putpixel((x,y),tuple(int(PAL[c][i:i+2],16) for i in(0,2,4))+(255,))
        im.save(f'public/sprites/{name}.png');return[s.w,s.h,s.ox,s.oy,s.k]
def register(entries):
    p='src/views/iso/spritemeta.js';s=open(p,encoding='utf8').read()
    m=json.loads(s[s.index('{'):s.rindex('}')+1]);m.update(entries)
    open(p,'w',encoding='utf8').write(s[:s.index('export const META=')]+'export const META='+json.dumps(m)+';\n')
def preview(canvases,path,zoom=4,gap=10,width=1500):
    x=y=gap;rowh=0;sheet=Image.new('RGB',(width,900),(200,185,120))
    for name in canvases:
        im=Image.open(f'public/sprites/{name}.png').convert('RGBA');im=im.resize((im.width*zoom,im.height*zoom),Image.NEAREST)
        if x+im.width>width:x=gap;y+=rowh+gap;rowh=0
        sheet.paste(im,(x,y),im);x+=im.width+gap;rowh=max(rowh,im.height)
    sheet.crop((0,0,width,y+rowh+gap)).save(path)
