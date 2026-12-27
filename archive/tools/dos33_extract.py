"""Extract files from a DOS 3.3 .do image and detokenize Applesoft BASIC. Usage: python -I dos33_extract.py disk.do outdir"""
import sys, os
TOK="""END FOR NEXT DATA INPUT DEL DIM READ GR TEXT PR# IN# CALL PLOT HLIN VLIN HGR2 HGR HCOLOR= HPLOT DRAW XDRAW HTAB HOME ROT= SCALE= SHLOAD TRACE NOTRACE NORMAL INVERSE FLASH COLOR= POP VTAB HIMEM: LOMEM: ONERR RESUME RECALL STORE SPEED= LET GOTO RUN IF RESTORE & GOSUB RETURN REM STOP ON WAIT LOAD SAVE DEF POKE PRINT CONT LIST CLEAR GET NEW TAB( TO FN SPC( THEN AT NOT STEP + - * / ^ AND OR > = < SGN INT ABS USR FRE SCRN( PDL POS SQR RND LOG EXP COS SIN TAN ATN PEEK LEN STR$ VAL ASC CHR$ LEFT$ RIGHT$ MID$""".split()
def detok(b):
    out=[];p=0
    while p+4<len(b):
        nxt=b[p]|b[p+1]<<8
        if nxt==0:break
        ln=b[p+2]|b[p+3]<<8;p+=4;s=""
        while b[p]!=0:
            c=b[p]
            if c>=0x80: s+=" "+TOK[c-0x80]+" " if c-0x80<len(TOK) else "?"
            else: s+=chr(c)
            p+=1
        p+=1;out.append(f"{ln} {s.strip()}")
    return "\n".join(out)
d=open(sys.argv[1],'rb').read()
sec=lambda t,s:d[(t*16+s)*256:(t*16+s+1)*256]
t,s=17,sec(17,0)[1],
t,s=sec(17,0)[1],sec(17,0)[2]
os.makedirs(sys.argv[2],exist_ok=True)
seen=0
while t and seen<20:
    seen+=1;c=sec(t,s)
    for i in range(7):
        e=c[11+i*35:46+i*35]
        if e[0] in(0,0xff):continue
        name=bytes(x&0x7f for x in e[3:33]).decode('latin1').strip().replace('/','_')
        ty=e[2]&0x7f;data=b"";tt,ss=e[0],e[1];n=0
        while tt and n<200:
            tl=sec(tt,ss);n+=1
            for k in range(122):
                a,b2=tl[12+2*k],tl[13+2*k]
                if a==0 and b2==0 and k>0:break
                if a or b2:data+=sec(a,b2)
            tt,ss=tl[1],tl[2]
        if ty==4:  # binary: 4-byte header
            open(f"{sys.argv[2]}/{name}.bin","wb").write(data)
        elif ty==2:
            L=data[0]|data[1]<<8;open(f"{sys.argv[2]}/{name}.bas","w").write(detok(data[2:2+L+0] if False else data))
        else: open(f"{sys.argv[2]}/{name}.raw","wb").write(data)
        print(name,ty,len(data))
    t,s=c[1],c[2]
