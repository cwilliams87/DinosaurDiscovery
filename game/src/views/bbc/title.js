import {FG,cls,t,tc,lines,key,tree,ctx,box,beep,sleep,COL} from './engine.js';
import {space,pick} from './ui.js';
import {newGame,loadGame,slots} from '../../core/state.js';
// The original's brontosaurus, pixel for pixel from the 1985 title screen (m=magenta, y=yellow outline, k=eye); drawn at 2x.
const BRONTO=`
..................................yyyy............................
..............................yyyymmmmyyyy........................
...........................yyymmmmmmmmmmmmyyy.....................
..........................ymmmmmmmmmmmmmmmmmmyy..........yyyyy....
........................yymmmmmmmmmmmmmmmmmmmmmyy....yyyymmmkkyy..
.......................ymmmmmmmmmmmmmmmmmmmmmmmmmyyyymmmmmmmkkmmy.
...................yyyymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmy
..yyyy........yyyyymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmkmmy
yymmmmyyyyyyyymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmyyyymmmmkky
.yymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmyy....yyyyy..
...yymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmyy.............
.....yyymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmyy...............
........yyyymmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmyy.................
............yyyymmmmmmmmmmmmmmmmmmmmmmmmmmmmmyy...................
................yyyyyyyyyymmmmyyymmmmmyyymmmmyy...................
........................ymymmmy..yyyyy..ymmmymy...................
........................ymmymmmy........ymmymmy...................
.......................ymmmyymmy.......ymmmymmmy..................
.......................ymmy.ymmmy......ymmy.ymmy..................
.......................yyyy..yyyy......yyyy.yyyy..................
`.trim().split('\n');
function bronto(x,y){
  BRONTO.forEach((r,j)=>{for(let i=0,e;i<r.length;i=e){e=i;while(e<r.length&&r[e]===r[i])e++;if(r[i]!=='.'){ctx.fillStyle=COL[r[i]];ctx.fillRect(x+i*2,y+j*2,(e-i)*2,2)}}})
}
export async function title(){
  cls('r','y');tc(1,'D I N O S A U R',FG,'r');tc(3,'D I S C O V E R Y',FG,'r');
  tree(320,190);
  tc(26,'\u00A9 Jacaranda Wiley Ltd 1985','y','r');tc(28,'Press the SPACE BAR to continue.','k','r');
  // the brontosauruses plod left to right, one footstep thud per step, until SPACE
  let step=0,sk=null,kp;const arm=()=>kp=key().then(v=>sk=v);arm();
  for(;;){
    ctx.save();ctx.beginPath();ctx.rect(16,70,608,110);ctx.clip();box(0,70,640,110,'r');
    for(let i=0;i<5;i++)bronto(((92+i*152+step*12)%760)-132,118-(step%2)*2);
    ctx.restore();
    await Promise.race([kp,sleep(420)]);
    if(sk==="SPACE")break;if(sk!==null){sk=null;arm()}
    step++;beep(step%2?70:90,45);
  }
  cls('k');tc(3,'Authors:','y');['R. B. Cosgrove','E. A. Hartley','J. M. Pitot','P. Pryce-Davies','R. Thrupp'].forEach((n,i)=>t(13,5+i*2,n,'w'));
  tc(16,'Software design and','y');tc(18,'BBC programming by','y');tc(20,'D. L. Smith','w');tc(24,'(Browser rebuild of the 1985 original)','c');await space(28);
  cls('k');lines(4,3,'During this game, you will often\nbe asked to press the SPACE BAR.\nSometimes you will need to use\nthe ARROW KEYS.  Find them, and\npress one of them now.','c');
  for(;;){const k=await key();if(['UP','DOWN','LEFT','RIGHT'].includes(k))break}
  for(;;){cls('k');tc(5,'Have you read the','c');tc(7,"explorer's journal?",'c');tc(10,'Yes, or No.  Which?','y');
    const k=await pick(30,10,{Y:'Yes',N:'No'});
    if(k==='Y')break;cls('k');tc(10,"You MUST read the explorer's",'r');tc(12,'journal before you start.','r');tc(15,'(See archive/ for the story.)','y');await space(28)}
  cls('k');tc(3,'What are you doing?','y');tc(6,'Starting a new game, or','c');tc(8,'Continuing a saved game.','c');tc(11,"(If you aren't sure, type S.)",'y');t(10,14,'Which?','y');
  const k=await pick(17,14,{S:'Starting a new game.',C:'Continuing.'});
  if(k==='S'){newGame();return}
  await loadScreen();
}
export async function loadScreen(){
  const s=slots(),ids=Object.keys(s).map(Number).sort((a,b)=>a-b);cls('k');
  if(!ids.length){tc(8,'There are no saved games','y');tc(10,'on this computer!','y');tc(14,'You will have to start a new game.','c');await space(28);newGame();return}
  tc(2,'Here is a list of game-numbers:','y');ids.forEach((n,i)=>t(3+4*(i%8),4+Math.floor(i/8),String(n).padStart(2),'w'));
  tc(15,'Type in your game-number.','y');
  for(;;){let a='';t(10,17,' '.repeat(20));for(;;){const k=await key();if(/^[0-9]$/.test(k)&&a.length<2)a+=k;else if(k==='BACK')a=a.slice(0,-1);else if(k==='ENTER'&&a)break;t(10,17,a.padEnd(20),'w')}
    if(loadGame(+a))return;
    tc(20,'There is no game with that number!','r');}
}
