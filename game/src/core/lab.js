import {G,PAR} from './state.js';
import {labOutcome} from './rules.js';
// Island laboratory rules, shared by both views. Progress word I (see SHOWEGG/EXPLODE): bit0 crystals in, bit1 right crystals,
// bit2 egg in, bit3 right egg, bit4 right temperature.
export const eggColour=()=>G.T&2048?1:G.T&4096?2:3;          // 1 yellow, 2 green, 3 violet
export const crystalColour=()=>G.T&256?1:G.T&512?2:3;
export function createLab(){
  const lab={I:0,temp:40,
    putEgg(){if(!(G.T&14336))return{err:'noegg'};if(lab.I&4)return{err:'already'};lab.I+=4;const colour=lab.eggC=eggColour();if(colour===PAR.egg)lab.I+=8;return{colour}},
    insertCrystals(){if(!(G.T&1792))return{err:'nocrystals'};if(lab.I&1)return{err:'already'};lab.I+=1;const colour=lab.cryC=crystalColour();if(colour===PAR.crystal)lab.I+=2;return{colour}},
    setTemp(t){lab.temp=t;lab.I=(lab.I&15)|(t===PAR.temp?16:0)},
    outcome:()=>labOutcome(lab.I)};
  return lab}
export const LAB_ERR={noegg:'You do not have an egg!',nocrystals:'You do not have any crystals!',already:'You have already done that!'};
// Combination lock: letters are 1..26, UP/DOWN wrap.
export const stepLetter=(n,dir)=>dir==='UP'?1+n%26:(n+24)%26+1;
export const codeOk=L=>L.map(n=>String.fromCharCode(64+n)).join('')===PAR.code.join('');
