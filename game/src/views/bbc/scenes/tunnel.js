import {ctx,COL,cls,box,t,tc,lines,beep,good,held,loop} from '../engine.js';
import {space,pick,cursor,useItem,SCENES} from '../ui.js';
import {G,has,see} from '../../../core/state.js';
import {session} from '../../../core/session.js';
import {createTunnel} from '../../../core/tunnel.js';
// ---- TUNNEL (torch; steer with arrows, two at once for diagonals) ----
SCENES.tunnel=async function(){
  see('tunnel');
  if(!session.passed('tunnel')){
  for(;;){
    cls('k');tc(4,"You're at the entrance of a dark tunnel.",'y');
    let lit=false;
    if(G.T){const i=await useItem('');lit=i===1;if(!lit){cls('k');tc(6,"That won't help!",'y')}}
    if(!lit){cls('k');lines(2,4,'It is too dark for you to see where\nyou are going.','y');
      if(has(2))t(2,8,'You must use something to help you see.','y');else lines(2,8,"You don't have a torch, so you will\nhave to turn back.",'y');
      if(!has(2)){await space(24);return}
      t(2,12,'What do you want to do?','y');t(11,14,'Try the tunnel again.','y');t(11,15,'Leave the tunnel.','y');cursor(8,18);
      if(await pick(10,18,{T:'Try the tunnel again.',L:'Leave the tunnel.'})==='L')return;continue}
    break;
  }
  }session.pass('tunnel');
  const T=session.get('tunnel',createTunnel),{col}=T,fromLeft=T.fromLeft;globalThis.DD&&(globalThis.DD.tunnel=T);
  const px=(X)=>X/2,py=(Y)=>(1024-Y)/2;
  await loop(dt=>{
    const r=T.step(dt,held);if(r==='bump'){beep(100,40);held.clear()}
    const{x,y,time,bumps}=T;
    box(0,0,640,512,'m');ctx.fillStyle=COL.k;ctx.beginPath();col.forEach((p,i)=>{i?ctx.lineTo(px(p.x),py(p.d)):ctx.moveTo(px(p.x),py(p.d))});for(let i=col.length-1;i>=0;i--)ctx.lineTo(px(col[i].x),py(col[i].c));ctx.fill();
    t(0,25,'\u25C0 To the shed','y');t(25,25,'To the mine \u25B6','y');tc(27,'Use the arrow keys to get through.','y');tc(28,'(Hold down two at once, if you like).','y');
    t(0,30,`Time taken:${Math.floor(time)}`,'y');t(21,30,`Number of bumps:${bumps}`,'y');
    ctx.strokeStyle=COL.y;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px(x)-6,py(y)-6);ctx.lineTo(px(x)+6,py(y)+6);ctx.moveTo(px(x)+6,py(y)-6);ctx.lineTo(px(x)-6,py(y)+6);ctx.stroke();
    if(r==='done')return true});
  good();tc(26,'You have reached the end of the tunnel.','w','k');await space(30);
  T.finish();
};
