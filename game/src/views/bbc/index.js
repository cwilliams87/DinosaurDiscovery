import {cls,tc,sleep,abortKey} from './engine.js';
import {CANCEL} from '../../core/state.js';
import {SCENES,saveScreen} from './ui.js';
import {title} from './title.js';
import {askDirection} from './map.js';
import './scenes/shed.js';import './scenes/hermit.js';import './scenes/forest.js';import './scenes/snakes.js';import './scenes/cliff.js';
import './scenes/qsand.js';import './scenes/tunnel.js';import './scenes/swamp.js';import './scenes/desert.js';import './scenes/museum.js';
import './scenes/mine.js';import './scenes/wreck.js';import './scenes/sea.js';import './scenes/island.js';

// The classic BBC Micro view: 640x512 canvas, 40x32 text cells, MODE 1 palette. Implements the view contract used by core/loop.js.
export const bbcView={
  id:'bbc',scenes:SCENES,title,askDirection,saveScreen,cancel:()=>abortKey(CANCEL),
  interlude:async()=>{cls('k');tc(12,'Please wait.','y');await sleep(200)},
};
export {cv} from './engine.js';
