import {ctx,COL,FG,cls,box,t,tc,lines,sleep,beep,good,key} from '../engine.js';
import {space,pick,cursor,SCENES} from '../ui.js';
import {G,see,reveal} from '../../../core/state.js';
import {shuffle} from '../../../core/puzzles.js';
import {dropIfOverloaded} from '../../../core/rules.js';
import {ITEMS,BIT} from '../../../data/items.js';
import {WORDS} from '../../../data/words.js';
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
