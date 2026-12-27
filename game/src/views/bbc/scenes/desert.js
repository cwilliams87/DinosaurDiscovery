import {ctx,COL,cls,box,t,tc,lines,clr,sleep,beep,good} from '../engine.js';
import {space,pick,useItem,SCENES} from '../ui.js';
import {G,PAR,has,see,reveal} from '../../../core/state.js';
import {desertLayout} from '../../../core/puzzles.js';
// ---- DESERT (compass; dead-reckoning to the tombstone) ----
SCENES.desert=async function(){
  see('desert');reveal(14,16,23);
  cls('k');lines(2,7,'The track leads through mountains\nto the edge of a desert.','g');
  t(2,12,'You may either','g');t(6,14,'Try to go through the desert, or','g');t(6,15,'Go back along the track.','g');t(2,18,'Which?','g');
  if(await pick(10,18,{T:'Try to go through the desert.',G:'Go back along the track.'},'g')==='G')return;
  if(!G.T){cls('k');lines(2,5,"You can't cross the desert safely\nwithout a compass.\n\nYou will have to leave.",'g');await space(24);return}
  cls('k');let i=await useItem('');
  while(i!==0){cls('k');t(2,4,"That won't help!",'g');if(!has(1)){lines(2,7,"You can't cross the desert safely\nwithout a compass.\n\nYou will have to turn back.",'g');await space(24);return}
    lines(2,11,'You need something to help you\nfind out which direction is which.','g');await space(24);cls('k');i=await useItem('')}
  cls('k');lines(2,3,'Yes - the compass will help.\n\nThe desert is surrounded by high\nmountains which you can\'t climb.\nThe mountains are shown in red.\n\nThree tracks lead from the desert.\nYou have just entered the desert\non one of them.  To leave the\ndesert, you must go to the start\nof one of these tracks.','g');await space(28);
  const WD=40,HT=24,CS=16,TR=[[2,3,1],[2,12,20],[2,20,24]];
  const{tx,ty,block}=desertLayout(G.R);
  let [px,py,]=G.P===1?TR[0]:G.P===20?TR[1]:TR[2];
  const trail=[[px,py]];let near=false;
  const draw=()=>{near=Math.hypot(tx-px,ty-py)<3;cls('k');
    for(let y=0;y<HT;y++)for(let x=0;x<WD;x++)box(x*CS,y*CS,CS,CS,block(x,y)?'r':(near?'c':'y'));
    TR.forEach(([x,y])=>{box(0,y*CS,3*CS,CS,'k');box(0,y*CS+6,3*CS,3,'g')});
    ctx.strokeStyle=COL.g;ctx.lineWidth=2;ctx.beginPath();trail.forEach(([x,y],i)=>{i?ctx.lineTo(x*CS+8,y*CS+8):ctx.moveTo(x*CS+8,y*CS+8)});ctx.stroke();
    ctx.fillStyle=COL.k;ctx.fillRect(px*CS+3,py*CS+3,10,10);
    if(near){ctx.fillStyle=COL.r;ctx.fillRect(tx*CS+4,ty*CS+3,8,10)}
    t(30,0,'N','k','y');t(28,1,'W   E','k','y');t(30,2,'S','k','y');t(18,22,'Scale 0  3  6  9 km','k','y')};
  draw();
  for(;;){
    clr(24,31,'k');t(1,25,'In which direction do you want to go?','w');t(1,26,'North,  South,  East  or  West?','w');t(1,27,'Which?','w');
    const dk=await pick(8,27,{N:'North',S:'South',E:'East',W:'West'},'w');
    clr(25,31,'k');t(1,25,'How far (in km) do you want to go?','w');t(1,26,'Type a number from 1 to 9.','w');t(1,27,'How far?','w');
    const dd=await pick(10,27,Object.fromEntries('123456789'.split('').map(c=>[c,c])),'w'),dist=+dd,[dx,dy]={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]}[dk];
    for(let s=0;s<dist;s++){
      const nx=px+dx,ny=py+dy;
      if(block(nx,ny)){beep(90,200);clr(24,31,'k');tc(26,"You can't climb the mountain!",'w');draw();await space(29);break}
      px=nx;py=ny;trail.push([px,py]);draw();await sleep(90);beep(300,20);
      if(px===tx&&py===ty){good();clr(24,31,'k');t(1,25,'You are at the tombstone.  It has the','w');t(1,26,'letters '+PAR.code.join(' ')+' written on it.','w');await space(29);break}
      const tk=TR.find(([x,y])=>px<=x&&py===y&&trail.length>1);
      if(tk&&!(trail.length===2&&false)){clr(24,31,'k');t(1,25,'You are at a track.  Do you want to','w');t(1,26,'leave the desert?  Yes or No.','w');t(1,27,'Which?','w');
        if(await pick(8,27,{Y:'Yes',N:'No'},'w')==='Y'){cls('k');tc(10,'You walk along the track, and out','w');tc(12,'of the desert.','w');await space(24);if(tk[2]===1)reveal(13);if(tk[2]===24)reveal(25,30);G.P=tk[2];return}break}
    }
    draw();
  }
};
