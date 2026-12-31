import {G,see} from '../../core/state.js';
import {HERMIT_PAGES} from '../../data/text.js';
import {hermitStatus,hermitTrade} from '../../core/actions.js';
import {mulberry} from '../../core/rules.js';
import {good} from '../bbc/engine.js';
import {tile,slab} from './proj.js';
import {proj,setGrid} from './proj.js';
import {explorer,hermit as hermitArt,campfire,tree,building} from './art.js';
import {W,H,iso,gfx,txt,reset,ask,reflow,tween} from './scene.js';

const OX=150,OY=130,N=8;
function scene(){
  reset();setGrid(64);const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const ground=gfx(-1000,OX,OY),path=new Set();
  for(let x=0;x<N;x++)path.add(x+',4');for(let y=1;y<4;y++)path.add('5,'+y);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(ground,x,y,path.has(x+','+y)?0xc9a36a:((x+y)%2?0x6fae4f:0x63a047),0x203018);
  const rnd=mulberry(41);
  for(const[x,y]of[[1,0],[3,1],[0,2],[2,6],[1,7],[4,7],[7,6],[7,2],[6,7],[0,5],[3,5.5],[7.4,0.4]]){const g=gfx(x+y+1,OX,OY);tree(g,x+.5,y+.5,[0x3f8f3f,0x347a37,0x4a9a45][Math.floor(rnd()*3)])}
  const hut=gfx(5+0+2+2,OX,OY);building(hut,'hut',5,.2,2,2);
  const fire=gfx(4.4+5.2+2,OX,OY);campfire(fire,4.4,5.4);
  const glow=gfx(4.4+5.2+1.5,OX+proj(4.4,5.4).x,OY+proj(4.4,5.4).y-21);glow.fillStyle(0xffa63a,.18);glow.fillCircle(0,0,80);
  iso.scene.tweens.add({targets:glow,alpha:.4,yoyo:true,repeat:-1,duration:350});
  const h=gfx(5.5+5.5+2,OX+proj(5.6,5.0).x,OY+proj(5.6,5.0).y);hermitArt(h);
  const pl=gfx(1+4.5+2,OX+proj(1.4,4.5).x,OY+proj(1.4,4.5).y);explorer(pl);
  for(const o of[h,pl])iso.scene.tweens.add({targets:o,y:o.y-3,yoyo:true,repeat:-1,duration:800+Math.random()*300,ease:'Sine.easeInOut'});
  txt(30,24,'The hermit',{fontSize:'30px',color:'#f3d77a'});
}
export async function hermit(){
  see('hermit');scene();
  const k=await ask({title:'You meet a hermit',text:'As you walk along the track, you meet a hermit.\n\nDo you want to talk to him, or go back to the junction?',options:{T:'Talk to the hermit',R:'Return to the junction'}});
  if(k==='R')return;
  for(const page of HERMIT_PAGES){
    const a=await ask({title:'You are talking to the hermit',text:reflow(page),options:{Y:'Go on listening',N:"That's enough"},type:true});
    if(a==='N')return;
  }
  const tired='\n\nThe hermit says he is tired, and he asks you to leave.',T='You are talking to the hermit',ok={SPACE:'Continue'};
  const st=hermitStatus();
  if(st==='gone'){await ask({title:T,text:'Unfortunately the hermit has not got the keys any more.'+tired,options:ok});return}
  if(st==='nogoods'){await ask({title:T,text:'The hermit will give you the keys, but he wants an axe or some rope in return.\n\nUnfortunately you do not have rope or an axe.'+tired,options:ok});return}
  const o={};if(G.T&4)o.R='Rope';if(G.T&32)o.A='Axe';o.N='Nothing';
  const a=await ask({title:T,text:'The hermit will give you the keys, but he wants an axe or some rope in return, if you have either of these.\n\nDo you want to give him something?',options:o,icons:{R:2,A:5}});
  if(hermitTrade(a)){good();await ask({title:T,text:'The hermit accepts your gift, and he gives you the keys.'+tired,options:ok,icons:{}})}
  else await ask({title:T,text:'The hermit keeps the keys.'+tired,options:ok});
}
