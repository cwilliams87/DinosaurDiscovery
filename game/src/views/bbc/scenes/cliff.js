import {ctx,COL,cls,box,t,tc,lines,sleep,beep,good,key,tree} from '../engine.js';
import {space,pick,useItem,SCENES} from '../ui.js';
import {G,has,see} from '../../../core/state.js';
import {makeCliffWords} from '../../../core/puzzles.js';
import {session} from '../../../core/session.js';
import {cliffClimbed} from '../../../core/actions.js';
// ---- CLIFF (rope + alphabetical order) ----
SCENES.cliff=async function(){
  see('cliff');const top=G.P===11;
  let step=0;
  const draw=()=>{cls('k');box(0,0,640,190,'y');box(0,70,430,120,'r');box(430,70,210,2,'r');tc(11,'','y');t(2,5,'C L I F F','w','r');
    ctx.fillStyle=COL.g;ctx.fillRect(436,20,8,50);ctx.fillRect(420,18,40,16);                       // tree at the top
    const cy=top?72+step*28:150-step*26;ctx.fillStyle=COL.w;ctx.fillRect(404,cy-22,12,22);ctx.beginPath();ctx.arc(410,cy-28,6,0,7);ctx.fill();
    ctx.strokeStyle=COL.k;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(436,60);ctx.lineTo(414,cy-14);ctx.stroke()};
  draw();if(!session.passed('cliff')){t(2,13,'You have come to '+(top?'the top of':'the bottom of'),'y');t(2,15,'a dangerous cliff.','y');t(2,17,top?'Do you want to try to climb down?':'Do you want to try to climb it?','y');t(8,19,'Yes or No.','y');t(2,21,'Which?','y');
  if(await pick(10,21,{Y:'Yes',N:'No'})==='N')return;
  if(!has(4)){cls('k');lines(2,4,'The cliff is much too dangerous to\nclimb without a rope.\n\nYou will have to turn back.','w');await space(24);return}
  cls('k');lines(0,1,'The climb is difficult - you may fall.\nWhat can you use to make it safer?','w');
  for(;;){const i=await useItem('','w',4);if(i===2)break;cls('k');lines(2,1,"That won't help to make the climb\nany safer.  You might still hurt\nyourself badly if you fell.\n\nDo you want to try again?",'w');t(8,8,'Yes or No.','w');t(2,10,'Which?','w');if(await pick(10,10,{Y:'Yes',N:'No'},'w')==='N')return;cls('k');lines(0,1,'The climb is difficult - you may fall.\nWhat can you use to make it safer?','w')}
  cls('k');lines(2,3,top?'You tie the rope round a tree at\nthe top of the cliff.\n\nTo climb down, you must arrange some\nwords in alphabetical order.':'You manage to throw the rope round\na tree at the top of the cliff.\n\nTo climb up, you must arrange some\nwords in alphabetical order.','w');await space(24);
  }session.pass('cliff');
  const{words:ws,sorted}=session.get('cliff',makeCliffWords),B=['First','Second','Third','Fourth'];
  for(let n=0;n<4;n++){
    cls('k');tc(3,'Put these words into','y');tc(5,'alphabetical order.','y');t(4,9,ws.join(', ')+'.','w');
    t(2,14,` ${B[n]} word:  `,'y');
    for(let j=0;j<sorted[n].length;j++){for(;;){const k=await key();if(k===sorted[n][j]){t(17+j,14,k,'w');beep(500,25);break}beep(110,70)}}
    good();step++;draw();await sleep(300);if(n<3)await space(24,'Correct - press the SPACE BAR.');
  }
  cls('k');tc(8,'You make it safely '+(top?'down':'up')+' the cliff.','y');await space(24);
  cliffClimbed();
};
