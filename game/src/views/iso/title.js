import {newGame,loadGame,slots,saveGame} from '../../core/state.js';
import {setNoSave,beep,sleep} from '../bbc/engine.js';
import {tile,setGrid} from './proj.js';
import {tree} from './art.js';
import {W,H,iso,gfx,txt,reset,ask,say,dismiss} from './scene.js';
import {mulberry} from '../../core/rules.js';

const COLS=20,ROWS=12;
// A long-necked dinosaur in the same flat style as the other Modern art; walks across the clearing with a footstep thud.
function bronto(x,y,col=0xb04fb0){
  const g=gfx(500,x,y);
  g.fillStyle(0x000000,.25);g.fillEllipse(0,4,150,18);
  g.fillStyle(col);g.fillEllipse(0,-38,120,56);                                  // body
  g.fillPoints([{x:-52,y:-40},{x:-120,y:-26},{x:-52,y:-20}],true);                 // tail
  g.fillPoints([{x:34,y:-50},{x:70,y:-112},{x:86,y:-104},{x:56,y:-34}],true);      // neck
  g.fillEllipse(86,-108,34,20);g.fillStyle(0x111111);g.fillCircle(92,-111,3);      // head, eye
  g.fillStyle(0x8a3a8a);for(const lx of[-36,-14,22,44])g.fillRect(lx-6,-22,12,24); // legs
  return g;
}
function backdrop(){
  reset();setGrid(64);const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const ground=gfx(-1000),rnd=mulberry(7);
  for(let x=0;x<COLS;x++)for(let y=0;y<ROWS;y++)tile(ground,x,y,(x+y)%2?0x6fae4f:0x63a047,0x203018);
  for(const[x,y]of[[1,3],[3,5],[5,2],[8,4],[11,3],[14,2],[17,4],[18,6],[2,8],[16,9],[0,6],[7,1]]){const g=gfx(y+1);tree(g,x+.5,y+.5,[0x3f8f3f,0x347a37,0x4a9a45][Math.floor(rnd()*3)])}
}
async function walk(g,from,to,ms){
  const steps=Math.floor(ms/450);g.x=from;
  for(let i=1;i<=steps;i++){iso.scene.tweens.add({targets:g,x:from+(to-from)*i/steps,y:g.y-(i%2?4:-4),duration:420});beep(i%2?70:90,45);await sleep(450)}
}
export async function title(){
  backdrop();
  const d=[bronto(-200,470),bronto(-480,520,0xc060c0)];
  txt(W/2,70,'DINOSAUR',{fontSize:'84px',color:'#f3d77a',fontStyle:'bold'}).setOrigin(.5);
  txt(W/2,150,'DISCOVERY',{fontSize:'64px',color:'#f3d77a',fontStyle:'bold'}).setOrigin(.5);
  txt(W/2,H-96,'\u00A9 Jacaranda Wiley Ltd 1985',{fontSize:'20px',color:'#c9d6b8'}).setOrigin(.5);
  txt(W/2,H-56,'Press SPACE or click to continue',{fontSize:'22px'}).setOrigin(.5);
  const stop=dismiss();let done=false;
  const go=async()=>{while(!done){await Promise.all([walk(d[0],-200,W+200,12000),walk(d[1],-480,W+200,15000)]);}};
  go().catch(()=>{});try{await stop}finally{done=true}// also on a view switch (rejects), or the dinosaurs would keep walking
  backdrop();
  await say('Authors:\n\nR. B. Cosgrove\nE. A. Hartley\nJ. M. Pitot\nP. Pryce-Davies\nR. Thrupp\n\nSoftware design and BBC programming by D. L. Smith\n\n(Browser rebuild of the 1985 original)',{title:'Dinosaur Discovery'});
  for(;;){
    const k=await ask({title:'Before you start',text:"Have you read the explorer's journal?",options:{Y:'Yes',N:'No'},at:'bottom'});
    if(k==='Y')break;
    await say("You MUST read the explorer's journal before you start.\n\n(See archive/ for the story.)",{title:'Read the journal first'});
  }
  const k=await ask({title:'What are you doing?',text:'Starting a new game, or continuing a saved game?',options:{S:'Start a new game',C:'Continue a saved game'},at:'bottom'});
  if(k==='S'){newGame();return}
  await loadScreen();
}
async function loadScreen(){
  const ids=Object.keys(slots()).map(Number).sort((a,b)=>a-b);
  if(!ids.length){await say('There are no saved games on this computer.\n\nYou will have to start a new game.',{title:'No saved games'});newGame();return}
  const o={};ids.slice(-8).forEach(n=>o['G'+n]='Game number '+n);o.X='Start a new game instead';
  const k=await ask({title:'Saved games',text:ids.length>8?'Showing the 8 most recent saves.':'Choose a game to continue.',options:o});
  if(k==='X'||!loadGame(+k.slice(1)))newGame();
}
// ESC from the map: save the game and show its number.
export async function saveScreen(){
  backdrop();setNoSave(true);
  try{const n=saveGame();await ask({title:'Saving your game',text:`The game number is ${n}.\n\nWRITE THIS NUMBER DOWN!`,options:{SPACE:'Leave the game'}})}finally{setNoSave(false)}
}
