import {ctx,COL,FG,cls,box,t,tc,lines,sleep,beep,good,key} from '../engine.js';
import {space,pick,cursor,SCENES} from '../ui.js';
import {G,see,reveal} from '../../../core/state.js';
import {createWordSearch} from '../../../core/puzzles.js';
import {session} from '../../../core/session.js';
import {takeFromShed,dropText} from '../../../core/actions.js';
import {ITEMS,BIT} from '../../../data/items.js';
// ---- SHED ----
async function wordSearch(){
  session.pass('shed');const W=session.get('shed',createWordSearch),{g,seen}=W;
  const draw=()=>{cls('k');tc(1,'Use the arrow keys',FG);tc(2,'to find these words:',FG);
    box(20,50,330,330,'r');
    for(let rr=0;rr<8;rr++)for(let cc=0;cc<8;cc++){const x=24+cc*40,y=54+rr*40,v=seen.has(rr*8+cc);box(x,y,36,36,v?'c':'r');ctx.fillStyle=COL[v?'k':'y'];ctx.fillText(g[rr][cc],x+18,y+19)}
    const x=24+W.c*40,y=54+W.r*40;ctx.strokeStyle=COL.k;ctx.lineWidth=3;ctx.strokeRect(x+3,y+3,30,30);
    W.order.forEach((w,i)=>{const done=W.wordDone(w);t(27,6+i*2,(done?'* ':'  ')+w,done?'w':'y')})};
  for(;;){draw();
    if(W.done())break;
    let k;if(!['UP','DOWN','LEFT','RIGHT'].includes(k=await key()))continue;
    if(!W.move(k)){beep(120,60);continue}beep(400,20)}
  good();await sleep(300);cls('k');tc(8,'Well done!','y');tc(11,'You have completed the puzzle.','c');tc(13,'Now you can leave the shed.','c');await space(24);
}
SCENES.shed=async function(){
  see('shed');
  if(session.passed('shed')){await wordSearch();G.P=1;reveal(1);return}
  for(;;){
    cls('k');tc(1,'You are in the shed.',FG);
    // shed picture
    ctx.fillStyle=COL.r;ctx.beginPath();ctx.moveTo(20,170);ctx.lineTo(60,120);ctx.lineTo(180,120);ctx.lineTo(220,170);ctx.fill();box(30,172,180,130,'r');t(7,8,'SHED','w','r');
    t(0,3,'It contains:');t(17,3,'You are carrying:');
    let y=11;ITEMS.slice(0,7).forEach((n,i)=>{if(G.S&BIT(i))t(3,y++,n,'y','r')});if(!G.S)t(3,10,'It is empty.');
    y=6;ITEMS.forEach((n,i)=>{if(G.T&BIT(i))t(17,y++,n)});if(!(G.T))t(17,6,'nothing.');
    t(0,20,G.S?'What do you want to take from the shed':'There is nothing to take from the shed.');t(0,22,G.S?'(or type L to Leave the shed)?':'Type L to Leave.');
    cursor(0,24);
    const opts={L:'Leave'};ITEMS.slice(0,7).forEach((n,i)=>{if(G.S&BIT(i))opts[n[0].toUpperCase()]=n});
    const k=await pick(2,24,opts);
    if(k==='L'){await wordSearch();G.P=1;reveal(1);return}
    const i=ITEMS.findIndex(n=>n[0].toUpperCase()===k&&(G.S&BIT(ITEMS.indexOf(n))));
    const dropped=takeFromShed(i);
    if(dropped){cls('k');tc(8,'You are carrying so much','y');tc(10,'that you have dropped','y');
      lines(2,12,dropText(dropped).replace(/(.{1,34})(\s|$)/g,'$1\n').trim(),'w');await space(20)}
  }
};
