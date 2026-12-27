import { describe, it, expect } from 'vitest';
import { trop, TROPY, SZEROKOSC, PRZESUNIECIE } from '../../src/lib/lapy';

describe('lib/lapy · trop', () => {
  it('łapy w równych krokach, naprzemiennie po bokach drogi', () => {
    const droga = Array.from({ length: 401 }, (_, i) => ({ x: i, y: 100 }));
    const l = trop(droga, { krok: 62, bok: 15 });
    expect(l.length).toBe(7); // 0, 62, 124, …, 372
    expect(l[0].y).toBeCloseTo(85, 0);
    expect(l[1].y).toBeCloseTo(115, 0);
    expect(l[1].x - l[0].x).toBeCloseTo(62, 0);
    // marsz w prawo = palce w prawo (obrót 90 stopni)
    expect(l[3].kat).toBeCloseTo(90, 0);
  });

  it('krycie od początku do końca tropu', () => {
    const droga = Array.from({ length: 201 }, (_, i) => ({ x: i, y: 0 }));
    const l = trop(droga, { op0: 0.16, op1: 0.1 });
    expect(l[0].op).toBeCloseTo(0.16, 3);
    expect(l[l.length - 1].op).toBeCloseTo(0.1, 3);
  });
});

describe('lib/lapy · TROPY (główna, 404)', () => {
  for (const nazwa of ['glowna', '404'] as const) {
    it(`${nazwa}: wchodzi zza lewej krawędzi i wychodzi za górną`, () => {
      const t = TROPY[nazwa];
      const l = t.lapy;
      // pierwsza łapa poza lewą krawędzią ekranu 1440 px (x < PRZESUNIECIE), ostatnia nad górną krawędzią
      expect(l[0].x).toBeLessThan(PRZESUNIECIE);
      expect(l[l.length - 1].y).toBeLessThan(0);
      // pierwsza łapa celowo tuż za lewą krawędzią warstwy (wejście zza ekranu także przy 2560 px), reszta w warstwie
      for (const p of l) {
        expect(p.x).toBeGreaterThan(-80);
        expect(p.x).toBeLessThan(SZEROKOSC + 40);
        expect(p.y).toBeLessThan(t.wysokosc - 25);
      }
    });
  }
});
