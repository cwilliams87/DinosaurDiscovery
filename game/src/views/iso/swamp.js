import {see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createSwamp,ARROW} from '../../core/swamp.js';
import {beep} from '../bbc/engine.js';
import {explorer} from './art.js';
import {W,H,gfx,txt,next,reset,ask,say,panel} from './scene.js';
import {dpad} from './dpad.js';

const S=14,OX=300,OY=70,WH=14;
const pr=(x,y,z=0)=>({x:OX+(x-y)*S,y:OY+(x+y)*S/2-z});
function maze(g,Z){
  const{W:MW,H:MH,wall,rl,rr}=Z,quad=(pts,c)=>{g.fillStyle(c);g.fillPoints(pts,true)};
  const seg=(ax,ay,bx,by)=>{const a=pr(ax,ay),b=pr(bx,by),au={x:a.x,y:a.y-WH},bu={x:b.x,y:b.y-WH};quad([a,b,bu,au],0x3f8a58);g.lineStyle(2,0xc4f2cf);g.lineBetween(au.x,au.y,bu.x,bu.y)};
  for(let j=0;j<MH;j++)for(let i=0;i<MW;i++){
    if(j===0)seg(i,0,i+1,0);if(i===0&&j!==rl)seg(0,j,0,j+1);
    quad([pr(i,j),pr(i+1,j),pr(i+1,j+1),pr(i,j+1)],(i+j)%2?0x2a4a35:0x274530);
    if(wall[j][i].E&&!(i===MW-1&&j===rr))seg(i+1,j,i+1,j+1);if(wall[j][i].S)seg(i,j+1,i+1,j+1)}}
export async function swamp(){
  see('swamp');
  reset();const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  if(!session.passed('swamp'))await say('You have wandered into a swamp. There is a maze of pathways, but only a few paths lead safely all the way through the swamp.',{title:'The swamp'});
  session.pass('swamp');const Z=session.get('swamp',createSwamp);globalThis.DD&&(globalThis.DD.swamp=Z);
  reset();const bg2=gfx(-2000);bg2.fillStyle(0x14231b);bg2.fillRect(0,0,W,H);
  maze(gfx(0),Z);
  const ring=gfx(90),pl=gfx(100);ring.fillStyle(0xf3d77a,.9);ring.fillEllipse(0,0,22,11);explorer(pl);pl.setScale(.4);
  const place=()=>{const p=pr(Z.x+.5,Z.y+.5);pl.setPosition(p.x,p.y+2);ring.setPosition(p.x,p.y+2)};place();
  txt(30,24,'The swamp',{fontSize:'30px',color:'#f3d77a'});
  const L=pr(0,Z.rl+.5),R=pr(Z.W,Z.rr+.5);
  txt(L.x-10,L.y-34,'\u25C0 To the museum',{fontSize:'16px',color:'#f3d77a'}).setOrigin(1,.5);txt(R.x+10,R.y-34,'To the wreck \u25B6',{fontSize:'16px',color:'#f3d77a'});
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
