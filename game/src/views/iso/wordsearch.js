import {createWordSearch} from '../../core/puzzles.js';
import {sprite} from './sprites.js';
import {session} from '../../core/session.js';
import {W,H,gfx,txt,zone,panel,next,post,reset,say,bar} from './scene.js';

// The shed word search as a carved stone tablet. Same rules as the classic view (core/puzzles.js createWordSearch).
export async function wordSearch(){
  session.pass('shed');reset();const ws=session.get('shed',createWordSearch),C=58,GX=335,GY=170;
  if(globalThis.DD)globalThis.DD.ws=ws; // test hook
  const bg=gfx(0);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const tab=gfx(10);panel(tab,290,50,700,600,{fill:0x4a3f33,alpha:1,stroke:0xb09a6b});
  txt(W/2,78,'The shed door',{fontSize:'30px',color:'#f3d77a',depth:20}).setOrigin(.5,0);
  txt(W/2,122,'Use the arrow keys (or click) to find these words:',{fontSize:'19px',color:'#e6dcc3',depth:20}).setOrigin(.5,0);
  const cells=gfx(12),letters=[],dirOf=(r,c)=>{const dr=r-ws.r,dc=c-ws.c;return dr===-1&&!dc?'UP':dr===1&&!dc?'DOWN':!dr&&dc===-1?'LEFT':!dr&&dc===1?'RIGHT':null};
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    letters.push(txt(GX+c*C+C/2-3,GY+r*C+C/2-3,ws.g[r][c],{fontSize:'30px',fontStyle:'bold',depth:14}).setOrigin(.5));
    zone(GX+c*C+C/2-3,GY+r*C+C/2-3,C-4,C-4,()=>{const d=dirOf(r,c);if(d)ev(d)})}
  const list=ws.order.map((w,i)=>txt(800,GY+i*52,w,{fontSize:'24px',depth:14}));
  const render=()=>{cells.clear();
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){const seen=ws.seen.has(r*8+c);
      sprite(cells,'ws-cell',GX+c*C,GY+r*C,{tint:seen?0x5fd0b8:0x8a7248});
      letters[r*8+c].setColor(seen?'#10241f':'#f1e6c8')}
    cells.lineStyle(4,0xffd34d);cells.strokeRoundedRect(GX+ws.c*C-2,GY+ws.r*C-2,C-2,C-2,10);
    ws.order.forEach((w,i)=>{const d=ws.wordDone(w);list[i].setText((d?'\u2713 ':'   ')+w).setColor(d?'#7fe0c8':'#f1e6c8')})};
  bar('Move the gold square over the letters of each word. It can only step onto letters that belong to a word.');
  for(;;){render();if(ws.done())break;
    const e=await next();   // a click posts {d}, a key arrives as {k}
    const d=e.d||e.k;if(!['UP','DOWN','LEFT','RIGHT'].includes(d))continue;ws.move(d)}
  await say('You have completed the puzzle.\nNow you can leave the shed.',{title:'Well done!'});
}
