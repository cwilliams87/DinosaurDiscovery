# (The people are no longer made here: see make-people.py.) Writes the vector sources art-src/*.svg. Run from game/art-src:  python ../tools/make-sprites.py ; then, from game/:  node tools/pixelize.mjs
import os,json
META={}
def w(name,width,height,tx,ty,body,defs=''):
    META[name]=[width,height,tx,ty]
    open(name+'.svg','w',encoding='utf8').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}"><defs>{defs}</defs><g transform="translate({tx} {ty})">{body}</g></svg>\n')
def explorer(name,coat1,coat2,hat,glasses,view='d',step=0):
    """view: d = facing the camera, u = back, s = facing right (flip for left). step: 0 standing, 1/2 = the two stride frames."""
    defs=f'<linearGradient id="c" x1="0" x2="1"><stop offset="0" stop-color="{coat1}"/><stop offset="1" stop-color="{coat2}"/></linearGradient><linearGradient id="p" x1="0" x2="1"><stop offset="0" stop-color="#4f70a8"/><stop offset="1" stop-color="#2d4a7a"/></linearGradient>'
    b='<ellipse cx="0" cy="2" rx="17" ry="5.5" fill="#000" opacity=".22"/>'
    lift=lambda k:5 if step==k else 0          # front/back: the raised leg is shorter
    if view in 'du':
        for x,k in((-9,1),(2,2)):
            b+=f'<rect x="{x}" y="-20" width="7" height="{19-lift(k)}" fill="url(#p)"/><rect x="{x-1}" y="{-5-lift(k)}" width="10" height="6" rx="2.5" fill="#3a2614"/>'
        sw=lambda k:{0:0,1:(3 if k==1 else -3),2:(-3 if k==1 else 3)}[step]   # arms swing against the legs
        b+=f'<rect x="-17" y="{-43+sw(1)}" width="6" height="22" rx="3" fill="#b88c3a"/><rect x="11" y="{-43+sw(2)}" width="6" height="22" rx="3" fill="#b88c3a"/>'
        b+=f'<circle cx="-14" cy="{-20+sw(1)}" r="3.2" fill="#f2cba0"/><circle cx="14" cy="{-20+sw(2)}" r="3.2" fill="#f2cba0"/>'
        b+='<path d="M-12 -40q0-6 6-7h12q6 1 6 7v24h-24z" fill="url(#c)" stroke="#5a4418" stroke-width="1"/><rect x="-12" y="-24" width="24" height="3.6" fill="#4a3216"/>'
        if view=='d':
            b+='<rect x="-2" y="-24.5" width="4.5" height="4.6" rx="1" fill="#e0b020"/><path d="M-9 -45L10 -22" stroke="#5a3d1c" stroke-width="3.6"/><rect x="5" y="-27" width="9" height="9" rx="2" fill="#6a4a22"/>'
        else:
            b+='<rect x="-9" y="-42" width="18" height="18" rx="3" fill="#6a4a22"/><rect x="-9" y="-30" width="18" height="2.5" fill="#4a3216"/>'
        b+='<rect x="-3" y="-51" width="6" height="6" fill="#e3b080"/><circle cx="0" cy="-54" r="9" fill="#f2cba0"/>'
        if view=='d':
            b+='<circle cx="-3.4" cy="-54" r="1.2" fill="#2a1a10"/><circle cx="3.4" cy="-54" r="1.2" fill="#2a1a10"/><path d="M-3 -50q3 2.5 6 0" stroke="#a0603a" stroke-width="1.2" fill="none"/>'
        else: b+='<path d="M-9 -54a9 9 0 0 1 18 0q0 6-9 6t-9-6z" fill="#6a3d22"/>'
    else:   # side view, facing right
        fx={0:(0,0),1:(-8,7),2:(7,-8)}[step]       # foot x of the back leg and front leg
        for x,c in((fx[0],'#2d4a7a'),(fx[1],'#4f70a8')):
            b+=f'<path d="M-3 -20h7L{x+5} -2h-7z" fill="{c}"/><rect x="{x-3}" y="-5" width="11" height="6" rx="2.5" fill="#3a2614"/>'
        sw={0:0,1:-6,2:6}[step]
        b+='<rect x="-8" y="-43" width="14" height="24" rx="4" fill="url(#c)" stroke="#5a4418" stroke-width="1"/><rect x="-8" y="-24" width="14" height="3.6" fill="#4a3216"/><rect x="-12" y="-40" width="7" height="14" rx="2" fill="#6a4a22"/>'
        b+=f'<path d="M-1 -42 q{sw} 12 {sw} 22" stroke="#b88c3a" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="{-1+sw}" cy="-19" r="3.2" fill="#f2cba0"/>'
        b+='<rect x="-3" y="-51" width="6" height="6" fill="#e3b080"/><circle cx="0" cy="-54" r="9" fill="#f2cba0"/><circle cx="4.4" cy="-54" r="1.3" fill="#2a1a10"/><path d="M8 -53l3 2l-3 1" fill="#e3a070"/>'
    if hat:
        b+='<ellipse cx="0" cy="-60" rx="16" ry="4.4" fill="#7a5a2a"/><path d="M-9 -60q0-10 9-10t9 10z" fill="#8f6c35"/><rect x="-9" y="-63.5" width="18" height="3" fill="#4a3216"/>'
    else: b+='<path d="M-9 -58q0-10 9-10t9 10q-5-4-9-4t-9 4z" fill="#6a3d22"/><circle cx="0" cy="-70" r="3.5" fill="#6a3d22"/>'
    if glasses and view=='d': b+='<circle cx="-3.6" cy="-54" r="3.4" fill="#cfe8ff" fill-opacity=".5" stroke="#222" stroke-width="1.4"/><circle cx="3.6" cy="-54" r="3.4" fill="#cfe8ff" fill-opacity=".5" stroke="#222" stroke-width="1.4"/>'
    w(name,44,80,22,74,b,defs)
for v in 'dus':
    for st in (0,1,2): explorer(f'explorer-{v}{st}','#dcb55f','#a98430',True,False,v,st)
explorer('librarian','#8a62ac','#5f3f82',False,True)
w('tree',52,116,26,104,
 '<ellipse cx="0" cy="0" rx="23" ry="9" fill="#000" opacity=".22"/><path d="M-5 0l1-34h8l1 34z" fill="#7a5632"/>'
 +''.join(f'<path d="M{-(22-k*5)} {-12-k*22}L0 {-62-k*22}L{22-k*5} {-12-k*22}z" fill="{c}"/><path d="M0 {-62-k*22}L{22-k*5} {-12-k*22}H0z" fill="#000" opacity=".13"/>' for k,c in enumerate(['#4aa04a','#50a850','#58b058'])))
w('rock',52,42,26,30,'<ellipse cx="0" cy="2" rx="24" ry="8" fill="#000" opacity=".22"/><path d="M-22 0q-3-14 8-20q10-8 20-4q11 4 14 22q-4 6-20 6q-18 0-22-4z" fill="#c4c6ca"/><path d="M-4 -24q10 2 14 22q-4 6-20 6l3-18z" fill="#000" opacity=".16"/><path d="M-14 -12q4-6 10-6" stroke="#fff" stroke-width="2.5" fill="none" opacity=".5" stroke-linecap="round"/>')
w('palm',88,102,44,90,'<ellipse cx="0" cy="0" rx="24" ry="9" fill="#000" opacity=".22"/><path d="M-4 0q8-30 4-62h7q2 30-3 62z" fill="#8a6a3a"/>'
 +''.join(f'<path d="M3 -62q{a} {b} {c} {d}q{-c//2} -6 {-c} {-d}z" fill="#3a9a46"/>' for a,b,c,d in [(-30,-20,-34,18),(-20,-32,-18,26),(0,-38,2,30),(24,-30,22,26),(34,-14,36,20)])
 +'<circle cx="0" cy="-58" r="4.5" fill="#6b4a2a"/><circle cx="7" cy="-56" r="4" fill="#7b5a34"/>')
w('campfire',52,50,26,38,'<ellipse cx="0" cy="2" rx="23" ry="8" fill="#000" opacity=".22"/><path d="M-17 0L15 -9" stroke="#5a3a1c" stroke-width="6.5" stroke-linecap="round"/><path d="M17 0L-15 -9" stroke="#6a4624" stroke-width="6.5" stroke-linecap="round"/><path d="M0 -37q-14 14-12 24q2 8 12 8t12-8q2-10-12-24z" fill="#ff8c1a"/><path d="M0 -26q-7 8-6 14q1 5 6 5t6-5q1-6-6-14z" fill="#ffe066"/>')
w('hermit',48,86,24,80,'<ellipse cx="0" cy="2" rx="19" ry="6.5" fill="#000" opacity=".22"/><path d="M-18 0L0 -56L18 0z" fill="#7a6650"/><rect x="-11" y="-54" width="22" height="34" rx="8" fill="#6b5a45"/><circle cx="0" cy="-60" r="9" fill="#f0c9a0"/><path d="M-9 -58q0 22 9 22t9-22q-9 8-18 0z" fill="#eee"/><ellipse cx="0" cy="-67" rx="11" ry="4" fill="#d8d8d8"/><circle cx="-3.4" cy="-61" r="1.2" fill="#2a1a10"/><circle cx="3.4" cy="-61" r="1.2" fill="#2a1a10"/><path d="M19 2L19 -74" stroke="#5a3a1c" stroke-width="4.2" stroke-linecap="round"/><circle cx="19" cy="-76" r="5" fill="#6a4624"/>')
for nm,col in [('snake-green','#6aa84f'),('snake-teal','#4f9aa8'),('snake-brown','#a86a4f')]:
    path='M-66 -8C-50 -34 -34 -34 -18 -14S14 4 30 -22S52 -30 62 -22'
    w(nm,184,72,84,55,f'<ellipse cx="0" cy="4" rx="76" ry="11" fill="#000" opacity=".22"/><path d="{path}" fill="none" stroke="{col}" stroke-width="15" stroke-linecap="round"/><path d="{path}" fill="none" stroke="#e2cd55" stroke-width="15" stroke-dasharray="7 11" opacity=".9"/><ellipse cx="70" cy="-27" rx="14" ry="9.5" fill="{col}"/><circle cx="74" cy="-31" r="3.3" fill="#fff"/><circle cx="75" cy="-31" r="1.6" fill="#000"/><path d="M82 -25h12m0 0l4 -3m-4 3l4 3" stroke="#d02222" stroke-width="2" fill="none"/>')
w('rowboat',120,56,60,38,'<ellipse cx="0" cy="12" rx="54" ry="9" fill="#000" opacity=".22"/><path d="M-56 -12h112l-14 26h-84z" fill="#8a5a2a"/><path d="M-56 -12h112l-5 8h-102z" fill="#c08c52"/><path d="M-44 4h88" stroke="#5a3a1c" stroke-width="1.5" opacity=".6"/><path d="M-30 -6L48 -34" stroke="#5a3a1c" stroke-width="4.5" stroke-linecap="round"/>')
w('wreckhull',300,180,150,140,
 '<ellipse cx="0" cy="26" rx="140" ry="30" fill="#000" opacity=".22"/><path d="M-135 -8L135 -42L108 24L-98 38z" fill="#5a3c20"/><path d="M-135 -8L135 -42L130 -30L-128 5z" fill="#86593a"/>'
 +''.join(f'<path d="M{-126+k*7} {-4+k*9}L{122-k*5} {-36+k*15}" stroke="#3a2814" stroke-width="2" opacity=".8"/>' for k in (1,2,3))
 +''.join(f'<path d="M{x} {-12-(x+135)*.12}l{-5 if x<0 else 6} -40" stroke="#3a2814" stroke-width="6" stroke-linecap="round"/>' for x in (-100,-40,30,95))
 +'<path d="M-20 -14L-6 -118L12 -132" stroke="#4a331c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-10 -108L52 -84L40 -60L-14 -70z" fill="#e9e0c8"/><path d="M-10 -108L12 -100L0 -66L-14 -70z" fill="#000" opacity=".08"/>')
def chest(open_):
    return ('<ellipse cx="0" cy="22" rx="42" ry="9" fill="#000" opacity=".22"/><rect x="-40" y="-16" width="80" height="38" rx="5" fill="#7a4a22"/><rect x="-30" y="-16" width="7" height="38" fill="#d9b95a"/><rect x="23" y="-16" width="7" height="38" fill="#d9b95a"/>'
     +('<ellipse cx="0" cy="-14" rx="38" ry="8" fill="#2a1a0c"/><path d="M-40 -18L40 -18L44 -62L-36 -62z" fill="#8f5c2c"/><path d="M-27 -18L-20 -18L-18 -62L-24 -62z M20 -18L27 -18L29 -62L23 -62z" fill="#d9b95a"/>' if open_ else
       '<path d="M-40 -16q0-18 40-18t40 18z" fill="#946032"/><rect x="-30" y="-33" width="7" height="18" fill="#d9b95a"/><rect x="23" y="-33" width="7" height="18" fill="#d9b95a"/>')
     +'<circle cx="0" cy="-12" r="6" fill="#e0b020" stroke="#8a6a10" stroke-width="1.5"/>')
w('chest',92,92,46,66,chest(False));w('chest-open',92,92,46,66,chest(True))
w('chart',40,28,20,14,'<rect x="-18" y="-12" width="36" height="24" rx="3" fill="#f0e2b8" stroke="#7a5a2a" stroke-width="1.5"/><path d="M-12 -4L-4 2L6 -5L13 4" stroke="#3a6a9a" stroke-width="1.5" fill="none"/><circle cx="12" cy="5" r="2" fill="#c23a2e"/>')
w('babydino',100,64,50,34,'<ellipse cx="0" cy="26" rx="38" ry="7" fill="#000" opacity=".22"/><path d="M-34 18q-4-12 8-18q12-6 24-4q4-14 14-14q8 2 6 10q-2 8 4 8q6 0 8 6q-2 8-14 12q-8 8-16 8h-14z" fill="#6bd06c"/><rect x="-22" y="14" width="9" height="14" rx="3" fill="#58b85a"/><rect x="4" y="14" width="9" height="14" rx="3" fill="#58b85a"/><path d="M-34 14l-14 6l14 -2z" fill="#6bd06c"/><circle cx="26" cy="-8" r="4" fill="#fff"/><circle cx="27" cy="-8" r="2" fill="#111"/><path d="M-10 0l4 -8l4 8M2 -2l4 -8l4 8M-22 4l3 -7l3 7" fill="#4aa84c"/>')
ic=lambda n,b:w('icon-'+n,24,24,12,12,b)
ic('compass','<circle r="11" fill="#b8860b"/><circle r="8.6" fill="#f5f0dc"/><path d="M0 -7L-2.6 0H2.6z" fill="#d02222"/><path d="M0 7L-2.6 0H2.6z" fill="#234a8a"/><circle r="1.2" fill="#333"/>')
ic('torch','<rect x="-2.5" y="-1" width="5" height="14" rx="1.5" fill="#7a4a22"/><path d="M0 -12q-7 7-5 11q2 3 5 3t5-3q2-4-5-11z" fill="#ff8c1a"/><path d="M0 -6q-3 4-2 6.5q1 2 2 2t2-2q1-2.5-2-6.5z" fill="#ffe066"/>')
ic('rope','<circle r="8.6" fill="none" stroke="#c9a35a" stroke-width="3.4"/><circle r="4.2" fill="none" stroke="#b18a40" stroke-width="3"/><path d="M7 4L11 10" stroke="#c9a35a" stroke-width="3" stroke-linecap="round"/>')
ic('keys','<circle cx="-6" cy="-3" r="5" fill="none" stroke="#e0b020" stroke-width="2.8"/><path d="M-2 0L10 8M6 6l2-4M9 8l2-3" stroke="#e0b020" stroke-width="2.6" stroke-linecap="round" fill="none"/>')
ic('watch','<circle r="10.5" fill="#8a8a92"/><circle r="8" fill="#fdfdf5"/><path d="M0 0V-6M0 0L4 2" stroke="#222" stroke-width="1.8" stroke-linecap="round"/><circle r="1.2" fill="#222"/>')
ic('axe','<path d="M-9 11L7 -9" stroke="#7a4a22" stroke-width="3.6" stroke-linecap="round"/><path d="M2 -12L13 -1L4 -3z" fill="#b9c0c8"/>')
ic('bag','<ellipse cx="0" cy="3" rx="11" ry="9.5" fill="#8c5a2b"/><rect x="-4" y="-9" width="8" height="6" fill="#6f4520"/><path d="M-5 -6h10" stroke="#d9b95a" stroke-width="2"/>')
print(len(os.listdir('.')),'files')

