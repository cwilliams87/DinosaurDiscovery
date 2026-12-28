import {G,reveal} from './state.js';
import {desertLayout} from './puzzles.js';
// Desert dead-reckoning rules shared by both views. Grid 40x24; you enter on the track you came from.
export const TRACKS=[[2,3,1],[2,12,20],[2,20,24]];              // [x, y, node the track leads to]
export const DIRV={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
export function createDesert(){
  const{tx,ty,block}=desertLayout(G.R),[px,py]=G.P===1?TRACKS[0]:G.P===20?TRACKS[1]:TRACKS[2];
  const d={tx,ty,block,px,py,trail:[[px,py]],
    near:()=>Math.hypot(tx-d.px,ty-d.py)<3,
    // One step. 'ok' means keep walking; anything else ends the move.
    step(dir){const[dx,dy]=DIRV[dir],nx=d.px+dx,ny=d.py+dy;
      if(block(nx,ny))return{r:'blocked'};
      d.px=nx;d.py=ny;d.trail.push([nx,ny]);
      if(nx===tx&&ny===ty)return{r:'tomb'};
      const track=TRACKS.find(([x,y])=>nx<=x&&ny===y);return track?{r:'track',track}:{r:'ok'}},
    leave(track){G.P=track[2];if(track[2]===1)reveal(13);if(track[2]===24)reveal(25,30)}};
  return d}
