// Modern-view art. Where a sprite SVG exists (public/sprites, see sprites.js) it is used; the vector drawing below is the fallback.
import {proj,slab,poly,shade,S,PX,OUT} from './proj.js';
import {sprite} from './sprites.js';
// Sprites are painted in mid tones; a grey tint (never brighter than the sprite) matches the colour a scene asked for.
const avg=c=>((c>>16&255)+(c>>8&255)+(c&255))/3,dim=(col,base)=>shade(0xffffff,Math.min(1,avg(col)/base));
const ICON=['compass','torch','rope','keys','watch','axe','bag'];
export function drawIcon(g,i,cx,cy,s=1){
  if(ICON[i]&&sprite(g,'icon-'+ICON[i],cx,cy,{s}))return;
  switch(i){
    case 0:g.fillStyle(0xb8860b);g.fillCircle(cx,cy,11*s);g.fillStyle(0xf5f0dc);g.fillCircle(cx,cy,8.5*s);
      g.fillStyle(0xd02222);g.fillTriangle(cx,cy-7*s,cx-2.6*s,cy,cx+2.6*s,cy);g.fillStyle(0x234a8a);g.fillTriangle(cx,cy+7*s,cx-2.6*s,cy,cx+2.6*s,cy);break;
    case 1:g.fillStyle(0x7a4a22);g.fillRect(cx-2.5*s,cy-2*s,5*s,15*s);g.fillStyle(0xff8c1a);g.fillEllipse(cx,cy-7*s,11*s,15*s);g.fillStyle(0xffe066);g.fillEllipse(cx,cy-5*s,5*s,9*s);break;
    case 2:g.lineStyle(3.2*s,0xc9a35a);g.strokeCircle(cx,cy,9*s);g.strokeCircle(cx,cy,4.5*s);g.lineStyle(3*s,0xb18a40);g.lineBetween(cx+8*s,cy+4*s,cx+14*s,cy+10*s);break;
    case 3:g.lineStyle(2.6*s,0xe0b020);g.strokeCircle(cx-6*s,cy-2*s,5*s);g.lineBetween(cx-2*s,cy,cx+10*s,cy+8*s);g.lineBetween(cx+6*s,cy+6*s,cx+8*s,cy+2*s);g.lineBetween(cx+9*s,cy+8*s,cx+11*s,cy+4*s);break;
    case 4:g.fillStyle(0x8a8a92);g.fillCircle(cx,cy,10.5*s);g.fillStyle(0xfdfdf5);g.fillCircle(cx,cy,8*s);g.lineStyle(1.8*s,0x222222);g.lineBetween(cx,cy,cx,cy-6*s);g.lineBetween(cx,cy,cx+4.5*s,cy+2*s);break;
    case 5:g.lineStyle(3.4*s,0x7a4a22);g.lineBetween(cx-9*s,cy+11*s,cx+7*s,cy-9*s);g.fillStyle(0xb9c0c8);g.fillTriangle(cx+2*s,cy-12*s,cx+13*s,cy-1*s,cx+4*s,cy-3*s);break;
    case 6:g.fillStyle(0x8c5a2b);g.fillEllipse(cx,cy+3*s,22*s,19*s);g.fillStyle(0x6f4520);g.fillRect(cx-4*s,cy-9*s,8*s,6*s);g.lineStyle(2*s,0xd9b95a);g.lineBetween(cx-5*s,cy-5*s,cx+5*s,cy-5*s);break;
  }
}
// A small explorer drawn standing at screen (0,0) in the graphics' local space.
export function explorer(g,o={}){
  if(o.glasses?sprite(g,'librarian'):sprite(g,'explorer-d0',0,0,{walk:'explorer'}))return;
  g.fillStyle(0x000000,.28);g.fillEllipse(0,2,34,14);
  g.fillStyle(0x3b5a8c);g.fillRect(-8,-18,6,18);g.fillRect(2,-18,6,18);
  g.fillStyle(o.coat??0xc8a24a);g.fillRoundedRect(-11,-44,22,28,6);
  g.fillStyle(0xf0c9a0);g.fillCircle(0,-52,9);
  if(o.hat!==false){g.fillStyle(0x7a5a2a);g.fillEllipse(0,-58,30,8);g.fillRoundedRect(-8,-68,16,12,4)}
  if(o.glasses){g.lineStyle(2,0x222222);g.strokeCircle(-3.5,-52,3);g.strokeCircle(3.5,-52,3)}}
export function tree(g,x,y,col=0x3f8f3f){
  const b=proj(x,y);if(sprite(g,'tree',b.x,b.y,{tint:dim(col,103)}))return;g.fillStyle(0x000000,.22);g.fillEllipse(b.x,b.y,46,20);
  g.fillStyle(0x6b4a2a);g.fillRect(b.x-5,b.y-34,10,34);
  for(let k=0;k<3;k++){const w=44-k*10,top=b.y-38-k*22;g.fillStyle(shade(col,1-k*.08));g.fillTriangle(b.x-w/2,top+26,b.x+w/2,top+26,b.x,top-14)}}
export function rock(g,x,y,col=0x8d8f93){
  const b=proj(x,y);if(sprite(g,'rock',b.x,b.y,{tint:dim(col,197)}))return;g.fillStyle(0x000000,.22);g.fillEllipse(b.x,b.y+2,48,18);
  g.fillStyle(shade(col,.8));g.fillEllipse(b.x,b.y-8,44,28);g.fillStyle(col);g.fillEllipse(b.x-4,b.y-12,34,20)}
// Place buildings on a grid footprint (x,y,w,d). Each kind is a simple recognisable silhouette.
export function building(g,kind,x,y,w,d){
  const st={shed:[0x9a5a3a,0x7c2f2f],museum:[0xd9cfb3,0x6a6f8f],mine:[0x6f6a63,0x3b3835],wreck:[0x6b4a2a,0x6b4a2a],hut:[0x8a7a5a,0x5a4a2a],lab:[0xe3e8ec,0x8a97a4]}[kind]||[0x9a7a5a,0x7c2f2f];
  const U=S/48,h=(kind==='wreck'?9:18)*PX,t=proj(x,y,h),f=proj(x,y+d,h),Wd=w*S;
  if(sprite(g,`bld-${kind}-${String(w).replace('.','_')}x${String(d).replace('.','_')}`,t.x-2*PX,t.y-2*PX))return;   // pixel sprite (2 px margin for the outline)
  g.fillStyle(shade(st[0],.85));g.fillRect(f.x,f.y,Wd,h);                                   // front wall
  g.fillStyle(st[1]);g.fillRect(t.x,t.y,Wd,d*S);                                            // roof, seen from above
  g.fillStyle(shade(st[1],.8));for(let r=PX*4;r<d*S-PX;r+=PX*4)g.fillRect(t.x+PX,t.y+r,Wd-PX*2,PX);   // roof tile rows
  g.fillStyle(shade(st[1],1.2));g.fillRect(t.x,t.y,Wd,PX*2);
  g.fillStyle(shade(st[1],.6));g.fillRect(f.x-PX,f.y-PX*2,Wd+PX*2,PX*2);                    // eave
  g.lineStyle(PX,OUT,1);g.strokeRect(t.x,t.y,Wd,d*S+h);
  const door=proj(x+w*.5,y+d,0);g.fillStyle(0x201510);g.fillRect(door.x-15*U,door.y-40*U,30*U,40*U);g.lineStyle(PX,OUT);g.strokeRect(door.x-15*U,door.y-40*U,30*U,40*U);
  if(kind==='mine'){g.fillStyle(0x8b6a3a);g.fillRect(door.x-21*U,door.y-46*U,6*U,46*U);g.fillRect(door.x+15*U,door.y-46*U,6*U,46*U);g.fillRect(door.x-21*U,door.y-52*U,42*U,6*U)}
  if(kind==='wreck'){const m=proj(x+w/2,y+d/2,26*U);g.lineStyle(5,0x4a331c);g.lineBetween(m.x,m.y,m.x+12*U,m.y-70*U)}
}
// An old hermit: grey robe, long beard, staff.
export function hermit(g){
  if(sprite(g,'hermit'))return;
  g.fillStyle(0x000000,.28);g.fillEllipse(0,2,38,15);
  g.fillStyle(0x6b5a45);g.fillTriangle(-17,0,17,0,0,-52);g.fillRoundedRect(-11,-52,22,34,8);
  g.fillStyle(0xf0c9a0);g.fillCircle(0,-58,9);g.fillStyle(0xe8e8e8);g.fillTriangle(-8,-56,8,-56,0,-36);g.fillEllipse(0,-66,22,8);
  g.lineStyle(4,0x5a3a1c);g.lineBetween(18,2,18,-72);g.fillStyle(0x5a3a1c);g.fillCircle(18,-74,5)}
export function campfire(g,x,y){
  const b=proj(x,y);if(sprite(g,'campfire',b.x,b.y))return;g.fillStyle(0x000000,.25);g.fillEllipse(b.x,b.y+2,50,20);
  g.lineStyle(6,0x5a3a1c);g.lineBetween(b.x-16,b.y,b.x+14,b.y-8);g.lineBetween(b.x+16,b.y,b.x-14,b.y-8);
  g.fillStyle(0xff8c1a);g.fillEllipse(b.x,b.y-18,22,34);g.fillStyle(0xffe066);g.fillEllipse(b.x,b.y-14,11,20)}
// A coiled snake drawn around screen (0,0): body of overlapping discs along a sine wave, head on the right.
export function snake(g,col=0x6aa84f){
  if(sprite(g,col===0x4f9aa8?'snake-teal':col===0xa86a4f?'snake-brown':'snake-green'))return;
  g.fillStyle(0x000000,.25);g.fillEllipse(0,4,150,24);
  for(let i=0;i<=22;i++){const x=-62+i*5.6,y=-10-Math.sin(i*.75)*13-i*.35,r=8.5-(i<4?3-i*.75:0);
    g.fillStyle(i%4<2?col:0xd9c24a);g.fillCircle(x,y,r)}
  const hx=64,hy=-18-22*.35;g.fillStyle(col);g.fillEllipse(hx+4,hy-2,22,16);
  g.fillStyle(0xffffff);g.fillCircle(hx+5,hy-6,3);g.fillStyle(0x000000);g.fillCircle(hx+6,hy-6,1.5);
  g.lineStyle(2,0xd02222);g.lineBetween(hx+14,hy-1,hx+24,hy-1);g.lineBetween(hx+24,hy-1,hx+28,hy-4);g.lineBetween(hx+24,hy-1,hx+28,hy+2)}
export const sandTile=0xe0c27a;
// ---- wreck / island art (screen-space, centred on (0,0)) ----
export function wreckHull(g){
  if(sprite(g,'wreckhull'))return;
  g.fillStyle(0x000000,.25);g.fillEllipse(0,26,310,64);
  g.fillStyle(0x5a3c20);g.fillPoints([{x:-135,y:-8},{x:135,y:-42},{x:108,y:24},{x:-98,y:38}],true);
  g.fillStyle(0x7a5430);g.fillPoints([{x:-135,y:-8},{x:135,y:-42},{x:130,y:-30},{x:-128,y:5}],true);
  g.lineStyle(2,0x3a2814,.8);for(let k=1;k<4;k++)g.lineBetween(-126+k*7,-4+k*9,122-k*5,-36+k*15);
  g.lineStyle(6,0x3a2814);for(const x of[-100,-40,30,95])g.lineBetween(x,-12-(x+135)*.12,x+(x<0?-5:6),-52-(x+135)*.12);   // broken ribs
  g.lineStyle(7,0x4a331c);g.lineBetween(-20,-14,-6,-118);g.lineBetween(-6,-118,12,-132);                                         // snapped mast
  g.fillStyle(0xe9e0c8,.9);g.fillPoints([{x:-10,y:-108},{x:52,y:-84},{x:40,y:-60},{x:-14,y:-70}],true)}                          // torn sail
export function chestArt(g,open){
  if(sprite(g,open?'chest-open':'chest'))return;
  g.fillStyle(0x000000,.3);g.fillEllipse(0,22,92,20);
  g.fillStyle(0x7a4a22);g.fillRoundedRect(-40,-16,80,38,5);g.fillStyle(0xd9b95a);g.fillRect(-30,-16,7,38);g.fillRect(23,-16,7,38);
  if(open){g.fillStyle(0x2a1a0c);g.fillEllipse(0,-14,76,16);g.fillStyle(0x8a5a2a);g.fillPoints([{x:-40,y:-18},{x:40,y:-18},{x:44,y:-62},{x:-36,y:-62}],true)}
  else{g.fillStyle(0x8a5a2a);g.fillRoundedRect(-40,-34,80,20,7);g.fillStyle(0xd9b95a);g.fillRect(-30,-34,7,20);g.fillRect(23,-34,7,20)}
  g.fillStyle(0xe0b020);g.fillCircle(0,-12,6)}
export function chartArt(g){if(sprite(g,'chart'))return;g.fillStyle(0xf0e2b8);g.fillRoundedRect(-18,-12,36,24,3);g.lineStyle(1.5,0x7a5a2a);g.strokeRoundedRect(-18,-12,36,24,3);
  g.lineStyle(1.5,0x3a6a9a);g.lineBetween(-12,-4,-4,2);g.lineBetween(-4,2,6,-5);g.lineBetween(6,-5,13,4);g.fillStyle(0xc23a2e);g.fillCircle(12,5,2)}
export function palm(g,x,y){
  const b=proj(x,y);if(sprite(g,'palm',b.x,b.y))return;g.fillStyle(0x000000,.22);g.fillEllipse(b.x,b.y,50,20);
  g.lineStyle(7,0x7a5a2a);g.lineBetween(b.x,b.y,b.x+8,b.y-62);
  for(const[a,c]of[[-34,-8],[-24,-26],[0,-34],[26,-26],[36,-8]]){g.lineStyle(6,0x2f8a3c);g.lineBetween(b.x+8,b.y-62,b.x+8+a,b.y-62+c+22)}
  g.fillStyle(0x6b4a2a);g.fillCircle(b.x+6,b.y-58,4)}
export function rowboat(g){
  if(sprite(g,'rowboat'))return;
  g.fillStyle(0x000000,.25);g.fillEllipse(0,14,120,26);
  g.fillStyle(0x8a5a2a);g.fillPoints([{x:-56,y:-12},{x:56,y:-12},{x:40,y:14},{x:-40,y:14}],true);
  g.fillStyle(0xb9854a);g.fillPoints([{x:-56,y:-12},{x:56,y:-12},{x:50,y:-4},{x:-50,y:-4}],true);
  g.lineStyle(4,0x5a3a1c);g.lineBetween(-30,-6,48,-34)}
export function babyDino(g,col=0x58c85a){
  if(sprite(g,'babydino'))return;
  const P=[[0,0],[28,-8],[44,-12],[56,-8],[64,-20],[70,-14],[66,-6],[60,0],[72,8],[88,10],[104,6],[110,10],[100,16],[84,16],[72,20],[70,30],[64,30],[62,20],[40,20],[38,30],[32,30],[30,20],[12,12]],s=.7;
  g.fillStyle(col);g.fillPoints(P.map(([x,y])=>({x:(x-55)*s,y:(y-10)*s})),true);g.fillStyle(0xffffff);g.fillCircle(9,-22,3.5);g.fillStyle(0x000000);g.fillCircle(10,-22,1.6)}
