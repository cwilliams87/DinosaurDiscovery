import {G,see} from '../../core/state.js';
import {canOpenChest,openChest} from '../../core/actions.js';
import {good} from '../bbc/engine.js';
import {tile} from './proj.js';
import {proj,setGrid} from './proj.js';
import {explorer,wreckHull,chestArt,chartArt} from './art.js';
import {W,H,iso,gfx,txt,zone,post,reset,ask,chooseItem,tween} from './scene.js';

const OX=150,OY=130,N=8;
function scene(){
  reset();setGrid(64);const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const g=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(g,x,y,y<2?((x+y)%2?0x3a79b8:0x3470ae):((x+y)%2?0xe6d59a:0xdac98c),0x8a7a4a);
  const wc=proj(4,4),hull=gfx(20,OX+wc.x,OY+wc.y-8);wreckHull(hull);
  const chest=gfx(22,OX+wc.x-21,OY+wc.y-59),paint=open=>{chest.clear();chestArt(chest,open)};paint(!G.K);
  zone(OX+wc.x-21,OY+wc.y-59,150,120,()=>post({opt:'T'}));
  const p=proj(6.2,6),pl=gfx(30,OX+p.x,OY+p.y);explorer(pl);
  txt(30,24,'Inside the wreck is an old sea chest.',{fontSize:'30px',color:'#f3d77a'});
  return{paint,at:{x:OX+wc.x-21,y:OY+wc.y-59}};
}
export async function wreck(){
  see('wreck');const S=scene();
  if(!G.K){await ask({title:'The wreck',text:'The chest is open, and empty.\n\nThere is nothing useful here.',options:{SPACE:'Leave'}});return}
  let TT='Try to open the chest';
  for(;;){
    const k=await ask({title:'The wreck',text:'Inside the wreck is an old sea chest.\n\nThe sea chest is made of strong wood. It has a rusty lock on it.\n\nDo you want to\u2026',options:{T:TT,L:'Leave the wreck'}});
    if(k==='L')return;
    if(!G.T){await ask({title:'No way in',text:'You have no means of opening the chest.\n\nYou need some keys, or an axe.',options:{SPACE:'Leave'}});return}
    const i=await chooseItem('What will you use to open the chest?');
    if(!canOpenChest(i)){await ask({title:'No luck',text:'That did not help to open the chest.',options:{SPACE:'Try again'}});TT='Try again to open the chest';continue}
    S.paint(true);good();
    const a=await ask({title:'The chest opens!',text:(i===3?'The key fits the lock, and you open the chest.':'You force the lock open with the axe, and open the chest.')+'\n\nInside the chest is a sea chart. It shows Stegosaurus Straits.\n\nDo you want to take the chart?',options:{Y:'Yes',N:'No'}});
    openChest(a==='Y');
    const chart=gfx(40,S.at.x,S.at.y-40);chartArt(chart);
    if(a==='Y'){await tween(chart,{y:S.at.y-100},600);good();await ask({title:'The sea chart',text:'You take the sea chart.',options:{SPACE:'Continue'}})}
    else{tween(chart,{x:S.at.x-420,y:S.at.y-220,angle:540,alpha:0},2200,'Sine.easeIn');
      await ask({title:'Gone!',text:'As you leave, the wind sweeps through the wreck, and blows the chart out of the door, and out to sea.',options:{SPACE:'Continue'}})}
    return}
}
