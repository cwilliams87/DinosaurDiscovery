import {sprite} from './sprites.js';
// Top-down 3/4 projection (A Link to the Past / Harvest Moon): a grid cell is S x S screen pixels, +x is right, +y is down,
// z lifts things up the screen. One "art pixel" is PX screen pixels, so a 16-px tile is 48 px on screen.
export let S=48,PX=3;                 // live bindings: outdoor scenes switch to 64-px cells with setGrid(64), everything else uses 48
export const OUT=0x1b1420;
export const setGrid=n=>{S=n;PX=n/16};
export const proj=(x,y,z=0)=>({x:x*S,y:y*S-z});
export const shade=(c,f)=>{const r=Math.min(255,((c>>16)&255)*f)|0,g=Math.min(255,((c>>8)&255)*f)|0,b=Math.min(255,(c&255)*f)|0;return(r<<16)|(g<<8)|b};
export function poly(g,pts,fill,alpha=1){g.fillStyle(fill,alpha);g.fillPoints(pts,true)}
const hash=(x,y,k)=>(Math.imul(x*7919+k*104729,2654435761)^Math.imul(y*6271+k*1299721,2246822519))>>>0;
// A flat floor cell with a few speckle "pixels" (same cell, same speckle; seed lets a scrolling view keep them still).
// Which tile texture a colour wants when the caller doesn't say: blue = water, green = grass, anything else = dirt/sand.
const guess=f=>{const r=f>>16,g=(f>>8)&255,b=f&255;return b>r+25&&b>=g-10?'water':g>r+12&&g>=b+10?'grass':'dirt'};
export function tile(g,x,y,fill,line,seed,kind){
  const p=proj(x,y),cx=seed==null?Math.floor(x):seed%1000,cy=seed==null?Math.floor(y):Math.floor(seed/1000);
  g.fillStyle(fill);g.fillRect(p.x,p.y,S,S);
  kind=kind||guess(fill);                                                                       // the grey-scale pixel texture is tinted with the scene's colour
  if(sprite(g,`tile-${kind}${hash(cx,cy,3)%4}`,p.x,p.y,{tint:shade(fill,1.08)})){
    if(kind==='grass'&&hash(cx,cy,9)%7===0){const h=hash(cx,cy,10);sprite(g,'flower-'+'wyr'[h%3],p.x+(h%12+2)*PX,p.y+((h>>8)%11+4)*PX)}
    return}
  for(let k=0;k<5;k++){const h=hash(cx,cy,k),ax=h%14,ay=(h>>8)%15;
    g.fillStyle(k<3?shade(fill,.88):shade(fill,1.12));g.fillRect(p.x+ax*PX,p.y+ay*PX,(k<3?2:1)*PX,PX)}
  if(((fill>>8)&255)>((fill>>16)&255)+20&&hash(cx,cy,9)%7===0){const h=hash(cx,cy,10),fx=p.x+(h%13+1)*PX,fy=p.y+((h>>8)%12+1)*PX;       // grass: a tiny flower
    g.fillStyle([0xf8f8f8,0xffe066,0xe8624a][h%3]);g.fillRect(fx,fy,PX,PX);g.fillStyle(0x2f7a3a);g.fillRect(fx,fy+PX,PX,PX)}}
// A raised block: lighter top, darker front face, dark outline. (x,y) is its top-left grid corner; h is its height in pixels.
export function slab(g,x,y,w,d,h,col,z=0,tex){
  const t=proj(x,y,z+h),f=proj(x,y+d,z+h);
  g.fillStyle(shade(col,.7));g.fillRect(f.x,f.y,w*S,h);
  g.fillStyle(col);g.fillRect(t.x,t.y,w*S,d*S);
  if(tex){                                                                                       // pixel top (whole cells; small tops get speckles) and brick courses / wood grain on the front
    const tn=tex==='plank'?'plank':tex;for(let i=0;i<Math.floor(w);i++)for(let j=0;j<Math.floor(d);j++)sprite(g,`tile-${tn}${(Math.floor(x+i)+Math.floor(y+j)*3)&3}`,t.x+i*S,t.y+j*S,{tint:shade(col,1.08)});
    if(w<1||d<1){g.fillStyle(shade(col,.85));for(let k=0;k<Math.ceil(w*d*6);k++){const h1=hash(Math.round(x*9)+k,Math.round(y*9)+k*3,5);g.fillRect(t.x+(h1%Math.max(1,Math.floor(w*S/PX)))*PX,t.y+((h1>>6)%Math.max(1,Math.floor(d*S/PX)))*PX,PX,PX)}}
    g.fillStyle(shade(col,.5));const R=PX*4;
    if(tex==='plank')for(let c=R;c<w*S-PX;c+=R)g.fillRect(f.x+c,f.y+PX,PX,h-PX*2);
    else for(let r=0,k=0;r<h-1;r+=R,k++){g.fillRect(f.x,f.y+r,w*S,PX);for(let c=(k%2)*R;c<w*S;c+=R*2)g.fillRect(f.x+c,f.y+r,PX,R)}}
  g.fillStyle(shade(col,1.15));g.fillRect(t.x,t.y,w*S,PX);
  g.lineStyle(PX,OUT,.85);g.strokeRect(t.x,t.y,w*S,d*S+h)}
