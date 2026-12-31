import {ctx,COL,FG,cls,box,t,tc,lines,clr,key} from '../engine.js';
import {space,SCENES} from '../ui.js';
import {G,PAR,see} from '../../../core/state.js';
import {museumBooks} from '../../../data/text.js';
import {drawMap} from '../map.js';
// ---- MUSEUM ----
SCENES.museum=async function(){
  see('museum');
  const book=['Sea Charts','Incubators','Hatching Eggs','Geology','Explorers','Dinosaurs','Crystallography','Atlas'];
  const H=PAR.H===60?'one hour':'half an hour';let sel=0;
  const read=async(txt,fg='g')=>{cls('k');box(8,8,624,496,'k');ctx.strokeStyle=COL.w;ctx.lineWidth=3;ctx.strokeRect(6,6,628,500);lines(2,2,txt,fg);await space(29)};
  for(;;){
    cls('k');box(0,0,640,200,'k');box(30,30,200,150,'r');tc(2,'',FG);t(5,3,'MUSEUM','y','r');
    box(50,70,100,70,'w');t(5,5,' JULY ','r','w');t(7,7,String(PAR.day),'r','w');
    t(18,2,'In the museum there is a library.','g');lines(18,3,'The librarian shows you a catalogue\nof useful books.','g');
    lines(2,13,'Use the arrow keys to choose\na book to read, or to leave the museum.\nPress RETURN when you have chosen.','c');
    book.concat(['Point here to leave.']).forEach((b,i)=>t(14,19+i,(i===sel?'\u25B6 ':'  ')+b,i===sel?'w':'y'));
    const k=await key();if(k==='UP')sel=(sel+8)%9;else if(k==='DOWN')sel=(sel+1)%9;else if(k==='ENTER'){
      if(sel===8)return;
      const T=museumBooks(PAR,H);
      if(sel===7){G.reg='all';cls('k');drawMap(0);clr(25,31,'r');tc(26,'Here is a complete map','y','r');tc(27,'of the local area.','y','r');tc(30,'Press the SPACE BAR to continue.','y','r');while(await key()!=='SPACE');}
      else await read(T[sel]);
    }
  }
};
