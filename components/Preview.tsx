import React from 'react';

interface Props {
  /**
   * The fully built HTML string that should be rendered in the preview.
   */
  html: string;
}

const Preview: React.FC<Props> = ({ html }) => {
  return (
    <div className="flex-1 bg-white">
      <iframe
        title="Preview"
        className="w-full h-full border-none"
        sandbox="allow-scripts allow-same-origin"
        srcDoc={html}
      ></iframe>
    </div>
  );
};

export default Preview;