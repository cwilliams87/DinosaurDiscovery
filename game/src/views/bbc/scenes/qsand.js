import {ctx,COL,cls,box,t,tc,lines,beep,good,key} from '../engine.js';
import {space,SCENES} from '../ui.js';
import {has,see} from '../../../core/state.js';
import {pickRand} from '../../../core/puzzles.js';
import {QWORDS} from '../../../data/words.js';
// ---- QUICKSAND (hangman, 12 lives) ----
SCENES.qsand=async function(){
  see('qsand');cls('k');tc(2,'You have fallen into quicksand.','y');lines(2,5,'To escape, you must find a hidden\nword by guessing its letters.\n\nBe careful - every time you get\na letter wrong you\nwill sink further.','y');await space(28);
  for(;;){
    const w=pickRand(QWORDS);let lives=12,tried=new Set(),got=new Set();
    const draw=()=>{cls('k');t(0,1,'Here is the word:','y');[...w].forEach((c,i)=>t(19+i*2,1,got.has(c)?c:'*','y'));
      box(0,330,640,190,'y');box(0,330,640,Math.max(0,(12-lives))*14,'r'); // sand rises
      const sink=(12-lives)*10;ctx.fillStyle=COL.w;ctx.fillRect(560,150+sink,10,60);ctx.beginPath();ctx.arc(565,140+sink,10,0,7);ctx.fill();
      t(0,22,'Letters tried so far:','r','y');t(2,24,[...tried].sort().join(' '),'k','y');t(0,4,'What letter do you want to try?','w')};
    draw();
    while(lives>0&&![...w].every(c=>got.has(c))){
      const k=await key();if(!/^[A-Z]$/.test(k))continue;
      if(tried.has(k)){beep(110,80);continue}tried.add(k);
      if(w.includes(k)){got.add(k);beep(700,60)}else{lives--;beep(90,150)}
      draw();t(0,8,w.includes(k)?`CORRECT. "${k}" is one of the letters.`:`No. "${k}" is not one of the letters.`,'w');
      if(lives===1)t(0,10,'Careful!  This is your last chance!','y');
    }
    if(lives>0){good();tc(12,'Well done - now you can leave the quicksand.','y');await space(28);return}
    tc(12,'The quicksand has got you!','r');tc(14,'The word was '+w+'.','w');await space(28);
    cls('k');tc(8,'You had better try again','y');tc(10,'with a different word!','y');await space(28);
  }
};
