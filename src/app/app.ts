import { Component } from '@angular/core';
import { Game } from './game';
import { MonteCarlo } from './monte-carlo.component';

@Component({
  selector: 'app-root',
  imports: [MonteCarlo],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected tab: 'play' | 'simulate' = 'play';
  protected game = new Game();
  protected rounds: { number: number; result: string; rolls: number; profit: number }[] = [];
  protected readonly pips: Record<number, number[]> = {
    1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9],
    5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9]
  };
  protected readonly cells = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected get sessionProfit(): number {
    return this.rounds.reduce((sum, round) => sum + round.profit, 0) + this.game.profit;
  }
  protected money(value: number): string {
    return `${value < 0 ? '−' : ''}$${Math.abs(value)}`;
  }
  protected newGame(): void {
    if (this.game.status === 'playing') return;
    this.rounds.unshift({ number: this.rounds.length + 1,
      result: this.game.status === 'won' ? 'Rolled a 6' : 'Quit',
      rolls: this.game.rolls, profit: this.game.profit });
    this.game = new Game();
  }
}
