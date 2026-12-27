'use strict';
/* Dinosaur Discovery - browser rebuild of the 1985 BBC Micro game (Jacaranda Wiley).
   Rules, word lists, tide formula and sea grid are taken from the decoded BBC BASIC (see ../archive).
   Shortcuts (noted where they occur): swamp/mine/desert maps are regenerated, not the original bitmaps. */

// ---------- pure game rules (also unit-tested in Node) ----------
const ITEMS=['Compass','Torch','Rope','Keys','Watch','Axe','Bag','Sea chart','Yellow crystals in bag','Green crystals in bag','Violet crystals in bag','Egg (yellow)','Egg (green)','Egg (violet)'];
const BIT=i=>1<<i, COLNAME=['','Yellow','Green','Violet'];
const WORDS=['DOWN','ROPE','SWAMP','OPEN','NAME','SHED','DESERT','SHAFT','NORTH','DIARY','ROAD','SHIP','UNDER','REEF','NOON','ISLAND','COMPASS','TORCH','KEYS','WATCH','CHART','CRYSTAL','MAPS','FOSSIL','TUNNEL','MINE','MUSEUM','TIDE','WATER','BOAT','HERMIT','BOOKS','WRECK','TRACK','PATH','STRAITS','CARVE','TREE'];
const SEAGRID=[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,2,32,32,2,2,2,2,2,1,1,1,1,1,1,1,1,1,2,128,32,32,32,0,2,2,2,2,1,1,0,192,64,0,1,2,2,0,0,32,4,32,0,0,2,2,2,2,2,144,0,64,0,1,2,2,32,0,10,4,16,0,0,2,2,2,0,0,0,0,64,0,1,4,4,32,10,4,2,4,0,0,4,2,4,0,4,0,32,32,4,1,16,16,10,0,2,2,2,16,16,4,4,4,0,4,4,2,2,1,1,2,2,2,0,2,1,2,2,16,16,4,4,0,2,2,1,1,1,1,1,1,2,240,1,1,1,2,16,16,16,4,10,0,4,2,1,1,1,1,1,1,1,1,1,1,2,16,16,16,16,16,0,0,4,2,1,1,1,1,1,1,1,1,1,1,2,16,16,0,0,0,0,0,2,1,1];

function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seq(seed,n=12){const r=mulberry(seed);return Array.from({length:n},r)}
// Per-game puzzle parameters; the n-th draw is shared by every screen, as in the original RND(-R%) scheme.
function params(seed){
  const r=seq(seed);
  return {day:1+Math.floor(r[0]*28), temp:18+Math.floor(r[1]*20), crystal:1+Math.floor(r[2]*3), egg:1+Math.floor(r[3]*3),
          code:[0,1,2].map(i=>'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(r[4+i]*26)]), H:r[9]<.5?60:30, gaps:Math.floor(r[7]*7)+1};
}
// High tide k is at (3.678-12.423)*60 + 745.38k minutes after midnight 1 July (SEA.bas line 840; matches the printed table).
function tidesOn(day){const o=[];for(let k=0;;k++){const g=(3.678-12.423)*60+745.38*k;if(g>=day*1440)break;if(g>=(day-1)*1440)o.push(Math.floor(g)-(day-1)*1440)}return o}
// Returns tide state E (1/3 correct, 2/4 late, 8/32/16 wrong) exactly as SEA.bas lines 820-910.
function tideState(day,startMin,H,hasChart){
  const B=startMin+1440*(day-1);let G=(3.678-12.423)*60;do{G+=745.38}while(G<B);
  let Y=Math.floor(G)-B; Y-=H;
  let E=0;
  if(Y<-6||Y>640)E=hasChart?2:4;
  if(Y>-7&&Y<7)E=hasChart?1:3;
  if(Y>6&&Y<213)E=8; if(Y>212&&Y<413)E=32; if(Y>412&&Y<641)E=16;
  return E;
}
function fmtTime(m){m=((m%1440)+1440)%1440;let h=Math.floor(m/60),mm=m%60,ap=m>=720?' p.m.':' a.m.';if(m===0)ap=' midnight';if(m===720)ap=' noon';h%=12;if(h===0)h=12;return `${String(h).padStart(2,' ')}:${String(mm).padStart(2,'0')}${ap}`}
const toolCount=T=>[0,1,2,3,4,5,6].filter(i=>T&BIT(i)).length;
// Picking up a 6th tool drops everything (SHED.bas 139-140).
function dropIfOverloaded(T,S){
  if(toolCount(T)<6)return{T,S,dropped:0};
  let X=T&63;if((T&(256+512+1024))===0&&(T&64)===64)X+=64;
  return{T:T-X,S:S|X,dropped:X};
}
// Lab result from the progress word I (SHOWEGG/EXPLODE).
function labOutcome(I){
  if((I&7)!==7){return (I&4)===0?'noegg':(I&1)===0?'nocrystals':'wrongcrystals'}
  if((I&16)===0)return'hardboiled'; if((I&24)===16)return'parrot'; return I===31?'win':'hardboiled';
}
const SPEC={ITEMS,params,tidesOn,tideState,fmtTime,dropIfOverloaded,labOutcome,SEAGRID,WORDS,seq,toolCount};
if(typeof module!=='undefined')module.exports=SPEC;
