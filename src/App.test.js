import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from './App';

const originalFetch = global.fetch;

test('shows the dictionary search and suggested words', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /words open worlds/i })).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: /search for a word/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'serendipity' })).toBeInTheDocument();
});

test('looks up a word and displays its definition', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => [{
      word: 'serendipity',
      phonetic: '/ˌser.ənˈdɪp.ə.ti/',
      phonetics: [],
      meanings: [{
        partOfSpeech: 'noun',
        definitions: [{ definition: 'The occurrence of events by chance in a happy way.' }],
      }],
    }],
  });

  render(<App />);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'serendipity' } });
  fireEvent.click(screen.getByRole('button', { name: /look up/i }));

  expect(await screen.findByRole('heading', { name: 'serendipity' })).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.getByText('The occurrence of events by chance in a happy way.')).toBeInTheDocument();
  });

  global.fetch = originalFetch;
});
