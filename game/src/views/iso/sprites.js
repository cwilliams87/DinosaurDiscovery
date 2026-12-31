// Sprite layer for the modern view (SNES-style pixel art). The art functions in art.js take a Graphics object so every scene keeps
// working; when the sprite PNGs are loaded they attach an Image to that Graphics and a per-frame sync makes the Image follow its
// position, scale, alpha, depth and visibility. A missing sprite falls back to art.js's vector drawing.
// Sprites are tiny (1 art pixel = 3 screen pixels at scale 1) and drawn with nearest-neighbour filtering so the pixels stay hard.
import Phaser from 'phaser';
import {META} from './spritemeta.js';
import {PX} from './proj.js';
let scene=null,pairs=[];
export function preloadSprites(loader){for(const k of Object.keys(META))loader.image(k,`${import.meta.env.BASE_URL}sprites/${k}.png`)}
export function initSprites(s){scene=s;pairs=[];for(const k of Object.keys(META))if(s.textures.exists(k))s.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);s.events.on('update',sync)}
const kill=g=>{pairs=pairs.filter(p=>{if(p.g!==g)return true;p.img.destroy();return false})};
function sync(){
  for(let i=pairs.length-1;i>=0;i--){const p=pairs[i],{g,img}=p;
    if(!g.scene||!img.scene){if(img.scene)img.destroy();pairs.splice(i,1);continue}
    if(p.walk)walk(p,g,img);else if(p.idle)idle(p,img);
    img.setPosition(g.x+p.ox*g.scaleX,g.y+p.oy*g.scaleY).setScale(g.scaleX*p.s,g.scaleY*p.s).setAlpha(g.alpha*p.a).setVisible(g.visible).setDepth(g.depth+.01).setAngle(g.angle)}}
// Walk cycle: the sprite's frames are `<walk>-<d|u|s><0|1|2>` (down, up, side-facing-right; 0 = standing). Whatever moves the Graphics
// (tween, step, loop) drives it: moving by more than a pixel or so per frame plays the stride for a moment, then it stands.
const STRIDE=[1,0,2,0],FRAME_MS=110,HOLD_MS=240;
// Idle: sprites with a `<key>-i1` frame sink a pixel every ~700ms (slow breathing), out of step per sprite.
function idle(p,img){const key=Math.floor((scene.time.now+p.ph)/700)%2?`${p.idle}-i1`:p.idle;if(img.texture.key!==key)img.setTexture(key)}
function walk(p,g,img){
  if(p.lx==null){p.lx=g.x;p.ly=g.y;return}
  const dx=g.x-p.lx,dy=g.y-p.ly,now=scene.time.now;p.lx=g.x;p.ly=g.y;
  if(Math.hypot(dx,dy)>.4){p.until=now+HOLD_MS;p.dir=Math.abs(dx)>Math.abs(dy)?'s':dy<0?'u':'d';if(p.dir==='s')p.flip=dx<0}
  const fr=now<p.until?STRIDE[Math.floor(now/FRAME_MS)%4]:0,key=`${p.walk}-${p.dir}${fr}`;
  if(img.texture.key!==key&&scene.textures.exists(key))img.setTexture(key);
  img.setFlipX(p.dir==='s'&&p.flip)}
// Attach sprite `key` to graphics `g`: its origin sits at (ox,oy) in g's local space. Returns false if the sprite isn't loaded.
export function sprite(g,key,ox=0,oy=0,{s=1,tint,a=1,walk,px}={}){   // px: screen pixels per art pixel, overriding the scene's grid
  if(!scene||!META[key]||!scene.textures.exists(key))return false;
  if(!g.__sprites){g.__sprites=true;const clear=g.clear;g.clear=function(){kill(g);return clear.call(this)}}   // redraw = start again
  const[w,h,tx,ty,k]=META[key],img=scene.add.image(0,0,key).setOrigin(tx/w,ty/h);if(tint!=null)img.setTint(tint);
  let z=px!=null?px*s:s*(k===3?PX:k);if(k===2)z=Math.max(2,Math.round(z));                                          // icons: whole-number scales only
  g.once('destroy',()=>kill(g));
  const p={g,img,ox,oy,s:z,a,walk,idle:!walk&&META[key+'-i1']?key:null,ph:Math.random()*1400,lx:null,ly:null,dir:'d',until:0};pairs.push(p);
  if(walk)g.walkDir=(dx,dy)=>{p.until=scene.time.now+HOLD_MS;p.dir=Math.abs(dx)>Math.abs(dy)?'s':dy<0?'u':'d';if(p.dir==='s')p.flip=dx<0};   // for scenes that scroll the world instead of moving the player
  return true}
