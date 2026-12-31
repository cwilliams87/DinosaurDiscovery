import {WORDS,ANA,CLIFFW,QWORDS} from '../data/words.js';
import {BIT} from '../data/items.js';
import {mulberry,seq} from './rules.js';
// Pure puzzle generators: no drawing, no input. Both views build their scenes from these.
export function shuffle(a,rnd=Math.random){for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export const pickRand=a=>a[Math.floor(Math.random()*a.length)];
export function makeWordSearch(){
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
export function makeTunnel(){
  const S=32,R=Math.random()<.5?1:2,R2=Math.random()*6.2,R3=40+Math.floor(Math.random()*32),col=[];
  for(let I=16-S;I<=1263;I+=S){let H=150+140*Math.cos(R2+I/R3);if(H<36)H=36;if(I>1263-2*S)H=40;
    let M=350-(H<=40?1:0)*Math.random()*40-(H>40?1:0)*Math.random()*80;M+=R===1?Math.abs(I*.7-400):400-Math.abs(I*.7-400);
    if(I>1264-S)H=30;let C=Math.max(236,M-H/2),D=Math.min(1016,M+H/2);
    if(C===236&&D<266)D=266;else if(D===1016&&C>986)C=986;col.push({x:Math.max(0,I),c:C,d:D})}
  const rng=x=>{x=Math.max(col[0].x,Math.min(x,col[col.length-1].x));let i=0;while(i<col.length-2&&col[i+1].x<x)i++;const a=col[i],b=col[i+1],f=(x-a.x)/((b.x-a.x)||1);return[a.c+(b.c-a.c)*f,a.d+(b.d-a.d)*f]};
  return{col,rng}}
export function makeSwampMaze(W,H){
  const wall=Array.from({length:H},()=>Array.from({length:W},()=>({E:true,S:true})));
  const seen=Array.from({length:H},()=>Array(W).fill(false)),st=[[0,0]];seen[0][0]=true;
  while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b,a,b]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&!seen[b][a]);
    if(!nb.length){st.pop();continue}const[a,b,dx,dy]=nb[Math.floor(Math.random()*nb.length)];seen[b][a]=true;
    if(dx===1)wall[y][x].E=false;if(dx===-1)wall[y][a].E=false;if(dy===1)wall[y][x].S=false;if(dy===-1)wall[b][x].S=false;st.push([a,b])}
  return wall}
export function makeMine(R,gaps){
  const CW=9,CH=11,W=CW*2+1,Hh=CH*2+1,g=Array.from({length:Hh},()=>Array(W).fill(1)),st=[[0,0]],sn=new Set(['0,0']);g[1][1]=0;
  const rnd=mulberry(R*7+gaps);
  while(st.length){const[x,y]=st[st.length-1],nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[x+a,y+b,a,b]).filter(([a,b])=>a>=0&&b>=0&&a<CW&&b<CH&&!sn.has(a+','+b));
    if(!nb.length){st.pop();continue}const[a,b,dx,dy]=nb[Math.floor(rnd()*nb.length)];sn.add(a+','+b);g[2*b+1][2*a+1]=0;g[2*y+1+dy][2*x+1+dx]=0;st.push([a,b])}
  g[1][0]=0; // exit at the top-left
  const rooms=[];for(let b=0;b<CH;b++)for(let a=0;a<CW;a++)if(a+b>2)rooms.push([2*a+1,2*b+1]);
  shuffle(rooms,rnd);const M={};[[9,'c',1],[10,'c',2],[11,'c',3],[12,'e',1],[13,'e',2],[14,'e',3]].forEach(([id,k,c],i)=>M[rooms[i].join(',')]={bit:BIT(id-1),kind:k,col:c});
  return{W,Hh,g,M}}
export function desertLayout(R){
  const tr=seq(R+200,8);let tx,ty,n=0;do{tx=24+Math.floor(tr[n%8]*12);ty=2+Math.floor(tr[(n+1)%8]*20);n+=2;if(n>7)n=0,tr[0]=Math.random(),tr[1]=Math.random()}while(ty>tx-10||tx+ty>55);
  const block=(x,y)=>x<1||x>38||y<1||y>22||(x>=12&&x<=13&&(y<=8||y>=14))||(x>=20&&x<=22&&y>=5&&y<=7)||(x>=28&&x<=30&&y>=14&&y<=16&&!(x===tx&&y===ty));
  return{tx,ty,block}}
const WS_DIR={UP:[-1,0],DOWN:[1,0],LEFT:[0,-1],RIGHT:[0,1]};
// The shed word search as state: the cursor may only step onto cells that belong to a word; every cell it visits is "seen".
export function createWordSearch(){
  const{g,words,solid}=makeWordSearch(),seen=new Set([0]);
  const ws={g,words,solid,seen,r:0,c:0,order:shuffle(words.map(w=>w.w)),
    move(dir){const d=WS_DIR[dir];if(!d)return false;const nr=ws.r+d[0],nc=ws.c+d[1];
      if(nr<0||nc<0||nr>7||nc>7||!solid.has(nr*8+nc))return false;ws.r=nr;ws.c=nc;seen.add(nr*8+nc);return true},
    wordDone:w=>words.find(x=>x.w===w).cells.every(([a,b])=>seen.has(a*8+b)),
    done:()=>words.every(w=>w.cells.every(([a,b])=>seen.has(a*8+b)))};
  return ws}
// Forest magic word: a Caesar shift X (-1..2, never 0) and a word (<=9 letters) shown encoded.
export function makeForestCode(rnd=Math.random){
  let X=Math.floor(rnd()*4)-1;if(X===0)X=-2;
  const shift=(ch,n)=>String.fromCharCode(65+((ch.charCodeAt(0)-65+n)%26+26)%26);
  const pool=WORDS.filter(w=>w.length<=9),word=pool[Math.floor(rnd()*pool.length)];
  return{X,word,enc:[...word].map(c=>shift(c,-X)).join(''),
    table:[0,1,2,3,4].map(i=>[String.fromCharCode(65+i),shift(String.fromCharCode(65+i),X)])}; // "A stands for <shift>"
}
// Snakes: question n (0..2) uses word list ANA[n]; the scramble never equals the word.
export function makeAnagram(n){
  const word=pickRand(ANA[n]);let scrambled;do{scrambled=shuffle([...word]).join('')}while(scrambled===word);
  return{word,scrambled}}
// Cliff: four words shown in random order; the player types them in alphabetical order.
export function makeCliffWords(){const words=shuffle(CLIFFW.slice()).slice(0,4);return{words,sorted:words.slice().sort()}}
// Quicksand hangman: 12 lives. guess() returns 'repeat' (no penalty), 'hit' or 'miss'.
export function createHangman(){
  const word=pickRand(QWORDS),h={word,lives:12,tried:new Set(),got:new Set(),
    guess(k){if(h.tried.has(k))return'repeat';h.tried.add(k);if(word.includes(k)){h.got.add(k);return'hit'}h.lives--;return'miss'},
    won:()=>[...word].every(c=>h.got.has(c)),lost:()=>h.lives<=0};
  return h}
