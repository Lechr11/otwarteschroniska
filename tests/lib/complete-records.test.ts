// Budowa pada, gdy rekord nie ma któregoś pola schematu (Vercel buduje stronę bez uruchamiania testów).
import { afterEach, describe, expect, it, vi } from 'vitest';
import data from '../../src/data/master.json';
import { ShelterSchema } from '../../src/schemas/shelter';

const PLIK = '../../src/data/master.json';

/** Podstawia skróconą kopię pliku danych (3 czynne rekordy) w module wczytanym od nowa i zwraca ją do zmian. */
function podstawKopie(): any {
  const shelters = data.shelters.filter((s) => s.status === 'active').slice(0, 3);
  const kopia = JSON.parse(JSON.stringify({ ...data, shelters }));
  vi.resetModules();
  vi.doMock(PLIK, () => ({ default: kopia }));
  return kopia;
}

afterEach(() => {
  vi.doUnmock(PLIK);
  vi.resetModules();
});

describe('komplet pól w każdym rekordzie', () => {
  it('brak któregokolwiek pola to wyjątek, a przy polu nieobowiązkowym w Zod podaje id i pole', async () => {
    const kopia = podstawKopie();
    const { loadShelters } = await import('../../src/lib/data');
    const rekord = kopia.shelters[1];
    for (const [pole, typ] of Object.entries(ShelterSchema.shape)) {
      kopia.shelters[1] = { ...rekord };
      delete kopia.shelters[1][pole];
      if (typ.safeParse(undefined).success) expect(loadShelters, pole).toThrow(`record ${rekord.id} has no field ${pole}`);
      else expect(loadShelters, pole).toThrow();
    }
    // ten sam rekord z kompletem pól przechodzi
    kopia.shelters[1] = rekord;
    expect(loadShelters().length).toBe(3);
  });

  it('plik API nie powstaje z niepełnych danych', async () => {
    delete podstawKopie().shelters[1].kategorie_zwierzat;
    const { GET } = await import('../../src/pages/api/v1/shelters.json');
    expect(() => (GET as any)({})).toThrow('has no field kategorie_zwierzat');
  });
});
