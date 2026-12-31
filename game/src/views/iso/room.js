import {proj,tile,slab,shade,S,PX,OUT} from './proj.js';
import {sprite} from './sprites.js';
import {gfx} from './scene.js';
// Shared interior, seen from above: floor, the back wall as a band above it (with window and door), thick side walls.
export function drawRoom(OX,OY,{N=8,floor=[0xb98a5a,0xa97b4d],wall=[0x8a6038,0x76502d],win=true,kind='plank'}={}){
  const f=gfx(-1000,OX,OY),Hh=144,Wd=N*S,T=24;
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(f,x,y,(x+y)%2?floor[0]:floor[1],null,undefined,kind);
  const wr=gfx(-900,OX,OY);
  const fr=gfx(-1100,OX,OY);fr.fillStyle(wall[1]);fr.fillRect(-T,-Hh-T,Wd+2*T,Hh+T+Wd+T);
  for(let y=-Hh-T,r=0;y<Wd+T;y+=T,r++)for(let x=-T,c=0;x<Wd+T;x+=T,c++)sprite(fr,'mt-rock'+(r*3+c)%4,x,y,{px:T/8,tint:shade(wall[1],1.08)});          // outer frame (side + bottom walls), under the floor
  wr.fillStyle(wall[0]);wr.fillRect(0,-Hh,Wd,Hh);                                                // back wall face
  for(let r=0;r<Hh/S;r++)for(let k=0;k<N;k++)sprite(wr,'tile-wall'+(k+r)%4,k*S,-Hh+r*S,{tint:shade(wall[0],1.08)});   // plank wall
  wr.fillStyle(shade(wall[0],.7));wr.fillRect(0,-PX*3,Wd,PX*3);
  wr.lineStyle(PX,OUT,1);wr.strokeRect(-T,-Hh-T,Wd+2*T,Hh+T+Wd+T);wr.strokeRect(0,-Hh,Wd,Hh+Wd);
  if(win){const a=proj(2.4,0,105),b=proj(4.2,0,50);wr.fillStyle(0x9fd2e6);wr.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);
    wr.fillStyle(0xffffff,.45);wr.fillRect(a.x+PX*2,a.y+PX*2,PX*4,b.y-a.y-PX*4);wr.lineStyle(PX*1.5,0x4a2f18);wr.strokeRect(a.x,a.y,b.x-a.x,b.y-a.y);wr.lineBetween((a.x+b.x)/2,a.y,(a.x+b.x)/2,b.y)}
  const d0=proj(6,0,0),d1=proj(7.3,0,100);wr.fillStyle(0x4b2e17);wr.fillRect(d0.x,d1.y,d1.x-d0.x,100);wr.lineStyle(PX,OUT);wr.strokeRect(d0.x,d1.y,d1.x-d0.x,100);
  const k=proj(7.05,0,48);wr.fillStyle(0xe0b020);wr.fillRect(k.x-3,k.y-3,6,6);
}
// A plank shelf with end posts; z lifts it for a second tier.
export function shelf(OX,OY,x,y,w,d,z=0){const g=gfx(x+y+w+d,OX,OY);slab(g,x,y,.14,d,34,0x5a3a1c,z,'plank');slab(g,x+w-.14,y,.14,d,34,0x5a3a1c,z,'plank');slab(g,x,y,w,d,6,0x7a5430,z+34,'plank')}
