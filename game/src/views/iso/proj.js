// 2:1 isometric projection. Grid +x runs down-right on screen, +y runs down-left; z is height in pixels.
export const TW=96,TH=48;
export const proj=(x,y,z=0)=>({x:(x-y)*TW/2,y:(x+y)*TH/2-z});
export const shade=(c,f)=>{const r=Math.min(255,((c>>16)&255)*f)|0,g=Math.min(255,((c>>8)&255)*f)|0,b=Math.min(255,(c&255)*f)|0;return(r<<16)|(g<<8)|b};
export function poly(g,pts,fill,alpha=1){g.fillStyle(fill,alpha);g.fillPoints(pts,true)}
export function tile(g,x,y,fill,line){const p=[proj(x,y),proj(x+1,y),proj(x+1,y+1),proj(x,y+1)];poly(g,p,fill);if(line!=null){g.lineStyle(1,line,.3);g.strokePoints(p,true)}}
// A box with its near corner at grid (x+w,y+d): top, left (y+d) and right (x+w) faces are the visible ones.
export function slab(g,x,y,w,d,h,col,z=0){
  poly(g,[proj(x,y+d,z),proj(x+w,y+d,z),proj(x+w,y+d,z+h),proj(x,y+d,z+h)],shade(col,.72));
  poly(g,[proj(x+w,y,z),proj(x+w,y+d,z),proj(x+w,y+d,z+h),proj(x+w,y,z+h)],shade(col,.88));
  poly(g,[proj(x,y,z+h),proj(x+w,y,z+h),proj(x+w,y+d,z+h),proj(x,y+d,z+h)],col)}
