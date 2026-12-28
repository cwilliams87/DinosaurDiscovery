import {PAR,has} from './state.js';
import {tideState} from './rules.js';
import {SEAGRID} from '../data/sea.js';
// Sea voyage rules shared by both views.
export const dark=B=>B<5*60||B>19*60;                                  // a watch start time that is too dark
export const ROUGH={E:8,M:11,A:14,L:17};                               // no watch: early morning .. late afternoon (hours)
export const startTide=B=>tideState(PAR.day,B,PAR.H,has(128));
// What the player can see in a cell, given the tide state E: land, rock, sub (submerged rock on the chart), current, goal, water.
export const cellKind=(v,E)=>v===1?'land':v===2||(v===4&&E>7)?'rock':v===4&&E<3?'sub':v>15&&v<200&&E<3?'current':v===240?'goal':'water';
const DIRS={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]},PUSH={16:[-1,-1],32:[-1,0],64:[0,1],128:[-1,1],144:[1,-1],192:[1,0]};
export function createCrossing(E){
  const cell=(x,y)=>(x<1||x>19||y<1||y>11)?1:SEAGRID[(x-1)+19*(y-1)];
  const c={E,X:18,Y:4,turned:false,cell,
    // null if the way is blocked; else {frames:[{X,Y,current}] cells the boat passed through, end:'wreck'|'sub'|'land'|null, turn:true when the tide turns}
    move(dir){const d=DIRS[dir];if(!d)return null;const nx=c.X+d[0],ny=c.Y+d[1];if(cell(nx,ny)===1)return null;
      c.X=nx;c.Y=ny;const frames=[];let guard=0,end=null;
      for(;;){let w=cell(c.X,c.Y);if(w===0)break;
        const f={X:c.X,Y:c.Y,current:false};frames.push(f);
        if(w===2||(w===4&&c.E>7)){end='wreck';break}
        if(w===4&&c.E<7){end='sub';break}
        if(w===10&&c.E>7)w=128;
        if(w===240&&c.E<8){end='land';break}
        if(c.E>30||w===240||w<=15&&w!==128)break;
        if(w>15)f.current=true;
        if(c.E>4&&w!==16)w=128;if(c.E>4&&w===16&&Math.random()<.5)w=32;
        const m=PUSH[w];if(!m)break;
        const ox=c.X,oy=c.Y;c.X+=m[0];c.Y+=m[1];if(cell(c.X,c.Y)===1){c.X=ox;c.Y=oy;break}if(++guard>40)break}
      let turn=false;
      if(!end&&c.Y===11&&(c.E===2||c.E===4)&&!c.turned){c.turned=true;c.E=16;turn=true}
      return{frames,end,turn}}};
  return c}
