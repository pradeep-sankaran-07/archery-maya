// Where to go next. The saved phase decides which screen opens, so a house
// can be picked up again after closing the game.
import { app } from './app.js';
import { game, state, setPhase } from './state.js';

const SCREEN = {
  street: 'street', client: 'client', material: 'material', blueprint: 'blueprint', shop: 'shop', crew: 'crew',
  build: 'build', kit: 'kit', inside: 'build', furnish: 'furnish', handover: 'handover',
};
export function resume() {
  const g = game();
  if (!g) { app.go(state().me ? 'where' : 'who'); return; }
  app.go(SCREEN[g.phase] || 'street', {});
}
export function advance(phase) { setPhase(phase); resume(); }
