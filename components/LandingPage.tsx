import React, { useState } from 'react';
import { techStackOptions } from '../data/techStack';
import { LlmConfig } from '../types';
import LlmConfigForm from './LlmConfigForm';

interface Props {
  /**
   * Called when the user clicks the Start Building button. The description,
   * selected tech stack and llm configuration are passed to the parent.
   */
  onStart: (description: string, techStack: string[], config: LlmConfig) => void;
}

const LandingPage: React.FC<Props> = ({ onStart }) => {
  const [description, setDescription] = useState('');
  const [selectedTech, setSelectedTech] = useState<string[]>([]);
  const [llmConfig, setLlmConfig] = useState<LlmConfig>({ provider: 'openrouter', apiKey: '', model: 'gpt-3.5-turbo' });

  const toggleTech = (tech: string) => {
    setSelectedTech((prev) => (prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]));
  };

  const canStart = description.trim() !== '' && llmConfig.apiKey.trim() !== '';

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-gray-200 bg-gray-900 p-4">
      <h1 className="text-4xl font-bold mb-4">QuietCode</h1>
      <textarea
        className="w-full max-w-xl h-32 p-2 mb-4 bg-gray-800 border border-gray-700 rounded"
        placeholder="Describe your project..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="mb-4 w-full max-w-xl">
        <h2 className="text-lg mb-2 font-semibold">Select Tech Stack</h2>
        <div className="flex flex-wrap">
          {techStackOptions.map((tech) => (
            <button
              key={tech}
              className={`m-1 px-3 py-1 rounded text-sm ${selectedTech.includes(tech) ? 'bg-blue-600' : 'bg-gray-700 hover:bg-gray-600'}`}
              onClick={() => toggleTech(tech)}
              type="button"
            >
              {tech}
            </button>
          ))}
        </div>
      </div>
      <div className="w-full max-w-xl mb-4">
        <LlmConfigForm value={llmConfig} onChange={setLlmConfig} />
      </div>
      <button
        className={`px-4 py-2 rounded w-full max-w-xl ${canStart ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 cursor-not-allowed'}`}
        disabled={!canStart}
        onClick={() => onStart(description, selectedTech, llmConfig)}
      >
        Start Building
      </button>
    </div>
  );
};

export default LandingPage;