import {G,see} from '../../core/state.js';
import {session} from '../../core/session.js';
import {createLab,LAB_ERR,stepLetter,codeOk} from '../../core/lab.js';
import {LAB_MSG} from '../../data/text.js';
import {COLNAME} from '../../data/items.js';
import {good,beep,sleep} from '../bbc/engine.js';
import {tile,slab,proj,poly,setGrid} from './proj.js';
import {sprite} from './sprites.js';
import {explorer,building,palm,rowboat,babyDino} from './art.js';
import {drawRoom} from './room.js';
import {W,H,iso,gfx,txt,zone,panel,next,post,reset,ask,gameOver,reflow,tween,scope} from './scene.js';

const IOX=238,IOY=215,OX=150,OY=130,N=8,COLS={1:0xf0e050,2:0x58c85a,3:0x9a5ad8};
const bg=()=>{const b=gfx(-2000);b.fillStyle(0x14231b);b.fillRect(0,0,W,H)};

function outside(){
  reset();setGrid(64);bg();const g=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(g,x,y,y>5.5||x<.5?((x+y)%2?0x3a79b8:0x3470ae):((x+y)%2?0xe6d59a:0xdac98c),0x8a7a4a);
  for(const[x,y]of[[.8,.6],[6.6,.8],[7.2,3.2],[.6,3.6],[6.8,5.2]]){const p=gfx(x+y+1,OX,OY);palm(p,x+.5,y+.5)}
  const lab=gfx(3+.8+3+2.4,OX,OY);building(lab,'lab',3,.8,3,2.4);
  const door=proj(4.5,3.2,0),kp=gfx(20,OX+door.x+40,OY+door.y-40);kp.setScale(4/3);sprite(kp,'keypad',0,14);
  zone(OX+door.x,OY+door.y-26,92,92,()=>post({opt:'T'}));
  const bp=proj(1.4,6.3),boat=gfx(25,OX+bp.x,OY+bp.y);rowboat(boat);zone(OX+bp.x,OY+bp.y,170,66,()=>post({opt:'R'}));
  const p=proj(3.4,4.8),pl=gfx(30,OX+p.x,OY+p.y);explorer(pl);
  txt(30,24,'The laboratory island',{fontSize:'30px',color:'#f3d77a'});
}
// Three letter wheels; click or use the arrow keys, SPACE to try the door. Returns the letters as numbers 1..26.
async function lockPanel(){
  const close=scope(),D=9000,x=W-474,y=130,w=450,L=[1,1,1];let p=0;
  panel(gfx(D),x,y,w,400);
  txt(x+28,y+22,'Combination lock',{fontSize:'26px',color:'#f3d77a',depth:D+2});
  txt(x+28,y+66,'Use the arrow keys (or click the arrows) to get the correct letters. When you have finished, press SPACE.',{fontSize:'18px',wordWrap:{width:w-56},depth:D+2});
  const wg=gfx(D+1),letters=[0,1,2].map(i=>txt(x+90+i*135,y+205,'A',{fontSize:'64px',fontStyle:'bold',color:'#ffffff',depth:D+3}).setOrigin(.5));
  [0,1,2].forEach(i=>{const cx=x+90+i*135;
    txt(cx,y+140,'\u25B2',{fontSize:'30px',color:'#f3d77a',depth:D+3}).setOrigin(.5);zone(cx,y+140,70,40,()=>post({step:[i,'UP']}));
    txt(cx,y+270,'\u25BC',{fontSize:'30px',color:'#f3d77a',depth:D+3}).setOrigin(.5);zone(cx,y+270,70,40,()=>post({step:[i,'DOWN']}));
    zone(cx,y+205,90,90,()=>post({wheel:i}))});
  const bx=x+28,by=y+322;wg.fillStyle(0x2f7a55);wg.fillRoundedRect(bx,by,w-56,50,10);
  txt(bx+(w-56)/2,by+25,'Try the door',{fontSize:'22px',depth:D+3}).setOrigin(.5);zone(bx+(w-56)/2,by+25,w-56,50,()=>post({done:1}));
  const draw=()=>{wg.clear();wg.fillStyle(0x2f7a55);wg.fillRoundedRect(bx,by,w-56,50,10);
    [0,1,2].forEach(i=>{const cx=x+90+i*135;sprite(wg,i===p?'lock-box-sel':'lock-box',cx,y+205,{px:3});letters[i].setText(String.fromCharCode(64+L[i]))})};
  draw();
  try{for(;;){const ev=await next();
    if(ev.step){p=ev.step[0];L[p]=stepLetter(L[p],ev.step[1]);beep(300,20)}
    else if(ev.wheel!=null)p=ev.wheel;
    else if(ev.k==='RIGHT'&&p<2)p++;else if(ev.k==='LEFT'&&p>0)p--;
    else if(ev.k==='UP'||ev.k==='DOWN'){L[p]=stepLetter(L[p],ev.k);beep(300,20)}
    else if(ev.k==='SPACE'||ev.done)return L;
    draw()}}
  finally{close()}
}
async function tempPanel(lab){
  const close=scope(),D=9000,x=W-474,y=170,w=450;let t=lab.temp;
  panel(gfx(D),x,y,w,340);
  txt(x+28,y+22,'Temperature control',{fontSize:'26px',color:'#f3d77a',depth:D+2});
  txt(x+28,y+66,'Use the arrow keys (or click) to select the right temperature. Press SPACE when you have finished.',{fontSize:'18px',wordWrap:{width:w-56},depth:D+2});
  const num=txt(x+w/2,y+190,'',{fontSize:'84px',fontStyle:'bold',color:'#7fe0c8',depth:D+3}).setOrigin(.5);
  txt(x+w/2,y+190-70,'\u25B2',{fontSize:'34px',color:'#f3d77a',depth:D+3}).setOrigin(.5);zone(x+w/2,y+120,120,50,()=>post({d:1}));
  txt(x+w/2,y+190+70,'\u25BC',{fontSize:'34px',color:'#f3d77a',depth:D+3}).setOrigin(.5);zone(x+w/2,y+260,120,50,()=>post({d:-1}));
  txt(x+w/2+90,y+190,'\u00B0C',{fontSize:'30px',depth:D+3}).setOrigin(.5);
  const done=gfx(D+1);done.fillStyle(0x2f7a55);done.fillRoundedRect(x+28,y+276,w-56,46,10);
  txt(x+w/2,y+299,'Done',{fontSize:'22px',depth:D+3}).setOrigin(.5);zone(x+w/2,y+299,w-56,46,()=>post({done:1}));
  try{for(;;){num.setText(String(t).padStart(2,' '));const ev=await next();
    if(ev.k==='UP'||ev.d===1){if(t<99)t++}else if(ev.k==='DOWN'||ev.d===-1){if(t>0)t--}
    else if(ev.k==='SPACE'||ev.done){lab.setTemp(t);return}}}
  finally{close()}
}
// The incubator room. st: {egg,cry} colours (1..3) once inserted, lit, caption.
function interior(lab,st){
  reset();bg();drawRoom(IOX,IOY,{floor:[0xdfe4e8,0xcfd6dc],wall:[0x9fb2c6,0x8aa0b7],win:false,kind:'stone'});
  const x=3,y=1.7,w=2,d=1.5,h=100,m=gfx(x+y+w+d,IOX,IOY);
  slab(m,x,y,w,d,h,0xe9eef3,0,'stone');
  const wn=proj(x+w/2,y+d,52);sprite(m,'lab-window',wn.x,wn.y);
  const ec=proj(x+w/2,y+d,26);sprite(m,'lab-pad',ec.x,ec.y);
  if(st.egg)sprite(m,'egg',ec.x,ec.y-6,{tint:COLS[st.egg]})
  const lamp=proj(x+w,y+d/2,74),sw=proj(x+w,y+d/2,40);
  sprite(m,st.lit?'lab-lamp-on':'lab-lamp-off',lamp.x,lamp.y);sprite(m,'lab-switch',sw.x,sw.y);
  const top=proj(x+w/2,y+d/2,h);sprite(m,'lab-top',top.x,top.y);
  const tray=gfx(5.8+4.4+1.8,IOX,IOY);slab(tray,5.8,4.4,.9,.9,38,0x7a5430,0,'plank');
  const tp=proj(6.25,4.85,38);if(st.cry)for(const[dx,dy]of[[-8,-2],[6,-6],[0,6]])sprite(tray,'crystal',tp.x+dx,tp.y+dy+8,{tint:COLS[st.cry]});
  const label=(p,s,dy=-52)=>{const t=txt(IOX+p.x,IOY+p.y+dy,s,{fontSize:'15px',color:'#26323f',depth:8000}).setOrigin(.5),n=Math.ceil((t.width+12)/3),c=gfx(7999,t.x,t.y);   // chip: caps + stretched middle, 3 px per art pixel
    const x0=-(n+6)*1.5,y0=-14;sprite(c,'chip-l',x0,y0,{px:3});for(let i=0;i<n;i++)sprite(c,'chip-m',x0+9+i*3,y0,{px:3});sprite(c,'chip-r',x0+9+n*3,y0,{px:3});return t};
  label(top,`TEMPERATURE ${lab.temp}\u00B0C`,-26);label(ec,'EGG',-74);label(tp,'CRYSTALS',40);label(sw,'SWITCH',30);
  const hot=(p,dy,key,wd=90,ht=70)=>zone(IOX+p.x,IOY+p.y+dy,wd,ht,()=>post({opt:key}));
  hot(ec,-26,'P');hot(tp,-14,'I',90,80);hot(top,0,'A',90,50);hot(sw,0,'S',50,40);
  const dp=proj(6.65,0,45);zone(IOX+dp.x,IOY+dp.y,90,130,()=>post({opt:'R'}));
  const pp=proj(3.6,5.6),pl=gfx(60,IOX+pp.x,IOY+pp.y);explorer(pl);
  txt(30,24,st.caption||'The laboratory',{fontSize:'30px',color:'#f3d77a'});
}
const leave=async()=>{await ask({title:'Back to the mainland',text:'You return to the beach. You get back into the boat and sail back to the mainland.',options:{SPACE:'Sail back'}});G.P=24};
export async function island(){
  see('island');outside();
  if(!session.passed('island')){
  let A='Try to open the door';
  for(;;){
    const k=await ask({title:'The laboratory',text:'You leave the boat on the beach and walk up to the laboratory.\n\nThere is a combination lock on the door.\n\nDo you want to\u2026',options:{T:A,R:'Return to the boat'}});
    if(k==='R'){await leave();return}
    if(codeOk(await lockPanel()))break;
    await ask({title:'It does not open',text:'You push the door, but it does not open.\n\nYou have not got the right combination.',options:{SPACE:'Try again'}});A='Try the door again';
  }
  good();await ask({title:'It opens!',text:'You push the door.\n\nIt opens!\n\nInside there is the machine for hatching the dinosaur egg.',options:{SPACE:'Go in'}});
  }session.pass('island');
  const lab=session.get('island',createLab),st={egg:lab.eggC,cry:lab.cryC};let notice='';
  for(;;){
    interior(lab,st);
    const k=await ask({title:'The incubator',text:(notice?notice+'\n\n':'')+`Temperature set to ${lab.temp}\u00B0C.\n\nDo you want to\u2026`,options:{A:'Alter the temperature',I:'Insert the crystals',P:'Put the egg in',S:'Switch on',R:'Return to the boat'}});
    notice='';
    if(k==='R'){await leave();return}
    if(k==='P'||k==='I'){const r=k==='P'?lab.putEgg():lab.insertCrystals();
      if(r.err){notice=LAB_ERR[r.err];continue}
      st[k==='P'?'egg':'cry']=r.colour;notice=(k==='P'?'You put the egg into the machine: ':'You put the crystals into the machine: ')+COLNAME[r.colour].toUpperCase()+'.';beep(500,40);continue}
    if(k==='A'){await tempPanel(lab);continue}
    // switch on
    for(let i=0;i<8;i++){st.lit=i%2===0;st.caption='The machine starts\u2026';interior(lab,st);iso.scene.cameras.main.shake(240,.003);beep(200+i*40,60);await sleep(250)}
    st.lit=true;st.caption='Please wait to find out what happened!';interior(lab,st);await sleep(1200);
    const o=lab.outcome();
    if(o==='win'){
      st.caption='A dinosaur has hatched!';interior(lab,st);
      const dg=gfx(70,IOX+proj(4.9,5.5).x,IOY+proj(4.9,5.5).y);babyDino(dg,0x58c85a);dg.setScale(0);await tween(dg,{scale:1.5},700,'Back.easeOut');
      for(let n=0;n<4;n++){good();await sleep(280)}
      await ask({title:'Well done!',text:'You have hatched a dinosaur.\n\nT H E   E N D !',options:{SPACE:'Finish'}});
      return 'END'}
    iso.scene.cameras.main.flash(500,255,200,120);for(let i=0;i<10;i++)beep(60+i*20,80);
    const bad=o==='hardboiled'||o==='parrot';
    await ask({title:bad?'Bad luck!':'Boom!',text:reflow(LAB_MSG[o])+'\n\n'+(bad?'See if you can get everything right next time you play!':'That is the end of your adventure!'),options:{SPACE:'Continue'}});
    await gameOver();return 'END'}
}
