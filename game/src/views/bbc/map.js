import {ctx,COL,t,clr,key} from './engine.js';
import {pick,cursor} from './ui.js';
import {G} from '../../core/state.js';
import {NODEXY,MOVES,DIRNAME,INTO} from '../../data/world.js';
import {MAP1_B64,MAP1_RECTS} from '../../data/map1.js';
export const MAPPX=(()=>{const b=atob(MAP1_B64),o=new Uint8Array(64000);for(let i=0;i<16000;i++){const v=b.charCodeAt(i);for(let k=0;k<4;k++)o[i*4+k]=(v>>(2*k))&3}return o})();
export const mapCanvas=document.createElement('canvas');mapCanvas.width=320;mapCanvas.height=200;
const CLASSIC={Y:[240,240,0,255],R:[232,0,26,255],B:[16,32,255,255],L:[232,0,26,255]};
// Redraws the map for the explored regions. The Modern view passes its own canvas and palette: Y paper, R outlines, L explored land, B sea.
export function renderMap(cv=mapCanvas,pal=CLASSIC){
  const all=G.reg==='all',regs=all?[]:(G.reg||[]),key=all?'all':regs.slice().sort((a,b)=>a-b).join(',');if(key===cv.mapKey)return;cv.mapKey=key;
  const mask=new Uint8Array(64000);
  for(const n of regs){const r=MAP1_RECTS[n-1];if(!r||n>29)continue;const[M,N,O,P]=r;for(let y=N*8;y<=Math.min(199,P*8+7);y++)for(let x=M*8;x<=O*8+7;x++)mask[y*320+x]=1}
  const sea=all||regs.includes(30),im=cv.getContext('2d').createImageData(320,200);
  for(let i=0;i<64000;i++){const c=MAPPX[i];let col=pal.Y;
    if(c===1)col=pal.R;else if(c===3&&(all||mask[i]))col=pal.L;else if(c===2&&sea)col=pal.B;
    im.data.set(col,i*4)}
  cv.getContext('2d').putImageData(im,0,0)}
export function drawMap(blink){
  renderMap();ctx.imageSmoothingEnabled=false;ctx.drawImage(mapCanvas,0,0,640,400);
  if(blink&&NODEXY[G.P]){const[X,Y]=NODEXY[G.P],x=X/2,y=(1024-Y)/2;ctx.strokeStyle=COL.k;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-8,y-8);ctx.lineTo(x+8,y+8);ctx.moveTo(x+8,y-8);ctx.lineTo(x-8,y+8);ctx.stroke()}
}
export async function askDirection(){
  const mv=MOVES[G.P],into=INTO[G.P];
  const place=into?`the ${into}`:'';
  let blink=0,stop=false;const iv=setInterval(()=>{blink^=1;drawMap(blink)},450);drawMap(1);
  clr(20,31,'r');
  try{
    t(1,21,into?`You are outside ${place}.`:'You are at a junction.','y','r');t(1,27,'Which way do you want to go?','y','r');
    t(2,29,Object.keys(mv).map(d=>d==='I'?`Into the ${into}`:DIRNAME[d]).join(', ')+'.','y','r');t(1,31,'Which?','y','r');cursor(8,31);
    const opts={};for(const d in mv)opts[d]=d==='I'?`Into the ${into}`:DIRNAME[d];
    const k=await pick(10,31,opts);return k;
  }finally{clearInterval(iv)}
}
