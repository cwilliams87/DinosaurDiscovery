import {G,has,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createTunnel} from '../../core/tunnel.js';
import {good,beep,held,loop} from '../bbc/engine.js';
import {explorer} from './art.js';
import {W,H,iso,gfx,txt,reset,ask,chooseItem,panel} from './scene.js';
import {dpad} from './dpad.js';
import {shade} from './proj.js';
import {sprite} from './sprites.js';

const S=18,OX=40,OY=100,WH=16,cell=32;                      // 1280x1024 logical units -> 32 per grid cell, 16 screen px each
const pr=(x,y,z=0)=>({x:OX+x/cell*S,y:OY+(1024-y)/cell*S-z});
const quad=(g,pts,c)=>{g.fillStyle(c);g.fillPoints(pts,true)};
function passage(g,col){
  for(let i=0;i<col.length-1;i++){const a=col[i],b=col[i+1];
    quad(g,[pr(a.x,a.d),pr(b.x,b.d),pr(b.x,b.d,WH),pr(a.x,a.d,WH)],0x4a4038);              // back wall: the rock face above the floor
    quad(g,[pr(a.x,a.d),pr(b.x,b.d),pr(b.x,b.c),pr(a.x,a.c)],(i%2)?0x8a7a64:0x857560);        // floor
    g.lineStyle(3,0x1b1420);g.lineBetween(pr(a.x,a.d,WH).x,pr(a.x,a.d,WH).y,pr(b.x,b.d,WH).x,pr(b.x,b.d,WH).y);
    g.lineStyle(3,0xb5a285);g.lineBetween(pr(a.x,a.c).x,pr(a.x,a.c).y,pr(b.x,b.c).x,pr(b.x,b.c).y)}
}
// Pixel texture over the flat shapes: 16-px tiles (8-px mini tiles at 2 screen px per art pixel) wherever the whole tile lies inside the band.
// shortcut: edge tiles that don't fit stay flat colour; upgrade by clipping tiles to the polygon.
const edges=(col,x)=>{const i=Math.max(0,Math.min(col.length-2,col.findIndex((c,k)=>k<col.length-1&&x>=c.x&&x<=col[k+1].x)));const a=col[i],b=col[i+1],t=(x-a.x)/((b.x-a.x)||1);return{c:a.c+(b.c-a.c)*t,d:a.d+(b.d-a.d)*t}};
function texture(g,col,x0,y0,x1,y1,kind,tint,inBand){
  for(let y=y0;y+16<=y1;y+=16)for(let x=x0;x+16<=x1;x+=16)if(inBand(x,y)&&inBand(x+16,y)&&inBand(x,y+16)&&inBand(x+16,y+16))
    sprite(g,`mt-${kind}${((x-x0)/16*3+(y-y0)/16*7)%4|0}`,x,y,{px:2,tint})}
export async function tunnel(){
  see('tunnel');
  reset();const bg=gfx(-2000);bg.fillStyle(0x0b0f0c);bg.fillRect(0,0,W,H);
  const T=session.get('tunnel',createTunnel),{col}=T;globalThis.DD&&(globalThis.DD.tunnel=T);
  const rock=gfx(-10);rock.fillStyle(0x2a2420);rock.fillRect(OX-20,OY-WH-20,1280/cell*S+40,1024/cell*S+WH+40);rock.lineStyle(3,0x1b1420);rock.strokeRect(OX-20,OY-WH-20,1280/cell*S+40,1024/cell*S+WH+40);
  const rt=gfx(-9);texture(rt,col,OX-20,OY-WH-20,OX-20+1280/cell*S+40,OY-WH-20+1024/cell*S+WH+40,'rock',0x4a4038,()=>true);
  passage(gfx(0),col);
  const sx=x=>(x-OX)*cell/S,fl=gfx(1),wl=gfx(1);const lim=[col[0].x,col[col.length-1].x];
  const band=(lo,hi)=>(x,y)=>{const X=sx(x);if(X<lim[0]||X>lim[1])return false;const e=edges(col,X),sy=1024-((y-OY)*cell/S);return sy>=e[lo]&&sy<=e[hi]};
  texture(fl,col,OX,OY-WH,OX+1280/cell*S,OY+1024/cell*S,'sand',0x8a7a64,(x,y)=>{const X=sx(x);if(X<lim[0]||X>lim[1])return false;const e=edges(col,X),sy=1024-((y-OY)*cell/S);return sy>=e.c&&sy<=e.d});
  texture(wl,col,OX,OY-WH,OX+1280/cell*S,OY+1024/cell*S,'rock',0x7a6a58,(x,y)=>{const X=sx(x);if(X<lim[0]||X>lim[1])return false;const e=edges(col,X),sy=1024-((y-OY+WH)*cell/S);return sy>=e.d-1&&sy<=e.d+WH*cell/S});
  txt(30,24,'The tunnel',{fontSize:'30px',color:'#f3d77a'});
  const L=pr(col[0].x,(col[0].c+col[0].d)/2),R=pr(col[col.length-1].x,(col[col.length-1].c+col[col.length-1].d)/2);
  txt(L.x+4,L.y-52,'\u25C0 To the shed',{fontSize:'16px',color:'#f3d77a'});txt(R.x+6,R.y-40,'To the mine \u25B6',{fontSize:'16px',color:'#f3d77a'});
  if(!session.passed('tunnel')){
  for(;;){
    let lit=false;
    if(G.T)lit=await chooseItem("You're at the entrance of a dark tunnel.\n\nWhat will you use to help you see?")===1;
    if(lit)break;
    if(!has(2)){await ask({title:'Too dark',text:"It is too dark for you to see where you are going.\n\nYou don't have a torch, so you will have to turn back.",options:{SPACE:'Turn back'}});return}
    if(await ask({title:'Too dark',text:'It is too dark for you to see where you are going.\n\nYou must use something to help you see.\n\nWhat do you want to do?',options:{T:'Try the tunnel again',L:'Leave the tunnel'}})==='L')return}
  }session.pass('tunnel');
  const glow=gfx(99),pl=gfx(100);glow.fillStyle(0xffd070,.16);glow.fillEllipse(0,0,150,120);explorer(pl);pl.setScale(1/3);
  const px=W-474;panel(gfx(7000),px,430,450,250);
  const hud=txt(px+28,450,'',{fontSize:'22px'});txt(px+28,535,'Use the arrow keys (hold two at once for diagonals), or press the arrows.',{fontSize:'16px',color:'#c9d6b8',wordWrap:{width:270}});
  dpad(px+340,590,true);
  const place=()=>{const p=pr(T.x,T.y);pl.setPosition(p.x,p.y+2);glow.setPosition(p.x,p.y)};
  let shown='';
  await loop(dt=>{
    const r=T.step(dt,held);if(r==='bump'){beep(100,40);held.clear();iso.scene.cameras.main.shake(90,.004)}
    place();const s=`Time taken: ${Math.floor(T.time)}\nNumber of bumps: ${T.bumps}`;if(s!==shown){shown=s;hud.setText(s)}
    if(r==='done')return true});
  good();await ask({title:'The end of the tunnel',text:'You have reached the end of the tunnel.',options:{SPACE:'Continue'}});
  T.finish();
}
