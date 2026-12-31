import Phaser from 'phaser';
import {runGame,interrupt,runScene} from './core/loop.js';
import {session} from './core/session.js';
import {G,PAR,newGame,ESC} from './core/state.js';
import {params} from './core/rules.js';
import {bbcView,cv} from './views/bbc/index.js';
import {QUEUE,cls} from './views/bbc/engine.js';
import {isoView} from './views/iso/index.js';
import {IsoScene} from './views/iso/scene.js';
import {display} from './views/display.js';

// ---- the two views: classic (BBC canvas) and modern (16-bit top-down). Modern falls back to classic for scenes it doesn't have yet. ----
const wrap=(f,show)=>async(...a)=>{await show();return f(...a)};
const wrapMap=(o,show)=>Object.fromEntries(Object.entries(o).map(([k,f])=>[k,wrap(f,show)]));
const classic={...bbcView,id:'classic',scenes:wrapMap(bbcView.scenes,display.bbc),
  ...wrapMap({title:bbcView.title,askDirection:bbcView.askDirection,interlude:bbcView.interlude,saveScreen:bbcView.saveScreen},display.bbc)};
const modern={...classic,id:'modern',scenes:{...classic.scenes,...wrapMap(isoView.scenes,display.iso)},
  askDirection:wrap(isoView.askDirection,display.iso),title:wrap(isoView.title,display.iso),saveScreen:wrap(isoView.saveScreen,display.iso),interlude:async()=>{},cancel:isoView.cancel};
const views={classic,modern};

// ---- the switch: takes effect at once on a map prompt (it holds no puzzle state), otherwise at the next scene ----
let crt=localStorage.getItem('dd.crt')==='1';
let pending=false,mode='classic';// always start in Classic; the switch is per visit (or #mode=modern for testing)
const note=document.getElementById('note'),btns=[...document.querySelectorAll('#toggle button')];
function paint(){btns.forEach(b=>b.classList.toggle('on',b.dataset.m===mode))}
function setMode(m){
  if(m===mode)return;mode=m;paint();
  const shown=display.current==='iso'?'modern':'classic';
  pending=shown!==m;note.textContent=pending?'Switching\u2026':'';
  interrupt();
}
btns.forEach(b=>{b.addEventListener('mousedown',e=>e.preventDefault());b.addEventListener('click',()=>setMode(b.dataset.m))});
addEventListener('keydown',e=>{if(e.key==='F2'){e.preventDefault();setMode(mode==='classic'?'modern':'classic')}});
paint();
const crtBtn=document.getElementById('crt'),paintCrt=()=>{crtBtn.classList.toggle('on',crt);crtBtn.setAttribute('aria-pressed',crt)};
function setCrt(on){crt=on;localStorage.setItem('dd.crt',on?'1':'0');paintCrt();if(game&&game.scene.getScene('bbc').img)game.scene.getScene('bbc').setCrt(on)}
crtBtn.addEventListener('mousedown',e=>e.preventDefault());crtBtn.addEventListener('click',()=>setCrt(!crt));paintCrt();
const getView=()=>views[mode];
// Message under the button: clear it once the screen matches the chosen mode; flag classic fallback scenes while Modern is chosen.
const syncNote=()=>{const shown=document.body.dataset.view==='iso'?'modern':'classic';
  note.textContent=shown===mode?'':mode==='modern'&&!pending?"This scene isn't in Modern yet":''};
new MutationObserver(()=>{pending=false;syncNote()}).observe(document.body,{attributes:true,attributeFilter:['data-view']});

// ---- Phaser: two scenes share one canvas; display.js decides which is visible ----
const h=new URLSearchParams(location.hash.slice(1));
if(h.get('keys'))QUEUE.push(...h.get('keys').split(','));
const ready={bbc:false,iso:false};
const mark=k=>{ready[k]=true;if(ready.bbc&&ready.iso){display.init(game);start()}};
class BbcScene extends Phaser.Scene{
  constructor(){super('bbc')}
  create(){
    // The classic view draws on its own 2D canvas; Phaser shows it as a texture, nearest-neighbour so the pixels stay crisp.
    this.tex=this.textures.addCanvas('bbc',cv);this.tex.setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.img=this.add.image(0,0,'bbc').setOrigin(0);mark('bbc');
    // Scanline mask for the CRT option: every other canvas row slightly dimmed (multiplied over the picture).
    const sl=this.textures.createCanvas('scan',640,512),c=sl.getContext();c.fillStyle='#fff';c.fillRect(0,0,640,512);c.fillStyle='#cfcfcf';
    for(let y=1;y<512;y+=2)c.fillRect(0,y,640,1);sl.refresh();
    this.setCrt(crt);
  }
  // CRT look = scanlines + soft screen edge + slight barrel curve, as filters on the classic picture. Classic view only.
  setCrt(on){
    const f=this.img.filters&&this.img.filters.external;
    if(f)f.clear();
    if(!on)return;
    this.img.enableFilters();const e=this.img.filters.external;
    e.addBlend('scan',Phaser.BlendModes.MULTIPLY,1);e.addVignette(.5,.5,1.1,.28);e.addBarrel(1.05);
  }
  update(){if(display.current==='bbc')this.tex.refresh()}
}
const game=new Phaser.Game({type:Phaser.AUTO,parent:'game',width:640,height:512,backgroundColor:'#000',
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:[BbcScene,IsoScene]});
game.events.once('iso-ready',()=>mark('iso'));

// debug hooks for headless testing: #scene=name&T=items&seed=n&P=node&reg=all|1.2.3&keys=A,B&mode=modern
window.DD={setCrt,get crt(){return crt},session,views,get G(){return G},get PAR(){return PAR},newGame,params,cls,setMode,get mode(){return mode},display};
function start(){
  let go=()=>runGame(getView);
  if(h.get('mode'))mode=h.get('mode')==='modern'?'modern':'classic',paint();
  if(h.get('scene')){
    newGame(+h.get('seed')||1);G.T=+h.get('T')||0;G.reg=h.get('reg')==='all'?'all':[];
    if(h.get('reg')&&h.get('reg')!=='all')G.reg.push(...h.get('reg').split('.').map(Number));
    if(h.get('P'))G.P=+h.get('P');
    const s=h.get('scene');go=()=>{const v=getView();return s==='map'?v.askDirection():s==='title'?v.title():runScene(getView,s)};
  }
  go().catch(e=>{if(e!==ESC)console.error(e)});
}
