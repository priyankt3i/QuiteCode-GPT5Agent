import React from 'react';
import { LlmConfig, LlmProvider } from '../types';

interface Props {
  /**
   * The current LLM configuration. The form is controlled from the parent.
   */
  value: LlmConfig;
  /**
   * Called whenever the user edits any of the configuration fields.
   */
  onChange: (value: LlmConfig) => void;
}

const providers: LlmProvider[] = ['gemini', 'openrouter', 'ollama', 'openai', 'anthropic'];

const LlmConfigForm: React.FC<Props> = ({ value, onChange }) => {
  const update = (field: keyof LlmConfig, newVal: any) => {
    onChange({ ...value, [field]: newVal });
  };

  return (
    <div className="bg-gray-700/50 border border-gray-600 rounded-lg p-4">
      <h3 className="mb-3 text-lg font-semibold text-gray-200">AI Configuration</h3>
      <div className="mb-4">
        <label className="block mb-1 text-sm font-medium">Provider</label>
        <select
          className="w-full p-2 bg-gray-800 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={value.provider}
          onChange={(e) => update('provider', e.target.value as LlmProvider)}
        >
          {providers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div className="mb-4">
        <label className="block mb-1 text-sm font-medium">API Key</label>
        <input
          className="w-full p-2 bg-gray-800 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          type="password"
          value={value.apiKey}
          onChange={(e) => update('apiKey', e.target.value)}
        />
      </div>
      <div className="mb-4">
        <label className="block mb-1 text-sm font-medium">Model</label>
        <input
          className="w-full p-2 bg-gray-800 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          type="text"
          value={value.model}
          onChange={(e) => update('model', e.target.value)}
        />
      </div>
      {value.provider === 'openrouter' && (
        <div className="mb-4">
          <label className="block mb-1 text-sm font-medium">Base URL (optional)</label>
          <input
            className="w-full p-2 bg-gray-800 border border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            type="text"
            value={value.baseUrl || ''}
            onChange={(e) => update('baseUrl', e.target.value)}
          />
        </div>
      )}
    </div>
  );
};

export default LlmConfigForm;