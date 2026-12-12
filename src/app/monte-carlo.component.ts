import { Component, computed, signal } from '@angular/core';
import { DecimalPipe, CurrencyPipe, DatePipe } from '@angular/common';
import { simulateGame, SimulationResult, Strategy, validStrategy } from './monte-carlo';

type SortColumn = 'game' | 'rolls' | 'switches' | 'cost' | 'payout' | 'profit';

interface Batch {
  id: number;
  date: Date;
  requested: number;
  strategy: Strategy;
  results: SimulationResult[];
  total: number;
}

@Component({
  selector: 'app-monte-carlo',
  imports: [DecimalPipe, CurrencyPipe, DatePipe],
  templateUrl: './monte-carlo.html',
  styleUrl: './monte-carlo.scss'
})
export class MonteCarlo {
  count = signal(10000);
  firstRolls = signal(9);
  laterRolls = signal(18);
  readonly strategy = computed(() => ({ firstRolls: this.firstRolls(), laterRolls: this.laterRolls() }));
  readonly strategyValid = computed(() => validStrategy(this.strategy()));
  readonly matchingBatches = computed(() => this.batches().filter(batch =>
    batch.strategy.firstRolls === this.firstRolls() && batch.strategy.laterRolls === this.laterRolls()));
  running = signal(false);
  progress = signal(0);
  batches = signal<Batch[]>([]);
  selected = signal<Batch | null>(null);
  page = signal(0);
  readonly columns: { key: SortColumn; label: string }[] = [
    { key: 'game', label: 'Game' }, { key: 'rolls', label: 'Rolls' },
    { key: 'switches', label: 'Switches' }, { key: 'cost', label: 'Total cost' },
    { key: 'payout', label: 'Payout' }, { key: 'profit', label: 'Net profit' }
  ];
  sortColumn = signal<SortColumn>('game');
  sortDirection = signal<'ascending' | 'descending'>('ascending');
  private stopRequested = false;
  readonly valid = computed(() => Number.isInteger(this.count()) && this.count() >= 1 && this.count() <= 1000000 && this.strategyValid());
  readonly completed = computed(() => this.matchingBatches().reduce((n, batch) => n + batch.results.length, 0));
  readonly total = computed(() => this.matchingBatches().reduce((n, batch) => n + batch.total, 0));
  readonly average = computed(() => this.completed() ? this.total() / this.completed() : 0);
  readonly sortedRows = computed(() => {
    const column = this.sortColumn();
    const direction = this.sortDirection() === 'ascending' ? 1 : -1;
    const rows = (this.selected()?.results ?? []).map((result, index) => ({
      ...result, game: index + 1, cost: 20 - result.profit, payout: 20
    }));
    return rows.sort((a, b) => direction * (a[column] - b[column]) || a.game - b.game);
  });
  readonly rows = computed(() => this.sortedRows().slice(this.page() * 25, (this.page() + 1) * 25));
  readonly pageCount = computed(() => Math.ceil((this.selected()?.results.length ?? 0) / 25));

  select(batch: Batch): void { this.selected.set(batch); this.page.set(0); }
  sort(column: SortColumn): void {
    this.sortDirection.set(this.sortColumn() === column && this.sortDirection() === 'ascending'
      ? 'descending' : 'ascending');
    this.sortColumn.set(column);
    this.page.set(0);
  }
  stop(): void { this.stopRequested = true; }

  async run(): Promise<void> {
    if (!this.valid() || this.running()) return;
    this.running.set(true);
    this.progress.set(0);
    this.stopRequested = false;
    const requested = this.count();
    const batch: Batch = { id: this.batches().length + 1, date: new Date(), requested, strategy: { ...this.strategy() }, results: [], total: 0 };
    try {
      while (batch.results.length < requested && !this.stopRequested) {
        // Yield between small chunks so controls and progress remain responsive.
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        if (this.stopRequested) break;
        const end = Math.min(batch.results.length + 100, requested);
        while (batch.results.length < end) {
          const result = simulateGame(Math.random, batch.strategy);
          batch.results.push(result);
          batch.total += result.profit;
        }
        this.progress.set(batch.results.length);
      }
    } finally {
      if (batch.results.length) {
        this.batches.update(batches => [batch, ...batches]);
        this.select(batch);
      }
      this.running.set(false);
    }
  }
}
