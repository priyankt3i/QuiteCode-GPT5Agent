import React from 'react';

// A collection of simple SVG icons used throughout the UI. These icons are
// intentionally minimalist to fit the “zen” aesthetic.

export const FileIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="inline-block">
    <path d="M4 2h5l3 3v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zm5 0v3h3" />
  </svg>
);

export const FolderIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="inline-block">
    <path d="M2 4a2 2 0 0 1 2-2h3l1 1h6a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V4z" />
  </svg>
);

export const DownloadIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="inline-block">
    <path d="M7 2v6H4l4 4 4-4H9V2H7zm-5 9v2h12v-2H2z" />
  </svg>
);

export const SettingsIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" className="inline-block">
    <path d="M9.4 1l.6 2.2c.6.2 1.1.5 1.6.9l2.4-.8 1.4 2.4-1.8 1.3c.1.5.1 1 .1 1.5s0 1-.1 1.5l1.8 1.3-1.4 2.4-2.4-.8c-.5.4-1 .7-1.6.9l-.6 2.2H6.6l-.6-2.2a5.2 5.2 0 0 1-1.6-.9l-2.4.8L.6 11.8l1.8-1.3a6.7 6.7 0 0 1 0-3l-1.8-1.3L2 2.8l2.4.8c.5-.4 1-.7 1.6-.9L6.6 1h2.8zM8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
  </svg>
);