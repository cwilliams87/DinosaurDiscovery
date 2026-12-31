import {see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {makeAnagram} from '../../core/puzzles.js';
import {snakesPassed} from '../../core/actions.js';
import {mulberry} from '../../core/rules.js';
import {good} from '../bbc/engine.js';
import {tile,proj,setGrid} from './proj.js';
import {explorer,tree,snake} from './art.js';
import {W,H,iso,gfx,txt,zone,panel,next,post,reset,ask,tween,scope,buzz} from './scene.js';

const OX=150,OY=130,N=8,ROW=4;
const at=(x,y)=>({x:OX+proj(x,y).x,y:OY+proj(x,y).y});
const walkTo=(o,x,y,ms)=>tween(o,{x:at(x,y).x,y:at(x,y).y},ms,'Sine.easeInOut');

function scene(){
  reset();setGrid(64);const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const ground=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(ground,x,y,y===ROW?0xc9a36a:((x+y)%2?0x6fae4f:0x63a047),0x203018);
  const rnd=mulberry(23);
  for(const[x,y]of[[1,0],[3,1],[5,1],[6.5,2],[0,2],[1,6],[3,7],[5,6],[7,7],[0,7],[6,5.5],[2.5,5.5]]){const g=gfx(x+y+1,OX,OY);tree(g,x+.5,y+.5,[0x3f8f3f,0x347a37,0x4a9a45][Math.floor(rnd()*3)])}
  const snakes=[2.5,4.5,6.3].map((x,i)=>{const p=at(x,ROW+.5),g=gfx(x+ROW+1,p.x,p.y);snake(g,[0x6aa84f,0x4f9aa8,0xa86a4f][i]);
    iso.scene.tweens.add({targets:g,angle:{from:-2.5,to:2.5},yoyo:true,repeat:-1,duration:900+i*170,ease:'Sine.easeInOut'});return g});
  const p0=at(.5,ROW+.5),pl=gfx(1000,p0.x,p0.y);explorer(pl);
  txt(30,24,'There are three snakes on the path.',{fontSize:'30px',color:'#f3d77a'});
  return{pl,snakes};
}
// One anagram: clickable letter tiles and typed answer slots; a wrong letter buzzes.
async function anagram(n,{word,scrambled}){
  if(globalThis.DD)globalThis.DD.ana=word; // test hook
  const close=scope(),D=9000,x=W-474,y=70,w=450,h=470,L=word.length,tw=Math.min(52,(w-56)/L-6);
  panel(gfx(D),x,y,w,h);
  txt(x+28,y+22,`Question ${n+1} of 3`,{fontSize:'26px',color:'#f3d77a',depth:D+2});
  txt(x+28,y+72,'Rearrange these letters to make a word:',{fontSize:'19px',depth:D+2});
  const tg=gfx(D+1),used=Array(L).fill(false),chars=[...scrambled];
  const tiles=chars.map((c,i)=>{const tx=x+28+i*(tw+6)+tw/2,ty=y+140;
    const t=txt(tx,ty,c,{fontSize:'34px',fontStyle:'bold',color:'#2a1e0c',depth:D+3}).setOrigin(.5);
    zone(tx,ty,tw,tw+10,()=>post({k:c}));return{tx,ty,t}});
  txt(x+28,y+250,'Type your answer (or click the tiles) in order:',{fontSize:'19px',depth:D+2});
  const slots=[...word].map((c,i)=>txt(x+28+i*(tw+6)+tw/2,y+340,'',{fontSize:'34px',fontStyle:'bold',color:'#ffffff',depth:D+3}).setOrigin(.5));
  let k=0;
  const draw=()=>{tg.clear();
    chars.forEach((c,i)=>{const tx=x+28+i*(tw+6);tg.fillStyle(used[i]?0x3a3220:0xe9d9a8);tg.fillRoundedRect(tx,y+140-tw/2-5,tw,tw+10,8);tiles[i].t.setAlpha(used[i]?.25:1)});
    for(let i=0;i<L;i++){const sx=x+28+i*(tw+6);tg.fillStyle(i<k?0x2f7a55:0x2b3a52);tg.fillRoundedRect(sx,y+340-tw/2-5,tw,tw+10,8);tg.lineStyle(2,i===k?0xf3d77a:0x6b7f9e);tg.strokeRoundedRect(sx,y+340-tw/2-5,tw,tw+10,8)}};
  draw();
  try{while(k<L){const ev=await next();
    if(ev.k===word[k]){const j=chars.findIndex((c,i)=>c===ev.k&&!used[i]);if(j>=0)used[j]=true;slots[k].setText(ev.k);k++;draw();good()}
    else if(ev.k&&/^[A-Z]$/.test(ev.k)){buzz();iso.scene.cameras.main.shake(100,.003)}}}
  finally{close()}
}
export async function snakes(){
  const{pl,snakes:sn}=scene();
  if(!session.passed('snakes'))await ask({title:'Anagram adders',text:'There are three snakes on the path. They are anagram adders.\n\nTo get past them safely, you must solve three anagrams.',options:{SPACE:'Face the snakes'}});
  session.pass('snakes');
  for(let n=0;n<3;n++){
    await walkTo(pl,[1.4,3.4,5.3][n],ROW+.5,700);
    await anagram(n,session.get('snakes'+n,()=>makeAnagram(n)));
    await tween(sn[n],{alpha:0,y:sn[n].y-40},650);
    if(n<2)await ask({title:'Correct!',text:'That snake slithers away. Two more to go'.replace('Two more',n===0?'Two more':'One more')+'.',options:{SPACE:'Next snake'}});
  }
  await ask({title:'Well done!',text:'You have answered all the questions correctly.\n\nNow you can go past the snakes.',options:{SPACE:'Walk on'}});
  await walkTo(pl,N-.5,ROW+.5,1000);
  snakesPassed();
}
