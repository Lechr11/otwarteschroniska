// Ślady psich łap w tle strony głównej i 404 (dekoracja, aria-hidden).
// Zasada wspólna dla serwisu: piesek wchodzi zza lewej krawędzi ekranu, przechodzi POD pomarańczowym
// miejscem „Pomóż schronisku” (tam śladów nie widać) i wychodzi za górną krawędź po prawej.
// Współrzędne drogi liczone dla układu strony przy szerokości 1440 px; SVG ma 2560 px i jest wyśrodkowany,
// więc trop zaczyna się przy lewej krawędzi ekranu także na szerszych monitorach.
// Ta sama droga i ten sam kształt łapy są na stronie /pomagaj/ (osobne repo, szablon statyczny).

export type Punkt = { x: number; y: number };
export type Lapa = { x: number; y: number; kat: number; op: number };

export const SZEROKOSC = 2560;
export const PRZESUNIECIE = 560; // x treści 0..1440 → x w SVG
export const SKALA = 0.85;

// Kształt jednej łapy (poduszka + 4 palce), środek w (0, 0), palce w górę.
export const KSZTALT =
  '<path d="M0 2 C-9 2 -19 12 -19 21 C-19 29 -12 31 -6 29 C-3 28 3 28 6 29 C12 31 19 29 19 21 C19 12 9 2 0 2 Z"/>' +
  '<ellipse cx="-14.5" cy="-7" rx="5.2" ry="7" transform="rotate(-25 -14.5 -7)"/>' +
  '<ellipse cx="-5" cy="-14" rx="5.4" ry="7.4" transform="rotate(-6 -5 -14)"/>' +
  '<ellipse cx="5.5" cy="-14" rx="5.4" ry="7.4" transform="rotate(6 5.5 -14)"/>' +
  '<ellipse cx="15" cy="-6.5" rx="5.2" ry="7" transform="rotate(25 15 -6.5)"/>';

function bez(p0: [number, number], p1: [number, number], p2: [number, number], n = 200): Punkt[] {
  const out: Punkt[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    out.push({
      x: (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
      y: (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
    });
  }
  return out;
}

function lin(a: [number, number], b: [number, number], n = 200): Punkt[] {
  return Array.from({ length: n + 1 }, (_, i) => ({ x: a[0] + ((b[0] - a[0]) * i) / n, y: a[1] + ((b[1] - a[1]) * i) / n }));
}

const przes = (pts: Punkt[]) => pts.map((p) => ({ x: p.x + PRZESUNIECIE, y: p.y }));

/** Łapy w równych krokach wzdłuż gęstej drogi, naprzemiennie po bokach, palce w kierunku marszu. */
export function trop(
  gesta: Punkt[],
  { krok = 62, bok = 15, op0 = 0.16, op1 = 0.1 }: { krok?: number; bok?: number; op0?: number; op1?: number } = {},
): Lapa[] {
  const pk: Punkt[] = [gesta[0]];
  let acc = 0;
  for (let i = 1; i < gesta.length; i++) {
    acc += Math.hypot(gesta[i].x - gesta[i - 1].x, gesta[i].y - gesta[i - 1].y);
    if (acc >= krok - 1e-9) {
      pk.push(gesta[i]);
      acc = 0;
    }
  }
  const n = pk.length;
  return pk.map((p, i) => {
    const a = pk[Math.min(i + 1, n - 1)];
    const b = pk[Math.max(i - 1, 0)];
    const kier = (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
    const r = ((kier + 90) * Math.PI) / 180;
    const z = i % 2 ? 1 : -1;
    return {
      x: p.x + z * bok * Math.cos(r),
      y: p.y + z * bok * Math.sin(r),
      kat: kier + 90,
      op: op0 + ((op1 - op0) * i) / Math.max(n - 1, 1),
    };
  });
}

export const TROPY = {
  // główna: wejście nisko z lewej, pod ramką „Nie programujesz, a chcesz pomóc schronisku?”, w górę obok menu
  glowna: {
    wysokosc: 1020,
    lapy: trop(
      przes([
        ...bez([-620, 960], [120, 960], [260, 720]),
        ...bez([260, 720], [330, 620], [430, 575]),
        ...lin([430, 575], [1010, 440]),
        ...bez([1010, 440], [1165, 380], [1215, -40]),
      ]),
    ),
  },
  // 404: wejście z lewej, pod kartą „Pomóż schronisku”, wyjście w górę z prawej
  '404': {
    wysokosc: 680,
    lapy: trop(
      przes([
        ...bez([-620, 600], [200, 560], [440, 400]),
        ...lin([440, 400], [1000, 392]),
        ...bez([1000, 392], [1150, 300], [1220, -40]),
      ]),
    ),
  },
} as const;

/** Wnętrze SVG: łapy jako <g> z położeniem, obrotem, skalą i kryciem. */
export function svgLap(lapy: readonly Lapa[]): string {
  return lapy
    .map(
      (l) =>
        `<g transform="translate(${l.x.toFixed(0)} ${l.y.toFixed(0)}) rotate(${l.kat.toFixed(0)}) scale(${SKALA})" opacity="${l.op.toFixed(3)}">${KSZTALT}</g>`,
    )
    .join('');
}
