"""Scan a raw disk image for Applesoft line chains (pointer-consistent) and detokenize them. Usage: python -I scan_applesoft.py disk.do outdir"""
import sys,os
ns={};exec(open(__file__.replace('scan_applesoft','dos33_extract')).read().split("d=open")[0],ns);TOK=ns['TOK']
d=open(sys.argv[1],'rb').read();os.makedirs(sys.argv[2],exist_ok=True)
def chain(p):
    lines=[];q=p;prev=0;e0=d.find(b'\0',p+4)
    if e0<0:return [],p
    base=(d[p]|d[p+1]<<8)-(e0+1-p)
    while q+5<len(d):
        nxt=d[q]|d[q+1]<<8;ln=d[q+2]|d[q+3]<<8
        if nxt==0:break
        e=d.find(b'\0',q+4)
        if e<0 or ln<=prev and lines:break
        if nxt-(e+1-p)!=base:break
        lines.append((ln,d[q+4:e]));prev=ln;q=e+1
    return lines,q
p=0;n=0;used=0
while p<len(d)-8:
    if d[p+1]>=0x08 and d[p+1]<0xC0 and d[p+3]<0x80:
        L,q=chain(p)
        if len(L)>=4 and q>p:
            txt=[]
            for ln,b in L:
                s=""
                for c in b:
                    s+=(" "+TOK[c-0x80]+" ") if c>=0x80 and c-0x80<len(TOK) else chr(c) if c>=0x80 else chr(c)
                txt.append(f"{ln} {s.strip()}")
            open(f"{sys.argv[2]}/chain_{p:06x}.bas","w").write("\n".join(txt));n+=1;p=q;continue
    p+=1
print(n,"chains")
