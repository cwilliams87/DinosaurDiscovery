import {G} from './state.js';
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
