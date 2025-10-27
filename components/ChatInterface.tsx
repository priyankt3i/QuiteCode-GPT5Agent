import React, { useState } from 'react';
import { ChatMessage } from '../types';

interface Props {
  history: ChatMessage[];
  onSend: (text: string) => void;
  loading: boolean;
}

const ChatInterface: React.FC<Props> = ({ history, onSend, loading }) => {
  const [text, setText] = useState('');
  const handleSend = () => {
    const trimmed = text.trim();
    if (trimmed) {
      onSend(trimmed);
      setText('');
    }
  };

  return (
    <div className="h-full flex flex-col bg-gray-800/80 backdrop-blur-sm text-gray-200 border-t border-gray-700">
      <div className="flex-1 overflow-y-auto p-3 text-sm">
        {history.map((msg, idx) => (
          <div
            key={idx}
            className={`mb-1 flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <span
              className={`inline-block px-3 py-1 rounded max-w-xs break-words ${
                msg.sender === 'user' ? 'bg-blue-600' : 'bg-gray-700'
              }`}
            >
              {msg.text}
            </span>
          </div>
        ))}
        {loading && <div className="text-center text-gray-400">AI is thinking…</div>}
      </div>
      <div className="p-3 border-t border-gray-700 flex">
        <textarea
          className="flex-1 p-2 bg-gray-700/50 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={2}
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
        ></textarea>
        <button
          className={`ml-3 px-5 py-2 rounded-lg font-medium transition-colors ${loading ? 'bg-gray-600' : 'bg-green-600 hover:bg-green-700'}`}
          disabled={loading}
          onClick={handleSend}
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;