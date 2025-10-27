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
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 p-4 text-gray-200">
      <div className="w-full max-w-2xl bg-gray-800/80 backdrop-blur-sm border border-gray-700 rounded-lg shadow-xl p-8">
        <h1 className="text-5xl font-extrabold mb-6 text-center">QuietCode</h1>
        <p className="mb-6 text-center text-gray-400">
          Describe your project and choose the technologies you’d like to use. Configure your AI assistant below and start building.
        </p>
        <textarea
          className="w-full h-32 p-3 mb-4 bg-gray-700/50 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Describe your project..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <div className="mb-4">
          <h2 className="text-lg mb-2 font-semibold">Select Tech Stack</h2>
          <div className="flex flex-wrap">
            {techStackOptions.map((tech) => (
              <button
                key={tech}
                className={`m-1 px-4 py-2 rounded-full text-sm transition-colors ${selectedTech.includes(tech) ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'}`}
                onClick={() => toggleTech(tech)}
                type="button"
              >
                {tech}
              </button>
            ))}
          </div>
        </div>
        <div className="mb-6">
          <LlmConfigForm value={llmConfig} onChange={setLlmConfig} />
        </div>
        <button
          className={`w-full py-3 rounded-lg text-lg font-semibold transition-colors ${canStart ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-600 cursor-not-allowed'}`}
          disabled={!canStart}
          onClick={() => onStart(description, selectedTech, llmConfig)}
        >
          Start Building
        </button>
      </div>
    </div>
  );
};

export default LandingPage;