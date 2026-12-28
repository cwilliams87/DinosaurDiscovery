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
// switching view in the middle of a scene: the scene is cancelled, re-run in the new view and gets its puzzle state back
import {session} from '../src/core/session.js';
import {flags} from '../src/core/state.js';
{const log=[];let release,made=0;
 const mk=id=>({id,title:async()=>{},interlude:async()=>{},saveScreen:async()=>{},askDirection:()=>new Promise(()=>{}),cancel:()=>release&&release(CANCEL),scenes:{}});
 const A=mk('a'),B=mk('b');
 A.scenes.island=async()=>{const st=session.get('x',()=>({n:++made}));session.pass('x');log.push('a'+st.n);await new Promise((res,rej)=>{release=rej})};
 B.scenes.island=async()=>{const st=session.get('x',()=>({n:++made}));log.push('b'+st.n+session.passed('x'));G.P=1};
 let cur=A;newGame(1);G.P=29;session.clear();
 runGame(()=>cur,{skipTitle:true});await new Promise(r=>setTimeout(r,10));
 cur=B;interrupt();await new Promise(r=>setTimeout(r,10));
 a.deepStrictEqual(log,['a1','b1true']);a.strictEqual(made,1);a.strictEqual(flags.cancel,false);a.strictEqual(session.passed('x'),false)}   // finished for real: cleared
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
// wreck chest + island lab (shared by both views)
import {canOpenChest,openChest} from '../src/core/actions.js';
import {createLab,stepLetter,codeOk,eggColour,crystalColour} from '../src/core/lab.js';
import {PAR} from '../src/core/state.js';
a.ok(canOpenChest(3)&&canOpenChest(5)&&!canOpenChest(2)&&!canOpenChest(-1));
newGame(1);G.K=1;G.T=8;openChest(true);a.strictEqual(G.K,0);a.strictEqual(G.T,8|128);
newGame(1);G.K=1;G.T=8;openChest(false);a.strictEqual(G.K,0);a.strictEqual(G.T,8);          // declined: the chart is lost
a.strictEqual(stepLetter(26,'UP'),1);a.strictEqual(stepLetter(1,'DOWN'),26);a.strictEqual(stepLetter(5,'UP'),6);a.strictEqual(stepLetter(5,'DOWN'),4);
newGame(7);a.ok(codeOk(PAR.code.map(c=>c.charCodeAt(0)-64)));a.ok(!codeOk([1,1,1])||PAR.code.join('')==='AAA');
{ // a winning run: right egg, right crystals, right temperature -> win; any slip -> the original outcomes
  newGame(7);const bitE=[0,2048,4096,8192][PAR.egg],bitC=[0,256,512,1024][PAR.crystal];G.T=bitE|bitC;
  const lab=createLab();a.strictEqual(lab.putEgg().colour,PAR.egg);a.strictEqual(lab.putEgg().err,'already');
  a.strictEqual(lab.insertCrystals().colour,PAR.crystal);a.strictEqual(lab.insertCrystals().err,'already');
  a.strictEqual(lab.outcome(),'hardboiled');lab.setTemp(PAR.temp);a.strictEqual(lab.outcome(),'win');lab.setTemp(PAR.temp+1);a.strictEqual(lab.outcome(),'hardboiled');
  G.T=0;const l2=createLab();a.strictEqual(l2.putEgg().err,'noegg');a.strictEqual(l2.insertCrystals().err,'nocrystals');a.strictEqual(l2.outcome(),'noegg');
  G.T=bitE;a.ok(eggColour()===PAR.egg);const wrongC=PAR.crystal===1?512:256;G.T=bitE|wrongC;const l3=createLab();l3.putEgg();l3.insertCrystals();l3.setTemp(PAR.temp);a.strictEqual(l3.outcome(),'wrongcrystals');
  const wrongE=PAR.egg===1?4096:2048;G.T=wrongE|bitC;const l4=createLab();l4.putEgg();l4.insertCrystals();l4.setTemp(PAR.temp);a.strictEqual(l4.outcome(),'parrot')}
// desert, swamp, mine (shared by both views)
import {createDesert,TRACKS} from '../src/core/desert.js';
import {createSwamp,ARROW} from '../src/core/swamp.js';
import {createMine,cOf} from '../src/core/mine.js';
{ newGame(5);G.P=20;const D=createDesert();a.deepStrictEqual([D.px,D.py],[2,12]);
  a.strictEqual(D.step('W').r,'track');a.strictEqual(D.step('W').r,'blocked');   // x=0 is the border mountain
  for(const dir of['E','E','E']){const r=D.step(dir);a.ok(['ok','blocked','tomb','track'].includes(r.r))}
  newGame(5);G.P=1;const E=createDesert();E.step('E');const back=E.step('W');a.strictEqual(back.r,'track');a.strictEqual(back.track,TRACKS[0]);
  E.leave(back.track);a.strictEqual(G.P,1);
  // walk straight to the tombstone through whatever is in the way: BFS over the layout
  newGame(5);G.P=24;const F=createDesert(),seen=new Set(),q=[[F.px,F.py]];let found=false;
  while(q.length){const[x,y]=q.shift();if(x===F.tx&&y===F.ty){found=true;break}for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=(x+dx)+','+(y+dy);if(!seen.has(k)&&!F.block(x+dx,y+dy)){seen.add(k);q.push([x+dx,y+dy])}}}
  a.ok(found,'tombstone reachable')}
{ newGame(5);G.P=9;const Z=createSwamp();a.strictEqual(Z.x,0);a.strictEqual(Z.y,Z.rl);a.strictEqual(Z.move(-1,0),'edge');Z.stay();a.strictEqual(Z.x,0);
  Z.move(...ARROW.LEFT);Z.leave();a.strictEqual(G.P,9);
  // the maze is perfect: every cell can be reached from the west gap
  newGame(5);G.P=9;const Y=createSwamp(),seen=new Set(),st=[[0,Y.rl]];seen.add(Y.rl*100);
  while(st.length){const[x,y]=st.pop();Y.x=x;Y.y=y;for(const d of Object.values(ARROW)){if(!Y.canMove(...d))continue;const nx=x+d[0],ny=y+d[1];if(nx<0||nx>=32)continue;if(!seen.has(ny*100+nx)){seen.add(ny*100+nx);st.push([nx,ny])}}}
  a.strictEqual(seen.size,32*20)}
{ newGame(5);G.T=0;const m=createMine();a.deepStrictEqual([m.x,m.y],[1,1]);a.strictEqual(m.move(-1,0).r,'ok');a.strictEqual(m.move(-1,0).r,'exit');
  const its=Object.values(m.M),c=its.filter(i=>i.kind==='c'),e=its.filter(i=>i.kind==='e');
  a.strictEqual(c.length,3);a.strictEqual(e.length,3);
  a.strictEqual(m.take(c[0]),'ok');a.strictEqual(m.take(c[1]),'dead');                       // two colours of crystal explode
  const n=createMine();a.strictEqual(n.take(e[0]),'ok');a.strictEqual(n.take(e[1]),'broke');a.strictEqual(n.mine&14336,0);
  const k=createMine();k.take(c[0]);a.ok(k.finish());a.strictEqual(cOf(G.T),c[0].col);k.bag(false);a.strictEqual(G.T&1792,0)}   // no bag: they lose their power
// tunnel and sea (shared by both views)
import {createTunnel} from '../src/core/tunnel.js';
import {createCrossing,cellKind,dark,ROUGH} from '../src/core/sea.js';
{ newGame(5);G.P=1;const T=createTunnel();a.ok(T.fromLeft);a.strictEqual(T.step(.01,new Set()),'ok');
  a.strictEqual(T.step(5,new Set(['UP'])),'bump');a.strictEqual(T.bumps,1);                  // a huge step leaves the passage
  // follow the middle of the passage to the far end
  for(let i=0;i<20000;i++){const[c,d]=T.rng(T.x+3),mid=(c+d)/2,held=new Set(['RIGHT']);if(T.y<mid-4)held.add('UP');else if(T.y>mid+4)held.add('DOWN');
    const r=T.step(.01,held);if(r==='done')break;if(r==='bump'){T.bumps--;T.y=mid}}
  a.ok(T.x>1245,'reached the far end');T.finish();a.strictEqual(G.P,11)}
a.ok(dark(299)&&dark(1141)&&!dark(780));a.strictEqual(ROUGH.M,11);
a.strictEqual(cellKind(1,1),'land');a.strictEqual(cellKind(2,8),'rock');a.strictEqual(cellKind(4,1),'sub');a.strictEqual(cellKind(4,8),'rock');a.strictEqual(cellKind(32,1),'current');a.strictEqual(cellKind(32,8),'water');
{ // with the chart at high tide (E=1) the island is reachable by search over boat positions
  const C=createCrossing(1),start={X:C.X,Y:C.Y},seen=new Set([start.X+','+start.Y]),q=[start];let landed=false;
  while(q.length&&!landed){const p=q.shift();for(const dir of['UP','DOWN','LEFT','RIGHT']){C.X=p.X;C.Y=p.Y;C.E=1;const r=C.move(dir);if(!r)continue;
    if(r.end==='land'){landed=true;break}if(r.end)continue;const k=C.X+','+C.Y;if(!seen.has(k)){seen.add(k);q.push({X:C.X,Y:C.Y})}}}
  a.ok(landed,'island reachable at high tide')}
{ const C=createCrossing(1);C.X=2;C.Y=2;a.strictEqual(C.move('UP'),null)}                  // row 1 is land
console.log('actions/loop ok');process.exit(0);
