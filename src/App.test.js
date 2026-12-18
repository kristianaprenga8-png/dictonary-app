import { render, screen } from '@testing-library/react';
import App from './App';

test('shows the dictionary search prompt', () => {
  global.fetch = jest.fn()
    .mockResolvedValueOnce({
      ok: true,
      json: async () => [{ word: 'sunset', meanings: [] }],
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ results: [] }),
    });

  render(<App />);

  expect(screen.getByText(/what word do you want to look up/i)).toBeInTheDocument();
  expect(screen.getByRole('searchbox')).toBeInTheDocument();
  expect(screen.getByText(/coded by/i)).toBeInTheDocument();
});
