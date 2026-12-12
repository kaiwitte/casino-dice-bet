import { TestBed } from '@angular/core/testing';
import { simulateGame } from './monte-carlo';
import { MonteCarlo } from './monte-carlo.component';

function sequence(values: number[]): () => number {
  return () => {
    const value = values.shift();
    if (value === undefined) throw new Error('Unexpected extra random draw');
    return value;
  };
}

describe('Fixed Monte Carlo strategy', () => {
  it('stops on the first winning roll without a switch', () => {
    expect(simulateGame(sequence([0, .999]))).toEqual({ rolls: 1, switches: 0, profit: 19 });
  });
  it('does not switch when the ninth roll wins', () => {
    expect(simulateGame(sequence([0, ...Array(8).fill(0), .999])))
      .toEqual({ rolls: 9, switches: 0, profit: 11 });
  });
  it('switches after nine misses and can win on the eighteenth roll of the next block', () => {
    expect(simulateGame(sequence([.999, ...Array(26).fill(0), .999])))
      .toEqual({ rolls: 27, switches: 1, profit: -12 });
  });
  it('returns to the original die and continues with blocks of eighteen', () => {
    expect(simulateGame(sequence([0, ...Array(44).fill(0), .999])))
      .toEqual({ rolls: 45, switches: 2, profit: -35 });
  });
  it('continues switching after subsequent failed blocks', () => {
    expect(simulateGame(sequence([.999, ...Array(45).fill(0), .999])))
      .toEqual({ rolls: 46, switches: 3, profit: -41 });
  });
});

describe('Monte Carlo batches', () => {
  it('rejects invalid counts and weights combined averages by games', async () => {
    const lab = new MonteCarlo();
    lab.count.set(1.5);
    await lab.run();
    expect(lab.batches()).toHaveLength(0);
    lab.count.set(2);
    await lab.run();
    lab.count.set(3);
    await lab.run();
    expect(lab.completed()).toBe(5);
    expect(lab.batches()).toHaveLength(2);
    const total = lab.batches().flatMap(batch => batch.results).reduce((sum, result) => sum + result.profit, 0);
    expect(lab.average()).toBe(total / 5);
    expect(lab.selected()?.id).toBe(2);
  });
  it('can stop before the first chunk without adding an empty batch', async () => {
    const lab = new MonteCarlo();
    const pending = lab.run();
    lab.stop();
    await pending;
    expect(lab.running()).toBe(false);
    expect(lab.completed()).toBe(0);
    expect(lab.batches()).toHaveLength(0);
  });
  it('renders results and the game log after a run', async () => {
    await TestBed.configureTestingModule({ imports: [MonteCarlo] }).compileComponents();
    const fixture = TestBed.createComponent(MonteCarlo);
    fixture.componentInstance.count.set(2);
    await fixture.componentInstance.run();
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('Game log · batch #1');
    expect(text).toContain('Page 1 of 1');
    expect(text).toContain('2 completed games');
  });
});
