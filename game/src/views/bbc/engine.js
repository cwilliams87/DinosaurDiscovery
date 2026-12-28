import {ESC,CANCEL,flags} from '../../core/state.js';
export const cv=Object.assign(document.createElement('canvas'),{width:640,height:512}),ctx=cv.getContext('2d');
export const COL={k:'#000',r:'#e8001a',g:'#00d800',y:'#f0f000',b:'#1020ff',m:'#e000e0',c:'#00e0e0',w:'#ffffff'};
export let FG='y',BG='k';
ctx.font='bold 15px "Courier New",monospace';ctx.textBaseline='middle';ctx.textAlign='center';
export function cls(bg='k',border=null){BG=bg;ctx.fillStyle=COL[bg];ctx.fillRect(0,0,640,512);if(border){ctx.strokeStyle=COL[border];ctx.lineWidth=14;ctx.strokeRect(7,7,626,498)}}
export function box(x,y,w,h,c){ctx.fillStyle=COL[c];ctx.fillRect(x,y,w,h)}
export function t(col,row,s,fg=FG,bg=null){for(let i=0;i<s.length;i++){const x=(col+i)*16,y=row*16;if(bg){ctx.fillStyle=COL[bg];ctx.fillRect(x,y,16,16)}ctx.fillStyle=COL[fg];ctx.fillText(s[i],x+8,y+9)}}
export function tc(row,s,fg=FG,bg=null){t(Math.floor((40-s.length)/2),row,s,fg,bg)}
export function lines(col,row,s,fg=FG){s.split('\n').forEach((l,i)=>t(col,row+i,l,fg))}
export function clr(r0,r1,bg=BG){box(0,r0*16,640,(r1-r0+1)*16,bg)}
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export let beepCtx;export function beep(f=220,ms=80){try{beepCtx=beepCtx||new AudioContext();const o=beepCtx.createOscillator(),g=beepCtx.createGain();o.frequency.value=f;o.type='square';g.gain.value=.04;o.connect(g);g.connect(beepCtx.destination);o.start();o.stop(beepCtx.currentTime+ms/1000)}catch(e){}}
export const good=()=>{beep(660,90);setTimeout(()=>beep(880,120),100)};
// ---- keyboard ----
export const held=new Set();let waiter=null,waiterRej=null;
export const KN={ArrowUp:'UP',ArrowDown:'DOWN',ArrowLeft:'LEFT',ArrowRight:'RIGHT',' ':'SPACE',Enter:'ENTER',Backspace:'BACK',Delete:'BACK',Escape:'ESC'};
addEventListener('keydown',e=>{
  let k=KN[e.key]||(e.key.length===1?e.key.toUpperCase():null);if(!k)return;
  if(k in{UP:1,DOWN:1,LEFT:1,RIGHT:1,SPACE:1,BACK:1})e.preventDefault();
  held.add(k);if(waiter){const w=waiter;waiter=null;w(k)}});
addEventListener('keyup',e=>{const k=KN[e.key]||(e.key.length===1?e.key.toUpperCase():null);held.delete(k)});
addEventListener('blur',()=>held.clear());
export const QUEUE=[];
export function key(){if(flags.cancel)return Promise.reject(CANCEL);if(QUEUE.length){const k=QUEUE.shift();return k==='ESC'?Promise.reject(ESC):Promise.resolve(k)}held.clear();return new Promise((res,rej)=>{waiterRej=rej;waiter=k=>k==='ESC'&&!NOSAVE?rej(ESC):res(k)})}
// Drop a pending key() without resolving it (cancelKey), or reject it (abortKey).
export const cancelKey=()=>{waiter=null;waiterRej=null};
export function abortKey(reason){const r=waiterRej;cancelKey();if(r)r(reason)}
export let NOSAVE=false;export const setNoSave=v=>{NOSAVE=v};
export function dino(x,y,s,c){ctx.fillStyle=COL[c];ctx.beginPath();const P=[[0,0],[28,-8],[44,-12],[56,-8],[64,-20],[70,-14],[66,-6],[60,0],[72,8],[88,10],[104,6],[110,10],[100,16],[84,16],[72,20],[70,30],[64,30],[62,20],[40,20],[38,30],[32,30],[30,20],[12,12]];P.forEach(([a,b],i)=>{i?ctx.lineTo(x+a*s,y+b*s):ctx.moveTo(x+a*s,y+b*s)});ctx.closePath();ctx.fill()}
export function tree(cx,top){ctx.fillStyle=COL.m;for(let r=0;r<6;r++)for(let c=-r;c<=r;c+=2){const x=cx+c*14,y=top+r*18;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+14,y+9);ctx.lineTo(x,y+18);ctx.lineTo(x-14,y+9);ctx.fill()}ctx.fillStyle=COL.k;ctx.fillRect(cx-3,top+90,6,70)}
// ---- real-time helper: run fn(dtSeconds) each frame until it returns a value ----
export function loop(fn){return new Promise((res,rej)=>{let last=performance.now(),dead=false;
  const esc=e=>{if(e.key==='Escape'){dead=true;removeEventListener('keydown',esc);rej(ESC)}};addEventListener('keydown',esc);
  const f=now=>{if(dead)return;if(flags.cancel){dead=true;removeEventListener('keydown',esc);rej(CANCEL);return}const dt=Math.min(.05,(now-last)/1000);last=now;const r=fn(dt);if(r!==undefined){removeEventListener('keydown',esc);res(r)}else requestAnimationFrame(f)};requestAnimationFrame(f)})}
export const good_=()=>beep(520,40);
