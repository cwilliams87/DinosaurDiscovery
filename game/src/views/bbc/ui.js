import {FG,BG,cls,t,tc,lines,clr,beep,good_,key,setNoSave} from './engine.js';
import {has,saveGame} from '../../core/state.js';
import {ITEMS,BIT} from '../../data/items.js';
export async function space(row=30,msg='Press the SPACE BAR to continue.',fg=FG){clr(row,row);tc(row,msg,fg);while(await key()!=='SPACE');}
// Answer by first letter, then RETURN to confirm / BACKSPACE to undo (as the BBC prompts do). opts: {Y:'Yes',N:'No'}
export async function pick(col,row,opts,fg=FG){
  for(;;){let k;do{k=await key()}while(!(k in opts));
    t(col,row,' '.repeat(30));t(col,row,opts[k],fg);beep(300,30);
    for(;;){const c=await key();if(c==='ENTER')return k;if(c==='BACK'){t(col,row,' '.repeat(30),fg,BG);break}}}
}
export const yesNo=(c,r)=>pick(c,r,{Y:'Yes',N:'No'});
export function cursor(col,row,fg='y'){t(col,row,'\u25B6',fg)}
export async function saveScreen(){cls('k');tc(8,'Saving your game now.',FG);const n=saveGame();tc(11,`The game number is ${n}.`,'y');tc(14,'WRITE THIS NUMBER DOWN!','r');tc(18,'Press the SPACE BAR to leave the game.');setNoSave(true);while(await key()!=='SPACE');setNoSave(false)}
// ---- shared UI: choose one of the carried items to use ----
export async function useItem(prompt,fg='w',r=2){
  t(2,r,"You are carrying:",fg);let y=r+2;const have=[];
  ITEMS.forEach((n,i)=>{if(has(BIT(i))){t(9,y++,n,fg);have.push(i)}});
  if(!have.length)return -1;
  y++;t(2,y++,'Which one of these do you want',fg);t(2,y++,'to use, (or None of them)?',fg);
  const opts={N:'None'};have.forEach(i=>{if(!opts[ITEMS[i][0].toUpperCase()])opts[ITEMS[i][0].toUpperCase()]=ITEMS[i]});
  cursor(6,y+1);const k=await pick(8,y+1,opts,fg);
  if(k==='N')return -1;return have.find(i=>ITEMS[i][0].toUpperCase()===k);
}
// Generic "can't proceed" helper: ask for the tool, return true if the chosen item index is in `ok`.
export async function needTool(intro,ok){cls('k');if(intro)lines(2,1,intro,'g');const i=await useItem('','w',4);return ok.includes(i)}
export async function typeWord(row0,col0,word,fg='w'){ // type letters in order; wrong keys buzz
  for(let i=0;i<word.length;i++){for(;;){const k=await key();if(k===word[i]){t(col0+i*2,row0,k,fg);good_();break}beep(110,70)}}
}
// ---- game over ----
export async function gameOver(){cls('k');tc(10,'See if you can do better next','y');tc(12,'time you play','y');tc(14,'DINOSAUR','c');tc(16,'DISCOVERY.','c');await space(28,'Press the SPACE BAR to start again.')}
export const SCENES={};
