import {G,has,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {fmtTime} from '../../core/rules.js';
import {createCrossing,cellKind,dark,ROUGH,startTide} from '../../core/sea.js';
import {good,beep,sleep} from '../bbc/engine.js';
import {rowboat,rock} from './art.js';
import {shade} from './proj.js';
import {sprite} from './sprites.js';
import {W,H,iso,gfx,txt,zone,post,next,panel,reset,ask,gameOver,reflow,tween,scope,chooseItem} from './scene.js';
import {dpad} from './dpad.js';

const S=32,OX=70,OY=120;                 // 32 px cells = 8-px mini tiles at 4 screen px per art pixel
const pr=(u,v,z=0)=>({x:OX+u*S,y:OY+v*S-z});
const quad=(g,pts,c)=>{g.fillStyle(c);g.fillPoints(pts,true)};
const PUSH={16:[-1,-1],32:[-1,0],64:[0,1],128:[-1,1],144:[1,-1],192:[1,0]};
const cellTex=(g,kind,a,tint)=>{g.fillStyle(tint);g.fillRect(a.x,a.y,S,S);sprite(g,`mt-${kind}${(a.x/S+a.y/S*3)%4|0}`,a.x,a.y,{px:4,tint:shade(tint,1.08)})};
function board(g,C){
  g.clear();
  for(let y=1;y<=11;y++)for(let x=1;x<=19;x++){
    const u=x-1,v=y-1,k=cellKind(C.cell(x,y),C.E),a=pr(u,v);
    if(k==='land'){g.fillStyle(0x8a7340);g.fillRect(a.x,a.y+S-8,S,8);cellTex(g,'sand',{x:a.x,y:a.y-8},0xd9c58a);continue}
    cellTex(g,k==='goal'?'sand':'water',a,k==='goal'?0xf0e08a:(u+v)%2?0x3a79b8:0x3470ae);
    const m=pr(u+.5,v+.5);
    if(k==='rock')sprite(g,'rock',m.x,m.y+9,{px:2});
    else if(k==='sub'){g.fillStyle(0xd23a2e,.9);g.fillTriangle(m.x-9,m.y-8,m.x+9,m.y-8,m.x,m.y+8)}
    else if(k==='current'){const p=PUSH[C.cell(x,y)];if(!p)continue;const dx=p[0]*S,dy=p[1]*S,n=Math.hypot(dx,dy)||1,ux=dx/n,uy=dy/n,L=S*.45;
      g.lineStyle(3,0xffffff,.9);g.lineBetween(m.x-ux*L,m.y-uy*L,m.x+ux*L,m.y+uy*L);
      g.fillStyle(0xffffff,.9);g.fillTriangle(m.x+ux*(L+6),m.y+uy*(L+6),m.x+ux*L-uy*5,m.y+uy*L+ux*5,m.x+ux*L+uy*5,m.y+uy*L-ux*5)}}
}
function timePanel(){
  return (async()=>{
    const close=scope(),D=9000,x=W-474,y=150,w=450;let B=13*60,hours=true;
    panel(gfx(D),x,y,w,420);
    txt(x+28,y+22,'Start time',{fontSize:'26px',color:'#f3d77a',depth:D+2});
    txt(x+28,y+66,'With your watch, you can tell the time exactly. Use the arrow keys (or click) to choose the time when you want to start, and press SPACE when you have finished.',{fontSize:'17px',wordWrap:{width:w-56},depth:D+2});
    const hg=gfx(D+1),num=txt(x+w/2,y+235,'',{fontSize:'48px',fontStyle:'bold',color:'#7fe0c8',depth:D+3}).setOrigin(.5);
    txt(x+w/2-80,y+170,'HOURS',{fontSize:'16px',depth:D+3}).setOrigin(.5);txt(x+w/2+80,y+170,'MINUTES',{fontSize:'16px',depth:D+3}).setOrigin(.5);
    for(const[cx,h]of[[x+w/2-80,true],[x+w/2+80,false]]){
      txt(cx,y+196,'\u25B2',{fontSize:'26px',color:'#f3d77a',depth:D+3}).setOrigin(.5);zone(cx,y+196,90,36,()=>post({sel:h,d:1}));
      txt(cx,y+300,'\u25BC',{fontSize:'26px',color:'#f3d77a',depth:D+3}).setOrigin(.5);zone(cx,y+300,90,36,()=>post({sel:h,d:-1}))}
    hg.fillStyle(0x2f7a55);hg.fillRoundedRect(x+28,y+348,w-56,50,10);txt(x+w/2,y+373,'Set off',{fontSize:'22px',depth:D+3}).setOrigin(.5);zone(x+w/2,y+373,w-56,50,()=>post({done:1}));
    const mark=gfx(D+2);
    try{for(;;){num.setText(fmtTime(B));mark.clear();mark.lineStyle(3,0xf3d77a);mark.strokeRoundedRect(x+w/2+(hours?-80:80)-52,y+160,104,170,10);
      const ev=await next();
      if(ev.k==='LEFT')hours=true;else if(ev.k==='RIGHT')hours=false;
      else if(ev.k==='UP'||ev.k==='DOWN'||ev.d){const up=ev.k?ev.k==='UP':ev.d>0,hh=ev.sel??hours;if(ev.sel!=null)hours=ev.sel;B=(B+(up?1:-1)*(hh?60:1)+1440)%1440}
      else if(ev.k==='SPACE'||ev.done)return B}}
    finally{close()}})()}
const ok=text=>ask({title:'The Sea Voyage',text,options:{SPACE:'Continue'}});
export async function sea(){
  see('sea');globalThis.DD&&(globalThis.DD.startTide=startTide);
  reset();const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const C0=createCrossing(8),g0=gfx(0);board(g0,C0);txt(30,24,'The sea voyage',{fontSize:'30px',color:'#f3d77a'});
  const b0=pr(17.5,3.5),boat0=gfx(50,b0.x,b0.y);rowboat(boat0);boat0.setScale(1/3);
  const chart=has(128);let E;
  if(session.passed('sea'))E=session.get('sea.E');else{
  if(await ask({title:'The beach',text:'You are on the beach.\n\nThere is a boat on the beach that you can use to sail to the island.\n\nDo you want to\u2026',options:{T:'Try to sail to the island',R:'Return to the wreck'}})==='R'){
    await ok('You leave the rowing boat, and walk back to the wreck.');return}
  let B,watch=false;
  if(G.T){watch=await chooseItem('You need to decide what time to start your journey.\n\nHow are you going to tell the time?')===4;if(!watch)await ok("That won't help you tell the time.")}
  if(watch){for(;;){B=await timePanel();if(!dark(B))break;await ok("It's too dark then! Choose again.")}}
  else{const k=await ask({title:'What time?',text:'You will have to do the best you can without a watch.\n\nDo you want to leave in the\u2026',options:{E:'Early morning',M:'Morning',A:'Afternoon',L:'Late afternoon'}});B=ROUGH[k]*60}
  E=session.get('sea.E',()=>startTide(B));
  await ask({title:'The Sea Voyage',text:chart?"Fortunately you have a sea chart for Stegosaurus Straits. It shows where there are dangerous rocks just below the surface, and where the strong currents are.\n\nBut the chart is no use except at about high tide. If you leave at the wrong time, you won't know where the dangers are, even with the chart.":'As you do not have a sea chart for Stegosaurus Straits, you cannot tell where there are dangerous rocks hidden just below the water, or where the strong currents are.\n\nSo your journey will be very difficult.',options:{SPACE:'Continue'}});
  await ask({title:'How to sail',text:'Use the arrow keys (or click the arrows) to move your boat to the island, avoiding the rocks.\n\nThere are a lot of currents; you will probably get caught in some.\n\nGrey rocks are visible.'+(chart?' If the tide is high, your chart shows dangerous submerged rocks (red) and currents (white arrows). But your chart is useless if the tide is not high.':" Without a sea chart, you can't tell where the currents are, nor where there are dangerous rocks just below the water."),options:{SPACE:'Set sail'}});
  session.pass('sea');}
  const C=session.get('sea',()=>createCrossing(E));globalThis.DD&&(globalThis.DD.sea=C);
  reset();const bg2=gfx(-2000);bg2.fillStyle(0x14231b);bg2.fillRect(0,0,W,H);
  const g=gfx(0);board(g,C);
  txt(30,24,'The sea crossing',{fontSize:'30px',color:'#f3d77a'});
  const m1=pr(8,-.4);txt(m1.x,m1.y-8,'M A I N L A N D',{fontSize:'18px',color:'#f3d77a'}).setOrigin(.5);const m2=pr(8,11.8);txt(m2.x+60,m2.y+6,'I S L A N D',{fontSize:'18px',color:'#f3d77a'}).setOrigin(.5);
  const boat=gfx(50);rowboat(boat);boat.setScale(1/3);
  const at=()=>{const p=pr(C.X-.5,C.Y-.5);return{x:p.x,y:p.y}};const home=at();boat.setPosition(home.x,home.y);
  const px=W-474;panel(gfx(7000),px,430,450,250);
  txt(px+28,450,E<3?'Currents and dangerous submerged rocks are shown on the map.':'There are unknown strong currents and dangerous rocks hidden below the water.',{fontSize:'18px',wordWrap:{width:394}});
  const msg=txt(px+28,500,'Press an arrow key.',{fontSize:'18px',color:'#7fe0c8',wordWrap:{width:394}});dpad(px+225,610);
  const wreck=async sub=>{beep(60,500);for(let i=0;i<8;i++){iso.scene.cameras.main.flash(80,255,60,40);await sleep(110)}
    await ask({title:'You have hit a'+(sub?' submerged':'')+' rock!',text:'Your boat is wrecked! That is the end of your adventure.\n\n'+(C.E<3||chart?'Remember that, to cross safely to the island, you must have a sea chart. You must also find out exactly when to leave. You can find this information at the museum.':'Remember to gather all the information that you need, as well as an egg and some crystals, before you cross to the island.'),options:{SPACE:'Continue'}});
    await gameOver();return'END'};
  const DIR={UP:1,DOWN:1,LEFT:1,RIGHT:1};
  for(;;){
    C.busy=false;const ev=await next();if(!DIR[ev.k])continue;     // busy: test hook, true while the boat animates
    const r=C.move(ev.k);if(!r){beep(110,70);continue}
    C.busy=true;beep(300,20);msg.setText('');
    for(const f of r.frames){const p=pr(f.X-.5,f.Y-.5);await tween(boat,{x:p.x,y:p.y},140);if(f.current){msg.setText('You are caught in a strong current.');beep(150,150);await sleep(450)}}
    if(!r.frames.length){const p=at();await tween(boat,{x:p.x,y:p.y},140)}
    if(r.end==='wreck')return await wreck(false);
    if(r.end==='sub')return await wreck(true);
    if(r.end==='land'){good();await ask({title:'Landed!',text:'You have landed safely on the island.',options:{SPACE:'Continue'}});G.P=29;return}
    if(r.turn){board(g,C);msg.setText('The tide has turned - now it is falling.');await sleep(900)}
    msg.setText('')}
}
