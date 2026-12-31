// Puzzle state that survives a view switch. A scene gets its state with session.get(name, make): the first call builds it, a re-run
// of the same scene (after a switch) gets the same object back. session.pass(name) marks the scene's intro/gate as done so a re-run
// skips straight to the puzzle. The game loop clears everything when a scene ends for real, and a new game or load clears it too.
const state=new Map(),passed=new Set();
export const session={
  get(name,make){if(!state.has(name))state.set(name,make());return state.get(name)},
  drop:name=>{state.delete(name)},                              // start this puzzle over (a new round)
  pass:name=>{passed.add(name)},
  passed:name=>passed.has(name),
  clear(){state.clear();passed.clear()}};
