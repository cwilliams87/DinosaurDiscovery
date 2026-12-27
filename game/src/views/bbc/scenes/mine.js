import {ctx,COL,cls,box,t,tc,lines,clr,sleep,beep,good,held,key} from '../engine.js';
import {space,pick,useItem,gameOver,SCENES} from '../ui.js';
import {G,PAR,has,see} from '../../../core/state.js';
import {makeMine} from '../../../core/puzzles.js';
// ---- MINE (torch; regenerated maze, items per original rules) ----
SCENES.mine=async function(){
  see('mine');cls('k');
  const toolOK=async()=>{cls('k');tc(3,'You are in the entrance of','w');tc(5,'the Arcanjada mine.','w');if(!G.T)return false;const i=await useItem('');return i===1};
  for(;;){
    if(await toolOK())break;
    cls('k');if(!has(2)){lines(2,4,"You can't see inside the mine,\nand you do not have a torch.\n\nYou will have to turn back.",'w');await space(24);return}
    lines(2,3,"That won't help!\n\nIt is very dark inside the mine.\nYou need something to help you to see.\n\nDo you want to\n\n  Leave the mine, or\n  Try again.",'w');t(2,17,'Which?','w');
    if(await pick(10,17,{L:'Leave the mine.',T:'Try again.'},'w')==='L')return;
  }
  if(G.T&16128){cls('k');lines(2,4,"You have been to the mine before,\nand you have already collected",'w');
    let y=8;[[256,'yellow crystals'],[512,'green crystals'],[1024,'violet crystals'],[2048,'a yellow egg'],[4096,'a green egg'],[8192,'a violet egg']].forEach(([b,n])=>{if(G.T&b)t(12,y+=2,n,'g')});
    t(2,18,'Do you want to throw '+((G.T&1792)?'these':'this'),'w');t(2,19,'away before you go into the mine?','w');t(8,22,'Yes, or No.  Which?','w');
    if(await pick(10,24,{Y:'Yes',N:'No'},'w')==='Y'){G.T&=255;cls('k');lines(2,7,'You throw it down a deep hole.','w');await space(24)}}
  cls('k');lines(0,2,"In the mine, you can move along the\ntunnels, and up and down the shafts.\nUse the arrow keys to move.\n\nThere are eggs and crystals of several\ndifferent colours.  You can collect\ncrystals, but the eggs are so big\nthat you can carry only one of them.\n\nThe torch's beam is not very strong.\nYou can't see very far with it, so\nbe careful not to get lost.",'w');await space(26,'Press the SPACE BAR to enter the mine.');
  const{W,Hh,g,M}=makeMine(G.R,PAR.gaps);
  let x=1,y=1,mine=G.T&16128; // items held from the mine (bit mask); kept items count, as M% in MINE.bas
  const before=G.T&(256+512+1024);const cN=['','yellow','green','violet'];
  const cOf=m=>m&256?1:m&512?2:m&1024?3:0,eOf=m=>m&2048?1:m&4096?2:m&8192?3:0;
  const status=()=>{clr(24,31,'k');tc(25,'Use the arrow keys.','w');const w=[];
    if(cOf(mine))w.push(cN[cOf(mine)]+' crystals');if(eOf(mine))w.push('a '+cN[eOf(mine)]+' egg');
    t(1,27,'You have '+(w.length?w.join(' and '):'nothing so far'),'c');t(1,28,'from the mine.','c')};
  const draw=()=>{box(0,0,640,384,'k');
    for(let dy=-2;dy<=2;dy++)for(let dx=-3;dx<=3;dx++){const gx=x+dx,gy=y+dy;if(gx<0||gy<0||gx>=W||gy>=Hh)continue;const X=(dx+3)*40+60,Y=(dy+2)*40+80;
      box(X,Y,40,40,g[gy][gx]?'r':'k');ctx.strokeStyle='#333';ctx.strokeRect(X,Y,40,40);
      const it=M[gx+','+gy];if(it&&!(mine&it.bit)&&!it.gone){ctx.fillStyle=COL[['','y','g','m'][it.col]];ctx.beginPath();if(it.kind==='c'){ctx.moveTo(X+20,Y+6);ctx.lineTo(X+32,Y+20);ctx.lineTo(X+20,Y+34);ctx.lineTo(X+8,Y+20)}else ctx.ellipse(X+20,Y+21,10,14,0,0,7);ctx.fill()}}
    box(60+3*40+8,80+2*40+8,24,24,'r');if(x<=1&&y===1)t(0,0,'Exit','y');tc(1,'T H E   M I N E','y');status()};
  const take=async(it)=>{
    const n=it.kind==='c'?cN[it.col]+' crystals':'a '+cN[it.col]+' egg';
    clr(24,31,'k');t(1,25,'Do you want to take '+(it.kind==='c'?'some '+n:n)+'?','w');t(1,27,'Yes or No','w');
    const a=await pick(12,27,{Y:'Yes',N:'No'},'w');if(a==='N')return false;
    if(it.kind==='c'){if(mine&1792&&!(mine&it.bit)){cls('k');tc(10,'You collected crystals of two different','r');tc(12,'colours.  They exploded!','r');tc(15,'That is the end of your adventure.','y');beep(60,600);await sleep(800);await gameOver();return 'dead'}mine|=it.bit}
    else{if(mine&14336){mine&=~14336;clr(24,31,'k');t(1,25,'Two eggs are too much to carry!','w');t(1,26,'You drop them, and they both break.','w');await space(29);return false}mine|=it.bit}
    return true};
  for(;;){draw();const k=await key(),d={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]}[k];if(!d)continue;
    const nx=x+d[0],ny=y+d[1];if(nx<0&&y===1){ // leave
      clr(24,31,'k');t(1,25,'Do you want to leave the mine?','w');t(10,27,'Yes or No.','w');
      if(await pick(10,29,{Y:'Yes',N:'No'},'w')==='Y')break;continue}
    if(nx<0||ny<0||nx>=W||ny>=Hh||g[ny][nx]){beep(100,40);continue}x=nx;y=ny;beep(250,15);
    const it=M[x+','+y];if(it&&!(mine&it.bit)){draw();const r=await take(it);if(r==='dead')return 'END'}}
  // leaving: crystals need the bag
  cls('k');const newC=mine&1792,hadC=G.T&1792;
  G.T=(G.T&255)|mine; // mine items replace any earlier ones (thrown away or kept)
  if((G.T&1792)!==before&&(G.T&1792)!==0){
    cls('k');tc(2,'You are about to leave the mine.','w');const i=G.T&255?await useItem(''):-1;cls('k');
    if(i===6){lines(2,3,'You put the crystals into the bag.\n\nNow they will keep their power.\n\nYou can leave the mine safely.','w');good()}
    else{lines(2,3,'As you step outside into the sunshine\nthe crystals turn grey and lose\ntheir power.\n\nRemember that the crystals always\nlose their power in sunlight.\n\nYou must keep them in a bag.','w');G.T&=14591;beep(120,300)}
    await space(26)}
  else{cls('k');tc(8,'The sun is shining outside.','w');await sleep(600)}
};
