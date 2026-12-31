import {ctx,COL,cls,box,t,tc,lines,sleep,good,key} from '../engine.js';
import {space,pick,useItem,SCENES} from '../ui.js';
import {G,has,see} from '../../../core/state.js';
import {canOpenChest,openChest} from '../../../core/actions.js';
// ---- WRECK (keys or axe) ----
SCENES.wreck=async function(){
  see('wreck');cls('k');box(0,0,640,130,'g');t(2,2,'Inside the wreck is','k','g');t(2,4,'an old sea chest.','k','g');
  const chest=open=>{ctx.fillStyle=COL.r;ctx.fillRect(460,60+(open?-14:0),150,36);ctx.fillRect(460,96,150,34);ctx.fillStyle=COL.y;ctx.fillRect(525,88,16,16)};chest(!G.K);
  t(1,6,G.K?'It is locked.':'It is open, and empty.','k','g');
  if(!G.K){tc(12,'There is nothing useful here.','y');await space(24);return}
  let TT='Try to open the chest';
  for(;;){cls('k');box(0,0,640,130,'g');t(2,2,'Inside the wreck is','k','g');t(2,4,'an old sea chest.','k','g');chest(false);
    lines(2,10,'The sea chest is made of strong wood.\nIt has a rusty lock on it.','g');t(2,14,'Do you want to','g');t(7,16,TT+',','g');t(2,18,'or  Leave the wreck.','g');t(2,20,'Which?','g');
    if(await pick(10,20,{T:TT+'.',L:'Leave the wreck.'},'g')==='L')return;
    if(!G.T){cls('k');lines(2,4,'You have no means of opening the chest.\n     You need some keys, or an axe.','g');await space(24);return}
    cls('k');const i=await useItem('');
    if(!canOpenChest(i)){cls('k');tc(4,'That did not help to open the chest.','g');await sleep(1200);TT='Try again to open the chest';continue}
    cls('k');box(0,0,640,130,'g');t(2,3,'The chest opens.','k','g');chest(true);
    lines(2,10,i===3?'The key fits the lock, and you\nopen the chest.':'You force the lock open with\nthe axe, and open the chest.','g');
    lines(2,15,'Inside the chest is a sea chart.\nIt shows Stegosaurus Straits.\n\nDo you want to take the chart?\n\nYes or No.  Which?','g');
    const a=await pick(20,22,{Y:'Yes',N:'No'},'g');cls('k');openChest(a==='Y');
    if(a==='Y'){tc(8,'You take the sea chart.','g');good()}else{lines(6,6,'As you leave, the wind sweeps\nthrough the wreck, and blows\nthe chart out of the door,\nand out to sea.','y')}
    await space(24);return}
};
