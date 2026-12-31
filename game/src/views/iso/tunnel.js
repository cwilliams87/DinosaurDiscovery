import {G,has,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createTunnel} from '../../core/tunnel.js';
import {good,beep,held,loop} from '../bbc/engine.js';
import {explorer} from './art.js';
import {W,H,iso,gfx,txt,reset,ask,chooseItem,panel} from './scene.js';
import {dpad} from './dpad.js';

const S=16,OX=70,OY=100,WH=14,cell=32;                      // 1280x1024 logical units -> 32 per grid cell, 16 screen px each
const pr=(x,y,z=0)=>({x:OX+x/cell*S,y:OY+(1024-y)/cell*S-z});
const quad=(g,pts,c)=>{g.fillStyle(c);g.fillPoints(pts,true)};
function passage(g,col){
  for(let i=0;i<col.length-1;i++){const a=col[i],b=col[i+1];
    quad(g,[pr(a.x,a.d),pr(b.x,b.d),pr(b.x,b.d,WH),pr(a.x,a.d,WH)],0x4a4038);              // back wall: the rock face above the floor
    quad(g,[pr(a.x,a.d),pr(b.x,b.d),pr(b.x,b.c),pr(a.x,a.c)],(i%2)?0x8a7a64:0x857560);        // floor
    g.lineStyle(3,0x1b1420);g.lineBetween(pr(a.x,a.d,WH).x,pr(a.x,a.d,WH).y,pr(b.x,b.d,WH).x,pr(b.x,b.d,WH).y);
    g.lineStyle(3,0xb5a285);g.lineBetween(pr(a.x,a.c).x,pr(a.x,a.c).y,pr(b.x,b.c).x,pr(b.x,b.c).y)}
}
export async function tunnel(){
  see('tunnel');
  reset();const bg=gfx(-2000);bg.fillStyle(0x0b0f0c);bg.fillRect(0,0,W,H);
  const T=session.get('tunnel',createTunnel),{col}=T;globalThis.DD&&(globalThis.DD.tunnel=T);
  const rock=gfx(-10);rock.fillStyle(0x2a2420);rock.fillRect(OX-20,OY-WH-20,1280/cell*S+40,1024/cell*S+WH+40);rock.lineStyle(3,0x1b1420);rock.strokeRect(OX-20,OY-WH-20,1280/cell*S+40,1024/cell*S+WH+40);
  passage(gfx(0),col);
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
