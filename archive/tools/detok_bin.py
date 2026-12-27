"""Detokenize an Applesoft program stored in a DOS 3.3 BIN file (4-byte header). Usage: python -I detok_bin.py in.bin out.bas"""
import sys,importlib.util
src=open(__file__.replace('detok_bin','dos33_extract')).read().split("d=open")[0]
ns={};exec(src,ns)
d=open(sys.argv[1],'rb').read()[4:]
open(sys.argv[2],'w').write(ns['detok'](d))
