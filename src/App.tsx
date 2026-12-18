import { useEffect } from 'react';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import Experience from './components/Experience';
import About from './components/About';
import Projects from './components/Projects';
import Contact from './components/Contact';
import Footer from './components/Footer';
import './App.css';

export default function App() {
  useEffect(() => {
    // A direct visit can resolve the fragment before React mounts the sections.
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView?.({ behavior: 'instant' });
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Navigation />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Experience />
        <Projects />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
