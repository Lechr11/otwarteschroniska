// Przeglądarka (<script type="module">) albo Node 20+ jako plik .mjs
const r = await fetch('https://otwarteschroniska.org.pl/api/v1/shelters.json');
if (!r.ok) throw new Error(`HTTP ${r.status}`);
const shelters = await r.json();

// null nie znaczy „nie”: przy pozostałych schroniskach nie mamy tej informacji
const domy = shelters.filter((s) => s.status === 'active' && s.dom_tymczasowy === true);
for (const s of domy) {
  console.log(`${s.nazwa} (${s.miasto}): ${s.pochodzenie.dom_tymczasowy?.url ?? s.www ?? 'brak strony'}`);
}
