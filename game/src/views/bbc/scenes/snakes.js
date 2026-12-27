import {ctx,COL,cls,box,t,tc,lines,sleep,beep,good,key} from '../engine.js';
import {space,SCENES} from '../ui.js';
import {G,see} from '../../../core/state.js';
import {shuffle,pickRand} from '../../../core/puzzles.js';
import {ANA} from '../../../data/words.js';
// ---- SNAKES (3 anagrams) ----
SCENES.snakes=async function(){
  cls('k');box(0,0,640,200,'r');tc(2,'There are three snakes on the path.','y','r');
  for(let s=0;s<3;s++){ctx.strokeStyle=COL.y;ctx.lineWidth=5;ctx.beginPath();for(let a=0;a<=15.7;a+=.3)ctx.lineTo(60+s*200+a*8,90-18*Math.cos(a));ctx.stroke()}
  lines(2,8,'They are anagram adders.\nTo get past them safely, you must\nsolve three anagrams.','c');await space(24);
  for(let n=0;n<3;n++){
    const w=pickRand(ANA[n]);let sc;do{sc=shuffle([...w]).join('')}while(sc===w);
    cls('k');t(1,2,`Question ${n+1}.`,'y');t(1,4,'Rearrange these letters to make a word:','y');
    sc.split('').forEach((ch,i)=>{box(96+i*40,110,36,36,'r');ctx.fillStyle=COL.y;ctx.fillText(ch,114+i*40,129)});
    t(1,10,'Type your answer here:','y');
    for(let i=0;i<w.length;i++){for(;;){const k=await key();if(k===w[i]){box(96+i*40,230,36,36,'r');ctx.fillStyle=COL.y;ctx.fillText(k,114+i*40,249);beep(500,30);break}beep(110,70)}}
    t(26,14,'Correct.','y');good();if(n<2)await space(30);else await sleep(500);
  }
  cls('k');tc(8,'Well done!  You have answered all','y');tc(10,'the questions correctly.','y');tc(14,'Now you can go past the snakes.','c');await space(24);
  see('snakes');G.P=20-G.P;
};
