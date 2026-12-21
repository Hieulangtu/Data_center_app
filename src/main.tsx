import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/inter/index.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './app/App.tsx';
import { startSync } from './lib/sync.ts';

startSync();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
