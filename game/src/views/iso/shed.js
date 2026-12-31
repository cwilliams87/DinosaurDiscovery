import {G,see,reveal} from '../../core/state.js';
import {session} from '../../core/session.js';
import {ITEMS,BIT} from '../../data/items.js';
import {takeFromShed,dropText} from '../../core/actions.js';
import {proj,tile,slab,poly,shade} from './proj.js';
import {drawIcon,explorer} from './art.js';
import {W,H,gfx,txt,zone,panel,next,post,reset,bar,inventory,slotPos,say,tween} from './scene.js';
import {wordSearch} from './wordsearch.js';
import {drawRoom,shelf} from './room.js';

const OX=258,OY=215,N=8;
const SLOT=[[1.3,.4],[3.0,.4],[4.7,.4],[.4,1.8],[.4,3.4],[.4,5.0],[.4,6.6]]; // shelf position of shed item i
const HUD=[935,175];

function furniture(){
  shelf(OX,OY,.5,.05,5.0,.7);shelf(OX,OY,.05,.9,.7,6.2);
  const c=gfx(6.4+5.6+1.2+1.2,OX,OY);slab(c,6.4,5.6,1.2,1.2,46,0x9a7240,0,'plank');slab(c,5.3,6.6,.8,.8,30,0x8a6236,0,'plank');
  const b=gfx(5,OX,OY);b.fillStyle(0x000000,.25);b.fillEllipse(proj(4.5,4.5).x,proj(4.5,4.5).y+2,300,130);
}
const itemPos=i=>{const p=proj(SLOT[i][0],SLOT[i][1],34+18);return{x:OX+p.x,y:OY+p.y}};

export async function shed(){
  see('shed');
  if(session.passed('shed')){await wordSearch();G.P=1;reveal(1);return}
  for(;;){
    reset();
    const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
    drawRoom(OX,OY);furniture();
    txt(30,24,'You are in the shed.',{fontSize:'30px',color:'#f3d77a'});
    const ex=gfx(4.5+4.5+500,OX+proj(4.6,4.6).x,OY+proj(4.6,4.6).y);explorer(ex);
    const label=txt(0,0,'',{fontSize:'18px',backgroundColor:'#000000bb',padding:{x:8,y:4},depth:8500}).setVisible(false);
    for(let i=0;i<7;i++){if(!(G.S&BIT(i)))continue;
      const p=itemPos(i),ig=gfx(20+SLOT[i][0]+SLOT[i][1],p.x,p.y);drawIcon(ig,i,0,0,1.5);
      const key=ITEMS[i][0].toUpperCase();
      txt(p.x,p.y+22,key,{fontSize:'15px',color:'#f3d77a',depth:21+SLOT[i][0]+SLOT[i][1]}).setOrigin(.5,0);
      zone(p.x,p.y,58,58,()=>post({item:i}),()=>label.setText(ITEMS[i]).setPosition(p.x-30,p.y-60).setVisible(true),()=>label.setVisible(false))}
    const dp=proj(6.65,0,45);zone(OX+dp.x,OY+dp.y,90,130,()=>post({door:1}),()=>label.setText('Leave the shed').setPosition(OX+dp.x-60,OY+dp.y-100).setVisible(true),()=>label.setVisible(false));
    txt(HUD[0],HUD[1]-92,'The shed',{fontSize:'28px',color:'#f3d77a'});
    if(!G.S)txt(HUD[0],HUD[1]-52,'It is empty.',{fontSize:'18px',color:'#c9d6b8'});
    inventory(HUD[0],HUD[1],{cols:4,size:68});
    bar(G.S?'Click a tool (or press its first letter) to take it.   Click the door, or press L, to leave.':'The shed is empty.   Click the door, or press L, to leave.');
    const ev=await next();
    if(ev.door||ev.k==='L'){await wordSearch();G.P=1;reveal(1);return}
    let i=ev.item;
    if(i==null)i=ITEMS.slice(0,7).findIndex((n,j)=>n[0].toUpperCase()===ev.k&&(G.S&BIT(j)));
    if(i==null||i<0)continue;
    const p=itemPos(i),fly=gfx(9000,p.x,p.y);drawIcon(fly,i,0,0,1.5);
    const to=slotPos(i,HUD[0],HUD[1],4,68);await tween(fly,{x:to.x,y:to.y},380,'Cubic.easeIn');
    const dropped=takeFromShed(i);
    if(dropped)await say(`You are carrying so much that you have dropped ${dropText(dropped)}`,{title:'Too heavy!'});
  }
}
