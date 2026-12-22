import { describe, expect, it, vi, afterEach } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { PathPrefix } from './PageLink';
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
it('shows all role titles and selects the matching story when scrubbing', () => {
  render(<WorkPreview />);
  const slider = screen.getByRole('slider', { name: 'Career milestones' });
  const roles = screen.getAllByRole('button');
  expect(roles).toHaveLength(5);
  expect(roles[4]).toHaveAccessibleName(/Present JPMorgan Chase Software Engineer/);
  expect(roles[4]).toHaveAttribute('aria-current', 'true');
  fireEvent.change(slider, { target: { value: '0' } });
  expect(slider).toHaveAttribute('aria-valuetext', '2018, Nordstrom, Software Engineering Intern');
  expect(roles[0]).toHaveAttribute('aria-current', 'true');
  expect(roles[4]).not.toHaveAttribute('aria-current');
  expect(screen.getByText(/server resource use/)).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('prerenders real work links for readers without JavaScript', () => {
  const markup = renderToStaticMarkup(
    <PathPrefix.Provider value="/v6">
      <WorkPreview />
    </PathPrefix.Provider>,
  );
  for (const id of ['nordstrom', 'nike', 'directv', 'axon', 'jpmorgan']) {
    expect(markup).toContain('href="/v6/work/#' + id + '"');
  }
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
  const load = screen.getByRole('button', { name: 'Request image' });
  fireEvent.click(load);
  await screen.findByText(/image didn’t load/);
  fireEvent.click(load);
  await screen.findByText(/Cache miss. Downloaded 5 bytes/);
  fireEvent.click(load);
  expect(screen.getByText(/Cache hit/)).toBeInTheDocument();
  expect(request).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByText('Clear cache'));
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
  fireEvent.click(load);
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('3 requests'));
  expect(screen.getByText('2 downloads')).toBeVisible();
  expect(screen.getByText('5 bytes saved')).toBeVisible();
});

it('reuses only the requested project and releases every saved copy', async () => {
  const urls = ['blob:one', 'blob:two'];
  const revoke = vi.fn();
  vi.stubGlobal('URL', { createObjectURL: () => urls.shift(), revokeObjectURL: revoke });
  const request = vi
    .fn()
    .mockImplementation(
      async () =>
        new Response(new Uint8Array(78614), { headers: { 'content-type': 'image/webp' } }),
    );
  vi.stubGlobal('fetch', request);
  const { unmount } = render(<Cache />);
  const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
  click('Bengalis of Philadelphia');
  click('Request image');
  await screen.findByText(/Cache miss/);
  expect(request).toHaveBeenCalledWith(
    '/projects/philadelphia.webp',
    expect.objectContaining({ cache: 'no-store' }),
  );
  click('Sprout');
  click('Request image');
  await screen.findByText(/Cache miss/);
  click('Bengalis of Philadelphia');
  expect(screen.getByRole('status')).toHaveTextContent(/still in memory/);
  click('Request again');
  expect(screen.getByText('78.6 KB saved')).toBeVisible();
  expect(screen.getByText('2 downloads')).toBeVisible();
  expect(request).toHaveBeenCalledTimes(2);
  unmount();
  expect(revoke).toHaveBeenCalledWith('blob:one');
  expect(revoke).toHaveBeenCalledWith('blob:two');
});

it('prevents overlapping requests and cancels a pending fetch on unmount', () => {
  const request = vi.fn().mockReturnValue(new Promise(() => {}));
  vi.stubGlobal('fetch', request);
  const { unmount } = render(<Cache />);
  const button = screen.getByRole('button', { name: 'Request image' });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('button', { name: 'Sprout' })).toBeDisabled();
  fireEvent.click(button);
  expect(request).toHaveBeenCalledTimes(1);
  unmount();
  expect(request.mock.calls[0][1].signal.aborted).toBe(true);
});
