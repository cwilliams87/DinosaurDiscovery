"""Departure windows for the Sea Voyage, from the BBC SEA program. Usage: python -I tide.py [day 1-28]
Game rule: start time must be within 6 min of (high tide - H), H = 60 or 30 min (per game, museum 'Sea Charts' book),
and between 5:00 and 19:00 ("too dark" otherwise)."""
import sys
def tides(day):  # SEA line 840: first HT = (3.678-12.423)*60 min, period 745.38 min, minutes from 00:00 on 1 July
    out=[];k=0
    while True:
        g=(3.678-12.423)*60+745.38*k;k+=1
        if g>=(day-1)*1440+1440:break
        if g>=(day-1)*1440:out.append(int(g)-(day-1)*1440)  # INT as in the game
    return out
f=lambda m:f"{m//60%24:02d}:{m%60:02d}"
def windows(day):
    r=[]
    for ht in tides(day):
        for H in(60,30):
            lo,hi=ht-H-6,ht-H+6
            if lo>=300 and hi<=1140:r.append((ht,H,lo,hi))
    return r
if __name__=="__main__":
    # self-check against the printed table: July 1 high tides 3.40am and 4.06pm
    assert [f(x) for x in tides(1)]==["03:40","16:06"],tides(1)
    days=[int(sys.argv[1])] if len(sys.argv)>1 else range(1,29)
    for d in days:
        for ht,H,lo,hi in windows(d):print(f"July {d:2}: high tide {f(ht)}  H={H:2}  start {f(lo)}-{f(hi)}  (aim {f(ht-H)})")
