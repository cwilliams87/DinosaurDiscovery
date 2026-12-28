import {G,PAR} from './state.js';
import {makeMine} from './puzzles.js';
// Arcanjada mine rules shared by both views. `mine` is the bit mask of items collected on this visit (kept items count).
export const cN=['','yellow','green','violet'];
export const cOf=m=>m&256?1:m&512?2:m&1024?3:0,eOf=m=>m&2048?1:m&4096?2:m&8192?3:0;
export const HELD=[[256,'yellow crystals'],[512,'green crystals'],[1024,'violet crystals'],[2048,'a yellow egg'],[4096,'a green egg'],[8192,'a violet egg']];
export const throwAway=()=>{G.T&=255};
export const itemName=it=>it.kind==='c'?cN[it.col]+' crystals':'a '+cN[it.col]+' egg';
export function createMine(){
  const{W,Hh,g,M}=makeMine(G.R,PAR.gaps),m={W,Hh,g,M,x:1,y:1,mine:G.T&16128,before:G.T&(256+512+1024),
    heldText(){const w=[];if(cOf(m.mine))w.push(cN[cOf(m.mine)]+' crystals');if(eOf(m.mine))w.push('a '+cN[eOf(m.mine)]+' egg');return w.length?w.join(' and '):'nothing so far'},
    // {r:'exit'} at the entrance wall, {r:'blocked'}, {r:'ok'}, or {r:'item',it} when you step onto something you have not got
    move(dx,dy){const nx=m.x+dx,ny=m.y+dy;if(nx<0&&m.y===1)return{r:'exit'};
      if(nx<0||ny<0||nx>=W||ny>=Hh||g[ny][nx])return{r:'blocked'};
      m.x=nx;m.y=ny;const it=M[nx+','+ny];return it&&!(m.mine&it.bit)?{r:'item',it}:{r:'ok'}},
    // The player said yes to picking it up: 'ok', 'dead' (mixed crystal colours explode) or 'broke' (a second egg breaks both)
    take(it){if(it.kind==='c'){if(m.mine&1792&&!(m.mine&it.bit))return'dead';m.mine|=it.bit;return'ok'}
      if(m.mine&14336){m.mine&=~14336;return'broke'}m.mine|=it.bit;return'ok'},
    // Leaving: the mine items replace earlier ones. true if new crystals now need a bag.
    finish(){G.T=(G.T&255)|m.mine;const c=G.T&1792;return c!==m.before&&c!==0},
    bag(inBag){if(!inBag)G.T&=14591}};
  return m}
