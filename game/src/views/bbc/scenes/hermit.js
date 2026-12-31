import {cls,box,t,tc,lines,clr,good} from '../engine.js';
import {space,pick,SCENES} from '../ui.js';
import {G,has,see} from '../../../core/state.js';
import {hermitStatus,hermitTrade} from '../../../core/actions.js';
import {HERMIT_PAGES} from '../../../data/text.js';
// ---- HERMIT ----
SCENES.hermit=async function(){
  see('hermit');
  const more=async()=>{clr(28,31,'g');t(2,29,'Do you want to go on listening?','k','g');t(2,30,'Yes or No.  Which?','k','g');const k=await pick(22,30,{Y:'Yes',N:'No'},'k');return k==='Y'};
  const page=(s)=>{cls('k');box(0,0,640,112,'g');tc(2,'You are talking to the hermit.','y','g');lines(1,8,s,'w')};
  cls('k');box(0,0,640,112,'g');tc(4,'As you walk along the track,','y','g');tc(6,'you meet a hermit.','y','g');
  t(3,10,'Do you want to','w');t(5,12,'Talk to the hermit, or','w');t(5,13,'Return to the junction.','w');t(3,15,'Which?','w');
  const k=await pick(10,15,{T:'Talk to the hermit.',R:'Return to the junction.'},'w');
  if(k==='R'){return}
  const pages=HERMIT_PAGES;
  for(const p of pages){page(p);if(!await more())return}
  cls('k');box(0,0,640,112,'g');tc(2,'You are talking to the hermit.','y','g');let y=8;
  const end=async()=>{lines(1,y+2,"The hermit says he is tired, and\nhe asks you to leave.",'w');await space(28)};
  const hs=hermitStatus();
  if(hs==='gone'){lines(1,y,"Unfortunately the hermit has not\ngot the keys any more.",'w');await end();return}
  if(hs==='nogoods'){lines(1,y,"The hermit will give you the keys,\nbut he wants an axe or some rope in\nreturn.\n\nUnfortunately you do not have rope\nor an axe.",'w');y=16;await end();return}
  lines(1,y,"The hermit will give you the keys,\nbut he wants an axe or some rope in\nreturn, if you have either of these.\n\nDo you want to give him",'w');
  const o={N:'Nothing'};let yy=y+6;if(G.T&4){t(5,yy++,'Rope','w');o.R='Rope'}if(G.T&32){t(5,yy++,'Axe','w');o.A='Axe'}t(5,yy++,'or   Nothing.','w');t(1,yy+1,'Which?','w');
  const a=await pick(9,yy+1,o,'w');cls('k');
  if(a==='N'){tc(8,'The hermit keeps the keys.','w')}
  else{hermitTrade(a);tc(8,'The hermit accepts your gift,','w');tc(10,'and he gives you the keys.','w');good()}
  y=10;await end();
};
