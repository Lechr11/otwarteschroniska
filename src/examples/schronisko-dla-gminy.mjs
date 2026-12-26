// Node 20+, plik .mjs. TERYT gminy to 7 znaków tekstu, także z zerem na początku.
const API = 'https://otwarteschroniska.org.pl/api/v1';

async function pobierz(plik) {
  const r = await fetch(`${API}/${plik}`);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function schroniskoDlaGminy(teryt) {
  const { gminy } = await pobierz('gminy.json'); // obiekt, nie tablica
  const gmina = gminy.find((g) => g.teryt === teryt);
  if (!gmina) return 'Nie ma gminy o takim numerze TERYT.';

  const urzad = `Znalezione zwierzę zgłoś najpierw w urzędzie gminy (${gmina.gmina}).`
    + (gmina.uchwala_url ? ` Program gminy: ${gmina.uchwala_url}` : '');
  const nazwy = gmina.wskazane.map((w) => w.nazwa_w_programie).join('; '); // bywa kilka

  if (gmina.stan === 'brak_danych') return `Nie wiemy, które schronisko obsługuje tę gminę. ${urzad}`;
  if (gmina.stan === 'nieustalone') return `Program wskazuje: ${nazwy}. Nie ustaliliśmy, które to schronisko. ${urzad}`;
  if (gmina.stan === 'zamkniete') return `Program wskazuje: ${nazwy}. To schronisko zakończyło działalność. ${urzad}`;

  // stan "czynne": jedno id może stać w kilku wskazaniach, więc zbieramy je bez powtórzeń
  const ids = new Set(gmina.wskazane.filter((w) => w.stan === 'czynne').flatMap((w) => w.schroniska_id));
  const schroniska = (await pobierz('shelters.json')).filter((s) => ids.has(s.id));
  const lista = schroniska.map((s) => {
    const adres = [s.adres, s.miasto].filter(Boolean).join(', ');
    return `${s.nazwa}, ${adres}, ${s.telefon ? `tel. ${s.telefon}` : 'nie mamy telefonu, zapytaj w urzędzie gminy'}`;
  });
  return [`Program wskazuje: ${nazwy}. Czynne:`, ...lista, urzad].join('\n');
}

console.log(await schroniskoDlaGminy('0201011'));
