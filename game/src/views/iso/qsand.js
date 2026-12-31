import {see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createHangman} from '../../core/puzzles.js';
import {good,beep} from '../bbc/engine.js';
import {tile,proj,poly,S,setGrid} from './proj.js';
import {explorer,rock} from './art.js';
import {W,H,iso,gfx,txt,panel,next,post,zone,reset,ask,scope,buzz} from './scene.js';

const OX=150,OY=130,N=8,PIT=0xd9a84f,SINK=6;            // SINK = pixels per lost life
let C;                                                  // the explorer's feet at the pit's middle line (set in scene())

function ripples(g){for(let r=1;r<=3;r++){g.lineStyle(2,0xb98a38,.7);g.strokeEllipse(proj(4,4).x,proj(4,4).y,r*1.3*S,r*.9*S)}}
function scene(){
  reset();setGrid(64);C={x:OX+proj(4,4).x,y:OY+proj(4,4).y};const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const g=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(g,x,y,(x+y)%2?0xe0c88a:0xd6bc7c,0x8a7a4a);
  for(const[x,y]of[[.5,.5],[1.5,6.5],[6.5,.6],[7,5.5],[.6,3]]){const r=gfx(x+y+1,OX,OY);rock(r,x+.5,y+.5,0x9a9488)}
  // The quicksand is one flat diamond (3x3 tiles). Its lower half is drawn again over the explorer, so a sinking
  // explorer disappears below the surface line.
  const top=proj(2.5,2.5),right=proj(5.5,2.5),bottom=proj(5.5,5.5),left=proj(2.5,5.5);
  const pit=gfx(-900,OX,OY);poly(pit,[top,right,bottom,left],PIT);pit.lineStyle(3,0x8a6a2a);pit.strokePoints([top,right,bottom,left],true);ripples(pit);
  const pl=gfx(9,C.x,C.y);explorer(pl);
  const cover=gfx(10,OX,OY);const mid=proj(4,4);poly(cover,[{x:left.x,y:mid.y},{x:right.x,y:mid.y},bottom,left],PIT);ripples(cover);cover.lineStyle(3,0x8a6a2a);cover.strokePoints([{x:right.x,y:mid.y},bottom,left,{x:left.x,y:mid.y}],false);
  txt(30,24,'You have fallen into quicksand.',{fontSize:'30px',color:'#f3d77a'});
  return{pl,sink:lives=>iso.scene.tweens.add({targets:pl,y:C.y+(12-lives)*SINK,duration:350,ease:'Sine.easeOut'})};
}
const KEYS='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
async function play(S){
  const h=session.get('qsand',createHangman);if(globalThis.DD)globalThis.DD.hang=h; // test hook
  const close=scope(),D=9000,x=W-474,y=60,w=450,ph=580,cols=7,kw=(w-56)/cols;
  panel(gfx(D),x,y,w,ph);
  txt(x+28,y+20,'Find the hidden word',{fontSize:'26px',color:'#f3d77a',depth:D+2});
  const L=h.word.length,sw=Math.min(40,(w-56)/L-4),sg=gfx(D+1);
  for(let i=0;i<L;i++){sg.fillStyle(0x2b3a52);sg.fillRoundedRect(x+28+i*(sw+4),y+72,sw,48,7)}
  const slots=[...h.word].map((c,i)=>txt(x+28+i*(sw+4)+sw/2,y+96,'*',{fontSize:'30px',fontStyle:'bold',depth:D+3}).setOrigin(.5));
  const msg=txt(x+28,y+146,'What letter do you want to try?',{fontSize:'20px',wordWrap:{width:w-56},depth:D+2});
  const kg=gfx(D+1),lg=gfx(D+1);
  KEYS.split('').forEach((c,i)=>{const kx=x+28+(i%cols)*kw+kw/2,ky=y+272+Math.floor(i/cols)*58;
    txt(kx,ky,c,{fontSize:'24px',fontStyle:'bold',depth:D+3}).setOrigin(.5);zone(kx,ky,kw-6,50,()=>post({k:c}))});
  txt(x+28,y+ph-72,'Lives \u2014 each wrong letter sinks you further',{fontSize:'16px',color:'#c9d6b8',depth:D+2});
  const draw=()=>{kg.clear();lg.clear();
    KEYS.split('').forEach((c,i)=>{const kx=x+28+(i%cols)*kw,ky=y+272+Math.floor(i/cols)*58-25;
      kg.fillStyle(!h.tried.has(c)?0x2b3a52:h.got.has(c)?0x2f7a55:0x7a2f2f);kg.fillRoundedRect(kx+3,ky,kw-6,50,8)});
    for(let i=0;i<12;i++){lg.fillStyle(i<h.lives?0xe9d9a8:0x5a2020);lg.fillCircle(x+38+i*34,y+ph-36,10)}
    [...h.word].forEach((c,i)=>slots[i].setText(h.got.has(c)?c:'*'))};
  draw();if(h.lives<12)S.sink(h.lives);
  try{while(!h.won()&&!h.lost()){
    const ev=await next();if(!ev.k||!/^[A-Z]$/.test(ev.k))continue;
    const r=h.guess(ev.k);if(r==='repeat'){buzz();continue}
    if(r==='hit')beep(700,60);else beep(90,150);
    draw();S.sink(h.lives);
    msg.setText(r==='hit'?`CORRECT. "${ev.k}" is one of the letters.`:`No. "${ev.k}" is not one of the letters.`+(h.lives===1?'\n\nCareful! This is your last chance!':''));
  }}finally{close()}
  return h;
}
export async function qsand(){
  see('qsand');
  for(;;){
    const S=scene();
    if(!session.passed('qsand'))await ask({title:'Quicksand!',text:'You have fallen into quicksand.\n\nTo escape, you must find a hidden word by guessing its letters.\n\nBe careful \u2014 every time you get a letter wrong you will sink further.',options:{SPACE:'Try to escape'}});
    session.pass('qsand');
    const h=await play(S);
    if(!h.lost()){good();await ask({title:'Safe!',text:'Well done \u2014 now you can leave the quicksand.',options:{SPACE:'Climb out'}});return}
    await ask({title:'The quicksand has got you!',text:`The word was ${h.word}.`,options:{SPACE:'Continue'}});
    await ask({title:'Try again',text:'You had better try again with a different word!',options:{SPACE:'Try again'}});
    session.drop('qsand');
  }
}
