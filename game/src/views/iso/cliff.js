import {G,has,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {makeCliffWords} from '../../core/puzzles.js';
import {cliffClimbed} from '../../core/actions.js';
import {good} from '../bbc/engine.js';
import {tile,slab,proj,setGrid} from './proj.js';
import {explorer,tree} from './art.js';
import {W,H,iso,gfx,txt,zone,panel,next,post,reset,ask,chooseItem,tween,scope,buzz} from './scene.js';

const OX=150,OY=190,CH=150,N=8;
const at=(x,y,z=0)=>({x:OX+proj(x,y,z).x,y:OY+proj(x,y,z).y});

function scene(top){
  reset();setGrid(64);const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const g=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(g,x,y,(x+y)%2?0x7fb35a:0x73a751,0x203018);
  const c=gfx(4+8+1,OX,OY);slab(c,0,0,4,N,CH,0x9a7a52,0,'stone');                                 // the cliff: plateau on x<4, face looks towards +x
  c.lineStyle(2,0x000000,.18);for(let k=1;k<6;k++){const a=proj(4,0,CH*k/6),b=proj(4,N,CH*k/6);c.lineBetween(a.x,a.y,b.x,b.y)}
  const t1=gfx(30,OX+proj(3.2,2.2,CH).x,OY+proj(3.2,2.2,CH).y);tree(t1,0,0,0x3f8f3f);
  const t2=gfx(9,OX,OY);tree(t2,6.5,1.2);tree(t2,6.8,6.8,0x347a37);tree(t2,5.6,7.2);
  txt(30,24,'C L I F F'.split('').join(' ').replace(/ {2}/g,' '),{fontSize:'30px',color:'#f3d77a'});
  const zTop=CH,zBot=0,row=4;
  const pos=z=>at(4.18,row+.5,z);
  const p0=pos(top?zTop:zBot),pl=gfx(4+row+10,p0.x,p0.y);explorer(pl);
  const rope=gfx(4+row+9);
  const drawRope=on=>{rope.clear();if(!on)return;const a=at(3.5,2.2,CH+6),b=pos(zBot);rope.lineStyle(4,0xc9a35a);rope.lineBetween(a.x,a.y,pos(zTop).x-8,pos(zTop).y-10);rope.lineBetween(pos(zTop).x-8,pos(zTop).y-10,b.x-8,b.y-6)};
  return{pl,pos,zTop,zBot,drawRope};
}
// Four words are put in alphabetical order, typed letter by letter or by clicking the chip that comes next.
async function sortWords(S,top,{words,sorted}){
  if(globalThis.DD)globalThis.DD.cliff={words,sorted}; // test hook
  for(let n=0;n<4;n++){
    const close=scope(),D=9000,x=W-474,y=70,w=450,h=500,word=sorted[n],L=word.length;
    panel(gfx(D),x,y,w,h);
    txt(x+28,y+22,'Alphabetical order',{fontSize:'26px',color:'#f3d77a',depth:D+2});
    txt(x+28,y+68,`Put these words into alphabetical order. Type the ${['first','second','third','fourth'][n]} word, or click it:`,{fontSize:'19px',wordWrap:{width:w-56},depth:D+2});
    const cg=gfx(D+1),chips=words.map((wd,i)=>{const cx=x+28+(i%2)*((w-56)/2+4),cy=y+160+Math.floor(i/2)*64,cw=(w-56)/2-4;
      const t=txt(cx+cw/2,cy+25,wd,{fontSize:'24px',fontStyle:'bold',color:'#2a1e0c',depth:D+3}).setOrigin(.5);zone(cx+cw/2,cy+25,cw,50,()=>post({word:wd}));return{cx,cy,cw,wd,t}});
    txt(x+28,y+316,`${['First','Second','Third','Fourth'][n]} word:`,{fontSize:'21px',depth:D+2});
    const slots=[...word].map((c,i)=>txt(x+28+i*38+18,y+400,'',{fontSize:'30px',fontStyle:'bold',color:'#ffffff',depth:D+3}).setOrigin(.5));
    let k=0;const done=new Set(sorted.slice(0,n));
    const draw=()=>{cg.clear();chips.forEach(c=>{const d=done.has(c.wd);cg.fillStyle(d?0x3a3220:0xe9d9a8);cg.fillRoundedRect(c.cx,c.cy,c.cw,50,8);c.t.setAlpha(d?.25:1)});
      for(let i=0;i<L;i++){cg.fillStyle(i<k?0x2f7a55:0x2b3a52);cg.fillRoundedRect(x+28+i*38,y+376,34,48,7);cg.lineStyle(2,i===k?0xf3d77a:0x6b7f9e);cg.strokeRoundedRect(x+28+i*38,y+376,34,48,7)}};
    draw();
    try{while(k<L){const ev=await next();
      if(ev.word){if(ev.word===word){[...word].forEach((c,i)=>slots[i].setText(c));k=L;draw();good()}else{buzz();iso.scene.cameras.main.shake(100,.003)}}
      else if(ev.k===word[k]){slots[k].setText(ev.k);k++;draw();good()}
      else if(ev.k&&/^[A-Z]$/.test(ev.k)){buzz();iso.scene.cameras.main.shake(100,.003)}}}
    finally{close()}
    const z=top?S.zTop-(S.zTop-S.zBot)*(n+1)/4:S.zBot+(S.zTop-S.zBot)*(n+1)/4,p=S.pos(z);
    await tween(S.pl,{x:p.x,y:p.y},700);
  }
}
export async function cliff(){
  see('cliff');const top=G.P===11,S=scene(top);
  if(!session.passed('cliff')){
  if(await ask({title:'A dangerous cliff',text:`You have come to ${top?'the top of':'the bottom of'} a dangerous cliff.\n\nDo you want to try to climb ${top?'down':'it'}?`,options:{Y:'Yes',N:'No'}})==='N')return;
  if(!has(4)){await ask({title:'Too dangerous',text:'The cliff is much too dangerous to climb without a rope.\n\nYou will have to turn back.',options:{SPACE:'Turn back'}});return}
  for(;;){
    const i=await chooseItem('The climb is difficult \u2014 you may fall. What can you use to make it safer?');
    if(i===2)break;
    if(await ask({title:"That won't help",text:"That won't help to make the climb any safer. You might still hurt yourself badly if you fell.\n\nDo you want to try again?",options:{Y:'Yes',N:'No'}})==='N')return;
  }
  S.drawRope(true);
  await ask({title:'The rope',text:(top?'You tie the rope round a tree at the top of the cliff.':'You manage to throw the rope round a tree at the top of the cliff.')+`\n\nTo climb ${top?'down':'up'}, you must arrange some words in alphabetical order.`,options:{SPACE:'Start climbing'}});
  }else S.drawRope(true);
  session.pass('cliff');
  await sortWords(S,top,session.get('cliff',makeCliffWords));
  await ask({title:'Safe!',text:`You make it safely ${top?'down':'up'} the cliff.`,options:{SPACE:'Continue'}});
  cliffClimbed();
}
