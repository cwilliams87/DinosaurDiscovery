'use strict';
const assert = require('assert');
const { newGame, missing, solve, nest, loadGame } = require('./game.js');

const s = newGame();
assert(!solve(s, 'cave', 'river'), 'cave needs the lantern');
assert(!solve(s, 'lighthouse', 'tree'));
for (const [id, answer] of [['lighthouse', ' FERN '], ['cave', 'a river'], ['forest', '17'],
  ['cove', 'warm'], ['observatory', '419'], ['geysers', '30']]) {
  assert(solve(s, id, answer), id);
  assert(!solve(s, id, answer), id + ' cannot be taken twice');
}
assert.deepStrictEqual(missing(s, 'nest'), []);
for (const a of ['cover', 'cover', 'fan']) nest(s, a); // 30 +4 +4 -3 = 35
assert(s.hatched);
assert.deepStrictEqual(loadGame(JSON.stringify(s)), s);
for (const bad of [null, 'junk', '{}', '{"at":"moon","bag":[],"temp":30}']) assert.deepStrictEqual(loadGame(bad), newGame());
console.log('ok');
