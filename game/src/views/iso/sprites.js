// Sprite layer for the modern view. The art functions in art.js still take a Graphics object (so every scene keeps working); when the
// sprite SVGs are loaded they attach an Image to that Graphics and a per-frame sync makes the Image follow its position, scale,
// alpha, depth and visibility. If a sprite is missing, art.js falls back to its old vector drawing.
import {META} from './spritemeta.js';
let scene=null,pairs=[];
const RASTER=2;                                   // SVGs are rasterised at 2x and drawn at half scale, so they stay sharp when the screen is large
export function preloadSprites(loader){for(const k of Object.keys(META))loader.svg(k,`${import.meta.env.BASE_URL}sprites/${k}.svg`,{scale:RASTER})}
export function initSprites(s){scene=s;pairs=[];s.events.on('update',sync)}
const kill=g=>{pairs=pairs.filter(p=>{if(p.g!==g)return true;p.img.destroy();return false})};
function sync(){
  for(let i=pairs.length-1;i>=0;i--){const p=pairs[i],{g,img}=p;
    if(!g.scene||!img.scene){if(img.scene)img.destroy();pairs.splice(i,1);continue}
    img.setPosition(g.x+p.ox*g.scaleX,g.y+p.oy*g.scaleY).setScale(g.scaleX*p.s,g.scaleY*p.s).setAlpha(g.alpha*p.a).setVisible(g.visible).setDepth(g.depth+.01).setAngle(g.angle)}}
// Attach sprite `key` to graphics `g`: its origin sits at (ox,oy) in g's local space. Returns false if the sprite isn't loaded.
export function sprite(g,key,ox=0,oy=0,{s=1,tint,a=1}={}){
  if(!scene||!META[key]||!scene.textures.exists(key))return false;
  if(!g.__sprites){g.__sprites=true;const clear=g.clear;g.clear=function(){kill(g);return clear.call(this)}}   // redraw = start again
  const[w,h,tx,ty]=META[key],img=scene.add.image(0,0,key).setOrigin(tx/w,ty/h);if(tint!=null)img.setTint(tint);
  g.once('destroy',()=>kill(g));
  pairs.push({g,img,ox,oy,s:s/RASTER,a});return true}
