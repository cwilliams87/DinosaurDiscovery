import {G,reveal,see} from './state.js';
import {dropIfOverloaded} from './rules.js';
import {ITEMS,BIT} from '../data/items.js';
// Take shed item i (index into ITEMS). Returns the bit-mask of tools dropped because the 6th tool empties your hands, or 0.
export function takeFromShed(i){
  G.T|=BIT(i);G.S&=~BIT(i);
  const r=dropIfOverloaded(G.T,G.S);
  if(!r.dropped)return 0;
  G.T=r.T;G.S=r.S;return r.dropped;
}
export function dropText(mask){
  const names=ITEMS.slice(0,7).filter((n,j)=>mask&BIT(j)).map(n=>n.toLowerCase());
  return 'the '+(names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0])+'.';
}

// Hermit: 'gone' (keys already traded), 'nogoods' (no rope or axe), or 'offer'.
export const hermitStatus=()=>G.J===0?'gone':!(G.T&(4+32))?'nogoods':'offer';
// Give the hermit 'R'ope or 'A'xe (or 'N'othing) for the keys. Returns true if the trade happened.
export function hermitTrade(choice){
  if(choice==='N')return false;
  G.T=choice==='A'?(G.T&~32)|8:(G.T&~4)|8;G.J=0;return true;
}
// Walking through the forest swaps the two ends of the track (nodes 3 and 9) and reveals the map beyond.
export function forestCleared(){G.P=12-G.P;reveal(3,4,5)}
// Snakes passed: swap the two ends of the track (nodes 11/9... 20-P). Cliff climbed: 31-P.
export function snakesPassed(){see('snakes');G.P=20-G.P}
export function cliffClimbed(){G.P=31-G.P}
// Wreck chest: keys (item 3) or the axe (item 5) open it; taking the chart gives you item bit 128. Either way the chest is now empty.
export const canOpenChest=i=>i===3||i===5;
export function openChest(takeChart){G.K=0;if(takeChart)G.T|=128}
