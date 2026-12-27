'use strict';
// Ember Isle: game data and rules. No DOM in here, so test.js can play it.

const PLACES = {
  hut: {
    name: "Ranger's Hut", x: 14, y: 72,
    text: "Old Ranger Wren's hut. A logbook lies open: 'The last ankylosaur egg is on the island. To hatch it you need a light, the egg, a soft bed, a warm stone and a way to measure heat. Start at the lighthouse.'",
  },
  lighthouse: {
    name: 'Lighthouse', x: 12, y: 24, item: 'lantern',
    text: "The lantern cupboard has a letter lock. A card says: 'What grew before there were any flowers? Unscramble NREF.'",
    answers: ['fern'], hint: 'A green plant with curled fronds.',
    done: 'Click! The lock opens. You take the lantern.',
  },
  cave: {
    name: 'Echo Cave', x: 36, y: 14, item: 'egg', needs: ['lantern'],
    blocked: 'It is pitch black. You need a light.',
    text: "Your lantern finds a nook sealed by a stone door. Carved on it: 'I have a bed but never sleep, I have a mouth but never eat. What am I?'",
    answers: ['river', 'a river'], hint: 'It flows.',
    done: 'The door grinds aside. There is the egg! You wrap it in your scarf.',
  },
  forest: {
    name: 'Mossy Forest', x: 42, y: 50, item: 'moss',
    text: "A tortoise guards the softest moss. 'Count my footprints,' it says: 2, 3, 5, 8, 12, … what comes next?",
    answers: ['17'], hint: 'Look at the gaps between the numbers.',
    done: "'Quite right,' says the tortoise. You gather an armful of moss.",
  },
  cove: {
    name: 'Shell Cove', x: 40, y: 86, item: 'shell',
    text: "Letters are scratched in the sand: XBSN. A gull squawks, 'Every letter has stepped one along! Step them back.'",
    answers: ['warm'], hint: 'B was A before it stepped.',
    done: 'WARM. Under the word you dig up a spiral shell with numbers inside: the observatory code, 4-1-9.',
  },
  observatory: {
    name: 'Observatory', x: 68, y: 20, item: 'thermometer', needs: ['shell'],
    blocked: 'A three-number lock. You have not found the code yet.',
    text: 'The door has a three-number lock.',
    answers: ['419', '4-1-9', '4 1 9'], hint: 'Look inside something from the beach.',
    done: 'The door swings open. On the desk is a brass thermometer.',
  },
  geysers: {
    name: 'Geyser Field', x: 72, y: 66, item: 'stone', needs: ['thermometer'],
    blocked: 'The stones all steam. Without a thermometer you could cook the egg.',
    text: "Three stones: the red one is twice as hot as the blue one. The grey one is 10 degrees cooler than the red one. The blue one is 20 degrees. Type the temperature of the grey stone to pick it up.",
    answers: ['30'], hint: 'Work out the red stone first.',
    done: 'The grey stone is just right. It goes in your bag.',
  },
  nest: {
    name: 'Nesting Hollow', x: 88, y: 40, needs: ['egg', 'moss', 'stone'],
    blocked: 'A sheltered hollow. You will need the egg, a soft bed and a warm stone.',
    text: 'You settle the egg on the moss beside the stone. The nest is at 30 degrees and must be exactly 35. Each FAN cools it by 3 and each COVER warms it by 4.',
  },
};

const ITEMS = {
  lantern: '🏮 Lantern', egg: '🥚 Egg', moss: '🌿 Moss',
  shell: '🐚 Shell (4-1-9)', thermometer: '🌡️ Thermometer', stone: '🪨 Warm stone',
};

const newGame = () => ({ at: 'hut', bag: [], temp: 30, hatched: false });

const missing = (s, id) => (PLACES[id].needs || []).filter((i) => !s.bag.includes(i));

function solve(s, id, answer) {
  const p = PLACES[id];
  if (!p.answers || missing(s, id).length || s.bag.includes(p.item)) return false;
  if (!p.answers.includes(String(answer).trim().toLowerCase())) return false;
  s.bag.push(p.item);
  return true;
}

function nest(s, action) {
  if (s.hatched || missing(s, 'nest').length) return;
  s.temp += action === 'cover' ? 4 : -3;
  if (s.temp < 20 || s.temp > 45) s.temp = 30; // too far: the nest settles back
  if (s.temp === 35) s.hatched = true;
}

// Rebuild a save, discarding anything malformed.
function loadGame(json) {
  try {
    const s = JSON.parse(json);
    if (PLACES[s.at] && Array.isArray(s.bag) && s.bag.every((i) => ITEMS[i]) && Number.isInteger(s.temp)) {
      return { at: s.at, bag: s.bag, temp: s.temp, hatched: s.hatched === true };
    }
  } catch { /* bad or missing save */ }
  return newGame();
}

if (typeof module !== 'undefined') module.exports = { PLACES, ITEMS, newGame, missing, solve, nest, loadGame };
