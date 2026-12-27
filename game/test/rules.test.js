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
