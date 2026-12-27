import {shed} from './shed.js';
import {museum} from './museum.js';
import {hermit} from './hermit.js';
import {forest} from './forest.js';
import {askDirection} from './map.js';
import {cancel} from './scene.js';
// Modern (isometric) view. Scenes not listed here fall back to the classic ones (see main.js).
export const isoView={id:'modern',scenes:{shed,museum,hermit,forest},askDirection,cancel};
