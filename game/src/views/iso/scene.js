import Phaser from 'phaser';
import {preloadSprites,initSprites} from './sprites.js';
import {key,cancelKey} from '../bbc/engine.js';
import {CANCEL,G} from '../../core/state.js';
import {ITEMS,BIT} from '../../data/items.js';
import {drawIcon} from './art.js';
import {setGrid} from './proj.js';
const Graphics=Phaser.GameObjects.Graphics;
// Pixel UI: every rounded rectangle in the modern view becomes a stepped, pixel-cornered one (3 px steps), so panels, buttons and chips
// match the sprites. One patch on Graphics beats editing 30 call sites. shortcut: radius is only small vs large (1 or 2 steps).
const stair=(x,y,w,h,r)=>{const s=3,n=r>=14?2:1,a=n*s,pts=n===2?[[a,0],[w-a,0],[w-a,s],[w-s,s],[w-s,2*s],[w,2*s],[w,h-2*s],[w-s,h-2*s],[w-s,h-s],[w-a,h-s],[w-a,h],[a,h],[a,h-s],[s,h-s],[s,h-2*s],[0,h-2*s],[0,2*s],[s,2*s],[s,s],[a,s]]
    :[[s,0],[w-s,0],[w-s,s],[w,s],[w,h-s],[w-s,h-s],[w-s,h],[s,h],[s,h-s],[0,h-s],[0,s],[s,s]];
  return pts.map(([px,py])=>({x:x+px,y:y+py}))};
Graphics.prototype.fillRoundedRect=function(x,y,w,h,r=8){this.fillPoints(stair(x,y,w,h,r),true);return this};
Graphics.prototype.strokeRoundedRect=function(x,y,w,h,r=8){this.strokePoints(stair(x,y,w,h,r),true);return this};

import {beep} from '../bbc/engine.js';

export const W=1280,H=720,FONT='"Dino Pixel","Segoe UI",Arial,sans-serif';
export const iso={scene:null,objs:[],anyClick:false};
export class IsoScene extends Phaser.Scene{
  constructor(){super({key:'iso',active:true})}
  preload(){preloadSprites(this.load)}
  create(){
    initSprites(this);
    iso.scene=this;this.cameras.main.setBackgroundColor('#14231b');
    this.input.on('pointerdown',()=>{if(iso.anyClick)post({click:true})});
    this.game.events.emit('iso-ready');
  }
}
// ---- input: one mailbox fed by keys (shared with the classic view's key()) and by pointer events ----
const mail={res:null};
export function post(ev){if(mail.res){const r=mail.res;mail.res=null;r(ev)}}
export const cancel=()=>post({cancel:true});
export function next(){
  return new Promise((res,rej)=>{mail.res=ev=>ev.cancel?rej(CANCEL):res(ev);key().then(k=>post({k}),rej)})
    .finally(()=>{cancelKey();mail.res=null});
}
// ---- object helpers: everything created here is destroyed by reset() ----
const track=o=>{iso.objs.push(o);return o};
export function reset(){iso.objs.forEach(o=>o.destroy());iso.objs=[];iso.scene.tweens.killAll();setGrid(48)}
export const gfx=(depth=0,x=0,y=0)=>track(iso.scene.add.graphics({x,y})).setDepth(depth);
// The pixel font's grid is em/10, so sizes snap to multiples of 5px (whole or half screen pixels per font pixel).
const snap=f=>Math.max(10,Math.round(parseFloat(f)/5)*5)+'px';
export const txt=(x,y,s,o={})=>track(iso.scene.add.text(x,y,s,{fontFamily:FONT,color:'#f4efe0',resolution:2,...o,fontSize:snap(o.fontSize??20)})).setDepth(o.depth??8000);
export function zone(x,y,w,h,onDown,over,out){
  const z=track(iso.scene.add.zone(x,y,w,h)).setInteractive({useHandCursor:true});
  z.on('pointerdown',()=>onDown&&onDown());if(over)z.on('pointerover',over);if(out)z.on('pointerout',out);return z}
export const tween=(target,props,duration=300,ease='Sine.easeInOut')=>new Promise(res=>iso.scene.tweens.add({targets:target,...props,duration,ease,onComplete:res}));
export function panel(g,x,y,w,h,o={}){
  g.fillStyle(0x000000,.35);g.fillRoundedRect(x+4,y+6,w,h,16);
  g.fillStyle(o.fill??0x1c2230,o.alpha??.94);g.fillRoundedRect(x,y,w,h,16);
  g.lineStyle(2,o.stroke??0xd9b95a,1);g.strokeRoundedRect(x,y,w,h,16)}
export function bar(s){const g=gfx(7000);g.fillStyle(0x0b120e,.8);g.fillRect(0,H-64,W,64);
  return txt(W/2,H-32,s,{fontSize:'20px',color:'#d9e6c8',depth:7001}).setOrigin(.5)}
// Inventory icons: item i (0..6) sits in slot i; filled if carried.
export const slotPos=(i,x0=0,y0=0,cols=7,size=58)=>({x:x0+(i%cols)*size+size/2,y:y0+Math.floor(i/cols)*size+size/2});
export function inventory(x0,y0,{cols=7,size=58,label=true}={}){
  const g=gfx(7500);if(label)txt(x0,y0-34,'You are carrying:',{fontSize:'18px',color:'#c9d6b8'});
  for(let i=0;i<7;i++){const p=slotPos(i,x0,y0,cols,size),has=G.T&BIT(i);
    const a=p.x-size/2+3,b=p.y-size/2+3,n=size-6;
    g.fillStyle(0x1b1420);g.fillRect(a,b,n,n);g.fillStyle(0x0b120e,.8);g.fillRect(a+4,b+4,n-8,n-8);       // outline, then a pixel frame around a dark well
    g.fillStyle(has?0xd9b95a:0x4a5a48);g.fillRect(a+2,b+2,n-4,2);g.fillRect(a+2,b+2,2,n-4);g.fillStyle(has?0x8a6a2a:0x2c382c);g.fillRect(a+2,b+n-4,n-4,2);g.fillRect(a+n-4,b+2,2,n-4);
    if(has)drawIcon(g,i,p.x,p.y,1.25)}
}
// Objects created after scope() are destroyed by the returned function (for modal panels).
export const scope=()=>{const m=iso.objs.length;return()=>iso.objs.splice(m).forEach(o=>o.destroy())};
export const reflow=s=>s.replace(/(?<!\n)\n(?!\n)/g,' ');      // drop the classic view's 40-column line breaks, keep paragraphs
export const MONO='"Cascadia Mono",Consolas,"Courier New",monospace';
// Wait for SPACE / ENTER / any click.
export async function dismiss(){
  iso.anyClick=true;
  try{for(;;){const ev=await next();if(ev.k==='SPACE'||ev.k==='ENTER'||ev.click)return}}finally{iso.anyClick=false}
}
// A centred message; resolves on SPACE / ENTER / click.
export async function say(text,{title='',wait='Press SPACE or click to continue'}={}){
  const close=scope(),D=9000;const v=gfx(D);v.fillStyle(0,.55);v.fillRect(0,0,W,H);
  const p=gfx(D+1);panel(p,W/2-390,H/2-180,780,360);
  if(title)txt(W/2,H/2-150,title,{fontSize:'28px',color:'#f3d77a',depth:D+2}).setOrigin(.5,0);
  txt(W/2,H/2-(title?90:130),text,{fontSize:'24px',wordWrap:{width:700},align:'center',lineSpacing:6,depth:D+2}).setOrigin(.5,0);
  txt(W/2,H/2+135,wait,{fontSize:'17px',color:'#9fb08e',depth:D+2}).setOrigin(.5,0);
  try{await dismiss()}finally{close()}
}
// A dialogue panel with answer buttons; answered by clicking a button or pressing its key. Returns the option key.
// options: {Y:'Yes'}; icons: {key:itemIndex} draws that tool's icon on the button; at: 'right' | 'bottom'.
export async function ask({title='',text='',options,icons={},at='right',size=22,type=false}){
  const close=scope(),D=9000,keys=Object.keys(options),right=at==='right',w=right?450:860,x=right?W-w-24:(W-w)/2;
  const body=txt(x+28,0,text,{fontSize:size+'px',wordWrap:{width:w-56},lineSpacing:6,depth:D+3});
  const th=text?body.height+18:0,titleH=title?46:0,bh=48,gap=10,bw=right?w-56:(w-56-gap*(keys.length-1))/keys.length;
  const h=26+titleH+th+(right?keys.length*(bh+gap):bh+gap)+14,y=right?Math.max(60,(H-64-h)/2):H-64-h-14;
  const pg=gfx(D+1);panel(pg,x,y,w,h);
  if(title)txt(x+28,y+22,title,{fontSize:'25px',color:'#f3d77a',depth:D+3});
  body.setPosition(x+28,y+26+titleH);
  const by0=y+26+titleH+th;
  keys.forEach((k,i)=>{
    const bx=right?x+28:x+28+i*(bw+gap),by=right?by0+i*(bh+gap):by0;
    const g=gfx(D+2),draw=on=>{g.clear();g.fillStyle(on?0x4a6a96:0x2b3a52);g.fillRoundedRect(bx,by,bw,bh,10);g.lineStyle(2,on?0xf3d77a:0x6b7f9e);g.strokeRoundedRect(bx,by,bw,bh,10)};draw(false);
    if(icons[k]!=null)drawIcon(g,icons[k],bx+30,by+bh/2,1.1);
    txt(bx+(icons[k]!=null?58:16),by+bh/2,`${options[k]}`,{fontSize:'21px',depth:D+3}).setOrigin(0,.5);
    if(k.length===1)txt(bx+bw-14,by+bh/2,k,{fontSize:'16px',color:'#f3d77a',depth:D+3}).setOrigin(1,.5);
    zone(bx+bw/2,by+bh/2,bw,bh,()=>post({opt:k}),()=>draw(true),()=>draw(false));
  });
  let tw=null;
  if(type){let n=0;body.setText('');// layout above was measured on the full text, so the panel does not jump
    tw=iso.scene.time.addEvent({delay:28,loop:true,callback:()=>{n++;body.setText(text.slice(0,n));if(/\S/.test(text[n-1])&&n%2)beep(130+Math.random()*90,28);if(n>=text.length){tw.remove();tw=null}}})}
  try{for(;;){const ev=await next(),k=ev.opt??ev.k;
    if(tw&&(k==='SPACE'||k==='ENTER')){tw.remove();tw=null;body.setText(text);continue}// first press shows the rest of the text
    if(keys.includes(k))return k;
    if(keys.length===1&&(ev.k==='ENTER'||ev.k==='SPACE'))return keys[0]}}
  finally{if(tw)tw.remove();close()}
}
// Pick one of the carried items to use (the classic useItem). Returns its ITEMS index, or -1 for none / nothing carried.
export async function chooseItem(text,{title='Which one will you use?'}={}){
  const have=ITEMS.map((n,i)=>i).filter(i=>G.T&BIT(i));if(!have.length)return -1;
  const options={},icons={};for(const i of have){const k=ITEMS[i][0].toUpperCase();if(!options[k]){options[k]=ITEMS[i];icons[k]=i}}
  options.N='None of them';
  const k=await ask({title,text,options,icons});return k==='N'?-1:icons[k];
}
export const buzz=()=>beep(110,70);
// The classic game-over screen.
export const gameOver=()=>ask({title:'Game over',text:'See if you can do better next time you play\n\nDINOSAUR DISCOVERY.',options:{SPACE:'Start again'},at:'right'});
