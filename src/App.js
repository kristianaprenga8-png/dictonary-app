import { useRef, useState } from 'react';
import './App.css';

const suggestions = ['serendipity', 'ephemeral', 'eloquent'];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </svg>
  );
}

function SoundIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
      <path d="M17 9a5 5 0 0 1 0 6m2.5-8.5a8.5 8.5 0 0 1 0 11" />
    </svg>
  );
}

function App() {
  const [query, setQuery] = useState('');
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  async function searchWord(word) {
    const trimmedWord = word.trim();
    if (!trimmedWord) {
      requestId.current += 1;
      setLoading(false);
      setError('Type a word to look up.');
      setEntry(null);
      return;
    }

    const currentRequest = ++requestId.current;
    setQuery(trimmedWord);
    setLoading(true);
    setError('');
    setEntry(null);

    try {
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(trimmedWord)}`
      );
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`We couldn't find “${trimmedWord}”. Check the spelling and try again.`);
        }
        throw new Error('The dictionary is unavailable right now. Please try again.');
      }

      const data = await response.json();
      if (currentRequest === requestId.current) {
        setEntry(data[0]);
      }
    } catch (searchError) {
      if (currentRequest === requestId.current) {
        setError(searchError.message || 'Something went wrong. Please try again.');
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  function playPronunciation() {
    const audioUrl = entry?.phonetics?.find((phonetic) => phonetic.audio)?.audio;
    if (audioUrl) {
      new Audio(audioUrl).play().catch(() => {
        setError('Pronunciation audio could not be played.');
      });
    }
  }

  const audioAvailable = entry?.phonetics?.some((phonetic) => phonetic.audio);
  const phoneticText = entry?.phonetic || entry?.phonetics?.find((phonetic) => phonetic.text)?.text;

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Lexicon home">
          <span className="brand-mark">L</span>
          <span>lexicon<span className="brand-period">.</span></span>
        </a>
        <span className="topbar-note">A little more meaning, every day.</span>
      </header>

      <section className="search-section" aria-labelledby="page-title">
        <p className="eyebrow">YOUR WORD, WELL FOUND</p>
        <h1 id="page-title">Words open <em>worlds.</em></h1>
        <p className="intro">Find the meaning, pronunciation, and feeling behind any word.</p>

        <form
          className="search-form"
          onSubmit={(event) => {
            event.preventDefault();
            searchWord(query);
          }}
          role="search"
        >
          <label className="visually-hidden" htmlFor="word-search">Search for a word</label>
          <SearchIcon />
          <input
            id="word-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try a word, like “serendipity”"
            autoComplete="off"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Look up'}
          </button>
        </form>

        <div className="suggestions" aria-label="Suggested words">
          <span>TRY</span>
          {suggestions.map((word) => (
            <button type="button" key={word} onClick={() => searchWord(word)}>
              {word}
            </button>
          ))}
        </div>
      </section>

      <section className="result-area" aria-live="polite" aria-busy={loading}>
        {loading && (
          <div className="message-card">
            <span className="loader" />
            <p>Looking that one up…</p>
          </div>
        )}

        {!loading && error && (
          <div className="message-card error-card" role="alert">
            <span className="message-icon">!</span>
            <div>
              <h2>No definition yet</h2>
              <p>{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && entry && (
          <article className="entry-card">
            <div className="entry-heading">
              <div>
                <p className="entry-label">WORD</p>
                <h2>{entry.word}</h2>
                {phoneticText && <p className="phonetic">{phoneticText}</p>}
              </div>
              {audioAvailable && (
                <button
                  type="button"
                  className="audio-button"
                  onClick={playPronunciation}
                  aria-label={`Play pronunciation of ${entry.word}`}
                  title="Play pronunciation"
                >
                  <SoundIcon />
                </button>
              )}
            </div>
            <div className="entry-divider" />
            {entry.meanings?.map((meaning, meaningIndex) => (
              <section className="meaning" key={`${meaning.partOfSpeech}-${meaningIndex}`}>
                <h3><span>{meaning.partOfSpeech}</span></h3>
                <ol>
                  {meaning.definitions.slice(0, 4).map((definition, definitionIndex) => (
                    <li key={`${definition.definition}-${definitionIndex}`}>
                      <p>{definition.definition}</p>
                      {definition.example && <blockquote>“{definition.example}”</blockquote>}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            <p className="source-note">Definitions provided by the Free Dictionary API</p>
          </article>
        )}

        {!loading && !error && !entry && (
          <div className="welcome-card">
            <div className="book-art" aria-hidden="true">
              <span className="book-spark">✳</span>
              <span className="book-shape"><span /></span>
            </div>
            <div>
              <p className="welcome-kicker">A WORD AWAITS</p>
              <h2>Curiosity looks good on you.</h2>
              <p>Search above to discover a new definition, pronunciation, and more.</p>
            </div>
          </div>
        )}
      </section>

      <footer className="footer">
        <span>Made for the love of language.</span>
        <span>English <i aria-hidden="true">·</i> Free Dictionary API</span>
      </footer>
    </main>
  );
}

export default App;
