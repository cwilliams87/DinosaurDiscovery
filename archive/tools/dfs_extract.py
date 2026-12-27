"""List/extract files from an Acorn DFS .ssd image. Usage: python -I dfs_extract.py disc.ssd outdir"""
import sys,os
d=open(sys.argv[1],'rb').read();out=sys.argv[2];os.makedirs(out,exist_ok=True)
n=d[0x105]//8;title=(d[0:8]+d[0x100:0x104]).decode('latin1').strip('\0 ')
print("title:",repr(title),"files:",n,"boot opt:",(d[0x106]>>4)&3,"sectors:",((d[0x106]&3)<<8)|d[0x107])
for i in range(n):
    e=d[8+i*8:16+i*8];m=d[0x108+i*8:0x110+i*8]
    name=e[:7].decode('latin1').strip();dr=chr(e[7]&0x7f);lk=e[7]&0x80
    load=m[0]|m[1]<<8|((m[6]>>2)&3)<<16;exe=m[2]|m[3]<<8|((m[6]>>6)&3)<<16
    ln=m[4]|m[5]<<8|((m[6]>>4)&3)<<16;sec=m[7]|(m[6]&3)<<8
    print(f"{dr}.{name:8} load={load:06X} exec={exe:06X} len={ln:5} sec={sec}{' L' if lk else ''}")
    open(os.path.join(out,(f"{dr}.{name or 'noname'}").replace('/','_').replace('$','S')),'wb').write(d[sec*256:sec*256+ln])
