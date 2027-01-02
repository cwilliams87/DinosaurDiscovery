import {G} from '../../core/state.js';
import {mulberry} from '../../core/rules.js';
import {MOVES,INTO,DIRNAME,NODEXY} from '../../data/world.js';
import {proj,tile,slab,S,setGrid} from './proj.js';
import {sprite} from './sprites.js';
import {explorer,tree,rock,building} from './art.js';
import {W,H,iso,gfx,txt,zone,panel,next,post,reset,bar,inventory,tween} from './scene.js';
import Phaser from 'phaser';
import {renderMap} from '../bbc/map.js';

// The overland junction as a top-down clearing. Paths leave along the grid axes: N = -y, E = +x, S = +y, W = -x.
const N=9,C=4,OX=150,OY=72;
const ARM={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};
const KEYS={UP:'N',RIGHT:'E',DOWN:'S',LEFT:'W',N:'N',E:'E',S:'S',W:'W',I:'I'};
const THEME={1:[0x6fae4f,0x63a047,'tree'],3:[0x6fae4f,0x63a047,'tree'],9:[0x74b552,0x68a84a,'tree'],11:[0x9a917c,0x8c836f,'rock'],20:[0xe0c882,0xd6bd74,'rock'],24:[0xe6d59a,0xdac98c,'rock']};
const BUILDING={shed:[6,6,2,2],museum:[6,6,2,2],mine:[6,6,2,2],wreck:[5.8,5.8,2.2,2.2]};
const SIGNS={N:'North',E:'East',S:'South',W:'West'};

// The explored-map panel: the same bitmap as the Classic map, recoloured as a parchment chart (parchment, brown ink, green land, blue sea).
export const CHART={Y:[240,226,184,255],R:[90,61,28,255],L:[106,168,79,255],B:[52,112,174,255]};
export const chart=document.createElement('canvas');chart.width=320;chart.height=200;
function minimap(){
  const key='mini';if(!iso.scene.textures.exists(key)){iso.scene.textures.addCanvas(key,chart).setFilter(Phaser.Textures.FilterMode.NEAREST)}
  renderMap(chart,CHART);iso.scene.textures.get(key).refresh();
  const g=gfx(7500);panel(g,920,60,340,220);
  const img=iso.scene.add.image(930,70,key).setOrigin(0).setDepth(7600);iso.objs.push(img);
  const f=gfx(7650);f.lineStyle(3,0x1b1420);f.strokeRect(930,70,320,200);
  const n=NODEXY[G.P];if(n){const m=gfx(7700,930+n[0]/4,70+(1024-n[1])/4);
    m.lineStyle(7,0x1b1420);m.lineBetween(-7,-7,7,7);m.lineBetween(7,-7,-7,7);m.lineStyle(3,0xe2432e);m.lineBetween(-7,-7,7,7);m.lineBetween(7,-7,-7,7);
    iso.scene.tweens.add({targets:m,alpha:.15,yoyo:true,repeat:-1,duration:450})}
  txt(930,286,'Map of what you have explored',{fontSize:'15px',color:'#9fb08e'});
}

export async function askDirection(){
  reset();setGrid(64);const U=S/48;
  const mv=MOVES[G.P],into=INTO[G.P],theme=THEME[G.P]||THEME[1],rnd=mulberry(G.P*977+13);
  const bg=gfx(-2000);bg.fillStyle(0x14231b);bg.fillRect(0,0,W,H);
  const path=new Set(),arms=Object.keys(ARM).filter(d=>mv[d]);
  for(const d of arms){const[dx,dy]=ARM[d];for(let k=0;k<=C;k++)path.add((C+dx*k)+','+(C+dy*k))}
  const b=into&&BUILDING[into];
  if(b){for(let k=0;k<3;k++){path.add((C+1+k)+','+(C+1))}path.add((C+1)+','+(C+2));path.add((C+1)+','+(C+3))}
  const ground=gfx(-1000,OX,OY);
  for(let x=0;x<N;x++)for(let y=0;y<N;y++)tile(ground,x,y,path.has(x+','+y)?0xc9a36a:((x+y)%2?theme[0]:theme[1]),0x203018);
  // scenery on free tiles, away from the building footprint
  const free=[];for(let x=0;x<N;x++)for(let y=0;y<N;y++){if(path.has(x+','+y))continue;if(b&&x>=b[0]-1&&x<=b[0]+b[2]&&y>=b[1]-1&&y<=b[1]+b[3])continue;if(Math.abs(x-C)<=1&&Math.abs(y-C)<=1)continue;free.push([x,y])}
  for(let k=0;k<12&&free.length;k++){const[x,y]=free.splice(Math.floor(rnd()*free.length),1)[0],g=gfx(x+y+1,OX,OY);(theme[2]==='tree'?tree:rock)(g,x+.5,y+.5,theme[2]==='tree'?[0x3f8f3f,0x347a37,0x4a9a45][k%3]:0x8d8f93)}
  if(b){const g=gfx(b[0]+b[1]+b[2]+b[3],OX,OY);building(g,into,...b);
    const p=proj(b[0]+b[2]/2,b[1]+b[3]/2,125*U);txt(OX+p.x,OY+p.y,'The '+into[0].toUpperCase()+into.slice(1),{fontSize:'20px',backgroundColor:'#000000aa',padding:{x:8,y:3}}).setOrigin(.5)}
  // signposts + click targets along each arm
  for(const d of arms){const[dx,dy]=ARM[d],e=proj(C+.5+dx*C,C+.5+dy*C),s=gfx(C+dx*C+C+dy*C+2,OX,OY);
    sprite(s,'signpost',e.x,e.y);
    txt(OX+e.x,OY+e.y-62*U,SIGNS[d],{fontSize:'20px',color:'#fff3d0',backgroundColor:'#7a4e24',padding:{x:10,y:4}}).setOrigin(.5);
    for(let k=1;k<=C;k++){const p=proj(C+.5+dx*k,C+.5+dy*k);zone(OX+p.x,OY+p.y,S*1.8,S*.96,()=>post({dir:d}))}}
  if(b){const p=proj(C+3.5,C+3.5);zone(OX+p.x,OY+p.y-26,200,160,()=>post({dir:'I'}))}
  const home=proj(C+.5,C+.5),pl=gfx(0,OX+home.x,OY+home.y);explorer(pl);pl.setDepth(C+C+2);
  iso.scene.tweens.add({targets:pl,y:pl.y-3,yoyo:true,repeat:-1,duration:700,ease:'Sine.easeInOut'});
  // HUD
  txt(30,24,into?`You are outside the ${into}.`:'You are at a junction.',{fontSize:'30px',color:'#f3d77a'});
  txt(30,66,'Which way do you want to go?',{fontSize:'20px',color:'#c9d6b8'});
  inventory(930,360,{cols:5,size:52});minimap();
  const rose=gfx(7500,1100,560);rose.lineStyle(2,0xd9b95a);
  for(const[d,[dx,dy]]of Object.entries(ARM)){const p=proj(dx,dy);rose.lineBetween(0,0,p.x*.9,p.y*.9);txt(1100+p.x*1.15,560+p.y*1.15,d,{fontSize:'18px',color:'#f3d77a'}).setOrigin(.5)}
  bar('Click a signpost or path, or press the arrow keys (or N E S W'+(b?', I to go in':'')+').');
  for(;;){
    const ev=await next(),d=ev.dir||KEYS[ev.k];
    if(!d||!mv[d])continue;
    // walk to the end of the path, then report the direction
    const to=d==='I'?proj(C+3.5,C+3.5):proj(C+.5+ARM[d][0]*C,C+.5+ARM[d][1]*C);
    iso.scene.tweens.killTweensOf(pl);
    await tween(pl,{x:OX+to.x,y:OY+to.y},650,'Sine.easeIn');
    return d;
  }
}
