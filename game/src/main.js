import Phaser from 'phaser';
import {runGame} from './core/loop.js';
import {G,newGame,ESC} from './core/state.js';
import {params} from './core/rules.js';
import {bbcView,cv} from './views/bbc/index.js';
import {QUEUE,cls} from './views/bbc/engine.js';

const view=bbcView; // step 4 will make this switchable
const h=new URLSearchParams(location.hash.slice(1));
if(h.get('keys'))QUEUE.push(...h.get('keys').split(','));

class BbcScene extends Phaser.Scene{
  constructor(){super('bbc')}
  create(){
    // The BBC view draws on its own 2D canvas; Phaser shows it as a texture (filters/CRT can be added here later).
    this.tex=this.textures.addCanvas('bbc',cv);
    this.add.image(0,0,'bbc').setOrigin(0);
    start();
  }
  update(){this.tex.refresh()}
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:640,height:512,backgroundColor:'#000',pixelArt:true,
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[BbcScene]});

// debug hooks for headless testing: #scene=name&T=items&seed=n&P=node&reg=all|1.2.3&keys=A,B
window.DD={scenes:view.scenes,get G(){return G},newGame,params,cls};
function start(){
  let go=()=>runGame(()=>view);
  if(h.get('scene')){
    newGame(+h.get('seed')||1);G.T=+h.get('T')||0;G.reg=h.get('reg')==='all'?'all':[];
    if(h.get('reg')&&h.get('reg')!=='all')G.reg.push(...h.get('reg').split('.').map(Number));
    if(h.get('P'))G.P=+h.get('P');
    const s=h.get('scene');go=()=>s==='map'?view.askDirection():s==='title'?view.title():view.scenes[s]();
  }
  go().catch(e=>{if(e!==ESC)console.error(e)});
}
