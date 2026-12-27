import {ctx,COL,cls,box,t,lines,clr,beep,key} from '../engine.js';
import {space,pick,SCENES} from '../ui.js';
import {G,see,reveal} from '../../../core/state.js';
import {makeSwampMaze} from '../../../core/puzzles.js';
// ---- SWAMP (maze; regenerated each visit - original used a fixed 32x20 bitmap) ----
SCENES.swamp=async function(){
  see('swamp');cls('k');box(0,0,640,512,'k');
  lines(8,6,'You have wandered into\na swamp.  There is a\nmaze of pathways, but\nonly a few paths lead\nsafely all the way\nthrough the swamp.','g');await space(28);
  const W=32,H=20,C=16,OX=64,OY=40,wall=makeSwampMaze(W,H);
  const rl=Math.floor(Math.random()*H),rr=Math.floor(Math.random()*H);
  let x=G.P===9?0:W-1,y=G.P===9?rl:rr;
  const canMove=(dx,dy)=>{if(dx===1)return x<W-1?!wall[y][x].E:y===rr;if(dx===-1)return x>0?!wall[y][x-1].E:y===rl;if(dy===1)return y<H-1&&!wall[y][x].S;return y>0&&!wall[y-1][x].S};
  const draw=()=>{cls('k');t(11,0,'T H E    S W A M P','g');ctx.strokeStyle=COL.g;ctx.lineWidth=2;ctx.beginPath();
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=OX+i*C,Y=OY+j*C;if(wall[j][i].E&&!(i===W-1&&j===rr)){ctx.moveTo(X+C,Y);ctx.lineTo(X+C,Y+C)}if(wall[j][i].S){ctx.moveTo(X,Y+C);ctx.lineTo(X+C,Y+C)}if(j===0){ctx.moveTo(X,Y);ctx.lineTo(X+C,Y)}if(i===0&&j!==rl){ctx.moveTo(X,Y);ctx.lineTo(X,Y+C)}}
    ctx.stroke();ctx.fillStyle=COL.y;ctx.fillRect(OX+x*C+4,OY+y*C+4,8,8);t(0,29,'\u25C0 To the museum','y');t(24,29,'To the wreck \u25B6','y');t(1,30,'Use the arrow keys to get through.','y')};
  for(;;){draw();const k=await key(),d={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]}[k];if(!d)continue;
    if(!canMove(...d)){beep(120,40);continue}
    const nx=x+d[0];x=nx;y+=d[1];
    if(x<0||x>=W){clr(29,31,'k');t(0,30,'Do you want to leave the swamp?  Yes or No.  Which?','y');
      const a=await pick(14,31,{Y:'Yes',N:'No'});if(a==='Y'){G.P=x<0?9:24;if(G.P===24)reveal(25,26);else reveal(28);return}x=x<0?0:W-1}}
};
