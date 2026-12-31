import {G,PAR,has,see,reveal} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createDesert,TRACKS} from '../../core/desert.js';
import {good,beep,sleep} from '../bbc/engine.js';
import {proj,shade} from './proj.js';
import {sprite} from './sprites.js';
import {explorer} from './art.js';
import {W,H,gfx,txt,reset,ask,chooseItem} from './scene.js';

const S=16,OX=60,OY=120;                          // 40x24 desert, 16 screen px per cell = one 8-px mini tile at 2 screen px per art pixel
const pr=(x,y,z=0)=>({x:OX+x*S,y:OY+y*S-z});
const quad=(g,pts,col)=>{g.fillStyle(col);g.fillPoints(pts,true)};
const mt=(g,kind,x,y,tint,z=0)=>{const p=pr(x,y,z);g.fillStyle(tint);g.fillRect(p.x,p.y,S,S);sprite(g,`mt-${kind}${(x*7+y*3)%4}`,p.x,p.y,{px:2,tint:shade(tint,1.08)})};
function terrain(g,D,near){                          // static: redrawn only when the water near the tomb appears
  g.clear();
  for(let y=0;y<24;y++)for(let x=0;x<40;x++){
    if(D.block(x,y)){g.fillStyle(0x8a2e22);g.fillRect(OX+x*S,OY+(y+1)*S-8,S,8);mt(g,'rock',x,y,0xc04a36,8)}
    else mt(g,'sand',x,y,near?((x+y)%2?0x8fd9d9:0x84cfcf):((x+y)%2?0xe0c27a:0xd6b86c))}
  for(const[tx,ty]of TRACKS)for(let x=0;x<3;x++)mt(g,'marsh',x,ty,0x4a8a3a)}
function field(g,D){
  g.clear();const near=D.near();
  D.trail.forEach(([x,y],i)=>{const p=pr(x+.5,y+.5),q=i&&pr(D.trail[i-1][0]+.5,D.trail[i-1][1]+.5);   // dotted trail: a dot per cell and one halfway back
    if(i)sprite(g,'trail-dot',(p.x+q.x)/2,(p.y+q.y)/2,{px:2});sprite(g,'trail-dot',p.x,p.y,{px:2})});
  if(near){const p=pr(D.tx+.5,D.ty+.5);sprite(g,'tomb',p.x,p.y+2,{px:2})}}
function build(D){
  reset();const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const gT=gfx(-1000),g=gfx(-900),pl=gfx(100);explorer(pl);pl.setScale(1/3);let lastNear=null;
  const place=()=>{const p=pr(D.px+.5,D.py+.5);pl.setPosition(p.x,p.y+2)};
  const redraw=()=>{const n=D.near();if(n!==lastNear){lastNear=n;terrain(gT,D,n)}field(g,D);place()};redraw();
  txt(30,24,'The desert',{fontSize:'30px',color:'#f3d77a'});
  txt(60,530,'Red mountains cannot be climbed. The green strips are the three tracks out of the desert.',{fontSize:'16px',color:'#c9d6b8',wordWrap:{width:400}});
  const c={x:730,y:590};for(const[l,dx,dy]of[['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]])txt(c.x+dx*26,c.y+dy*26,l,{fontSize:'20px',fontStyle:'bold',color:'#f3d77a'}).setOrigin(.5);
  return redraw}
const dirText='In which direction do you want to go?';
export async function desert(){
  see('desert');reveal(14,16,23);
  const D=session.get('desert',createDesert);globalThis.DD&&(globalThis.DD.desert=D);
  build(D);
  if(!session.passed('desert')){
  if(await ask({title:'The desert',text:'The track leads through mountains to the edge of a desert.\n\nDo you want to\u2026',options:{T:'Try to go through the desert',G:'Go back along the track'}})==='G')return;
  const stop=(t,txt2)=>ask({title:t,text:txt2,options:{SPACE:'Leave'}});
  if(!G.T){await stop('No compass',"You can't cross the desert safely without a compass.\n\nYou will have to leave.");return}
  let i=await chooseItem('What will you use to help you cross the desert?');
  while(i!==0){
    if(!has(1)){await stop("That won't help!","You can't cross the desert safely without a compass.\n\nYou will have to turn back.");return}
    await ask({title:"That won't help!",text:'You need something to help you find out which direction is which.',options:{SPACE:'Try again'}});
    i=await chooseItem('What will you use to help you cross the desert?')}
  await ask({title:'The compass will help',text:"The desert is surrounded by high mountains which you can't climb. The mountains are shown in red.\n\nThree tracks lead from the desert. You have just entered the desert on one of them. To leave the desert, you must go to the start of one of these tracks.",options:{SPACE:'Enter the desert'}});
  }session.pass('desert');
  const redraw=build(D);
  for(;;){
    const dk=await ask({title:'The desert',text:dirText,options:{N:'North',S:'South',E:'East',W:'West'}});
    const dist=+await ask({title:'How far?',text:'How far (in km) do you want to go? Each square is 1 km.',options:Object.fromEntries('123456789'.split('').map(c=>[c,c])),at:'bottom'});
    for(let n=0;n<dist;n++){
      const st=D.step(dk);
      if(st.r==='blocked'){beep(90,200);await ask({title:'Mountain!',text:"You can't climb the mountain!",options:{SPACE:'Continue'}});break}
      redraw();await sleep(90);beep(300,20);
      if(st.r==='tomb'){good();await ask({title:'The tombstone',text:'You are at the tombstone. It has the letters '+PAR.code.join(' ')+' written on it.',options:{SPACE:'Continue'}});break}
      if(st.r==='track'){
        if(await ask({title:'A track',text:'You are at a track. Do you want to leave the desert?',options:{Y:'Yes',N:'No'}})==='Y'){
          await ask({title:'Out of the desert',text:'You walk along the track, and out of the desert.',options:{SPACE:'Continue'}});D.leave(st.track);return}
        break}}
    redraw()}
}
