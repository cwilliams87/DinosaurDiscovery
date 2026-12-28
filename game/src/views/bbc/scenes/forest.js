import {ctx,COL,cls,box,t,tc,lines,sleep,good} from '../engine.js';
import {space,pick,needTool,typeWord,SCENES} from '../ui.js';
import {G,has,see} from '../../../core/state.js';
import {makeForestCode} from '../../../core/puzzles.js';
import {session} from '../../../core/session.js';
import {forestCleared} from '../../../core/actions.js';
// ---- FOREST (axe + Caesar code) ----
SCENES.forest=async function(){
  see('forest');if(!session.passed('forest')){cls('k');box(0,0,640,112,'g');tc(2,'You are in a forest.','k','g');
  for(const x of[520,590,450,410]){ctx.fillStyle=COL.r;ctx.fillRect(x,120,5,70);for(let z=0;z<6;z++){ctx.fillRect(x-30+z*5,130+z*14,65-z*10,3)}}
  lines(2,10,'The path is blocked by vines and\ncreepers, growing between the trees.\n\nDo you want to try to get through\nthe forest?','w');t(8,16,'Yes or No.','w');t(2,18,'Which?','w');
  if(await pick(10,18,{Y:'Yes',N:'No'},'w')==='N')return;
  if(!has(32)){cls('k');lines(2,4,'You do not have anything that you can\nuse to cut through the creepers.\nYou will have to turn back.','w');await space(24);return}
  for(;;){cls('k');if(await needTool('What will you use to cut your way\nthrough the forest?',[5]))break;
    cls('k');lines(2,2,"That won't help you to cut\nthrough the vines and creepers.\n\nDo you want to try again?",'w');t(8,8,'Yes or No.','w');t(2,10,'Which?','w');if(await pick(10,10,{Y:'Yes',N:'No'},'w')==='N')return}
  cls('k');lines(2,2,'With the axe, you can cut through most\nof the creepers.  But some of the\ncreepers are magic.\n\nTo get past the magic creepers, you\nneed to use a magic word.  The magic\nword is given in code, and you\nmust work out what the word is.','w');await space(24);
  }session.pass('forest');
  const{word,enc,table}=session.get('forest',makeForestCode);
  cls('k');t(2,3,'In this code,','w');table.forEach(([a,b],i)=>t(17,3+i,a+' stands for '+b+',','y'));
  t(20,8,'and so on.','w');t(2,10,'In code, the magic word is','w');t(29,10,' '+enc+' ','k','g');
  t(2,13,'What is the magic word?','w');t(2,15,'Type your answer here:','w');box(24,260,300,36,'k');ctx.strokeStyle=COL.r;ctx.lineWidth=3;ctx.strokeRect(24,258,32*word.length+40,40);
  await typeWord(17,3,word.split('').join('').replace(/./g,m=>m));
  good();await sleep(200);cls('k');tc(8,'Correct - the magic word was '+word+'.','y');lines(2,11,'Using the magic word, and the axe, you\ncan walk through the forest safely.','w');await space(24);
  forestCleared();
};
