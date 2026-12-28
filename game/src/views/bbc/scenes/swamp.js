import {ctx,COL,cls,box,t,lines,clr,beep,key} from '../engine.js';
import {space,pick,SCENES} from '../ui.js';
import {see} from '../../../core/state.js';
import {session} from '../../../core/session.js';
import {createSwamp,ARROW} from '../../../core/swamp.js';
// ---- SWAMP (maze; regenerated each visit - original used a fixed 32x20 bitmap) ----
SCENES.swamp=async function(){
  see('swamp');if(!session.passed('swamp')){cls('k');box(0,0,640,512,'k');
  lines(8,6,'You have wandered into\na swamp.  There is a\nmaze of pathways, but\nonly a few paths lead\nsafely all the way\nthrough the swamp.','g');await space(28);
  }session.pass('swamp');
  const S=session.get('swamp',createSwamp),{W,H,wall,rl,rr}=S,C=16,OX=64,OY=40;
  const draw=()=>{cls('k');t(11,0,'T H E    S W A M P','g');ctx.strokeStyle=COL.g;ctx.lineWidth=2;ctx.beginPath();
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=OX+i*C,Y=OY+j*C;if(wall[j][i].E&&!(i===W-1&&j===rr)){ctx.moveTo(X+C,Y);ctx.lineTo(X+C,Y+C)}if(wall[j][i].S){ctx.moveTo(X,Y+C);ctx.lineTo(X+C,Y+C)}if(j===0){ctx.moveTo(X,Y);ctx.lineTo(X+C,Y)}if(i===0&&j!==rl){ctx.moveTo(X,Y);ctx.lineTo(X,Y+C)}}
    ctx.stroke();ctx.fillStyle=COL.y;ctx.fillRect(OX+S.x*C+4,OY+S.y*C+4,8,8);t(0,29,'\u25C0 To the museum','y');t(24,29,'To the wreck \u25B6','y');t(1,30,'Use the arrow keys to get through.','y')};
  for(;;){draw();const k=await key(),d=ARROW[k];if(!d)continue;
    const r=S.move(...d);if(r==='blocked'){beep(120,40);continue}
    if(r==='edge'){clr(29,31,'k');t(0,30,'Do you want to leave the swamp?  Yes or No.  Which?','y');
      if(await pick(14,31,{Y:'Yes',N:'No'})==='Y'){S.leave();return}S.stay()}}
};
