import { hydrateRoot } from 'react-dom/client';
import site from 'virtual:travel-site';
import { TravelApp } from '@travel/ui';
import '@travel/ui/styles.css';

const container = document.getElementById('app');
if (!container) throw new Error('Missing #app container');
hydrateRoot(container, <TravelApp site={site} />);
