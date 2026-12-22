import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';
import App from './App';

// jsdom lacks matchMedia. Use the narrow layout for disclosure behavior.
beforeEach(() => {
  vi.stubGlobal('matchMedia', (media: string) => ({
    media,
    matches: media.includes('max-width'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

test('provides a skip link, a stable name and a direct path to experience', () => {
  render(<App />);
  const main = screen.getByRole('main');
  expect(main).toHaveAttribute('id', 'main');
  expect(screen.getByRole('link', { name: /skip/i })).toHaveAttribute('href', '#main');
  expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleName('Wasif Siddique');
  expect(screen.getByRole('link', { name: /view experience/i })).toHaveAttribute('href', '#experience');
  for (const id of ['home', 'experience', 'projects', 'about', 'contact']) {
    expect(document.querySelectorAll('#' + id)).toHaveLength(1);
  }
});

test('keeps the mobile disclosure accessible by keyboard and closes on selection', () => {
  render(<App />);
  const toggle = screen.getByRole('button', { name: /toggle menu/i });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');

  function openMenu() {
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    const menu = document.getElementById(toggle.getAttribute('aria-controls')!);
    expect(menu).toBeInTheDocument();
    return within(menu!).getByRole('link', { name: /projects/i });
  }

  const projects = openMenu();
  expect(projects).toHaveAttribute('href', '#projects');
  projects.focus();
  fireEvent.keyDown(projects, { key: 'Escape' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(toggle).toHaveFocus();

  fireEvent.click(openMenu());
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('offers the public résumé for viewing and download alongside a direct email link', () => {
  render(<App />);
  const resumes = screen.getAllByRole('link', { name: /r[eé]sum[eé]/i });
  for (const link of resumes) {
    expect(link).toHaveAttribute('href', '/resume/Wasif_Sarwar_Siddique_Resume.pdf');
  }
  expect(resumes.some(link => link.hasAttribute('download'))).toBe(true);
  expect(resumes.some(link => !link.hasAttribute('download'))).toBe(true);
  expect(document.querySelector('a[href="mailto:wasif.sarwar9@gmail.com"]')).toHaveAccessibleName();
});

test('links to the working catalog, rate limiter source and MindPulse demo', () => {
  render(<App />);
  const projects = document.getElementById('projects')!;
  for (const url of [
    'https://gocartshopping.netlify.app/products',
    'https://github.com/wasifsarwar/RateLimiter',
    'https://github.com/wasifsarwar/MindPulse#product-demo',
  ]) {
    expect(projects.querySelector(`a[href="${url}"]`)).toHaveAccessibleName();
  }
});

test('offers a shortcut to the gallery and a direct route to backend work', () => {
  render(<App />);
  expect(screen.getByRole('link', { name: 'Explore my projects' })).toHaveAttribute('href', '#projects');
  expect(screen.getByRole('link', { name: 'More backend work' })).toHaveAttribute('href', '#backend');
  expect(document.querySelector('#backend h3')).toHaveTextContent('More backend work');
  expect(document.querySelector('#projects #hackerprank a')).toHaveAttribute(
    'href', 'https://github.com/wasifsarwar/hackerprank',
  );
});

test('pairs each illustrated project with a working destination and a separate source link', () => {
  render(<App />);
  for (const [id, repo] of [
    ['dhaka-dash', 'dhaka-dash'],
    ['sprout', 'Idle-Garden'],
    ['bengalis', 'bengalisofphiladelphia'],
  ]) {
    const project = within(document.getElementById(id)!);
    expect(project.getByRole('img')).toHaveAccessibleName();
    const [demo, code] = project.getAllByRole('link');
    expect(demo).toHaveAttribute('href', 'https://wasifsarwar.github.io/' + repo + '/');
    expect(code).toHaveAttribute('href', 'https://github.com/wasifsarwar/' + repo);
    expect(code).toHaveAccessibleName('View code for ' + project.getByRole('heading').textContent);
  }
});

test('advancing the window expires one request and makes the retry possible', () => {
  render(<App />);
  const demo = within(document.getElementById('limiter-demo')!);
  const status = demo.getByRole('status');
  const advance = demo.getByRole('button', { name: 'Advance to 11s' });
  expect(status).toHaveTextContent('declined at 5s');
  fireEvent.click(advance);
  expect(status).toHaveTextContent('0s request expired');
  fireEvent.click(demo.getByRole('button', { name: 'Retry request' }));
  expect(status).toHaveTextContent('accepted at 11s');
  expect(status).toHaveTextContent('2s, 4s and 11s');
  fireEvent.click(demo.getByRole('button', { name: 'Replay' }));
  expect(status).toHaveTextContent('declined at 5s');
  fireEvent.click(advance);
  fireEvent.click(demo.getByRole('button', { name: 'Reset' }));
  expect(advance).toHaveFocus();
  expect(status).toHaveTextContent('declined at 5s');
});

test('keeps the working simulation and both Java versions together in Projects', () => {
  render(<App />);
  const projects = screen.getByRole('region', { name: 'Projects' });
  const feature = within(projects).getByRole('article', { name: 'Rate Limiter' });
  const demo = within(feature).getByRole('region', { name: 'Sliding window simulation' });
  expect(demo).toHaveAttribute('id', 'limiter-demo');
  expect(within(demo).getByRole('button', { name: 'Advance to 11s' })).toBeInTheDocument();
  expect(feature.querySelectorAll('a[href$=".java"]')).toHaveLength(2);
  expect(document.querySelector('#home .system')).toBeInTheDocument();
  expect(document.querySelector('#rate-limiter .system')).toBeNull();
});
