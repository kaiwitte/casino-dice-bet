import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { Game } from './game';

describe('Game rules', () => {
  it('charges for a winning roll, pays $20 and ends play', () => {
    const values = [0, 0.999];
    const game = new Game(() => values.shift()!);
    game.roll();
    expect(game.face).toBe(6);
    expect(game.profit).toBe(19);
    expect(game.status).toBe('won');
    game.roll(); game.switchDie(); game.quit();
    expect(game.rolls).toBe(1);
    expect(game.switches).toBe(0);
    expect(game.profit).toBe(19);
  });
  it('keeps die identities when switching back and forth', () => {
    const game = new Game(() => 0.999);
    game.roll();
    expect(game.face).toBe(5);
    game.switchDie();
    expect(game.activeDie).toBe('B');
    expect(game.face).toBeNull();
    game.switchDie();
    game.roll();
    expect(game.face).toBe(5);
    game.switchDie();
    game.roll();
    expect(game.face).toBe(6);
    expect(game.spent).toBe(18);
    expect(game.profit).toBe(2);
  });
  it('allows quitting immediately and prevents later charges', () => {
    const game = new Game();
    game.quit(); game.roll(); game.switchDie();
    expect(game.status).toBe('quit');
    expect(game.profit).toBe(0);
  });
});

describe('Simulator', () => {
  it('supports quitting and starting a fresh round from the UI', async () => {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toContain('Six or nothing');
    (page.querySelector('.quit') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(page.textContent).toContain('You called it.');
    (page.querySelector('.new-round') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(page.textContent).toContain('ROUND 2');
    expect(page.querySelector('.quit')).toBeTruthy();
  });
});
