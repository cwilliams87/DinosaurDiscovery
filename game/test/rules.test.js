// node --test: pure rules and puzzle generators, no browser needed.
import a from 'node:assert';
import * as R from '../src/core/rules.js';
import {SEAGRID} from '../src/data/sea.js';
import {makeWordSearch,makeSwampMaze,makeMine,makeTunnel,desertLayout} from '../src/core/puzzles.js';
a.deepStrictEqual(R.tidesOn(1).map(R.fmtTime),[' 3:40 a.m.',' 4:06 p.m.']);
a.deepStrictEqual(R.tidesOn(2).map(R.fmtTime),[' 4:31 a.m.',' 4:56 p.m.']);
a.strictEqual(SEAGRID.length,209);
a.strictEqual(R.tideState(1,15*60+6-60+60,60,true),1);
for(const d of[-6,0,6])a.strictEqual(R.tideState(1,15*60+6+d,60,false),3);
a.notStrictEqual(R.tideState(1,15*60+6+7,60,false),3);
a.strictEqual(R.tideState(1,15*60+6+10,60,true),2);
a.strictEqual(R.tideState(1,16*60+6+120,60,true),16);
let r=R.dropIfOverloaded(1+2+4+16+32+64,0);a.strictEqual(r.T,0);a.strictEqual(r.S,119);
a.strictEqual(R.dropIfOverloaded(1+2+4+16+32,0).T,55);
a.strictEqual(R.labOutcome(31),'win');a.strictEqual(R.labOutcome(15),'hardboiled');a.strictEqual(R.labOutcome(23),'parrot');
a.strictEqual(R.labOutcome(3),'noegg');a.strictEqual(R.labOutcome(4+8),'nocrystals');a.strictEqual(R.labOutcome(1+4),'wrongcrystals');
const p=R.params(12345);a.deepStrictEqual(p,R.params(12345));a.ok(p.day>=1&&p.day<=28&&p.temp>=18&&p.temp<=37&&p.code.length===3);
// puzzle generators
const ws=makeWordSearch();a.strictEqual(ws.words.length,5);a.strictEqual(ws.g.length,8);a.strictEqual(ws.words[0].w,'DINOSAUR');
const wall=makeSwampMaze(32,20);a.strictEqual(wall.length,20);a.strictEqual(wall[0].length,32);
const m=makeMine(777,3);a.strictEqual(Object.keys(m.M).length,6);a.deepStrictEqual(makeMine(777,3).M,m.M); // deterministic per seed
const t=makeTunnel();a.ok(t.col.length>10&&t.rng(500).length===2);
const d=desertLayout(5);a.ok(!d.block(d.tx,d.ty)&&d.block(0,0));
console.log('rules ok');

// ---- shed actions, word-search model, view switching (no browser) ----
import {newGame,G,CANCEL} from '../src/core/state.js';
import {takeFromShed,dropText} from '../src/core/actions.js';
import {createWordSearch} from '../src/core/puzzles.js';
import {runGame,interrupt} from '../src/core/loop.js';
newGame(1);
for(const i of[0,1,2,4,5])a.strictEqual(takeFromShed(i),0);          // five tools are fine
a.strictEqual(G.T,1+2+4+16+32);
const dropped=takeFromShed(6);a.strictEqual(dropped,1+2+4+16+32+64);a.strictEqual(G.T,0);a.strictEqual(G.S,119); // 6th tool drops everything
a.strictEqual(dropText(1+2+32),'the compass, torch and axe.');a.strictEqual(dropText(64),'the bag.');
const w0=createWordSearch();
a.strictEqual(w0.move('UP'),false);a.strictEqual(w0.move('RIGHT'),true);a.strictEqual(w0.c,1);   // DINOSAUR runs along row 0
a.strictEqual(w0.move('DOWN'),w0.solid.has(8+1));
const fresh=createWordSearch();               // flood the whole puzzle by walking solid cells
const walk=(w)=>{for(const d of['UP','DOWN','LEFT','RIGHT']){const[dr,dc]={UP:[-1,0],DOWN:[1,0],LEFT:[0,-1],RIGHT:[0,1]}[d],r=w.r+dr,c=w.c+dc;
  if(r<0||c<0||r>7||c>7||!w.solid.has(r*8+c)||w.seen.has(r*8+c))continue;const ok=w.move(d);a.ok(ok);walk(w);const back={UP:'DOWN',DOWN:'UP',LEFT:'RIGHT',RIGHT:'LEFT'}[d];w.move(back)}};
walk(fresh);a.ok(fresh.done());
// switching view while a map prompt waits: the old view is cancelled and the new one is asked next
{const log=[];let release;
 const mk=id=>({id,scenes:{},title:async()=>{},interlude:async()=>{},saveScreen:async()=>{},
   askDirection:()=>new Promise((res,rej)=>{log.push(id);if(id==='b')return;release=rej}),cancel:()=>release(CANCEL)});
 const A=mk('a'),B=mk('b');let cur=A;newGame(1);G.P=3;
 const done=runGame(()=>cur,{skipTitle:true});await new Promise(r=>setTimeout(r,10));
 cur=B;interrupt();await new Promise(r=>setTimeout(r,10));
 a.deepStrictEqual(log,['a','b']);a.strictEqual(G.P,3);   // a was cancelled, b is now waiting, nothing moved
 void done}
// forest cipher + hermit trade (shared by both views)
import {makeForestCode} from '../src/core/puzzles.js';
import {hermitStatus,hermitTrade,forestCleared} from '../src/core/actions.js';
for(let n=0;n<50;n++){const f=makeForestCode();a.ok(f.X!==0&&f.X>=-2&&f.X<=2&&f.word.length<=9);
  a.strictEqual([...f.enc].map(c=>String.fromCharCode(65+((c.charCodeAt(0)-65+f.X)%26+26)%26)).join(''),f.word);   // "A stands for A+X" decodes enc
  a.strictEqual(f.table.length,5);a.strictEqual(f.table[0][1],String.fromCharCode(65+((f.X)%26+26)%26))}
newGame(1);G.T=0;a.strictEqual(hermitStatus(),'nogoods');G.T=4+32;a.strictEqual(hermitStatus(),'offer');
a.strictEqual(hermitTrade('N'),false);a.strictEqual(G.J,1);a.strictEqual(hermitTrade('A'),true);a.strictEqual(G.T,4+8);a.strictEqual(G.J,0);a.strictEqual(hermitStatus(),'gone');
G.P=3;forestCleared();a.strictEqual(G.P,9);a.deepStrictEqual(G.reg,[3,4,5]);forestCleared();a.strictEqual(G.P,3);
// snakes / cliff / quicksand puzzles (shared by both views)
import {makeAnagram,makeCliffWords,createHangman} from '../src/core/puzzles.js';
import {snakesPassed,cliffClimbed} from '../src/core/actions.js';
import {ANA} from '../src/data/words.js';
for(let n=0;n<3;n++)for(let i=0;i<40;i++){const q=makeAnagram(n);a.ok(ANA[n].includes(q.word));a.notStrictEqual(q.scrambled,q.word);a.strictEqual([...q.scrambled].sort().join(''),[...q.word].sort().join(''))}
const cw=makeCliffWords();a.strictEqual(cw.words.length,4);a.strictEqual(new Set(cw.words).size,4);a.deepStrictEqual(cw.sorted,cw.words.slice().sort());
{const h=createHangman(),miss=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!h.word.includes(c));
 a.strictEqual(h.guess(miss[0]),'miss');a.strictEqual(h.lives,11);a.strictEqual(h.guess(miss[0]),'repeat');a.strictEqual(h.lives,11);   // repeats are free
 for(const c of h.word)h.guess(c);a.ok(h.won());a.ok(!h.lost());
 const h2=createHangman(),m2=[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c=>!h2.word.includes(c));for(let i=0;i<12;i++)h2.guess(m2[i]);a.ok(h2.lost())}
newGame(1);G.P=11;snakesPassed();a.strictEqual(G.P,9);a.ok(G.vis.includes('snakes'));G.P=11;cliffClimbed();a.strictEqual(G.P,20);
console.log('actions/loop ok');process.exit(0);
