import {proj,tile,slab,poly} from './proj.js';
import {gfx} from './scene.js';
// Shared interior: wooden floor, two back walls (y=0 and x=0 planes), an optional window and a door in the y=0 wall.
export function drawRoom(OX,OY,{N=8,floor=[0xb98a5a,0xa97b4d],wall=[0x8a6038,0x76502d],win=true}={}){
  const f=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(f,x,y,(x+y)%2?floor[0]:floor[1],0x3a2814);
  const wr=gfx(-900,OX,OY),Hh=130;
  poly(wr,[proj(0,0,0),proj(N,0,0),proj(N,0,Hh),proj(0,0,Hh)],wall[0]);
  poly(wr,[proj(0,0,0),proj(0,N,0),proj(0,N,Hh),proj(0,0,Hh)],wall[1]);
  wr.lineStyle(1,0x000000,.18);
  for(let k=.5;k<N;k+=.5){const a=proj(k,0,0),b=proj(k,0,Hh);wr.lineBetween(a.x,a.y,b.x,b.y);const c=proj(0,k,0),d=proj(0,k,Hh);wr.lineBetween(c.x,c.y,d.x,d.y)}
  if(win){poly(wr,[proj(0,2.4,50),proj(0,4.2,50),proj(0,4.2,105),proj(0,2.4,105)],0x9fd2e6);
    wr.lineStyle(4,0x4a2f18);wr.strokePoints([proj(0,2.4,50),proj(0,4.2,50),proj(0,4.2,105),proj(0,2.4,105)],true)}
  poly(wr,[proj(6,0,0),proj(7.3,0,0),proj(7.3,0,100),proj(6,0,100)],0x4b2e17);
  const k=proj(7.05,0,48);wr.fillStyle(0xe0b020);wr.fillCircle(k.x,k.y,4);
}
// A plank shelf with end posts; z lifts it for a second tier.
export function shelf(OX,OY,x,y,w,d,z=0){const g=gfx(x+y+w+d,OX,OY);slab(g,x,y,.14,d,34,0x5a3a1c,z);slab(g,x+w-.14,y,.14,d,34,0x5a3a1c,z);slab(g,x,y,w,d,6,0x7a5430,z+34)}
