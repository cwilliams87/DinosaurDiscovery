import {ctx,COL,cls,box,t,tc,lines,beep,good,held,loop} from '../engine.js';
import {space,pick,cursor,useItem,SCENES} from '../ui.js';
import {G,has,see,reveal} from '../../../core/state.js';
import {makeTunnel} from '../../../core/puzzles.js';
// ---- TUNNEL (torch; steer with arrows, two at once for diagonals) ----
SCENES.tunnel=async function(){
  see('tunnel');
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
  // generate passage (TUNNEL.bas 380-490), logical 1280x1024 y-up
  const{col,rng}=makeTunnel();
  const fromLeft=G.P===1;let x=fromLeft?16:1264;let[c0,d0]=rng(x);let y=(c0+d0)/2;
  let bumps=0,time=0,msg='';const px=(X)=>X/2,py=(Y)=>(1024-Y)/2;
  await loop(dt=>{
    time+=dt;let nx=x,ny=y;const v=200*dt;
    if(held.has('UP'))ny+=v;else if(held.has('DOWN'))ny-=v;if(held.has('LEFT'))nx-=v;else if(held.has('RIGHT'))nx+=v;
    if(nx!==x||ny!==y){const[c,d]=rng(nx);if(ny>=c&&ny<=d&&nx>=8&&nx<=1272){x=nx;y=ny}else{bumps++;beep(100,40);held.clear()}}
    // draw
    box(0,0,640,512,'m');ctx.fillStyle=COL.k;ctx.beginPath();col.forEach((p,i)=>{i?ctx.lineTo(px(p.x),py(p.d)):ctx.moveTo(px(p.x),py(p.d))});for(let i=col.length-1;i>=0;i--)ctx.lineTo(px(col[i].x),py(col[i].c));ctx.fill();
    t(0,25,'\u25C0 To the shed','y');t(25,25,'To the mine \u25B6','y');tc(27,'Use the arrow keys to get through.','y');tc(28,'(Hold down two at once, if you like).','y');
    t(0,30,`Time taken:${Math.floor(time)}`,'y');t(21,30,`Number of bumps:${bumps}`,'y');
    ctx.strokeStyle=COL.y;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(px(x)-6,py(y)-6);ctx.lineTo(px(x)+6,py(y)+6);ctx.moveTo(px(x)+6,py(y)-6);ctx.lineTo(px(x)-6,py(y)+6);ctx.stroke();
    if(fromLeft?x>1245:x<30)return true});
  good();tc(26,'You have reached the end of the tunnel.','w','k');await space(30);
  G.P=fromLeft?11:1;reveal(1,11,12);
};
