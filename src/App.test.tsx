import { fireEvent, render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';
import App from './App';

test('renders the portfolio and links to its public assets', () => {
  render(<App />);
  expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: 'Wasif Siddique' }))
    .toHaveAttribute('src', '/LinkedInHeadshot.jpg');
  const resume = screen.getByRole('link', { name: 'Download Resume' });
  expect(resume).toHaveAttribute('href', '/resume/Wasif_Sarwar_Siddique_Resume.pdf');
  expect(resume).toHaveAttribute('download');
  expect(screen.getByRole('link', { name: 'Live Demo' }))
    .toHaveAttribute('href', 'https://gocartshopping.netlify.app/');
});

test('navigates to projects and expands the mobile menu', () => {
  render(<App />);
  const projects = document.getElementById('projects')!;
  projects.scrollIntoView = vi.fn();
  fireEvent.click(screen.getByRole('button', { name: 'View Projects' }));
  expect(projects.scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth' });
  const toggle = screen.getByRole('button', { name: 'Toggle menu' });
  expect(toggle).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
});
