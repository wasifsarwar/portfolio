import { ArrowUp } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="wrap">
      <p suppressHydrationWarning>© {new Date().getFullYear()} Wasif Sarwar Siddique</p>
      <a href="#home">Back to top <ArrowUp size={16} /></a>
    </footer>
  );
}
