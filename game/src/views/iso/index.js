import {shed} from './shed.js';
import {snakes} from './snakes.js';
import {cliff} from './cliff.js';
import {qsand} from './qsand.js';
import {wreck} from './wreck.js';
import {island} from './island.js';
import {desert} from './desert.js';
import {swamp} from './swamp.js';
import {mine} from './mine.js';
import {tunnel} from './tunnel.js';
import {sea} from './sea.js';
import {museum} from './museum.js';
import {hermit} from './hermit.js';
import {forest} from './forest.js';
import {askDirection} from './map.js';
import {cancel} from './scene.js';
import {title,saveScreen} from './title.js';
// Modern (16-bit top-down) view. Scenes not listed here fall back to the classic ones (see main.js).
export const isoView={id:'modern',scenes:{shed,museum,hermit,forest,snakes,cliff,qsand,wreck,island,desert,swamp,mine,tunnel,sea},askDirection,title,saveScreen,cancel};
