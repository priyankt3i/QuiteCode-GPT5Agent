import React from 'react';

interface Props {
  /**
   * The raw text content of the selected file. When null a placeholder is
   * displayed prompting the user to select a file.
   */
  content: string | null;
}

const CodeEditor: React.FC<Props> = ({ content }) => {
  return (
    <div className="flex-1 bg-gray-900/80 backdrop-blur-sm text-gray-100 p-3 overflow-auto border-r border-gray-700">
      {content ? (
        <pre className="whitespace-pre text-xs">{content}</pre>
      ) : (
        <div className="h-full flex items-center justify-center text-gray-500">
          Select a file to view its contents
        </div>
      )}
    </div>
  );
};

export default CodeEditor;