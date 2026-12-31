import {G,reveal} from './state.js';
import {makeTunnel} from './puzzles.js';
// Tunnel in logical 1280x1024 coordinates (y up). You enter at the end you came from and steer to the other.
export function createTunnel(){
  const{col,rng}=makeTunnel(),fromLeft=G.P===1,x=fromLeft?16:1264,[c0,d0]=rng(x);
  const t={col,rng,fromLeft,x,y:(c0+d0)/2,bumps:0,time:0,
    // `held` is any set of 'UP'|'DOWN'|'LEFT'|'RIGHT'. Returns 'ok' | 'bump' (hit the wall, the caller releases the keys) | 'done'.
    step(dt,held){t.time+=dt;let nx=t.x,ny=t.y;const v=200*dt;
      if(held.has('UP'))ny+=v;else if(held.has('DOWN'))ny-=v;if(held.has('LEFT'))nx-=v;else if(held.has('RIGHT'))nx+=v;
      if(nx!==t.x||ny!==t.y){const[c,d]=rng(nx);if(ny>=c&&ny<=d&&nx>=8&&nx<=1272){t.x=nx;t.y=ny}else{t.bumps++;return'bump'}}
      return(fromLeft?t.x>1245:t.x<30)?'done':'ok'},
    finish(){G.P=fromLeft?11:1;reveal(1,11,12)}};
  return t}
