export type Die = 'A' | 'B';
export type GameStatus = 'playing' | 'won' | 'quit';
export interface Turn { id: number; text: string; cost: number; face?: number; die: Die; }

export class Game {
  private readonly fairDie: Die;
  activeDie: Die = 'A';
  status: GameStatus = 'playing';
  rolls = 0;
  switches = 0;
  spent = 0;
  payout = 0;
  face: number | null = null;
  history: Turn[] = [];

  constructor(private readonly random: () => number = Math.random) {
    this.fairDie = random() < 0.5 ? 'A' : 'B';
  }

  get profit(): number { return this.payout - this.spent; }

  roll(): void {
    if (this.status !== 'playing') return;
    this.spent++;
    this.rolls++;
    this.face = Math.floor(this.random() * (this.activeDie === this.fairDie ? 6 : 5)) + 1;
    if (this.face === 6) { this.payout = 20; this.status = 'won'; }
    this.record(`Rolled ${this.face}`, -1, this.face);
  }

  switchDie(): void {
    if (this.status !== 'playing') return;
    this.spent += 5;
    this.switches++;
    this.activeDie = this.activeDie === 'A' ? 'B' : 'A';
    this.face = null;
    this.record(`Switched to die ${this.activeDie}`, -5);
  }

  quit(): void {
    if (this.status !== 'playing') return;
    this.status = 'quit';
    this.record('Left the table', 0);
  }

  private record(text: string, cost: number, face?: number): void {
    this.history.unshift({ id: this.history.length + 1, text, cost, face, die: this.activeDie });
  }
}
