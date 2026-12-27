import { hydrateRoot } from 'react-dom/client';
import Home from './components/Home';

hydrateRoot(document.getElementById('main')!, <Home />);
