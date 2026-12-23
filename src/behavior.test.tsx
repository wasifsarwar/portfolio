import { describe, expect, it, vi, afterEach } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import Beyond from './components/Beyond';
import LimiterDemo from './components/LimiterDemo';
import Cache from './components/Cache';
import Projects from './components/Projects';
import { Work, WorkPreview } from './components/Work';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});
describe('request window', () => {
  it.each([
    ['homepage', Beyond, 'blocked'],
    ['playground', LimiterDemo, 'declined'],
  ] as const)('reopens the first slot after exactly ten seconds on %s', (_, Demo, rejected) => {
    vi.useFakeTimers();
    render(<Demo />);
    const button = screen.getByRole('button', { name: 'Send request' });
    const send = () => fireEvent.click(button);
    const status = screen.getByRole('status');
    send();
    act(() => vi.advanceTimersByTime(3000));
    send();
    send();
    act(() => vi.advanceTimersByTime(6999));
    send();
    expect(status).toHaveTextContent('Request 4 ' + rejected);
    act(() => vi.advanceTimersByTime(1));
    send();
    expect(status).toHaveTextContent('Request 5 accepted');
    send();
    expect(status).toHaveTextContent('Request 6 ' + rejected);
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    send();
    expect(status).toHaveTextContent('Request 1 accepted');
  });

  it('keeps the later countdowns in place and stops ticking once all slots are open', () => {
    vi.useFakeTimers();
    const { container } = render(<Beyond />);
    const send = screen.getByRole('button', { name: 'Send request' });
    fireEvent.click(send);
    act(() => vi.advanceTimersByTime(2000));
    fireEvent.click(send);
    fireEvent.click(send);
    fireEvent.click(send);
    act(() => vi.advanceTimersByTime(8000));
    expect(screen.getByRole('status')).toHaveTextContent('A slot is open');
    const slots = Array.from(container.querySelectorAll('.slotTime'), (el) => el.textContent);
    expect(slots).toEqual(['Open', '2.0s', '2.0s']);
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('status')).toHaveTextContent('All three slots are open again');
    expect(vi.getTimerCount()).toBe(0);
  });
});

it('shows the selected backend projects with links to their source', () => {
  const { container } = render(<Projects />);
  const entries = container.querySelectorAll('#backend ~ article');
  expect(Array.from(entries, (entry) => entry.id)).toEqual(['gocart', 'mindpulse']);
  for (const name of ['GoCart', 'MindPulse']) {
    expect(screen.getByRole('link', { name: 'View code for ' + name })).toHaveAttribute('href');
  }
});
it('shows all role titles and selects the matching story when scrubbing', () => {
  render(<WorkPreview />);
  const slider = screen.getByRole('slider', { name: 'Career milestones' });
  const roles = screen.getAllByRole('button');
  expect(roles).toHaveLength(5);
  expect(roles[4]).toHaveAccessibleName(/Present JPMorgan Chase Software Engineer II/);
  expect(roles[4]).toHaveAttribute('aria-current', 'true');
  fireEvent.change(slider, { target: { value: '0' } });
  expect(slider).toHaveAttribute('aria-valuetext', '2018, Nordstrom, Software Engineering Intern');
  expect(roles[0]).toHaveAttribute('aria-current', 'true');
  expect(roles[4]).not.toHaveAttribute('aria-current');
  expect(screen.getByText(/infrastructure monitoring in Go/)).toBeVisible();
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});

it('expands roles in place and keeps earlier descriptions open for comparison', () => {
  render(<WorkPreview />);
  const axon = screen.getByRole('button', { name: /Axon/ });
  const chase = screen.getByRole('button', { name: /JPMorgan Chase/ });
  const panel = document.getElementById(axon.getAttribute('aria-controls')!)!;
  expect(axon).toHaveAttribute('aria-expanded', 'false');
  expect(panel).not.toBeVisible();
  expect(screen.queryByRole('link', { name: /Full role details/ })).not.toBeInTheDocument();

  fireEvent.click(axon);
  expect(axon).toHaveAttribute('aria-expanded', 'true');
  expect(axon.nextElementSibling).toBe(panel);
  expect(panel).toBeVisible();
  expect(panel).toHaveTextContent('6,000+ new licenses');
  expect(screen.getByRole('link', { name: /Full role details at Axon/ })).toHaveAttribute(
    'href',
    '/work/#axon',
  );
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  fireEvent.click(chase);
  expect(chase).toHaveAttribute('aria-current', 'true');
  expect(panel).toBeVisible();
  fireEvent.click(axon);
  expect(panel).not.toBeVisible();
  expect(chase).toHaveAttribute('aria-expanded', 'true');
});

it('opens the selected role from the slider and returns focus on Escape', () => {
  render(<WorkPreview />);
  const slider = screen.getByRole('slider');
  const nike = screen.getByRole('button', { name: /Nike/ });
  fireEvent.change(slider, { target: { value: '1' } });
  expect(nike).toHaveAttribute('aria-expanded', 'false');
  fireEvent.keyDown(slider, { key: 'Enter' });
  expect(nike).toHaveFocus();
  expect(nike).toHaveAttribute('aria-expanded', 'true');
  const link = screen.getByRole('link', { name: /Full role details at Nike/ });
  link.focus();
  fireEvent.keyDown(link, { key: 'Escape' });
  expect(nike).toHaveFocus();
  expect(nike).toHaveAttribute('aria-expanded', 'false');
});

it('keeps the independent image demo separate from the current role', () => {
  const { container } = render(
    <>
      <Work />
      <Cache />
    </>,
  );
  const job = container.querySelector('#jpmorgan');
  expect(job).toHaveTextContent('Software Engineer II');
  expect(job).toHaveTextContent('over 1 million credit card payments daily');
  expect(job).not.toHaveTextContent(/cach(e|ing)|downstream API/i);
  expect(job?.querySelector('a[href$="#cache"]')).toBeNull();
  expect(container.querySelector('#cache')).not.toHaveTextContent(/JPMorgan|Chase/i);
});

it('prerenders real work links for readers without JavaScript', () => {
  const markup = renderToStaticMarkup(<WorkPreview />);
  for (const id of ['nordstrom', 'nike', 'directv', 'axon', 'jpmorgan']) {
    expect(markup).toContain('href="/work/#' + id + '"');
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
