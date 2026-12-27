import {BIT} from '../data/items.js';
export function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function seq(seed,n=12){const r=mulberry(seed);return Array.from({length:n},r)}
// Per-game puzzle parameters; the n-th draw is shared by every screen, as in the original RND(-R%) scheme.
export function params(seed){
  const r=seq(seed);
  return {day:1+Math.floor(r[0]*28), temp:18+Math.floor(r[1]*20), crystal:1+Math.floor(r[2]*3), egg:1+Math.floor(r[3]*3),
          code:[0,1,2].map(i=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r[4+i]*26)]), H:r[9]<.5?60:30, gaps:Math.floor(r[7]*7)+1};
}
// High tide k is at (3.678-12.423)*60 + 745.38k minutes after midnight 1 July (SEA.bas line 840; matches the printed table).
export function tidesOn(day){const o=[];for(let k=0;;k++){const g=(3.678-12.423)*60+745.38*k;if(g>=day*1440)break;if(g>=(day-1)*1440)o.push(Math.floor(g)-(day-1)*1440)}return o}
// Returns tide state E (1/3 correct, 2/4 late, 8/32/16 wrong) exactly as SEA.bas lines 820-910.
export function tideState(day,startMin,H,hasChart){
  const B=startMin+1440*(day-1);let G=(3.678-12.423)*60;do{G+=745.38}while(G<B);
  let Y=Math.floor(G)-B; Y-=H;
  let E=0;
  if(Y<-6||Y>640)E=hasChart?2:4;
  if(Y>-7&&Y<7)E=hasChart?1:3;
  if(Y>6&&Y<213)E=8; if(Y>212&&Y<413)E=32; if(Y>412&&Y<641)E=16;
  return E;
}
export function fmtTime(m){m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mm=m%60,ap=m>=720?' p.m.':' a.m.';if(m===0)ap=' midnight';if(m===720)ap=' noon';h%=12;if(h===0)h=12;return `${String(h).padStart(2,' ')}:${String(mm).padStart(2,'0')}${ap}`}
export const toolCount=T=>[0,1,2,3,4,5,6].filter(i=>T&BIT(i)).length;
// Picking up a 6th tool drops everything (SHED.bas 139-140).
export function dropIfOverloaded(T,S){
  if(toolCount(T)<6)return{T,S,dropped:0};
  let X=T&63;if((T&(256+512+1024))===0&&(T&64)===64)X+=64;
  return{T:T-X,S:S|X,dropped:X};
}
// Lab result from the progress word I (SHOWEGG/EXPLODE).
export function labOutcome(I){
  if((I&7)!==7){return (I&4)===0?'noegg':(I&1)===0?'nocrystals':'wrongcrystals'}
  if((I&16)===0)return'hardboiled'; if((I&24)===16)return'parrot'; return I===31?'win':'hardboiled';
}
