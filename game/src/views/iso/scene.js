import Phaser from 'phaser';
import {key,cancelKey} from '../bbc/engine.js';
import {CANCEL,G} from '../../core/state.js';
import {ITEMS,BIT} from '../../data/items.js';
import {drawIcon} from './art.js';

export const W=1280,H=720,FONT='"Segoe UI",Roboto,Arial,sans-serif';
export const iso={scene:null,objs:[],anyClick:false};
export class IsoScene extends Phaser.Scene{
  constructor(){super({key:'iso',active:true})}
  create(){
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
export function reset(){iso.objs.forEach(o=>o.destroy());iso.objs=[];iso.scene.tweens.killAll()}
export const gfx=(depth=0,x=0,y=0)=>track(iso.scene.add.graphics({x,y})).setDepth(depth);
export const txt=(x,y,s,o={})=>track(iso.scene.add.text(x,y,s,{fontFamily:FONT,fontSize:'20px',color:'#f4efe0',resolution:2,...o})).setDepth(o.depth??8000);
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
    g.fillStyle(0x000000,.35);g.fillRoundedRect(p.x-size/2+3,p.y-size/2+3,size-6,size-6,10);
    g.lineStyle(2,has?0xd9b95a:0x4a5a48,1);g.strokeRoundedRect(p.x-size/2+3,p.y-size/2+3,size-6,size-6,10);
    if(has)drawIcon(g,i,p.x,p.y,1.25)}
}
// A centred message; resolves on SPACE / ENTER / click.
export async function say(text,{title='',wait='Press SPACE or click to continue'}={}){
  const D=9000;const v=gfx(D);v.fillStyle(0,.55);v.fillRect(0,0,W,H);
  const p=gfx(D+1);panel(p,W/2-390,H/2-180,780,360);
  if(title)txt(W/2,H/2-150,title,{fontSize:'28px',color:'#f3d77a',depth:D+2}).setOrigin(.5,0);
  txt(W/2,H/2-(title?90:130),text,{fontSize:'24px',wordWrap:{width:700},align:'center',lineSpacing:6,depth:D+2}).setOrigin(.5,0);
  txt(W/2,H/2+135,wait,{fontSize:'17px',color:'#9fb08e',depth:D+2}).setOrigin(.5,0);
  iso.anyClick=true;
  try{for(;;){const ev=await next();if(ev.k==='SPACE'||ev.k==='ENTER'||ev.click)break}}
  finally{iso.anyClick=false}
}
