import { Game } from './game';

export interface SimulationResult {
  rolls: number;
  switches: number;
  profit: number;
}

/** Finish one game using the requested fixed strategy. */
export function simulateGame(random: () => number = Math.random): SimulationResult {
  const game = new Game(random);
  let block = 9;
  while (game.status === 'playing') {
    for (let roll = 0; roll < block && game.status === 'playing'; roll++) game.roll();
    if (game.status === 'playing') {
      game.switchDie();
      block = 18;
    }
  }
  return { rolls: game.rolls, switches: game.switches, profit: game.profit };
}
