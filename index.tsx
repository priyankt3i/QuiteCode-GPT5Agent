import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

// Mount the React application to the root div. In production this file
// would likely include global CSS imports and polyfills.
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}