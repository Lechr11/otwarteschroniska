// src/lib/format.ts
// Liczby w tekstach dla ludzi po polsku (przecinek dziesiętny). Wartości pól JSON zostają z kropką.

/** 78.2 → „78,2%”, 88 → „88%”. */
export function formatPctPl(pct: number): string {
  const s = pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(1);
  return `${s.replace('.', ',')}%`;
}

/** Rozmiar w bajtach jako „830 KB” (1 KB = 1024 B). */
export function formatKb(bytes: number): string {
  return `${Math.round(bytes / 1024)} KB`;
}
