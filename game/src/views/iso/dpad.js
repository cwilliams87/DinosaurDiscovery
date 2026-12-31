import {gfx,txt,zone,post} from './scene.js';
import {held} from '../bbc/engine.js';
// Four on-screen arrows for mouse/touch play, laid out along the isometric axes: UP = up-right (-y), RIGHT = down-right (+x),
// DOWN = down-left (+y), LEFT = up-left (-x). They post the same events as the arrow keys.
// hold: the arrows act as held keys (real-time scenes) instead of single presses.
export function dpad(cx,cy,hold=false){
  const g=gfx(8500);
  for(const[k,dx,dy,ch]of[['UP',1,-1,'\u2197'],['RIGHT',1,1,'\u2198'],['DOWN',-1,1,'\u2199'],['LEFT',-1,-1,'\u2196']]){
    const x=cx+dx*38,y=cy+dy*38;g.fillStyle(0x2b3a52);g.fillRoundedRect(x-26,y-26,52,52,10);g.lineStyle(2,0x6b7f9e);g.strokeRoundedRect(x-26,y-26,52,52,10);
    txt(x,y,ch,{fontSize:'30px',depth:8501}).setOrigin(.5);if(hold){const z=zone(x,y,52,52,()=>held.add(k),null,()=>held.delete(k));z.on('pointerup',()=>held.delete(k))}else zone(x,y,52,52,()=>post({k}))}
}
