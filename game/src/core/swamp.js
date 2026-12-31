import {G,reveal} from './state.js';
import {makeSwampMaze} from './puzzles.js';
// Swamp maze (regenerated each visit). Gaps in the west wall (row rl) lead to the museum, in the east wall (row rr) to the wreck.
export const ARROW={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]};
export function createSwamp(){
  const W=32,H=20,wall=makeSwampMaze(W,H),rl=Math.floor(Math.random()*H),rr=Math.floor(Math.random()*H);
  const s={W,H,wall,rl,rr,x:G.P===9?0:W-1,y:G.P===9?rl:rr,
    canMove(dx,dy){const{x,y}=s;if(dx===1)return x<W-1?!wall[y][x].E:y===rr;if(dx===-1)return x>0?!wall[y][x-1].E:y===rl;if(dy===1)return y<H-1&&!wall[y][x].S;return y>0&&!wall[y-1][x].S},
    // 'blocked' | 'ok' | 'edge' (stepped out of the maze: ask whether to leave, then leave() or stay())
    move(dx,dy){if(!s.canMove(dx,dy))return'blocked';s.x+=dx;s.y+=dy;return s.x<0||s.x>=W?'edge':'ok'},
    stay(){s.x=s.x<0?0:W-1},
    leave(){G.P=s.x<0?9:24;if(G.P===24)reveal(25,26);else reveal(28)}};
  return s}
