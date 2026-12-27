import { hydrateRoot } from 'react-dom/client';
import Projects from './components/Projects';

hydrateRoot(document.getElementById('main')!, <Projects />);
