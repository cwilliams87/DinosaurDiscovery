import {see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createSwamp,ARROW} from '../../core/swamp.js';
import {beep} from '../bbc/engine.js';
import {explorer} from './art.js';
import {shade} from './proj.js';
import {sprite} from './sprites.js';
import {W,H,gfx,txt,next,reset,ask,say,panel} from './scene.js';
import {dpad} from './dpad.js';

const S=24,OX=20,OY=100,WH=12;       // 24 px cells = 8-px mini tiles at 3 screen px per art pixel
const pr=(x,y,z=0)=>({x:OX+x*S,y:OY+y*S-z});
function maze(g,Z){
  const{W:MW,H:MH,wall,rl,rr}=Z,A=3,hz=(x,y)=>{const a=pr(x,y,WH);sprite(g,'hedge-h',a.x-A,a.y-A,{px:A})},vt=(x,y)=>{const a=pr(x,y,WH);sprite(g,'hedge-v',a.x-A,a.y-A,{px:A})};
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){const a=pr(i,j),c=(i+j)%2?0x3a6a45:0x35603f;g.fillStyle(c);g.fillRect(a.x,a.y,S,S);sprite(g,`mt-marsh${(i*5+j*3)%4}`,a.x,a.y,{px:A,tint:shade(c,1.08)})}
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){                                                   // walls after floors, rows top to bottom
    if(j===0)hz(i,0);if(i===0&&j!==rl)vt(0,j);
    if(wall[j][i].E&&!(i===MW-1&&j===rr))vt(i+1,j);if(wall[j][i].S)hz(i,j+1)}}
export async function swamp(){
  see('swamp');
  reset();const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  if(!session.passed('swamp'))await say('You have wandered into a swamp. There is a maze of pathways, but only a few paths lead safely all the way through the swamp.',{title:'The swamp'});
  session.pass('swamp');const Z=session.get('swamp',createSwamp);globalThis.DD&&(globalThis.DD.swamp=Z);
  reset();const bg2=gfx(-2000);bg2.fillStyle(0x14231b);bg2.fillRect(0,0,W,H);
  maze(gfx(0),Z);
  const ring=gfx(90),pl=gfx(100);ring.fillStyle(0xf3d77a,.9);ring.fillEllipse(0,0,18,9);explorer(pl);pl.setScale(1/3);
  const place=()=>{const p=pr(Z.x+.5,Z.y+.5);pl.setPosition(p.x,p.y+2);ring.setPosition(p.x,p.y+2)};place();
  txt(30,24,'The swamp',{fontSize:'30px',color:'#f3d77a'});
  const L=pr(0,Z.rl+.5),R=pr(Z.W,Z.rr+.5);
  txt(OX,OY-22,'\u25C0 The museum is on the left',{fontSize:'16px',color:'#f3d77a'}).setOrigin(0,.5);txt(OX+Z.W*S,OY-22,'The wreck is on the right \u25B6',{fontSize:'16px',color:'#f3d77a'}).setOrigin(1,.5);
  const px=W-474;panel(gfx(7000),px,430,450,250);
  txt(px+28,450,'Use the arrow keys, or click the arrows, to find a way through.',{fontSize:'18px',wordWrap:{width:394}});
  dpad(px+225,590);
  for(;;){
    const ev=await next(),d=ARROW[ev.k];if(!d)continue;
    const r=Z.move(...d);if(r==='blocked'){beep(120,40);continue}
    place();if(r==='edge'){
      if(await ask({title:'The edge of the swamp',text:'Do you want to leave the swamp?',options:{Y:'Yes',N:'No'}})==='Y'){Z.leave();return}
      Z.stay();place()}}
}
