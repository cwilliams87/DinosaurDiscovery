import {G,ESC,reveal,see} from './state.js';
import {MOVES,REVEAL} from '../data/world.js';
// The view-independent game flow. A view supplies title/askDirection/interlude/saveScreen and scenes{name:async()=>...}.
// getView() is read before every scene, so the active view can change at a scene boundary.
const JUMP={to1:1,to20:20,to24:24,j3:3};
async function worldStep(view){
  reveal(G.P);
  const dir=await view.askDirection();
  reveal(...(REVEAL[G.P+dir]||[]));
  const m=MOVES[G.P][dir];
  if(m in JUMP){G.P=JUMP[m];if(m==='j3')see('j3');return}
  await view.interlude();
  return await view.scenes[m]();
}
export async function runGame(getView,{skipTitle=false}={}){
  for(;;){
    try{
      if(!skipTitle)await getView().title();skipTitle=false;
      for(;;){
        const view=getView();
        const r=G.P===29?await view.scenes.island():await worldStep(view);
        if(r==='END')break;
      }
    }catch(e){if(e===ESC)await getView().saveScreen();else throw e}
  }
}
