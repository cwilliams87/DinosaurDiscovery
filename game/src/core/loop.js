import {G,ESC,CANCEL,flags,reveal,see} from './state.js';
import {session} from './session.js';
import {MOVES,REVEAL} from '../data/world.js';
// The view-independent game flow. A view supplies title/askDirection/interlude/saveScreen and scenes{name:async()=>...}.
// getView() is read before every scene, so the active view can change at a scene boundary.
const JUMP={to1:1,to20:20,to24:24,j3:3};
let atPrompt=null; // the view whose askDirection() is waiting, if any
let running=null;  // {view, name} of the scene in progress
// Called when the player asks to switch view. A map prompt holds no state and is swapped at once; a scene is interrupted and
// re-run in the new view, where it picks its puzzle state back up from the session.
export function interrupt(){
  if(atPrompt)atPrompt.cancel();
  else if(running){flags.cancel=true;running.view.cancel()}}
export async function runScene(getView,name){
  for(;;){
    const view=getView();running={view,name};
    try{const r=await view.scenes[name]();session.clear();return r}
    catch(e){if(e===CANCEL){flags.cancel=false;continue}session.clear();throw e}
    finally{running=null;flags.cancel=false}}}
async function worldStep(getView){const view=getView();
  reveal(G.P);
  let dir;atPrompt=view;
  try{dir=await view.askDirection()}catch(e){if(e===CANCEL)return;throw e}finally{atPrompt=null}
  reveal(...(REVEAL[G.P+dir]||[]));
  const m=MOVES[G.P][dir];
  if(m in JUMP){G.P=JUMP[m];if(m==='j3')see('j3');return}
  await view.interlude();
  return await runScene(getView,m);
}
// The title and menus hold no game state, so a view switch just restarts them in the new view (like a map prompt).
async function titleStep(getView){
  for(;;){const view=getView();atPrompt=view;
    try{await view.title();return}catch(e){if(e!==CANCEL)throw e}finally{atPrompt=null}}}
export async function runGame(getView,{skipTitle=false}={}){
  for(;;){
    try{
      if(!skipTitle)await titleStep(getView);skipTitle=false;
      for(;;){
        const view=getView();
        const r=G.P===29?await runScene(getView,'island'):await worldStep(getView);
        if(r==='END')break;
      }
    }catch(e){if(e===ESC)await getView().saveScreen();else throw e}
  }
}
