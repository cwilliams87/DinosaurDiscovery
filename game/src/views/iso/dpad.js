import {gfx,txt,zone,post} from './scene.js';
import {held} from '../bbc/engine.js';
// Four on-screen arrows for mouse/touch play, in a cross. They post the same events as the arrow keys.
// hold: the arrows act as held keys (real-time scenes) instead of single presses.
export function dpad(cx,cy,hold=false){
  const g=gfx(8500);
  for(const[k,dx,dy,ch]of[['UP',0,-1,'\u2191'],['RIGHT',1,0,'\u2192'],['DOWN',0,1,'\u2193'],['LEFT',-1,0,'\u2190']]){
    const x=cx+dx*50,y=cy+dy*50;g.fillStyle(0x1b1420);g.fillRect(x-23,y-23,46,46);g.fillStyle(0x2b3a52);g.fillRect(x-21,y-21,42,42);g.fillStyle(0x6b7f9e);g.fillRect(x-21,y-21,42,3);g.fillRect(x-21,y-21,3,42);g.fillStyle(0x182234);g.fillRect(x-21,y+18,42,3);g.fillRect(x+18,y-21,3,42);
    txt(x,y,ch,{fontSize:'30px',depth:8501}).setOrigin(.5);if(hold){const z=zone(x,y,46,46,()=>held.add(k),null,()=>held.delete(k));z.on('pointerup',()=>held.delete(k))}else zone(x,y,46,46,()=>post({k}))}
}
