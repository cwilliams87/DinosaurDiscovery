import {gfx,txt,zone,post} from './scene.js';
import {held} from '../bbc/engine.js';
// Four on-screen arrows for mouse/touch play, in a cross. They post the same events as the arrow keys.
// hold: the arrows act as held keys (real-time scenes) instead of single presses.
export function dpad(cx,cy,hold=false){
  const g=gfx(8500);
  for(const[k,dx,dy,ch]of[['UP',0,-1,'\u2191'],['RIGHT',1,0,'\u2192'],['DOWN',0,1,'\u2193'],['LEFT',-1,0,'\u2190']]){
    const x=cx+dx*50,y=cy+dy*50;g.fillStyle(0x2b3a52);g.fillRoundedRect(x-23,y-23,46,46,9);g.lineStyle(2,0x6b7f9e);g.strokeRoundedRect(x-23,y-23,46,46,9);
    txt(x,y,ch,{fontSize:'30px',depth:8501}).setOrigin(.5);if(hold){const z=zone(x,y,46,46,()=>held.add(k),null,()=>held.delete(k));z.on('pointerup',()=>held.delete(k))}else zone(x,y,46,46,()=>post({k}))}
}
