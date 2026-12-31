import {G,has,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createMine,throwAway,itemName,HELD} from '../../core/mine.js';
import {good,beep,sleep} from '../bbc/engine.js';
import {tile,slab,proj,S,setGrid} from './proj.js';
import {explorer,building} from './art.js';
import {W,H,iso,gfx,txt,next,reset,ask,gameOver,reflow,panel,chooseItem,scope} from './scene.js';
import {dpad} from './dpad.js';

const OX=450,OY=380,RX=9,RY=6,COL={1:0xf0e050,2:0x58c85a,3:0x9a5ad8};
const bg=()=>{const b=gfx(-2000);b.fillStyle(0x0b0f0c);b.fillRect(0,0,W,H)};
function gem(g,it,p){const k=S/48,X=(x,y)=>[p.x+x*k,p.y+y*k];
  if(it.kind==='c'){g.fillStyle(COL[it.col]);g.fillTriangle(...X(0,-26),...X(-12,-6),...X(12,-6));g.fillTriangle(...X(0,8),...X(-12,-6),...X(12,-6));g.fillStyle(0xffffff,.5);g.fillTriangle(...X(0,-26),...X(-4,-6),...X(4,-6))}
  else{g.fillStyle(COL[it.col]);g.fillEllipse(...X(0,-14),26*k,34*k);g.fillStyle(0xffffff,.35);g.fillEllipse(...X(-5,-20),8*k,12*k)}}
function entrance(){
  reset();setGrid(64);bg();const g=gfx(-1000,230,130);for(let x=0;x<6;x++)for(let y=0;y<6;y++)tile(g,x,y,(x+y)%2?0x6b6a5e:0x5f5e53,0x3a3a30);
  const b=gfx(8,230,130);building(b,'mine',2,.4,3,2.4);
  const p=proj(2.5,4.6),pl=gfx(30,230+p.x,130+p.y);explorer(pl);
  txt(30,24,'The Arcanjada mine',{fontSize:'30px',color:'#f3d77a'})}
export async function mine(){
  see('mine');entrance();
  if(!session.passed('mine')){
  for(;;){
    let i=-1;
    if(G.T)i=await chooseItem('You are in the entrance of the Arcanjada mine.\n\nIt is very dark inside. What will you use to help you see?');
    else{await ask({title:'The Arcanjada mine',text:"You are in the entrance of the Arcanjada mine.\n\nYou can't see inside the mine, and you do not have a torch.\n\nYou will have to turn back.",options:{SPACE:'Turn back'}});return}
    if(i===1)break;
    if(!has(2)){await ask({title:"That won't help!",text:"You can't see inside the mine, and you do not have a torch.\n\nYou will have to turn back.",options:{SPACE:'Turn back'}});return}
    if(await ask({title:"That won't help!",text:'It is very dark inside the mine. You need something to help you to see.\n\nDo you want to\u2026',options:{L:'Leave the mine',T:'Try again'}})==='L')return}
  if(G.T&16128){
    const list=HELD.filter(([b])=>G.T&b).map(([,n])=>n).join(', ');
    if(await ask({title:'You have been here before',text:`You have already collected ${list}.\n\nDo you want to throw ${G.T&1792?'these':'this'} away before you go into the mine?`,options:{Y:'Yes',N:'No'}})==='Y'){throwAway();await ask({title:'Gone',text:'You throw it down a deep hole.',options:{SPACE:'Continue'}})}}
  await ask({title:'Into the mine',text:'In the mine, you can move along the tunnels, and up and down the shafts.\n\nThere are eggs and crystals of several different colours. You can collect crystals, but the eggs are so big that you can carry only one.\n\nUse the arrow keys (or click the arrows) to move. The torch lights only the tunnels close to you.',options:{SPACE:'Go in'}});
  }session.pass('mine');
  const m=session.get('mine',createMine),{W:MW,Hh,g,M}=m;globalThis.DD&&(globalThis.DD.mine=m);
  reset();setGrid(48);bg();
  const px=W-330;panel(gfx(7000),px,430,306,250);const held=txt(px+20,446,'',{fontSize:'20px',color:'#7fe0c8',wordWrap:{width:266}});dpad(px+153,590);
  txt(30,24,'The mine',{fontSize:'30px',color:'#f3d77a'});
  const pl=gfx(900,OX+proj(.5,.5).x,OY+proj(.5,.5).y);explorer(pl);const lit=gfx(899,OX+proj(.5,.5).x,OY+proj(.5,.5).y);
  lit.fillStyle(0xffd070,.07);lit.fillCircle(0,0,240);
  let cells=scope();                                              // the lit tunnels are rebuilt after every move
  const draw=()=>{
    cells();cells=scope();held.setText('You have '+m.heldText()+' from the mine.');
    for(let dy=-RY;dy<=RY;dy++)for(let dx=-RX;dx<=RX;dx++){
      const gx=m.x+dx,gy=m.y+dy;if(gx<0||gy<0||gx>=MW||gy>=Hh)continue;
      const c=gfx(10+dx+dy,OX,OY);c.setAlpha(Math.max(.28,1-Math.hypot(dx/(RX+1),dy/(RY+1.5))*.6));        // the torch fades with distance
      if(g[gy][gx])slab(c,dx,dy,1,1,46*S/48,0x8a6a52,0,'stone');
      else{tile(c,dx,dy,(gx+gy)%2?0x7a6a52:0x72624b,null,gx+gy*1000,'stone');const it=M[gx+','+gy];if(it&&!(m.mine&it.bit)){const p=proj(dx+.5,dy+.5);gem(c,it,p)}}
      if(gx===0&&gy===1){const p=proj(dx+.5,dy+.5);txt(OX+p.x,OY+p.y-30,'EXIT',{fontSize:'18px',color:'#f3d77a',depth:11+dx+dy}).setOrigin(.5)}}
  };
  const take=async it=>{
    const n=itemName(it);
    if(await ask({title:it.kind==='c'?'Crystals!':'An egg!',text:`Do you want to take ${it.kind==='c'?'some '+n:n}?`,options:{Y:'Yes',N:'No'}})==='N')return false;
    const r=m.take(it);
    if(r==='dead'){iso.scene.cameras.main.flash(500,255,200,120);for(let k=0;k<8;k++)beep(60+k*20,80);
      await ask({title:'Boom!',text:'You collected crystals of two different colours. They exploded!\n\nThat is the end of your adventure.',options:{SPACE:'Continue'}});await gameOver();return'dead'}
    if(r==='broke'){await ask({title:'Oh no!',text:'Two eggs are too much to carry! You drop them, and they both break.',options:{SPACE:'Continue'}});return false}
    good();return true};
  const dirs={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]};
  for(;;){
    draw();const ev=await next(),d=dirs[ev.k];if(!d)continue;
    const r=m.move(...d);
    if(r.r==='exit'){if(await ask({title:'The exit',text:'Do you want to leave the mine?',options:{Y:'Yes',N:'No'}})==='Y')break;continue}
    if(r.r==='blocked'){beep(100,40);continue}beep(250,15);pl.walkDir?.(...d);
    if(r.r==='item'){draw();if(await take(r.it)==='dead')return'END'}}
  if(m.finish()){
    const i=G.T&255?await chooseItem('You are about to leave the mine.'):-1;
    if(i===6){m.bag(true);good();await ask({title:'In the bag',text:'You put the crystals into the bag.\n\nNow they will keep their power. You can leave the mine safely.',options:{SPACE:'Leave'}})}
    else{m.bag(false);beep(120,300);await ask({title:'Sunlight!',text:'As you step outside into the sunshine the crystals turn grey and lose their power.\n\nRemember that the crystals always lose their power in sunlight. You must keep them in a bag.',options:{SPACE:'Continue'}})}}
}
