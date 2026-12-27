// node test_rules.js  -- checks the pure rules against facts decoded from the BBC source / printed tide table
const R=require('./rules.js'),a=require('assert');
a.deepStrictEqual(R.tidesOn(1).map(R.fmtTime),[' 3:40 a.m.',' 4:06 p.m.']);          // table: 1 | 3.40 | 4.06
a.deepStrictEqual(R.tidesOn(2).map(R.fmtTime),[' 4:31 a.m.',' 4:56 p.m.']);          // table: 2 | 4.31 | 4.56
a.strictEqual(R.SEAGRID.length,209);
// departure 15:06 on July 1 with H=60 -> correct tide state; 6 minutes either side too; 7 minutes off is not
a.strictEqual(R.tideState(1,15*60+6-60+60,60,true),1);                               // 4:06pm HT, start 15:06 => Y=0
for(const d of[-6,0,6])a.strictEqual(R.tideState(1,15*60+6+d,60,false),3);
a.notStrictEqual(R.tideState(1,15*60+6+7,60,false),3);
a.strictEqual(R.tideState(1,15*60+6+10,60,true),2);                                  // 10 min late: tide turns mid-crossing
a.strictEqual(R.tideState(1,16*60+6+120,60,true),16);                                // hermit "2h after HT": wrong (long wait for next tide)
// carry limit: 6th tool drops everything
let r=R.dropIfOverloaded(1+2+4+16+32+64,0);a.strictEqual(r.T,0);a.strictEqual(r.S,119);
a.strictEqual(R.dropIfOverloaded(1+2+4+16+32,0).T,55);
// lab
a.strictEqual(R.labOutcome(31),'win');a.strictEqual(R.labOutcome(15),'hardboiled');a.strictEqual(R.labOutcome(23),'parrot');
a.strictEqual(R.labOutcome(3),'noegg');a.strictEqual(R.labOutcome(4+8),'nocrystals');a.strictEqual(R.labOutcome(1+4),'wrongcrystals');
// params are deterministic and in range
const p=R.params(12345);a.deepStrictEqual(p,R.params(12345));a.ok(p.day>=1&&p.day<=28&&p.temp>=18&&p.temp<=37&&p.code.length===3);
console.log('rules ok');
