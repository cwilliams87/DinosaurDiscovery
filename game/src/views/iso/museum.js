import {G,PAR,see} from '../../core/state.js';
import {museumBooks} from '../../data/text.js';
import {proj,slab,poly} from './proj.js';
import {explorer} from './art.js';
import {drawRoom,shelf} from './room.js';
import {W,H,iso,gfx,txt,zone,panel,next,post,reset,bar,dismiss,MONO,scope} from './scene.js';
import {renderMap} from '../bbc/map.js';
import {chart,CHART} from './map.js';

const OX=228,OY=215;
const BOOKS=['Sea Charts','Incubators','Hatching Eggs','Geology','Explorers','Dinosaurs','Crystallography','Atlas'];
const SPINE=[0x2f6fa8,0xb04a3a,0x4a9a62,0x8a6a3a,0x7a4a9a,0x3a9a9a,0xa8883a,0x5a5a6a];
// where book i stands: four on the y=0 wall shelf, four on the x=0 wall shelf
const POS=[[1.0,.2],[2.1,.2],[3.2,.2],[4.3,.2],[.2,1.5],[.2,2.8],[.2,4.1],[.2,5.4]];
const LIST=[930,150];

function bookPanel(title,text){
  const close=scope(),D=9000,lines=text.split('\n').length,h=Math.min(560,130+lines*29);
  const v=gfx(D);v.fillStyle(0,.55);v.fillRect(0,0,W,H);
  const p=gfx(D+1);panel(p,W/2-330,(H-64-h)/2,660,h,{fill:0xf2e8cf,stroke:0x7a5a2a});
  p.lineStyle(2,0x7a5a2a,.5);p.lineBetween(W/2,(H-64-h)/2+60,W/2,(H-64-h)/2+h-24);
  txt(W/2,(H-64-h)/2+18,title,{fontSize:'28px',color:'#5a3a14',fontStyle:'bold',depth:D+2}).setOrigin(.5,0);
  txt(W/2-290,(H-64-h)/2+70,text,{fontFamily:MONO,fontSize:'21px',color:'#2b2113',lineSpacing:5,depth:D+2});
  txt(W/2,(H-64-h)/2+h-26,'Press SPACE or click to close the book',{fontSize:'16px',color:'#6a5a3a',depth:D+2}).setOrigin(.5);
  return dismiss().finally(close)}

async function atlas(){
  G.reg='all';renderMap(chart,CHART);
  const close=scope(),D=9000,key='atlas';
  if(!iso.scene.textures.exists(key))iso.scene.textures.createCanvas(key,640,400);
  const t=iso.scene.textures.get(key),c=t.getContext();c.imageSmoothingEnabled=false;c.drawImage(chart,0,0,640,400);t.refresh();
  const v=gfx(D);v.fillStyle(0,.55);v.fillRect(0,0,W,H);
  const p=gfx(D+1);panel(p,W/2-350,40,700,560,{});
  iso.objs.push(iso.scene.add.image(W/2,40+30+200,key).setDepth(D+2));
  txt(W/2,40+450,'Here is a complete map of the local area.',{fontSize:'24px',color:'#f3d77a',depth:D+2}).setOrigin(.5,0);
  txt(W/2,40+500,'Press SPACE or click to close',{fontSize:'16px',color:'#9fb08e',depth:D+2}).setOrigin(.5,0);
  try{await dismiss()}finally{close()}
}

export async function museum(){
  see('museum');
  const hr=PAR.H===60?'one hour':'half an hour';let sel=0;
  for(;;){
    reset();
    const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
    drawRoom(OX,OY,{floor:[0xc9c2b0,0xb9b2a0],wall:[0x6a6f8f,0x585d7c],kind:'stone'});
    shelf(OX,OY,.5,.05,5.0,.7);shelf(OX,OY,.05,.9,.7,6.2);
    const label=txt(0,0,'',{fontSize:'18px',backgroundColor:'#000000bb',padding:{x:8,y:4},depth:8500}).setVisible(false);
    BOOKS.forEach((n,i)=>{const[x,y]=POS[i],lift=i===sel?10:0,g=gfx(30+x+y,OX,OY);
      slab(g,x,y,.5,.5,38,SPINE[i],40+lift);                     // book standing on the board (z=40)
      const p=proj(x+.25,y+.25,40+38+lift),b=OX+p.x,by=OY+p.y;
      if(i===sel){g.lineStyle(3,0xffe066);g.strokePoints([proj(x,y,40+lift),proj(x+.5,y,40+lift),proj(x+.5,y+.5,40+lift),proj(x,y+.5,40+lift)],true)}
      zone(b,by+14,50,70,()=>post({book:i}),()=>label.setText(n).setPosition(b-30,by-40).setVisible(true),()=>label.setVisible(false))});
    // wall calendar (the date matters: it fixes the tide table you need at sea)
    const cal=gfx(-800,OX,OY);poly(cal,[proj(0,5.5,50),proj(0,6.9,50),proj(0,6.9,108),proj(0,5.5,108)],0xf6f6f0);
    poly(cal,[proj(0,5.5,92),proj(0,6.9,92),proj(0,6.9,108),proj(0,5.5,108)],0xc23a2e);
    const cp=proj(0,6.2,72),hp=proj(0,6.2,100);
    txt(OX+hp.x,OY+hp.y,'JULY',{fontSize:'13px',color:'#fff',fontStyle:'bold',depth:-790}).setOrigin(.5);
    txt(OX+cp.x,OY+cp.y,String(PAR.day),{fontSize:'26px',color:'#b02a20',fontStyle:'bold',depth:-790}).setOrigin(.5);
    const lib=gfx(400,OX+proj(6.3,3.2).x,OY+proj(6.3,3.2).y);explorer(lib,{coat:0x6a4a8c,hat:false,glasses:true});
    const desk=gfx(6.3+3.2+3,OX,OY);slab(desk,5.5,3.3,1.6,.9,38,0x7a5430,0,'plank');
    txt(30,24,'You are in the museum.',{fontSize:'30px',color:'#f3d77a'});
    txt(30,66,'The librarian shows you a catalogue of useful books.',{fontSize:'19px',color:'#c9d6b8'});
    // catalogue list
    const lg=gfx(7500);panel(lg,LIST[0]-30,LIST[1]-70,350,500);
    txt(LIST[0],LIST[1]-52,'Choose a book to read',{fontSize:'21px',color:'#f3d77a'});
    [...BOOKS,'Leave the museum'].forEach((n,i)=>{const y=LIST[1]+i*44;
      if(i===sel){lg.fillStyle(0x3b5a86);lg.fillRoundedRect(LIST[0]-12,y-6,310,38,8)}
      txt(LIST[0],y,(i===sel?'\u25B6 ':'   ')+n,{fontSize:'21px',color:i===sel?'#ffffff':'#d9e6c8'});
      zone(LIST[0]+143,y+13,310,38,()=>post({book:i}))});
    const dp=proj(6.65,0,45);zone(OX+dp.x,OY+dp.y,90,130,()=>post({book:8}));
    bar('Click a book \u2014 or use \u2191 \u2193 and ENTER \u2014 to read it.  Click the door to leave.');
    const ev=await next();let pick=ev.book;
    if(pick==null){
      if(ev.k==='UP')sel=(sel+8)%9;else if(ev.k==='DOWN')sel=(sel+1)%9;else if(ev.k==='ENTER')pick=sel;
      else if(ev.k==='L')pick=8;
      if(pick==null)continue}
    sel=pick;
    if(pick===8)return;
    if(pick===7)await atlas();else await bookPanel(BOOKS[pick],museumBooks(PAR,hr)[pick]);
  }
}
