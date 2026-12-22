import { describe, expect, it, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { active } from './components/LimiterDemo';
import Cache from './components/Cache';
import { WorkPreview } from './components/Work';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
describe('request window', () => {
  it('drops an accepted request at exactly 10 seconds', () => {
    expect(active([0, 3, 4000], 10000)).toEqual([3, 4000]);
  });
});
it('switches the selected role without leaving the homepage', () => {
  render(<WorkPreview />);
  fireEvent.click(screen.getByRole('button', { name: 'Nike' }));
  expect(screen.getByRole('heading', { name: 'Connecting stores to Nike.com' })).toBeInTheDocument();
});
it('retries a failed image request and reuses its bytes until cleared', async () => {
  vi.stubGlobal('URL', { createObjectURL: () => 'blob:preview', revokeObjectURL: vi.fn() });
  const request = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementation(
      async () => new Response('image', { headers: { 'content-type': 'image/webp' } }),
    );
  vi.stubGlobal('fetch', request);
  render(<Cache />);
  const load = screen.getByText('Load full image');
  fireEvent.click(load);
  await screen.findByText(/Image unavailable/);
  fireEvent.click(load);
  await screen.findByText(/Cache miss. Fetched 5 bytes/);
  fireEvent.click(load);
  expect(screen.getByText(/Cache hit. Reused 5 bytes/)).toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByText('Clear cache'));
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  fireEvent.click(load);
  await waitFor(() =>
    expect(screen.getByRole('status')).toHaveTextContent(
      '3 successful requests · 2 site fetches · 1 cache hit',
    ),
  );
});
