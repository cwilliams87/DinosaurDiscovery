// Sprite layer for the modern view (SNES-style pixel art). The art functions in art.js take a Graphics object so every scene keeps
// working; when the sprite PNGs are loaded they attach an Image to that Graphics and a per-frame sync makes the Image follow its
// position, scale, alpha, depth and visibility. A missing sprite falls back to art.js's vector drawing.
// Sprites are tiny (1 art pixel = 3 screen pixels at scale 1) and drawn with nearest-neighbour filtering so the pixels stay hard.
import Phaser from 'phaser';
import {META} from './spritemeta.js';
let scene=null,pairs=[];
export function preloadSprites(loader){for(const k of Object.keys(META))loader.image(k,`${import.meta.env.BASE_URL}sprites/${k}.png`)}
export function initSprites(s){scene=s;pairs=[];for(const k of Object.keys(META))if(s.textures.exists(k))s.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);s.events.on('update',sync)}
const kill=g=>{pairs=pairs.filter(p=>{if(p.g!==g)return true;p.img.destroy();return false})};
function sync(){
  for(let i=pairs.length-1;i>=0;i--){const p=pairs[i],{g,img}=p;
    if(!g.scene||!img.scene){if(img.scene)img.destroy();pairs.splice(i,1);continue}
    img.setPosition(g.x+p.ox*g.scaleX,g.y+p.oy*g.scaleY).setScale(g.scaleX*p.s,g.scaleY*p.s).setAlpha(g.alpha*p.a).setVisible(g.visible).setDepth(g.depth+.01).setAngle(g.angle)}}
// Attach sprite `key` to graphics `g`: its origin sits at (ox,oy) in g's local space. Returns false if the sprite isn't loaded.
export function sprite(g,key,ox=0,oy=0,{s=1,tint,a=1}={}){
  if(!scene||!META[key]||!scene.textures.exists(key))return false;
  if(!g.__sprites){g.__sprites=true;const clear=g.clear;g.clear=function(){kill(g);return clear.call(this)}}   // redraw = start again
  const[w,h,tx,ty,k]=META[key],img=scene.add.image(0,0,key).setOrigin(tx/w,ty/h);if(tint!=null)img.setTint(tint);
  let z=s*k;if(k===2)z=Math.max(2,Math.round(z));                                          // icons: whole-number scales only
  g.once('destroy',()=>kill(g));
  pairs.push({g,img,ox,oy,s:z,a});return true}
