// Przykład na żywo: wybór województwa, pobranie pliku, wynik jako JSON.

import { Fragment, useState } from 'react';

const WOJEWODZTWA: Array<[string, string]> = [
  ['dolnoslaskie', 'Dolnośląskie'],
  ['kujawsko-pomorskie', 'Kujawsko-Pomorskie'],
  ['lubelskie', 'Lubelskie'],
  ['lubuskie', 'Lubuskie'],
  ['lodzkie', 'Łódzkie'],
  ['malopolskie', 'Małopolskie'],
  ['mazowieckie', 'Mazowieckie'],
  ['opolskie', 'Opolskie'],
  ['podkarpackie', 'Podkarpackie'],
  ['podlaskie', 'Podlaskie'],
  ['pomorskie', 'Pomorskie'],
  ['slaskie', 'Śląskie'],
  ['swietokrzyskie', 'Świętokrzyskie'],
  ['warminsko-mazurskie', 'Warmińsko-Mazurskie'],
  ['wielkopolskie', 'Wielkopolskie'],
  ['zachodniopomorskie', 'Zachodniopomorskie'],
];

// Pokazywany adres jest pełny; pobranie idzie adresem względnym (działa lokalnie i na produkcji).
const DISPLAY_API = 'https://otwarteschroniska.org.pl/api/v1';
const FETCH_API = '/api/v1';

/** Adres może się złamać tylko po ukośniku, nie w środku słowa. */
const zLamaniem = (adres: string) => adres.split(/(?<=[^/]\/)(?!\/)/).map((c, i) => <Fragment key={i}>{i > 0 && <wbr />}{c}</Fragment>);

export default function Playground() {
  const [woj, setWoj] = useState<string>('');
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newWoj = e.target.value;
    setWoj(newWoj);
    if (!newWoj) {
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const r = await fetch(`${FETCH_API}/shelters/${newWoj}.json`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const json = await r.json();
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Nieznany błąd');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const endpoint = woj ? `GET ${DISPLAY_API}/shelters/${woj}.json` : 'GET /api/v1/shelters/{wojewodztwo}.json';

  const responseText = data
    ? JSON.stringify(data, null, 2)
    : '';
  const truncated = responseText.length > 2000;
  const displayText = truncated
    ? responseText.slice(0, 2000) + '\n\n… (skrócone, pełną odpowiedź zobaczysz pod adresem powyżej)'
    : responseText;

  return (
    <div className="playground">
      <label className="playground-label">
        <span>Wybierz województwo:</span>
        <select value={woj} onChange={handleChange}>
          <option value="">-- wybierz --</option>
          {WOJEWODZTWA.map(([slug, label]) => (
            <option key={slug} value={slug}>{label}</option>
          ))}
        </select>
      </label>

      <div className="endpoint-display">
        <strong>Adres:</strong> {woj ? (<a href={`${DISPLAY_API}/shelters/${woj}.json`} target="_blank" rel="noopener"><code>{zLamaniem(endpoint)}</code></a>) : (<code>{zLamaniem(endpoint)}</code>)}
      </div>

      <div className="response-area">
        {loading && <p>Ładowanie...</p>}
        {error && <p className="error">Błąd: {error}</p>}
        {data ? (
          <pre>{displayText}</pre>
        ) : !loading && !error ? (
          <p className="muted">Wybierz województwo, żeby zobaczyć odpowiedź API.</p>
        ) : null}
      </div>

      <style>{`
        .playground {
          margin: var(--sp-24) 0 0;
          padding: var(--sp-24);
          border: 1px solid var(--color-border);
          border-radius: var(--r-box);
        }
        .playground-label {
          display: flex;
          align-items: center;
          gap: var(--sp-8) var(--sp-16);
          flex-wrap: wrap;
          font-weight: 600;
        }
        .playground-label select {
          min-height: 48px;
          padding: var(--sp-8) var(--sp-12);
          font: inherit;
          font-weight: 400;
          color: inherit;
          background: var(--color-bg);
          border: 2px solid var(--color-text);
          border-radius: var(--r-ctl);
        }
        .endpoint-display {
          margin: var(--sp-16) 0;
          padding: var(--sp-12) var(--sp-16);
          font-size: var(--fs-small);
          background: var(--color-bg-soft);
          border-radius: var(--r-ctl);
        }
        .endpoint-display code { background: transparent; padding: 0; }
        .response-area p { margin: 0; }
        .response-area pre { max-height: 400px; overflow-y: auto; margin: 0; }
        .response-area .error { color: #c00; }
        .response-area .muted { font-size: var(--fs-small); color: var(--color-muted); }
        @media (max-width: 600px) { .playground { padding: var(--sp-16); } }
      `}</style>
    </div>
  );
}
