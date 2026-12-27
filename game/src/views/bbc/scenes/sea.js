import {ctx,COL,cls,box,t,tc,lines,clr,sleep,beep,good,key} from '../engine.js';
import {space,pick,useItem,gameOver,SCENES} from '../ui.js';
import {G,PAR,has,see} from '../../../core/state.js';
import {tideState,fmtTime} from '../../../core/rules.js';
import {SEAGRID} from '../../../data/sea.js';
// ---- SEA (choose departure time, then SEA2 crossing) ----
SCENES.sea=async function(){
  see('sea');cls('k');tc(2,'T H E   S E A   V O Y A G E','g');box(40,38,560,3,'g');
  lines(0,6,'You are on the beach.\n\nThere is a boat on the beach that\nyou can use to sail to the island.','g');
  t(0,13,'Do you want to','g');t(4,15,'Try to sail to the island,','g');t(0,17,'or  Return to the wreck.','g');t(0,19,'Which?','g');
  if(await pick(8,19,{T:'Try to sail to the island.',R:'Return to the wreck.'},'g')==='R'){cls('k');lines(5,7,'You leave the rowing boat,\nand walk back to the wreck.','g');await space(24);return}
  cls('k');lines(0,3,'You need to decide what time\nto start your journey.','g');
  let B,watch=false;
  if(G.T){t(0,7,'How are you going to tell the time?','g');const i=await useItem('');watch=i===4;if(!watch){cls('k');t(0,3,"That won't help you tell the time.",'g')}}
  if(watch){
    cls('k');lines(0,1,'With your watch, you can tell the time\nexactly.  Use the arrow keys to\nchoose the time when you want to\nstart, and press the SPACE BAR when\nyou have finished.','g');
    for(;;){B=13*60;let hours=true;
      for(;;){box(40,200,560,100,'k');t(5,8,'Altering        Altering','g');t(6,9,'HOURS          MINUTES','g');t(hours?8:24,10,'^','w');t(2,13,'Starting time is','g');t(19,13,fmtTime(B).padEnd(12),'w');
        const k=await key();if(k==='LEFT')hours=true;else if(k==='RIGHT')hours=false;else if(k==='UP')B=(B+(hours?60:1)+1440)%1440;else if(k==='DOWN')B=(B-(hours?60:1)+1440)%1440;else if(k==='SPACE')break}
      if(B<5*60||B>19*60){cls('k');tc(3,"It's too dark then!  Choose again.",'y');await space(8);cls('k');lines(0,1,'With your watch, you can tell the time\nexactly.  Use the arrow keys to\nchoose the time when you want to\nstart, and press the SPACE BAR when\nyou have finished.','g');continue}break}
  }else{
    cls('k');lines(0,2,"You will have to do the best you\ncan without a watch.\n\nDo you want to leave in the",'g');
    lines(4,8,'Early morning\n\nMorning\n\nAfternoon\n\nor  Late afternoon','g');t(0,18,'Which?','g');
    const k=await pick(8,18,{E:'Early morning.',M:'Morning.',A:'Afternoon.',L:'Late afternoon.'},'g');B=({E:8,M:11,A:14,L:17})[k]*60}
  const E=tideState(PAR.day,B,PAR.H,has(128));
  cls('k');tc(2,'T H E   S E A   V O Y A G E','g');
  if(has(128))lines(0,6,'Fortunately you have a sea chart for\nStegosaurus Straits. It shows where\nthere are dangerous rocks just below\nthe surface, and where the strong\ncurrents are.','g'),lines(0,13,'But the chart is no use except at about\nhigh tide.  If you leave at the wrong\ntime, you won\'t know where the\ndangers are, even with the chart.','y');
  else lines(0,6,'As you do not have a sea chart for\nStegosaurus Straits, you cannot tell\nwhere there are dangerous rocks hidden\njust below the water, or where the\nstrong currents are.\n\nSo your journey will be very difficult.','g');
  await space(28);
  cls('k');lines(0,2,'Use the arrow keys to move your\nboat to the island, avoiding the rocks.\n\nThere are a lot of currents; you will\nprobably get caught in some.','y');
  t(0,10,'Your boat looks like this:','g');t(30,10,'<>','w');t(0,12,'Visible rocks are shown like this:','g');t(36,12,'\u25B2','r');
  if(has(128)){t(0,15,'If the tide is high, your chart shows','y');t(0,16,'dangerous submerged rocks:','y');t(34,16,'\u25BC','r');t(0,18,'and currents:','y');t(34,18,'\u2192','w');t(0,20,'But your chart is useless if the','y');t(0,21,'tide is not high.','y')}
  else lines(0,15,"Without a sea chart, you can't tell\nwhere the currents are, nor where\nthere are dangerous rocks just below\nthe water.",'y');
  await space(28);
  return await crossing(E,G.P===29?16:0);
};
const ARROW={16:'\u2196',32:'\u2190',64:'\u2193',128:'\u2199',144:'\u2197',192:'\u2192'};
async function crossing(E,start){
  const grid=SEAGRID,cell=(x,y)=>(x<1||x>19||y<1||y>11)?1:grid[(x-1)+19*(y-1)];
  let X=18,Y=4,turned=false;
  const draw=(msg)=>{cls('k');tc(0,'The Sea Crossing','y');
    for(let y=1;y<=11;y++)for(let x=1;x<=19;x++){const v=cell(x,y),px=16+(x-1)*32,py=48+(y-1)*32;
      box(px,py,32,32,v===1?'r':'b');if(v===1)continue;ctx.fillStyle=COL.r;
      const show=(E<3);
      if(v===2||(v===4&&E>7))t(px/16,py/16+1,' \u25B2','r','b');
      else if(v===4&&show)t(px/16,py/16+1,' \u25BC','r','b');
      else if(v>15&&v<200&&show)t(px/16,py/16+1,' '+ARROW[v]||'','w','b');
      else if(v===240)t(px/16,py/16+1,' ','w','b')}
    t(17,2,'M A I N L A N D','y','r');t(1,24,'I S L A N D','y','r');t(37,5,'B','y','r');t(37,7,'A','y','r');t(37,9,'Y','y','r');
    t(Math.floor((16+(X-1)*32)/16),Math.floor((48+(Y-1)*32)/16)+1,'<>','w','b');
    clr(26,31,'k');tc(27,E<3?'Currents and dangerous submerged rocks':'There are unknown strong currents and',E<3?'y':'y');tc(28,E<3?'are shown on the map.':'dangerous rocks hidden below the water.','y');
    if(msg)tc(30,msg,'w')};
  const wreck=async(sub)=>{beep(60,500);cls('k');for(let i=0;i<14;i++){box(0,0,640,512,i%2?'r':'k');await sleep(70)}
    cls('b');tc(6,'You have hit a'+(sub?' submerged':'')+' rock!','w','b');
    lines(1,10,E<3||has(128)?" Your boat is wrecked!  That is the end\n of your adventure.  Remember that, to\n cross safely to the island, you must\n have a sea chart.  You must also find\n out exactly when to leave.  You can\n find this information at the museum.":" Your boat is wrecked!  That is the end\n of your adventure.  Remember to gather\n all the information that you need, as\n well as an egg and some crystals,\n before you cross to the island.",'w');
    await space(28);await gameOver();return 'END'};
  for(;;){
    draw('Press an arrow key.');
    const k=await key(),d={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]}[k];if(!d)continue;
    let nx=X+d[0],ny=Y+d[1];if(cell(nx,ny)===1)continue;X=nx;Y=ny;beep(300,20);
    let guard=0;
    for(;;){ // resolve the cell we are in (SEA2.bas PROCGET 600-760)
      let w=cell(X,Y);if(w===0)break;draw();
      if(w===2||(w===4&&E>7))return await wreck(false);
      if(w===4&&E<7)return await wreck(true);
      if(w===10&&E>7)w=128;
      if(w===240&&E<8){draw();clr(26,31,'k');tc(27,'You have landed safely on the island.','y');good();await space(30);G.P=29;return;}
      if(E>30||w===240||w<=15&&w!==128)break;
      if(w>15){clr(26,31,'k');tc(27,'You are caught in a strong current.','w');beep(150,150);await sleep(500)}
      if(E>4&&w!==16)w=128;if(E>4&&w===16&&Math.random()<.5)w=32;
      const m={16:[-1,-1],32:[-1,0],64:[0,1],128:[-1,1],144:[1,-1],192:[1,0]}[w];if(!m)break;
      const ox=X,oy=Y;X+=m[0];Y+=m[1];if(cell(X,Y)===1){X=ox;Y=oy;break}if(++guard>40)break}
    if(Y===11&&(E===2||E===4)&&!turned){turned=true;E=16;draw('The tide has turned - now it is falling.');await sleep(900)}
  }
}
