import {params} from './rules.js';
import {session} from './session.js';
export const ESC={esc:1};
// Thrown out of a pending prompt when the player switches view while it is waiting.
export const CANCEL={cancel:1};
// Set while a switch is waiting to interrupt the running scene: its next key wait (or real-time frame) throws CANCEL.
export const flags={cancel:false};
// G (saved game) and PAR (per-seed puzzle parameters) are stable objects mutated in place, so every module shares them.
export const G={},PAR={};
const reset=(o,n)=>{for(const k in o)delete o[k];Object.assign(o,n)};
export function newGame(seed=Math.floor(Math.random()*1048576)+1){
  session.clear();
  reset(G,{P:1,T:0,S:1+2+4+16+32+64,J:1,K:1,vis:['shed'],reg:[],R:seed,Q:0});reset(PAR,params(seed))}
export function loadGame(n){const s=slots()[n];if(!s)return false;session.clear();reset(G,JSON.parse(JSON.stringify(s)));reset(PAR,params(G.R));return true}
export const has=b=>(G.T&b)!==0,see=n=>{if(!G.vis.includes(n))G.vis.push(n)};
export function reveal(...r){if(G.reg==='all')return;G.reg=G.reg||[];for(const n of r)if(!G.reg.includes(n))G.reg.push(n)}
export const SAVEKEY='dinoDiscovery.saves.v1';
export const slots=()=>JSON.parse(localStorage.getItem(SAVEKEY)||'{}');
export function saveGame(){const s=slots();if(!G.Q||!s[G.Q]){let n=1;while(s[n])n++;if(n>80)n=80;G.Q=n}s[G.Q]=G;localStorage.setItem(SAVEKEY,JSON.stringify(s));return G.Q}
