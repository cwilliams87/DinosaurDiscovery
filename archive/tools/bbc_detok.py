"""Detokenize BBC BASIC II programs. Usage: python -I bbc_detok.py in out.bas  (non-BASIC files are skipped, exit 1)"""
import sys
T={}
for i,w in enumerate("AND DIV EOR MOD OR ERROR LINE OFF STEP SPC TAB( ELSE THEN <LN> OPENIN PTR PAGE TIME LOMEM HIMEM ABS ACS ADVAL ASC ASN ATN BGET COS COUNT DEG ERL ERR EVAL EXP EXT FALSE FN GET INKEY INSTR( INT LEN LN LOG NOT OPENUP OPENOUT PI POINT( POS RAD RND SGN SIN SQR TAN TO TRUE USR VAL VPOS CHR$ GET$ INKEY$ LEFT$( MID$( RIGHT$( STR$ STRING$( EOF AUTO DELETE LOAD LIST NEW OLD RENUMBER SAVE ?? PTR PAGE TIME LOMEM HIMEM SOUND BPUT CALL CHAIN CLEAR CLOSE CLG CLS DATA DEF DIM DRAW END ENDPROC ENVELOPE FOR GOSUB GOTO GCOL IF INPUT LET LOCAL MODE MOVE NEXT ON VDU PLOT PRINT PROC READ REM REPEAT REPORT RESTORE RETURN RUN STOP COLOUR TRACE UNTIL WIDTH OSCLI".split()):
    T[0x80+i]=w
def detok(d):
    p=0;out=[]
    while p<len(d) and d[p]==0x0D:
        if d[p+1]==0xFF:break
        ln=d[p+1]<<8|d[p+2];L=d[p+3];body=d[p+4:p+L-1] if False else d[p+4:p+L]
        s="";i=0;q=False;raw=False
        while i<len(body):
            c=body[i]
            if raw or q or c<0x80:
                s+=chr(c);
                if c==0x22 and not raw:q=not q
            elif c==0x8D:
                b1,b2,b3=body[i+1:i+4];s+=str((((b1<<2)&0xC0)^b2)|((((b1<<4)&0xC0)^b3)<<8));i+=3
            else:
                s+=T.get(c,f"<{c:02X}>")
                if c in(0xF4,0xDC):raw=True
            i+=1
        out.append(f"{ln} {s}");p+=L
    return "\n".join(out)
d=open(sys.argv[1],'rb').read()
if not d or d[0]!=0x0D:sys.exit(1)
open(sys.argv[2],'w',encoding='latin1').write(detok(d))
