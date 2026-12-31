import {G,has,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {makeForestCode} from '../../core/puzzles.js';
import {forestCleared} from '../../core/actions.js';
import {mulberry} from '../../core/rules.js';
import {good} from '../bbc/engine.js';
import {tile,proj,setGrid} from './proj.js';
import {explorer,tree} from './art.js';
import {W,H,iso,gfx,txt,panel,next,reset,ask,chooseItem,say,tween,scope,buzz} from './scene.js';

const OX=150,OY=130,N=8,ROW=4;
const walkTo=(o,x,y,ms)=>tween(o,{x:OX+proj(x,y).x,y:OY+proj(x,y).y},ms,'Sine.easeInOut');

function scene(){
  reset();setGrid(64);const bg=gfx(-2000);bg.fillStyle(0x0f1d15);bg.fillRect(0,0,W,H);
  const ground=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(ground,x,y,y===ROW?0xb98f58:((x+y)%2?0x3f7a3a:0x376c34),0x10200f);
  const rnd=mulberry(7);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++){if(y===ROW||y===ROW+1)continue;                // trees are tall: keep the path clear of them
    for(const j of[0,1]){const tx=x+.2+rnd()*.6,ty=y+.2+rnd()*.6,g=gfx(tx+ty,OX,OY);tree(g,tx,ty,[0x2f7a35,0x2a6a30,0x3a8a3c][Math.floor(rnd()*3)]);if(rnd()<.45)break}}
  // creepers hanging across the path around x=4..5, drawn above the trees
  const v=gfx(5000,OX,OY),r2=mulberry(99);
  for(let k=0;k<26;k++){const x0=3.6+r2()*2,y0=ROW-1.2+r2()*2.6,a=proj(x0,y0,120+r2()*40),b=proj(x0+(r2()-.5)*.6,y0+(r2()-.5)*.6,r2()*55);
    v.lineStyle(3+r2()*2,0x2f9a3a);v.beginPath();v.moveTo(a.x,a.y);
    for(let t=1;t<=8;t++){const f=t/8;v.lineTo(a.x+(b.x-a.x)*f+Math.sin(f*7+k)*7,a.y+(b.y-a.y)*f)}v.strokePath();
    v.fillStyle(0x6fdc6a);v.fillCircle(b.x,b.y,3.5)}
  const pl=gfx(1000,OX+proj(.5,ROW+.5).x,OY+proj(.5,ROW+.5).y);explorer(pl);
  txt(30,24,'You are in a forest.',{fontSize:'30px',color:'#f3d77a'});
  return{pl,v};
}
async function magicWord(){
  const code=session.get('forest',makeForestCode),{word,enc,table}=code,close=scope(),D=9000,x=W-474,y=70,w=450,h=560;
  if(globalThis.DD)globalThis.DD.code=code; // test hook
  const pg=gfx(D);panel(pg,x,y,w,h);
  txt(x+28,y+22,'The magic word',{fontSize:'26px',color:'#f3d77a',depth:D+2});
  txt(x+28,y+70,'The word is written in code. In this code,',{fontSize:'19px',wordWrap:{width:w-56},depth:D+2});
  table.forEach(([a,b],i)=>txt(x+60,y+128+i*34,`${a}  stands for  ${b},`,{fontSize:'24px',color:'#ffe9a0',fontFamily:'"Cascadia Mono",Consolas,monospace',depth:D+2}));
  txt(x+60,y+128+5*34,'and so on.',{fontSize:'19px',depth:D+2});
  txt(x+28,y+338,'In code, the magic word is',{fontSize:'19px',depth:D+2});
  txt(x+28,y+366,enc,{fontSize:'38px',color:'#7fe0c8',fontStyle:'bold',letterSpacing:8,depth:D+2});
  txt(x+28,y+430,'What is the magic word? Type it here:',{fontSize:'19px',depth:D+2});
  const bw=Math.min(44,(w-56)/word.length-4),boxes=gfx(D+1),letters=[];
  for(let i=0;i<word.length;i++)letters.push(txt(x+28+i*(bw+4)+bw/2,y+488,'',{fontSize:'30px',fontStyle:'bold',color:'#ffffff',depth:D+3}).setOrigin(.5));
  const draw=n=>{boxes.clear();for(let i=0;i<word.length;i++){boxes.fillStyle(i<n?0x2f7a55:0x2b3a52);boxes.fillRoundedRect(x+28+i*(bw+4),y+462,bw,52,8);boxes.lineStyle(2,i===n?0xf3d77a:0x6b7f9e);boxes.strokeRoundedRect(x+28+i*(bw+4),y+462,bw,52,8)}};
  let n=0;draw(0);
  try{while(n<word.length){const ev=await next();
    if(ev.k===word[n]){letters[n].setText(ev.k);n++;draw(n);good()}
    else if(ev.k&&/^[A-Z]$/.test(ev.k)){buzz();iso.scene.cameras.main.shake(120,.004)}}}   // a wrong letter just buzzes, as in the original
  finally{close()}
  return word;
}
export async function forest(){
  see('forest');const{pl,v}=scene();
  if(!session.passed('forest')){
  if(await ask({title:'The path is blocked',text:'The path is blocked by vines and creepers, growing between the trees.\n\nDo you want to try to get through the forest?',options:{Y:'Yes',N:'No'}})==='N')return;
  if(!has(32)){await ask({title:'No way through',text:'You do not have anything that you can use to cut through the creepers.\n\nYou will have to turn back.',options:{SPACE:'Turn back'}});return}
  for(;;){
    const i=await chooseItem('What will you use to cut your way through the forest?');
    if(i===5)break;
    if(await ask({title:"That won't help",text:"That won't help you to cut through the vines and creepers.\n\nDo you want to try again?",options:{Y:'Yes',N:'No'}})==='N')return;
  }
  await walkTo(pl,3.2,ROW+.5,900);
  await tween(v,{alpha:.45},500);
  await ask({title:'Magic creepers',text:'With the axe, you can cut through most of the creepers. But some of the creepers are magic.\n\nTo get past the magic creepers, you need to use a magic word. The magic word is given in code, and you must work out what the word is.',options:{SPACE:'Show me the code'}});
  }session.pass('forest');
  const word=await magicWord();
  await tween(v,{alpha:0},700);
  await ask({title:'Correct!',text:`The magic word was ${word}.\n\nUsing the magic word, and the axe, you can walk through the forest safely.`,options:{SPACE:'Walk on'}});
  await walkTo(pl,N-.5,ROW+.5,1400);
  forestCleared();
}
