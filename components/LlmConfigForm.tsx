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
    <div className="bg-gray-800 p-4 rounded shadow">
      <h3 className="mb-3 text-md font-semibold">AI Configuration</h3>
      <div className="mb-3">
          <label className="block mb-1">Provider</label>
          <select
            className="w-full p-2 bg-gray-700 rounded"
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
      <div className="mb-3">
        <label className="block mb-1">API Key</label>
        <input
          className="w-full p-2 bg-gray-700 rounded"
          type="password"
          value={value.apiKey}
          onChange={(e) => update('apiKey', e.target.value)}
        />
      </div>
      <div className="mb-3">
        <label className="block mb-1">Model</label>
        <input
          className="w-full p-2 bg-gray-700 rounded"
          type="text"
          value={value.model}
          onChange={(e) => update('model', e.target.value)}
        />
      </div>
      {value.provider === 'openrouter' && (
        <div className="mb-3">
          <label className="block mb-1">Base URL (optional)</label>
          <input
            className="w-full p-2 bg-gray-700 rounded"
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