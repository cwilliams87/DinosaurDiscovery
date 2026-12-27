'use strict';
// ====================== engine: 640x512 canvas, 40x32 text cells (BBC MODE 1 look) ======================
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const COL={k:'#000',r:'#e8001a',g:'#00d800',y:'#f0f000',b:'#1020ff',m:'#e000e0',c:'#00e0e0',w:'#ffffff'};
let FG='y',BG='k';
ctx.font='bold 15px "Courier New",monospace';ctx.textBaseline='middle';ctx.textAlign='center';
const ESC={esc:1};
function cls(bg='k',border=null){BG=bg;ctx.fillStyle=COL[bg];ctx.fillRect(0,0,640,512);if(border){ctx.strokeStyle=COL[border];ctx.lineWidth=14;ctx.strokeRect(7,7,626,498)}}
function box(x,y,w,h,c){ctx.fillStyle=COL[c];ctx.fillRect(x,y,w,h)}
function t(col,row,s,fg=FG,bg=null){for(let i=0;i<s.length;i++){const x=(col+i)*16,y=row*16;if(bg){ctx.fillStyle=COL[bg];ctx.fillRect(x,y,16,16)}ctx.fillStyle=COL[fg];ctx.fillText(s[i],x+8,y+9)}}
function tc(row,s,fg=FG,bg=null){t(Math.floor((40-s.length)/2),row,s,fg,bg)}
function lines(col,row,s,fg=FG){s.split('\n').forEach((l,i)=>t(col,row+i,l,fg))}
function clr(r0,r1,bg=BG){box(0,r0*16,640,(r1-r0+1)*16,bg)}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let beepCtx;function beep(f=220,ms=80){try{beepCtx=beepCtx||new AudioContext();const o=beepCtx.createOscillator(),g=beepCtx.createGain();o.frequency.value=f;o.type='square';g.gain.value=.04;o.connect(g);g.connect(beepCtx.destination);o.start();o.stop(beepCtx.currentTime+ms/1000)}catch(e){}}
const good=()=>{beep(660,90);setTimeout(()=>beep(880,120),100)};

// ---- keyboard ----
const held=new Set();let waiter=null;
const KN={ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',' ':'SPACE',Enter:'ENTER',Backspace:'BACK',Delete:'BACK',Escape:'ESC'};
addEventListener('keydown',e=>{
  let k=KN[e.key]||(e.key.length===1?e.key.toUpperCase():null);if(!k)return;
  if(k in{UP:1,DOWN:1,LEFT:1,RIGHT:1,SPACE:1,BACK:1})e.preventDefault();
  held.add(k);if(waiter){const w=waiter;waiter=null;w(k)}});
addEventListener('keyup',e=>{const k=KN[e.key]||(e.key.length===1?e.key.toUpperCase():null);held.delete(k)});
addEventListener('blur',()=>held.clear());
let QUEUE=[];
function key(){if(QUEUE.length){const k=QUEUE.shift();return k==='ESC'?Promise.reject(ESC):Promise.resolve(k)}held.clear();return new Promise((res,rej)=>{waiter=k=>k==='ESC'&&!NOSAVE?rej(ESC):res(k)})}
let NOSAVE=false;
async function space(row=30,msg='Press the SPACE BAR to continue.',fg=FG){clr(row,row);tc(row,msg,fg);while(await key()!=='SPACE');}
// Answer by first letter, then RETURN to confirm / BACKSPACE to undo (as the BBC prompts do). opts: {Y:'Yes',N:'No'}
async function pick(col,row,opts,fg=FG){
  for(;;){let k;do{k=await key()}while(!(k in opts));
    t(col,row,' '.repeat(30));t(col,row,opts[k],fg);beep(300,30);
    for(;;){const c=await key();if(c==='ENTER')return k;if(c==='BACK'){t(col,row,' '.repeat(30),fg,BG);break}}}
}
const yesNo=(c,r)=>pick(c,r,{Y:'Yes',N:'No'});
function cursor(col,row,fg='y'){t(col,row,'\u25B6',fg)}

// ---- game state ----
const NODES={1:'Shed',3:'Junction',9:'Museum',11:'Mine',20:'Junction',24:'Wreck',29:'Island'};
let G=null,PAR=null;
function newGame(seed=Math.floor(Math.random()*1048576)+1){
  G={P:1,T:0,S:1+2+4+16+32+64,J:1,K:1,vis:['shed'],reg:[],R:seed,Q:0};PAR=params(seed);}
const has=b=>(G.T&b)!==0, see=n=>{if(!G.vis.includes(n))G.vis.push(n)};
const SAVEKEY='dinoDiscovery.saves.v1';
const slots=()=>JSON.parse(localStorage.getItem(SAVEKEY)||'{}');
function saveGame(){const s=slots();if(!G.Q||!s[G.Q]){let n=1;while(s[n])n++;if(n>80)n=80;G.Q=n}s[G.Q]=G;localStorage.setItem(SAVEKEY,JSON.stringify(s));return G.Q}
async function saveScreen(){cls('k');tc(8,'Saving your game now.',FG);const n=saveGame();tc(11,`The game number is ${n}.`,'y');tc(14,'WRITE THIS NUMBER DOWN!','r');tc(18,'Press the SPACE BAR to leave the game.');NOSAVE=true;while(await key()!=='SPACE');NOSAVE=false}

// ---- shared UI: choose one of the carried items to use ----
async function useItem(prompt,fg='w',r=2){
  t(2,r,"You are carrying:",fg);let y=r+2;const have=[];
  ITEMS.forEach((n,i)=>{if(has(BIT(i))){t(9,y++,n,fg);have.push(i)}});
  if(!have.length)return -1;
  y++;t(2,y++,'Which one of these do you want',fg);t(2,y++,'to use, (or None of them)?',fg);
  const opts={N:'None'};have.forEach(i=>{if(!opts[ITEMS[i][0].toUpperCase()])opts[ITEMS[i][0].toUpperCase()]=ITEMS[i]});
  cursor(6,y+1);const k=await pick(8,y+1,opts,fg);
  if(k==='N')return -1;return have.find(i=>ITEMS[i][0].toUpperCase()===k);
}
// Generic "can't proceed" helper: ask for the tool, return true if the chosen item index is in `ok`.
async function needTool(intro,ok){cls('k');if(intro)lines(2,1,intro,'g');const i=await useItem('','w',4);return ok.includes(i)}

// ====================== title, start, map ======================
function dino(x,y,s,c){ctx.fillStyle=COL[c];ctx.beginPath();const P=[[0,0],[28,-8],[44,-12],[56,-8],[64,-20],[70,-14],[66,-6],[60,0],[72,8],[88,10],[104,6],[110,10],[100,16],[84,16],[72,20],[70,30],[64,30],[62,20],[40,20],[38,30],[32,30],[30,20],[12,12]];P.forEach(([a,b],i)=>{i?ctx.lineTo(x+a*s,y+b*s):ctx.moveTo(x+a*s,y+b*s)});ctx.closePath();ctx.fill()}
function tree(cx,top){ctx.fillStyle=COL.m;for(let r=0;r<6;r++)for(let c=-r;c<=r;c+=2){const x=cx+c*14,y=top+r*18;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+14,y+9);ctx.lineTo(x,y+18);ctx.lineTo(x-14,y+9);ctx.fill()}ctx.fillStyle=COL.k;ctx.fillRect(cx-3,top+90,6,70)}
async function title(){
  cls('r','y');tc(1,'D I N O S A U R',FG,'r');tc(3,'D I S C O V E R Y',FG,'r');
  for(let i=0;i<4;i++)dino(20+i*160,118,1.2,'m');tree(320,190);
  tc(26,'\u00A9 Jacaranda Wiley Ltd 1985','y','r');tc(28,'Press the SPACE BAR to continue.','k','r');
  while(await key()!=='SPACE');
  cls('k');tc(3,'Authors:','y');['R. B. Cosgrove','E. A. Hartley','J. M. Pitot','P. Pryce-Davies','R. Thrupp'].forEach((n,i)=>t(13,5+i*2,n,'w'));
  tc(16,'Software design and','y');tc(18,'BBC programming by','y');tc(20,'D. L. Smith','w');tc(24,'(Browser rebuild of the 1985 original)','c');await space(28);
  cls('k');lines(4,3,'During this game, you will often\nbe asked to press the SPACE BAR.\nSometimes you will need to use\nthe ARROW KEYS.  Find them, and\npress one of them now.','c');
  for(;;){const k=await key();if(['UP','DOWN','LEFT','RIGHT'].includes(k))break}
  for(;;){cls('k');tc(5,'Have you read the','c');tc(7,"explorer's journal?",'c');tc(10,'Yes, or No.  Which?','y');
    const k=await pick(24,10,{Y:'Yes',N:'No'});
    if(k==='Y')break;cls('k');tc(10,"You MUST read the explorer's",'r');tc(12,'journal before you start.','r');tc(15,'(See archive/ for the story.)','y');await space(28)}
  cls('k');tc(3,'What are you doing?','y');tc(6,'Starting a new game, or','c');tc(8,'Continuing a saved game.','c');tc(11,"(If you aren't sure, type S.)",'y');tc(14,'Which?','y');
  const k=await pick(10,14,{S:'Starting a new game.',C:'Continuing.'});
  if(k==='S'){newGame();return}
  await loadScreen();
}
async function loadScreen(){
  const s=slots(),ids=Object.keys(s).map(Number).sort((a,b)=>a-b);cls('k');
  if(!ids.length){tc(8,'There are no saved games','y');tc(10,'on this computer!','y');tc(14,'You will have to start a new game.','c');await space(28);newGame();return}
  tc(2,'Here is a list of game-numbers:','y');ids.forEach((n,i)=>t(3+4*(i%8),4+Math.floor(i/8),String(n).padStart(2),'w'));
  tc(15,'Type in your game-number.','y');
  for(;;){let a='';t(10,17,' '.repeat(20));for(;;){const k=await key();if(/^[0-9]$/.test(k)&&a.length<2)a+=k;else if(k==='BACK')a=a.slice(0,-1);else if(k==='ENTER'&&a)break;t(10,17,a.padEnd(20),'w')}
    if(s[+a]){G=JSON.parse(JSON.stringify(s[+a]));PAR=params(G.R);return}
    tc(20,'There is no game with that number!','r');}
}

// ---- overland map: the original MAP1 picture, revealed region by region (WANDER.bas PROCSHOW) ----
const MAPPX=(()=>{const b=atob(MAP1_B64),o=new Uint8Array(64000);for(let i=0;i<16000;i++){const v=b.charCodeAt(i);for(let k=0;k<4;k++)o[i*4+k]=(v>>(2*k))&3}return o})();
const NODEXY={1:[564,928],3:[368,948],9:[80,684],11:[608,588],20:[944,592],24:[908,396]};
const mapCanvas=document.createElement('canvas');mapCanvas.width=320;mapCanvas.height=200;let mapKey='';
function reveal(...r){if(G.reg==='all')return;G.reg=G.reg||[];for(const n of r)if(!G.reg.includes(n))G.reg.push(n)}
function renderMap(){
  const all=G.reg==='all',regs=all?[]:(G.reg||[]),key=all?'all':regs.slice().sort((a,b)=>a-b).join(',');if(key===mapKey)return;mapKey=key;
  const mask=new Uint8Array(64000);
  for(const n of regs){const r=MAP1_RECTS[n-1];if(!r||n>29)continue;const[M,N,O,P]=r;for(let y=N*8;y<=Math.min(199,P*8+7);y++)for(let x=M*8;x<=O*8+7;x++)mask[y*320+x]=1}
  const sea=all||regs.includes(30),im=mapCanvas.getContext('2d').createImageData(320,200);
  const Y=[240,240,0,255],R=[232,0,26,255],B=[16,32,255,255];
  for(let i=0;i<64000;i++){const c=MAPPX[i];let col=Y;
    if(c===1)col=R;else if(c===3&&(all||mask[i]))col=R;else if(c===2&&sea)col=B;
    im.data.set(col,i*4)}
  mapCanvas.getContext('2d').putImageData(im,0,0)}
function drawMap(blink){
  renderMap();ctx.imageSmoothingEnabled=false;ctx.drawImage(mapCanvas,0,0,640,400);
  if(blink&&NODEXY[G.P]){const[X,Y]=NODEXY[G.P],x=X/2,y=(1024-Y)/2;ctx.strokeStyle=COL.k;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-8,y-8);ctx.lineTo(x+8,y+8);ctx.moveTo(x+8,y-8);ctx.lineTo(x-8,y+8);ctx.stroke()}
}
// regions WANDER.bas reveals for each (node, direction) choice
const REVEAL={'1S':[12],'1E':[13,14,16,23],'1W':[2],'3E':[2],'3N':[4,5,8],'3S':[7],'3W':[6],'11W':[10],'11N':[12],'11E':[21],'9N':[8],'9E':[10],'9S':[28,30,27],'24N':[22],'24E':[23,16,14],'24W':[26,27],'20E':[16,14,23],'20W':[21],'20S':[22,25,30]};
const MOVES={1:{S:'tunnel',E:'desert',W:'j3',I:'shed'},3:{E:'to1',N:'forest',S:'hermit',W:'qsand'},9:{N:'forest',E:'snakes',S:'swamp',I:'museum'},11:{N:'tunnel',E:'cliff',W:'snakes',I:'mine'},20:{E:'desert',S:'to24',W:'cliff'},24:{N:'to20',E:'desert',S:'sea',W:'swamp',I:'wreck'}};
const DIRNAME={N:'North',E:'East',S:'South',W:'West'};
let lastDir='';
async function askDirection(){
  const mv=MOVES[G.P],into={1:'shed',9:'museum',11:'mine',24:'wreck'}[G.P];
  const place=into?`the ${into}`:'';
  let blink=0,stop=false;const iv=setInterval(()=>{blink^=1;drawMap(blink)},450);drawMap(1);
  clr(20,31,'r');
  try{
    t(1,21,into?`You are outside ${place}.`:'You are at a junction.','y','r');t(1,27,'Which way do you want to go?','y','r');
    t(2,29,Object.keys(mv).map(d=>d==='I'?`Into the ${into}`:DIRNAME[d]).join(', ')+'.','y','r');t(1,31,'Which?','y','r');cursor(8,31);
    const opts={};for(const d in mv)opts[d]=d==='I'?`Into the ${into}`:DIRNAME[d];
    const k=await pick(10,31,opts);lastDir=k;return mv[k];
  }finally{clearInterval(iv)}
}

// ====================== scenes ======================
const SCENES={};
function shuffle(a,rnd=Math.random){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const pickRand=a=>a[Math.floor(Math.random()*a.length)];
async function typeWord(row0,col0,word,fg='w'){ // type letters in order; wrong keys buzz
  for(let i=0;i<word.length;i++){for(;;){const k=await key();if(k===word[i]){t(col0+i*2,row0,k,fg);good_();break}beep(110,70)}}
}
const good_=()=>beep(520,40);
function wrap(s,w){return s}

// ---- SHED ----
function makeWordSearch(){
  for(let attempt=0;attempt<500;attempt++){
    const g=Array.from({length:8},()=>Array(8).fill(null)),words=[{w:'DINOSAUR',cells:[]}];
    for(let c=0;c<8;c++){g[0][c]='DINOSAUR'[c];words[0].cells.push([0,c])}
    let horiz=true,ok=true;
    for(let n=1;n<5&&ok;n++){
      ok=false;const prev=words[n-1],cand=shuffle(WORDS.filter(w=>w.length<=8&&!words.some(x=>x.w===w)));
      horiz=!horiz;
      for(const w of cand){for(const[pr,pc]of shuffle(prev.cells.slice())){const L=g[pr][pc];
        for(let i=0;i<w.length;i++){if(w[i]!==L)continue;
          const cells=[];let fit=true;for(let j=0;j<w.length;j++){const r=horiz?pr:pr-i+j,c=horiz?pc-i+j:pc;
            if(r<0||c<0||r>7||c>7){fit=false;break}if(g[r][c]!==null&&!(r===pr&&c===pc)){fit=false;break}cells.push([r,c])}
          if(!fit)continue;cells.forEach(([r,c],j)=>g[r][c]=w[j]);words.push({w,cells});ok=true;break}
        if(ok)break}if(ok)break}
    }
    if(ok&&words.length===5){for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(!g[r][c])g[r][c]=String.fromCharCode(65+Math.floor(Math.random()*26));
      const solid=new Set(words.flatMap(x=>x.cells.map(([r,c])=>r*8+c)));return{g,words,solid}}
  }
}
async function wordSearch(){
  const{g,words,solid}=makeWordSearch(),seen=new Set([0]);let r=0,c=0;
  const order=shuffle(words.map(w=>w.w));
  const draw=()=>{cls('k');tc(1,'Use the arrow keys',FG);tc(2,'to find these words:',FG);
    box(20,50,330,330,'r');
    for(let rr=0;rr<8;rr++)for(let cc=0;cc<8;cc++){const x=24+cc*40,y=54+rr*40,v=seen.has(rr*8+cc);box(x,y,36,36,v?'c':'r');ctx.fillStyle=COL[v?'k':'y'];ctx.fillText(g[rr][cc],x+18,y+19)}
    const x=24+c*40,y=54+r*40;ctx.strokeStyle=COL.k;ctx.lineWidth=3;ctx.strokeRect(x+3,y+3,30,30);
    order.forEach((w,i)=>{const done=words.find(x=>x.w===w).cells.every(([a,b])=>seen.has(a*8+b));t(27,6+i*2,(done?'* ':'  ')+w,done?'w':'y')})};
  for(;;){draw();
    if(words.every(w=>w.cells.every(([a,b])=>seen.has(a*8+b))))break;
    const k=await key(),d={UP:[-1,0],DOWN:[1,0],LEFT:[0,-1],RIGHT:[0,1]}[k];if(!d)continue;
    const nr=r+d[0],nc=c+d[1];if(nr<0||nc<0||nr>7||nc>7||!solid.has(nr*8+nc)){beep(120,60);continue}r=nr;c=nc;seen.add(r*8+c);beep(400,20)}
  good();await sleep(300);cls('k');tc(8,'Well done!','y');tc(11,'You have completed the puzzle.','c');tc(13,'Now you can leave the shed.','c');await space(24);
}
SCENES.shed=async function(){
  see('shed');
  for(;;){
    cls('k');tc(1,'You are in the shed.',FG);
    // shed picture
    ctx.fillStyle=COL.r;ctx.beginPath();ctx.moveTo(20,170);ctx.lineTo(60,120);ctx.lineTo(180,120);ctx.lineTo(220,170);ctx.fill();box(30,172,180,130,'r');t(7,8,'SHED','w','r');
    t(0,3,'It contains:');t(17,3,'You are carrying:');
    let y=11;ITEMS.slice(0,7).forEach((n,i)=>{if(G.S&BIT(i))t(3,y++,n,'y','r')});if(!G.S)t(3,10,'It is empty.');
    y=6;ITEMS.forEach((n,i)=>{if(G.T&BIT(i))t(17,y++,n)});if(!(G.T))t(17,6,'nothing.');
    t(0,20,G.S?'What do you want to take from the shed':'There is nothing to take from the shed.');t(0,22,G.S?'(or type L to Leave the shed)?':'Type L to Leave.');
    cursor(0,24);
    const opts={L:'Leave'};ITEMS.slice(0,7).forEach((n,i)=>{if(G.S&BIT(i))opts[n[0].toUpperCase()]=n});
    const k=await pick(2,24,opts);
    if(k==='L'){await wordSearch();G.P=1;reveal(1);return}
    const i=ITEMS.findIndex(n=>n[0].toUpperCase()===k&&(G.S&BIT(ITEMS.indexOf(n))));
    G.T|=BIT(i);G.S&=~BIT(i);
    const r=dropIfOverloaded(G.T,G.S);
    if(r.dropped){G.T=r.T;G.S=r.S;cls('k');tc(8,'You are carrying so much','y');tc(10,'that you have dropped','y');
      const names=ITEMS.slice(0,7).filter((n,j)=>r.dropped&BIT(j)).map(n=>n.toLowerCase()),txt='the '+(names.length>1?names.slice(0,-1).join(', ')+' and '+names[names.length-1]:names[0])+'.';
      lines(2,12,txt.replace(/(.{1,34})(\s|$)/g,'$1\n').trim(),'w');await space(20)}
  }
};

// ---- HERMIT ----
SCENES.hermit=async function(){
  see('hermit');
  const more=async()=>{clr(28,31,'g');t(2,29,'Do you want to go on listening?','k','g');t(2,30,'Yes or No.  Which?','k','g');const k=await pick(22,30,{Y:'Yes',N:'No'},'k');return k==='Y'};
  const page=(s)=>{cls('k');box(0,0,640,112,'g');tc(2,'You are talking to the hermit.','y','g');lines(1,8,s,'w')};
  cls('k');box(0,0,640,112,'g');tc(4,'As you walk along the track,','y','g');tc(6,'you meet a hermit.','y','g');
  t(3,10,'Do you want to','w');t(5,12,'Talk to the hermit, or','w');t(5,13,'Return to the junction.','w');t(3,15,'Which?','w');
  const k=await pick(10,15,{T:'Talk to the hermit.',R:'Return to the junction.'},'w');
  if(k==='R'){return}
  const pages=[
   "The hermit says he used to know\nan old explorer.\n\nThe explorer was badly hurt after\nhis boat was wrecked, crossing the\ndangerous Stegosaurus Straits.\n\nThe hermit thinks he knows how to\ncross Stegosaurus Straits safely.",
   "He says that he isn't sure how to\ncross safely, but he thinks you should\nleave two hours after high tide.\n\nYou need a sea chart too.  There\nshould be one in the Museum.\n\nThe explorer also left a sea chart\nin his wrecked boat.",
   "The explorer built a laboratory on\nan island, and he put a special\ncombination lock on the door.\n\nThere are three letters in the\ncombination. The letters are written\non the explorer's tombstone, which\nis deep in the desert.",
   "The tombstone is in the eastern part\nof the desert, but it is small, and\nyou can't see it from far away.\nYou need to be within about 3 km of\nit before you can see it.\n\nIf you want to read what is written\non it, you have to walk right up\nto the tombstone.",
   "Before he died, the explorer gave\nthe hermit the keys to a chest\nin the wrecked boat.\n\nThe sea chart for Stegosaurus Straits\nwas kept in the chest."];
  for(const p of pages){page(p);if(!await more())return}
  cls('k');box(0,0,640,112,'g');tc(2,'You are talking to the hermit.','y','g');let y=8;
  const end=async()=>{lines(1,y+2,"The hermit says he is tired, and\nhe asks you to leave.",'w');await space(28)};
  if(G.J===0){lines(1,y,"Unfortunately the hermit has not\ngot the keys any more.",'w');await end();return}
  if(!(G.T&(4+32))){lines(1,y,"The hermit will give you the keys,\nbut he wants an axe or some rope in\nreturn.\n\nUnfortunately you do not have rope\nor an axe.",'w');y=16;await end();return}
  lines(1,y,"The hermit will give you the keys,\nbut he wants an axe or some rope in\nreturn, if you have either of these.\n\nDo you want to give him",'w');
  const o={N:'Nothing'};let yy=y+6;if(G.T&4){t(5,yy++,'Rope','w');o.R='Rope'}if(G.T&32){t(5,yy++,'Axe','w');o.A='Axe'}t(5,yy++,'or   Nothing.','w');t(1,yy+1,'Which?','w');
  const a=await pick(9,yy+1,o,'w');cls('k');
  if(a==='N'){tc(8,'The hermit keeps the keys.','w')}
  else{G.T=a==='A'?(G.T&~32)|8:(G.T&~4)|8;G.J=0;tc(8,'The hermit accepts your gift,','w');tc(10,'and he gives you the keys.','w');good()}
  y=10;await end();
};

// ---- FOREST (axe + Caesar code) ----
SCENES.forest=async function(){
  see('forest');cls('k');box(0,0,640,112,'g');tc(2,'You are in a forest.','k','g');
  for(const x of[520,590,450,410]){ctx.fillStyle=COL.r;ctx.fillRect(x,120,5,70);for(let z=0;z<6;z++){ctx.fillRect(x-30+z*5,130+z*14,65-z*10,3)}}
  lines(2,10,'The path is blocked by vines and\ncreepers, growing between the trees.\n\nDo you want to try to get through\nthe forest?','w');t(8,16,'Yes or No.','w');t(2,18,'Which?','w');
  if(await pick(10,18,{Y:'Yes',N:'No'},'w')==='N')return;
  if(!has(32)){cls('k');lines(2,4,'You do not have anything that you can\nuse to cut through the creepers.\nYou will have to turn back.','w');await space(24);return}
  for(;;){cls('k');if(await needTool('What will you use to cut your way\nthrough the forest?',[5]))break;
    cls('k');lines(2,2,"That won't help you to cut\nthrough the vines and creepers.\n\nDo you want to try again?",'w');t(8,8,'Yes or No.','w');t(2,10,'Which?','w');if(await pick(10,10,{Y:'Yes',N:'No'},'w')==='N')return}
  cls('k');lines(2,2,'With the axe, you can cut through most\nof the creepers.  But some of the\ncreepers are magic.\n\nTo get past the magic creepers, you\nneed to use a magic word.  The magic\nword is given in code, and you\nmust work out what the word is.','w');await space(24);
  let X=Math.floor(Math.random()*4)-1;if(X===0)X=-2;
  const word=pickRand(WORDS.filter(w=>w.length<=9)),enc=[...word].map(ch=>String.fromCharCode(65+((ch.charCodeAt(0)-65-X)%26+26)%26)).join('');
  cls('k');t(2,3,'In this code,','w');for(let y=65;y<=69;y++)t(17,3+(y-65)*1,String.fromCharCode(y)+' stands for '+String.fromCharCode(65+((y-65+X)%26+26)%26)+',','y');
  t(20,8,'and so on.','w');t(2,10,'In code, the magic word is','w');t(29,10,' '+enc+' ','k','g');
  t(2,13,'What is the magic word?','w');t(2,15,'Type your answer here:','w');box(24,260,300,36,'k');ctx.strokeStyle=COL.r;ctx.lineWidth=3;ctx.strokeRect(24,258,32*word.length+40,40);
  await typeWord(17,3,word.split('').join('').replace(/./g,m=>m));
  good();await sleep(200);cls('k');tc(8,'Correct - the magic word was '+word+'.','y');lines(2,11,'Using the magic word, and the axe, you\ncan walk through the forest safely.','w');await space(24);
  G.P=12-G.P;reveal(3,4,5);
};

// ---- SNAKES (3 anagrams) ----
const ANA=[['DOWN','PATH','OPEN','SHED','ROAD','BOOK','DOOR','MINE','BOAT','AXES','KEYS','DATE','EGGS'],['SWAMP','SOUTH','DIARY','UNDER','WRECK','TRACK','SHAFT','WATCH','WATER','CHART','TORCH'],['ISLAND','CARVED','DESERT','TUNNEL','HERMIT','MUSEUM','FOSSIL','CRYSTAL','COMPASS']];
SCENES.snakes=async function(){
  cls('k');box(0,0,640,200,'r');tc(2,'There are three snakes on the path.','y','r');
  for(let s=0;s<3;s++){ctx.strokeStyle=COL.y;ctx.lineWidth=5;ctx.beginPath();for(let a=0;a<=15.7;a+=.3)ctx.lineTo(60+s*200+a*8,90-18*Math.cos(a));ctx.stroke()}
  lines(2,8,'They are anagram adders.\nTo get past them safely, you must\nsolve three anagrams.','c');await space(24);
  for(let n=0;n<3;n++){
    const w=pickRand(ANA[n]);let sc;do{sc=shuffle([...w]).join('')}while(sc===w);
    cls('k');t(1,2,`Question ${n+1}.`,'y');t(1,4,'Rearrange these letters to make a word:','y');
    sc.split('').forEach((ch,i)=>{box(96+i*40,110,36,36,'r');ctx.fillStyle=COL.y;ctx.fillText(ch,114+i*40,129)});
    t(1,10,'Type your answer here:','y');
    for(let i=0;i<w.length;i++){for(;;){const k=await key();if(k===w[i]){box(96+i*40,230,36,36,'r');ctx.fillStyle=COL.y;ctx.fillText(k,114+i*40,249);beep(500,30);break}beep(110,70)}}
    t(26,14,'Correct.','y');good();if(n<2)await space(30);else await sleep(500);
  }
  cls('k');tc(8,'Well done!  You have answered all','y');tc(10,'the questions correctly.','y');tc(14,'Now you can go past the snakes.','c');await space(24);
  see('snakes');G.P=20-G.P;
};

// ---- CLIFF (rope + alphabetical order) ----
const CLIFFW=['DOWN','ROPE','SWAMP','OPEN','NAME','SHED','DESERT','NORTH','DIARY','ROAD','SHIP','UNDER','REEF','NOON','ISLAND','COMPASS','TORCH','KEYS','WATCH','CHART','CRYSTAL','MAPS','FOSSIL','TUNNEL','MINE','MUSEUM','TIDE','WATER','BOAT','HERMIT','WRECK','TRACK','BOOKS','TREES','MOUNTAIN'];
SCENES.cliff=async function(){
  see('cliff');const top=G.P===11;
  let step=0;
  const draw=()=>{cls('k');box(0,0,640,190,'y');box(0,70,430,120,'r');box(430,70,210,2,'r');tc(11,'','y');t(2,5,'C L I F F','w','r');
    ctx.fillStyle=COL.g;ctx.fillRect(436,20,8,50);ctx.fillRect(420,18,40,16);                       // tree at the top
    const cy=top?72+step*28:150-step*26;ctx.fillStyle=COL.w;ctx.fillRect(404,cy-22,12,22);ctx.beginPath();ctx.arc(410,cy-28,6,0,7);ctx.fill();
    ctx.strokeStyle=COL.k;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(436,60);ctx.lineTo(414,cy-14);ctx.stroke()};
  draw();t(2,13,'You have come to '+(top?'the top of':'the bottom of'),'y');t(2,15,'a dangerous cliff.','y');t(2,17,top?'Do you want to try to climb down?':'Do you want to try to climb it?','y');t(8,19,'Yes or No.','y');t(2,21,'Which?','y');
  if(await pick(10,21,{Y:'Yes',N:'No'})==='N')return;
  if(!has(4)){cls('k');lines(2,4,'The cliff is much too dangerous to\nclimb without a rope.\n\nYou will have to turn back.','w');await space(24);return}
  cls('k');lines(0,1,'The climb is difficult - you may fall.\nWhat can you use to make it safer?','w');
  for(;;){const i=await useItem('','w',4);if(i===2)break;cls('k');lines(2,1,"That won't help to make the climb\nany safer.  You might still hurt\nyourself badly if you fell.\n\nDo you want to try again?",'w');t(8,8,'Yes or No.','w');t(2,10,'Which?','w');if(await pick(10,10,{Y:'Yes',N:'No'},'w')==='N')return;cls('k');lines(0,1,'The climb is difficult - you may fall.\nWhat can you use to make it safer?','w')}
  cls('k');lines(2,3,top?'You tie the rope round a tree at\nthe top of the cliff.\n\nTo climb down, you must arrange some\nwords in alphabetical order.':'You manage to throw the rope round\na tree at the top of the cliff.\n\nTo climb up, you must arrange some\nwords in alphabetical order.','w');await space(24);
  const ws=shuffle(CLIFFW.slice()).slice(0,4),sorted=ws.slice().sort(),B=['First','Second','Third','Fourth'];
  for(let n=0;n<4;n++){
    cls('k');tc(3,'Put these words into','y');tc(5,'alphabetical order.','y');t(4,9,ws.join(', ')+'.','w');
    t(2,14,` ${B[n]} word:  `,'y');
    for(let j=0;j<sorted[n].length;j++){for(;;){const k=await key();if(k===sorted[n][j]){t(17+j,14,k,'w');beep(500,25);break}beep(110,70)}}
    good();step++;draw();await sleep(300);if(n<3)await space(24,'Correct - press the SPACE BAR.');
  }
  cls('k');tc(8,'You make it safely '+(top?'down':'up')+' the cliff.','y');await space(24);
  G.P=31-G.P;
};

// ---- QUICKSAND (hangman, 12 lives) ----
const QWORDS=['MINING','DESERT','CRYSTAL','TRACK','MUSEUM','ISLAND','YELLOW','VIOLET','HERMIT','TUNNEL','WRECK','MACHINE','FOREST','SNAKES','CLIFF','SWAMP','COMPASS','EXPLORE','CHART','BOOKS','PATH','TOMBSTONE','CARVE','TREE','MOUNTAIN'];
SCENES.qsand=async function(){
  see('qsand');cls('k');tc(2,'You have fallen into quicksand.','y');lines(2,5,'To escape, you must find a hidden\nword by guessing its letters.\n\nBe careful - every time you get\na letter wrong you\nwill sink further.','y');await space(28);
  for(;;){
    const w=pickRand(QWORDS);let lives=12,tried=new Set(),got=new Set();
    const draw=()=>{cls('k');t(0,1,'Here is the word:','y');[...w].forEach((c,i)=>t(19+i*2,1,got.has(c)?c:'*','y'));
      box(0,330,640,190,'y');box(0,330,640,Math.max(0,(12-lives))*14,'r'); // sand rises
      const sink=(12-lives)*10;ctx.fillStyle=COL.w;ctx.fillRect(560,150+sink,10,60);ctx.beginPath();ctx.arc(565,140+sink,10,0,7);ctx.fill();
      t(0,22,'Letters tried so far:','r','y');t(2,24,[...tried].sort().join(' '),'k','y');t(0,4,'What letter do you want to try?','w')};
    draw();
    while(lives>0&&![...w].every(c=>got.has(c))){
      const k=await key();if(!/^[A-Z]$/.test(k))continue;
      if(tried.has(k)){beep(110,80);continue}tried.add(k);
      if(w.includes(k)){got.add(k);beep(700,60)}else{lives--;beep(90,150)}
      draw();t(0,8,w.includes(k)?`CORRECT. "${k}" is one of the letters.`:`No. "${k}" is not one of the letters.`,'w');
      if(lives===1)t(0,10,'Careful!  This is your last chance!','y');
    }
    if(lives>0){good();tc(12,'Well done - now you can leave the quicksand.','y');await space(28);return}
    tc(12,'The quicksand has got you!','r');tc(14,'The word was '+w+'.','w');await space(28);
    cls('k');tc(8,'You had better try again','y');tc(10,'with a different word!','y');await space(28);
  }
};

// ---- real-time helper: run fn(dtSeconds) each frame until it returns a value ----
function loop(fn){return new Promise((res,rej)=>{let last=performance.now(),dead=false;
  const esc=e=>{if(e.key==='Escape'){dead=true;removeEventListener('keydown',esc);rej(ESC)}};addEventListener('keydown',esc);
  const f=now=>{if(dead)return;const dt=Math.min(.05,(now-last)/1000);last=now;const r=fn(dt);if(r!==undefined){removeEventListener('keydown',esc);res(r)}else requestAnimationFrame(f)};requestAnimationFrame(f)})}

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
  const S=32,R=Math.random()<.5?1:2,R2=Math.random()*6.2,R3=40+Math.floor(Math.random()*32),col=[];
  for(let I=16-S;I<=1263;I+=S){let H=150+140*Math.cos(R2+I/R3);if(H<36)H=36;if(I>1263-2*S)H=40;
    let M=350-(H<=40?1:0)*Math.random()*40-(H>40?1:0)*Math.random()*80;M+=R===1?Math.abs(I*.7-400):400-Math.abs(I*.7-400);
    if(I>1264-S)H=30;let C=Math.max(236,M-H/2),D=Math.min(1016,M+H/2);
    if(C===236&&D<266)D=266;else if(D===1016&&C>986)C=986;col.push({x:Math.max(0,I),c:C,d:D})}
  const rng=x=>{x=Math.max(col[0].x,Math.min(x,col[col.length-1].x));let i=0;while(i<col.length-2&&col[i+1].x<x)i++;const a=col[i],b=col[i+1],f=(x-a.x)/((b.x-a.x)||1);return[a.c+(b.c-a.c)*f,a.d+(b.d-a.d)*f]};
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

// ---- SWAMP (maze; regenerated each visit - original used a fixed 32x20 bitmap) ----
SCENES.swamp=async function(){
  see('swamp');cls('k');box(0,0,640,512,'k');
  lines(8,6,'You have wandered into\na swamp.  There is a\nmaze of pathways, but\nonly a few paths lead\nsafely all the way\nthrough the swamp.','g');await space(28);
  const W=32,H=20,C=16,OX=64,OY=40,wall=Array.from({length:H},()=>Array.from({length:W},()=>({E:true,S:true})));
  const seen=Array.from({length:H},()=>Array(W).fill(false)),st=[[0,0]];seen[0][0]=true;
  while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b,a,b]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&!seen[b][a]);
    if(!nb.length){st.pop();continue}const[a,b,dx,dy]=nb[Math.floor(Math.random()*nb.length)];seen[b][a]=true;
    if(dx===1)wall[y][x].E=false;if(dx===-1)wall[y][a].E=false;if(dy===1)wall[y][x].S=false;if(dy===-1)wall[b][x].S=false;st.push([a,b])}
  const rl=Math.floor(Math.random()*H),rr=Math.floor(Math.random()*H);
  let x=G.P===9?0:W-1,y=G.P===9?rl:rr;
  const canMove=(dx,dy)=>{if(dx===1)return x<W-1?!wall[y][x].E:y===rr;if(dx===-1)return x>0?!wall[y][x-1].E:y===rl;if(dy===1)return y<H-1&&!wall[y][x].S;return y>0&&!wall[y-1][x].S};
  const draw=()=>{cls('k');t(11,0,'T H E    S W A M P','g');ctx.strokeStyle=COL.g;ctx.lineWidth=2;ctx.beginPath();
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=OX+i*C,Y=OY+j*C;if(wall[j][i].E&&!(i===W-1&&j===rr)){ctx.moveTo(X+C,Y);ctx.lineTo(X+C,Y+C)}if(wall[j][i].S){ctx.moveTo(X,Y+C);ctx.lineTo(X+C,Y+C)}if(j===0){ctx.moveTo(X,Y);ctx.lineTo(X+C,Y)}if(i===0&&j!==rl){ctx.moveTo(X,Y);ctx.lineTo(X,Y+C)}}
    ctx.stroke();ctx.fillStyle=COL.y;ctx.fillRect(OX+x*C+4,OY+y*C+4,8,8);t(0,29,'\u25C0 To the museum','y');t(24,29,'To the wreck \u25B6','y');t(1,30,'Use the arrow keys to get through.','y')};
  for(;;){draw();const k=await key(),d={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]}[k];if(!d)continue;
    if(!canMove(...d)){beep(120,40);continue}
    const nx=x+d[0];x=nx;y+=d[1];
    if(x<0||x>=W){clr(29,31,'k');t(0,30,'Do you want to leave the swamp?  Yes or No.  Which?','y');
      const a=await pick(14,31,{Y:'Yes',N:'No'});if(a==='Y'){G.P=x<0?9:24;if(G.P===24)reveal(25,26);else reveal(28);return}x=x<0?0:W-1}}
};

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
  const tr=seq(G.R+200,8);let tx,ty,n=0;do{tx=24+Math.floor(tr[n%8]*12);ty=2+Math.floor(tr[(n+1)%8]*20);n+=2;if(n>7)n=0,tr[0]=Math.random(),tr[1]=Math.random()}while(ty>tx-10||tx+ty>55);
  const block=(x,y)=>x<1||x>38||y<1||y>22||(x>=12&&x<=13&&(y<=8||y>=14))||(x>=20&&x<=22&&y>=5&&y<=7)||(x>=28&&x<=30&&y>=14&&y<=16&&!(x===tx&&y===ty));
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
      const T=[
`Notes on STEGOSAURUS STRAITS.\n\n1.  This narrow body of water is\nvery dangerous.  There are many\nrazor-sharp rocks, some visible,\nbut some just below the surface.\n\n2.  The only safe time to cross is\n${H} before high tide.\n\n3.  To cross safely, a sea chart of\nStegosaurus Straits is essential.\n\nNote  -  the chart of Stegosaurus\nStraits has been torn from this\nbook and is lost.\n                B. Jones, Librarian.`,
`The hatching of ancient eggs needs\na special machine to check on the\ntemperature and conditions for\nhatching the young.\n\nBrontosaurus eggs need to be kept\nat ${PAR.temp} degrees Celsius.\n\nThey also need ${COLNAME[PAR.crystal].toLowerCase()} crystals\nto ensure successful incubation.`,
`Eggs of different animals hatch at\ndifferent temperatures.  The table\nbelow lists information needed to\nincubate eggs.\n\n  Type of      Colour    Temperature\n  animal       of egg    (degrees C)\n\nPlatypus       White       38\n\nBrontosaurus   ${COLNAME[PAR.egg].padEnd(8)}    ${PAR.temp}\n\nSkylark        Grey        40`,
`Geologists think that there are\nseveral deposits of crystals in\nthe local area.\n\nSeveral old mines have been found\nnearby:\n\n       Klondike No.1\n       Last Chance Mine\n       Arcanjada\n\nThe Arcanjada mine contains several\ntypes of coloured crystals.`,
`One famous explorer's boat was\nfound wrecked on the south-east\ncoast after a storm.  Since he\nwas never seen again, it is\npresumed he was lost overboard.\n\nIt is rumoured that he had found\nsome dinosaur eggs while he was\nexploring an old mine.  Some say\nthat he had built a laboratory on\nan island, where he was trying to\nhatch the eggs.`,
`Long ago, many dinosaurs lived in\nthis area.  It is believed that\nthey laid their eggs in caves.\n\nSome eggs may still exist in the\ndeepest caves.\n\nThe latest studies suggest that, if\nan egg could be found, it might be\npossible to hatch it.`,
`Certain crystals can be used to\nhelp to hatch eggs, but the correct\ncolour of crystal must be used.\n\nWARNING!  Never mix crystals\n    together.  When crystals of\n    different colours are placed\n    together, they explode.\n\nCrystals lose their powers when\nthey are exposed to sunlight.\n\nTo keep their powers, they must be\nwrapped up.`];
      if(sel===7){G.reg='all';cls('k');drawMap(0);clr(25,31,'r');tc(26,'Here is a complete map','y','r');tc(27,'of the local area.','y','r');tc(30,'Press the SPACE BAR to continue.','y','r');while(await key()!=='SPACE');}
      else await read(T[sel]);
    }
  }
};

// ---- MINE (torch; regenerated maze, items per original rules) ----
SCENES.mine=async function(){
  see('mine');cls('k');
  const toolOK=async()=>{cls('k');tc(3,'You are in the entrance of','w');tc(5,'the Arcanjada mine.','w');if(!G.T)return false;const i=await useItem('');return i===1};
  for(;;){
    if(await toolOK())break;
    cls('k');if(!has(2)){lines(2,4,"You can't see inside the mine,\nand you do not have a torch.\n\nYou will have to turn back.",'w');await space(24);return}
    lines(2,3,"That won't help!\n\nIt is very dark inside the mine.\nYou need something to help you to see.\n\nDo you want to\n\n  Leave the mine, or\n  Try again.",'w');t(2,17,'Which?','w');
    if(await pick(10,17,{L:'Leave the mine.',T:'Try again.'},'w')==='L')return;
  }
  if(G.T&16128){cls('k');lines(2,4,"You have been to the mine before,\nand you have already collected",'w');
    let y=8;[[256,'yellow crystals'],[512,'green crystals'],[1024,'violet crystals'],[2048,'a yellow egg'],[4096,'a green egg'],[8192,'a violet egg']].forEach(([b,n])=>{if(G.T&b)t(12,y+=2,n,'g')});
    t(2,18,'Do you want to throw '+((G.T&1792)?'these':'this'),'w');t(2,19,'away before you go into the mine?','w');t(8,22,'Yes, or No.  Which?','w');
    if(await pick(10,24,{Y:'Yes',N:'No'},'w')==='Y'){G.T&=255;cls('k');lines(2,7,'You throw it down a deep hole.','w');await space(24)}}
  cls('k');lines(0,2,"In the mine, you can move along the\ntunnels, and up and down the shafts.\nUse the arrow keys to move.\n\nThere are eggs and crystals of several\ndifferent colours.  You can collect\ncrystals, but the eggs are so big\nthat you can carry only one of them.\n\nThe torch's beam is not very strong.\nYou can't see very far with it, so\nbe careful not to get lost.",'w');await space(26,'Press the SPACE BAR to enter the mine.');
  // maze: rooms on odd cells of a 19x23 char grid
  const CW=9,CH=11,W=CW*2+1,Hh=CH*2+1,g=Array.from({length:Hh},()=>Array(W).fill(1)),st=[[0,0]],sn=new Set(['0,0']);g[1][1]=0;
  const rnd=mulberry(G.R*7+PAR.gaps);
  while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b,a,b]).filter(([a,b])=>a>=0&&b>=0&&a<CW&&b<CH&&!sn.has(a+','+b));
    if(!nb.length){st.pop();continue}const[a,b,dx,dy]=nb[Math.floor(rnd()*nb.length)];sn.add(a+','+b);g[2*b+1][2*a+1]=0;g[2*y+1+dy][2*x+1+dx]=0;st.push([a,b])}
  g[1][0]=0; // exit at the top-left
  const rooms=[];for(let b=0;b<CH;b++)for(let a=0;a<CW;a++)if(a+b>2)rooms.push([2*a+1,2*b+1]);
  shuffle(rooms,rnd);const M={};[[9,'c',1],[10,'c',2],[11,'c',3],[12,'e',1],[13,'e',2],[14,'e',3]].forEach(([id,k,c],i)=>M[rooms[i].join(',')]={bit:BIT(id-1),kind:k,col:c});
  let x=1,y=1,mine=G.T&16128; // items held from the mine (bit mask); kept items count, as M% in MINE.bas
  const before=G.T&(256+512+1024);const cN=['','yellow','green','violet'];
  const cOf=m=>m&256?1:m&512?2:m&1024?3:0,eOf=m=>m&2048?1:m&4096?2:m&8192?3:0;
  const status=()=>{clr(24,31,'k');tc(25,'Use the arrow keys.','w');const w=[];
    if(cOf(mine))w.push(cN[cOf(mine)]+' crystals');if(eOf(mine))w.push('a '+cN[eOf(mine)]+' egg');
    t(1,27,'You have '+(w.length?w.join(' and '):'nothing so far'),'c');t(1,28,'from the mine.','c')};
  const draw=()=>{box(0,0,640,384,'k');
    for(let dy=-2;dy<=2;dy++)for(let dx=-3;dx<=3;dx++){const gx=x+dx,gy=y+dy;if(gx<0||gy<0||gx>=W||gy>=Hh)continue;const X=(dx+3)*40+60,Y=(dy+2)*40+80;
      box(X,Y,40,40,g[gy][gx]?'r':'k');ctx.strokeStyle='#333';ctx.strokeRect(X,Y,40,40);
      const it=M[gx+','+gy];if(it&&!(mine&it.bit)&&!it.gone){ctx.fillStyle=COL[['','y','g','m'][it.col]];ctx.beginPath();if(it.kind==='c'){ctx.moveTo(X+20,Y+6);ctx.lineTo(X+32,Y+20);ctx.lineTo(X+20,Y+34);ctx.lineTo(X+8,Y+20)}else ctx.ellipse(X+20,Y+21,10,14,0,0,7);ctx.fill()}}
    box(60+3*40+8,80+2*40+8,24,24,'r');if(x<=1&&y===1)t(0,0,'Exit','y');tc(1,'T H E   M I N E','y');status()};
  const take=async(it)=>{
    const n=it.kind==='c'?cN[it.col]+' crystals':'a '+cN[it.col]+' egg';
    clr(24,31,'k');t(1,25,'Do you want to take '+(it.kind==='c'?'some '+n:n)+'?','w');t(1,27,'Yes or No','w');
    const a=await pick(12,27,{Y:'Yes',N:'No'},'w');if(a==='N')return false;
    if(it.kind==='c'){if(mine&1792&&!(mine&it.bit)){cls('k');tc(10,'You collected crystals of two different','r');tc(12,'colours.  They exploded!','r');tc(15,'That is the end of your adventure.','y');beep(60,600);await sleep(800);await gameOver();return 'dead'}mine|=it.bit}
    else{if(mine&14336){mine&=~14336;clr(24,31,'k');t(1,25,'Two eggs are too much to carry!','w');t(1,26,'You drop them, and they both break.','w');await space(29);return false}mine|=it.bit}
    return true};
  for(;;){draw();const k=await key(),d={UP:[0,-1],DOWN:[0,1],LEFT:[-1,0],RIGHT:[1,0]}[k];if(!d)continue;
    const nx=x+d[0],ny=y+d[1];if(nx<0&&y===1){ // leave
      clr(24,31,'k');t(1,25,'Do you want to leave the mine?','w');t(10,27,'Yes or No.','w');
      if(await pick(10,29,{Y:'Yes',N:'No'},'w')==='Y')break;continue}
    if(nx<0||ny<0||nx>=W||ny>=Hh||g[ny][nx]){beep(100,40);continue}x=nx;y=ny;beep(250,15);
    const it=M[x+','+y];if(it&&!(mine&it.bit)){draw();const r=await take(it);if(r==='dead')return 'END'}}
  // leaving: crystals need the bag
  cls('k');const newC=mine&1792,hadC=G.T&1792;
  G.T=(G.T&255)|mine; // mine items replace any earlier ones (thrown away or kept)
  if((G.T&1792)!==before&&(G.T&1792)!==0){
    cls('k');tc(2,'You are about to leave the mine.','w');const i=G.T&255?await useItem(''):-1;cls('k');
    if(i===6){lines(2,3,'You put the crystals into the bag.\n\nNow they will keep their power.\n\nYou can leave the mine safely.','w');good()}
    else{lines(2,3,'As you step outside into the sunshine\nthe crystals turn grey and lose\ntheir power.\n\nRemember that the crystals always\nlose their power in sunlight.\n\nYou must keep them in a bag.','w');G.T&=14591;beep(120,300)}
    await space(26)}
  else{cls('k');tc(8,'The sun is shining outside.','w');await sleep(600)}
};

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
    if(i!==3&&i!==5){cls('k');tc(4,'That did not help to open the chest.','g');await sleep(1200);TT='Try again to open the chest';continue}
    cls('k');box(0,0,640,130,'g');t(2,3,'The chest opens.','k','g');chest(true);
    lines(2,10,i===3?'The key fits the lock, and you\nopen the chest.':'You force the lock open with\nthe axe, and open the chest.','g');
    lines(2,15,'Inside the chest is a sea chart.\nIt shows Stegosaurus Straits.\n\nDo you want to take the chart?\n\nYes or No.  Which?','g');
    const a=await pick(20,22,{Y:'Yes',N:'No'},'g');cls('k');G.K=0;
    if(a==='Y'){tc(8,'You take the sea chart.','g');G.T|=128;good()}else{lines(6,6,'As you leave, the wind sweeps\nthrough the wreck, and blows\nthe chart out of the door,\nand out to sea.','y')}
    await space(24);return}
};

// ---- game over ----
async function gameOver(){cls('k');tc(10,'See if you can do better next','y');tc(12,'time you play','y');tc(14,'DINOSAUR','c');tc(16,'DISCOVERY.','c');await space(28,'Press the SPACE BAR to start again.')}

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

// ====================== main ======================
let SKIPTITLE=false;
async function main(){
  for(;;){
    try{
      if(!SKIPTITLE)await title();SKIPTITLE=false;
      for(;;){
        if(G.P===29){const o=await SCENES.island();if(o==='END')break;continue}
        const before=G.P;
        // world() returns on END; island entered via sea sets P=29
        const r=await worldStep();if(r==='END')break;
      }
    }catch(e){if(e===ESC){await saveScreen()}else throw e}
  }
}
async function worldStep(){
  reveal(G.P);
  const m=await askDirection();reveal(...(REVEAL[G.P+lastDir]||[]));
  if(m==='to1'){G.P=1;return}if(m==='to20'){G.P=20;return}if(m==='to24'){G.P=24;return}if(m==='j3'){G.P=3;see('j3');return}
  cls('k');tc(12,'Please wait.','y');await sleep(200);
  return await SCENES[m]();
}
// debug hooks for headless testing: #scene=name&items=..
window.DD={SCENES,get G(){return G},newGame,params,cls};
var main_=main;
(function(){const h=new URLSearchParams(location.hash.slice(1));
  if(h.get('keys'))QUEUE=h.get('keys').split(',');
  if(h.get('scene')){newGame(+h.get('seed')||1);G.T=+h.get('T')||0;G.reg=h.get('reg')==='all'?'all':[];if(h.get('reg')&&h.get('reg')!=='all')reveal(...h.get('reg').split('.').map(Number));if(h.get('P'))G.P=+h.get('P');SKIPTITLE=true;
    const s=h.get('scene');window.__dbg=async()=>{if(s==='map')await askDirection();else if(s==='title')await title();else await SCENES[s]()};
    main_=()=>window.__dbg();}
})();
main_().catch(e=>{if(e!==ESC)console.error(e)});
