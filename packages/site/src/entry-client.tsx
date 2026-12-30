import { hydrateRoot } from 'react-dom/client';
import site from 'virtual:travinfo';
import { TravelApp } from '@travinfo/ui';
import '@travinfo/ui/styles.css';

const container = document.getElementById('app');
if (!container) throw new Error('Missing #app container');
hydrateRoot(container, <TravelApp site={site} />);
