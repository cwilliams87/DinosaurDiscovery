import {ctx,COL,cls,box,t,tc,lines,sleep,beep,good,key,dino} from '../engine.js';
import {space,pick,gameOver,SCENES} from '../ui.js';
import {G,PAR,has,see} from '../../../core/state.js';
import {labOutcome} from '../../../core/rules.js';
import {COLNAME} from '../../../data/items.js';
// ---- ISLAND LAB ----
SCENES.island=async function(){
  see('island');cls('k');
  lines(0,3,'You leave the boat on the beach.\n\nYou walk up to the laboratory.\n\nThere is a combination lock on the door.\n\nDo you want to','y');
  let A='Try to open the door';
  for(;;){
    t(5,13,A+', or','y');t(5,15,'Return to the boat.','y');t(0,17,'Which?','y');
    const k=await pick(8,17,{T:A+'.',R:'Return to the boat.'});
    if(k==='R'){cls('k');lines(4,4,'You return to the beach.\nYou get back into the boat\nand sail back to the mainland.','y');await space(24);G.P=24;return}
    // combination lock
    cls('k');lines(4,3,'Use the arrow keys to\nget the correct letters.\n\nWhen you have finished,\npress the SPACE BAR.','y');
    const L=[1,1,1];let p=0;
    for(;;){for(let i=0;i<3;i++){box(120+i*60,200,48,60,'r');ctx.fillStyle=COL.y;ctx.fillText(String.fromCharCode(64+L[i]),144+i*60,230);if(i===p){ctx.strokeStyle=COL.w;ctx.lineWidth=3;ctx.strokeRect(118+i*60,198,52,64)}}
      const q=await key();if(q==='RIGHT'&&p<2)p++;else if(q==='LEFT'&&p>0)p--;else if(q==='UP')L[p]=1+L[p]%26;else if(q==='DOWN')L[p]=(L[p]+24)%26+1;else if(q==='SPACE')break;if(q.startsWith('U')||q.startsWith('D'))beep(300,20)}
    if(L.map(n=>String.fromCharCode(64+n)).join('')===PAR.code.join(''))break;
    cls('k');lines(0,4,'You push the door, but it does not open.\n\nYou have not got the right combination.\n\nDo you want to','y');A='Try the door again';
  }
  cls('k');lines(0,2,'You push the door.\n\nIt opens!','y');good();await sleep(900);
  cls('c');box(0,0,640,512,'k');ctx.strokeStyle=COL.g;ctx.lineWidth=3;ctx.strokeRect(300,20,320,470);
  lines(1,3,'Inside there is the\nmachine for hatching\nthe dinosaur egg.','y');t(24,2,'INCUBATOR','w');t(23,6,'TEMPERATURE','w');t(25,7,'CONTROL','w');t(30,13,'EGG','w');await space(24);
  let I=0,temp=40;
  for(;;){
    cls('k');tc(2,'Do you want to','y');
    const items=[['A','Alter the temperature'],['I','Insert the crystals'],['P','Put the egg in'],['S','Switch on'],['R','Return to the boat']];
    items.forEach(([k,n],i)=>t(4,5+i*2,n+(i<4?',':'.'),'y'));t(0,17,'Which?','y');
    const k=await pick(8,17,Object.fromEntries(items));
    if(k==='R'){cls('k');lines(4,4,'You return to the beach.\nYou get back into the boat\nand sail back to the mainland.','y');await space(24);G.P=24;return}
    cls('k');
    if(k==='P'&&!(G.T&14336)){tc(8,'You do not have an egg!','y');await space(24);continue}
    if(k==='I'&&!(G.T&1792)){tc(8,'You do not have any crystals!','y');await space(24);continue}
    if((k==='P'&&(I&4))||(k==='I'&&(I&1))){tc(8,'You have already done that!','y');await space(24);continue}
    if(k==='P'){I+=4;tc(6,'You put the egg into the machine.','y');const c=G.T&2048?1:G.T&4096?2:3;tc(10,COLNAME[c].toUpperCase(),'w');if(c===PAR.egg)I+=8;await space(24)}
    else if(k==='I'){I+=1;tc(6,'You put the crystals into the machine.','y');const c=G.T&256?1:G.T&512?2:3;tc(10,COLNAME[c].toUpperCase(),'w');if(c===PAR.crystal)I+=2;await space(24)}
    else if(k==='A'){
      lines(6,6,'Use the arrow keys\nto select the right\ntemperature.\n\nPress the SPACE BAR\nwhen you have finished.','y');
      for(;;){box(300,200,100,50,'k');t(24,13,String(temp).padStart(2),'w');const q=await key();if(q==='DOWN'&&temp>0)temp--;else if(q==='UP'&&temp<99)temp++;else if(q==='SPACE')break}
      I=(I&15)|(temp===PAR.temp?16:0)}
    else{
      cls('k');tc(8,'The machine starts...','y');tc(12,'ON','g');for(let i=0;i<8;i++){box(100+i*50,300,40,40,i%2?'r':'y');beep(200+i*40,60);await sleep(250)}
      cls('k');tc(8,'Please wait  to find out','y');tc(10,'what happened!','y');await sleep(1200);
      const o=labOutcome(I);cls('k');
      if(o==='win'){tc(6,'Well done.  You have hatched a dinosaur.','y');dino(200,150,1.6,'g');tc(18,'T H E    E N D !','w');for(let n=0;n<4;n++){good();await sleep(300)}await space(28,'Press the SPACE BAR.');return 'END'}
      const msg={noegg:"You did not put an egg into the\nincubator, so it exploded!",nocrystals:"The incubator exploded because you\ndidn't put any crystals into it!",wrongcrystals:"The crystals you used were the wrong\ncolour, so the incubator exploded!",hardboiled:"The temperature setting wasn't\nright, so all you have is a\nhard boiled egg!",parrot:"The egg you took was\nthe wrong colour.\nIt has hatched into a parrot!"}[o];
      lines(2,6,msg,o==='hardboiled'||o==='parrot'?'y':'r');if(o.length>8||['noegg','nocrystals','wrongcrystals'].includes(o)){for(let i=0;i<10;i++){beep(60+i*20,80)}}
      if(o==='hardboiled'||o==='parrot')tc(14,'Bad luck!  See if you can get','y'),tc(16,'everything right next time you play!','y');
      else tc(14,'That is the end of your adventure!','y');
      await space(28);await gameOver();return 'END'}
  }
};
