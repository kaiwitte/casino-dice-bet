import { Game } from './game';

export interface SimulationResult {
  rolls: number;
  switches: number;
  profit: number;
}

export interface Strategy { firstRolls: number; laterRolls: number; }
export function validStrategy(strategy: Strategy): boolean {
  return [strategy.firstRolls, strategy.laterRolls].every(value => Number.isInteger(value) && value >= 1 && value <= 1000);
}

/** Finish one game using the configured roll blocks. */
export function simulateGame(random: () => number = Math.random, strategy: Strategy = { firstRolls: 9, laterRolls: 18 }): SimulationResult {
  if (!validStrategy(strategy)) throw new RangeError('Roll blocks must be whole numbers from 1 to 1,000.');
  const game = new Game(random);
  let block = strategy.firstRolls;
  while (game.status === 'playing') {
    for (let roll = 0; roll < block && game.status === 'playing'; roll++) game.roll();
    if (game.status === 'playing') {
      game.switchDie();
      block = strategy.laterRolls;
    }
  }
  return { rolls: game.rolls, switches: game.switches, profit: game.profit };
}
