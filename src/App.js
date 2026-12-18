import { useEffect, useRef, useState } from 'react';
import './App.css';

const DICTIONARY_API = 'https://api.dictionaryapi.dev/api/v2/entries/en';
const IMAGE_API = 'https://api.openverse.org/v1/images/';

function App() {
  const [keyword, setKeyword] = useState('sunset');
  const [entry, setEntry] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const requestId = useRef(0);

  async function lookUp(word) {
    const trimmedWord = word.trim();
    if (!trimmedWord) {
      setError('Please enter a word.');
      return;
    }

    const currentRequest = ++requestId.current;
    setKeyword(trimmedWord);
    setLoading(true);
    setError('');

    try {
      const [dictionaryResponse, imageResponse] = await Promise.all([
        fetch(`${DICTIONARY_API}/${encodeURIComponent(trimmedWord)}`),
        fetch(`${IMAGE_API}?q=${encodeURIComponent(trimmedWord)}&page_size=6`)
      ]);

      if (!dictionaryResponse.ok) {
        throw new Error(dictionaryResponse.status === 404
          ? `Sorry, we couldn't find a definition for "${trimmedWord}".`
          : 'The dictionary is unavailable right now.');
      }

      const dictionaryData = await dictionaryResponse.json();
      const imageData = imageResponse.ok ? await imageResponse.json() : { results: [] };

      if (currentRequest === requestId.current) {
        setEntry(dictionaryData[0]);
        setPhotos((imageData.results || []).slice(0, 6));
      }
    } catch (lookupError) {
      if (currentRequest === requestId.current) {
        setEntry(null);
        setPhotos([]);
        setError(lookupError.message || 'Something went wrong. Please try again.');
      }
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  useEffect(() => {
    lookUp('sunset');
  }, []);

  const phonetic = entry?.phonetic ||
    entry?.phonetics?.find((item) => item.text)?.text;

  return (
    <div className="app">
      <div className="container">
        <header className="site-header">
          <a
            className="shecodes-mark"
            href="https://www.shecodes.io/"
            target="_blank"
            rel="noreferrer"
          >
            She<span>Codes</span>
          </a>
        </header>

        <main>
          <section className="dictionary">
            <form
              className="search-area"
              onSubmit={(event) => {
                event.preventDefault();
                lookUp(keyword);
              }}
            >
              <label htmlFor="dictionary-search">
                What word do you want to look up?
              </label>
              <input
                id="dictionary-search"
                className="search-input"
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Search for a word"
              />
              <small>i.e. paris, wine, yoga, coding</small>
            </form>

            {loading && <p className="status" role="status">Loading!</p>}

            {!loading && error && (
              <p className="status error" role="alert">{error}</p>
            )}

            {!loading && !error && entry && (
              <article className="result">
                <section className="word-heading">
                  <h1>{entry.word}</h1>
                  {phonetic && <h2>{phonetic}</h2>}
                </section>

                {entry.meanings?.map((meaning, meaningIndex) => (
                  <section className="meaning" key={`${meaning.partOfSpeech}-${meaningIndex}`}>
                    <h3>{meaning.partOfSpeech}</h3>
                    {meaning.definitions.slice(0, 3).map((definition, definitionIndex) => (
                      <div className="definition" key={`${definition.definition}-${definitionIndex}`}>
                        <p>{definition.definition}</p>
                        {definition.example && <em>{definition.example}</em>}
                        {definition.synonyms?.length > 0 && (
                          <div className="synonyms">
                            <strong>Similar:</strong>
                            <ul>
                              {definition.synonyms.slice(0, 8).map((synonym) => (
                                <li key={synonym}>{synonym}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </section>
                ))}

                {photos.length > 0 && (
                  <section className="photos" aria-label={`Images for ${entry.word}`}>
                    <div className="photo-grid">
                      {photos.map((photo) => (
                        <a
                          href={photo.foreign_landing_url}
                          target="_blank"
                          rel="noreferrer"
                          key={photo.id}
                        >
                          <img
                            src={photo.thumbnail || photo.url}
                            alt={photo.title || entry.word}
                          />
                        </a>
                      ))}
                    </div>
                  </section>
                )}
              </article>
            )}
          </section>
        </main>

        <footer>
          <p>
            Coded by <strong>Kristiana Prenga</strong> · This project is{' '}
            <a
              href="https://github.com/kristianaprenga8-png/dictonary-app"
              target="_blank"
              rel="noreferrer"
            >
              open-sourced on GitHub
            </a>
            {' '}and{' '}
            <a
              href="https://www.netlify.com/"
              target="_blank"
              rel="noreferrer"
            >
              hosted on Netlify
            </a>
            {' · Part of SheCodes'}
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
