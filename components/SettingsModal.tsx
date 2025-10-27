import React from 'react';
import LlmConfigForm from './LlmConfigForm';
import { LlmConfig } from '../types';

interface Props {
  config: LlmConfig;
  onClose: () => void;
  onSave: (config: LlmConfig) => void;
}

const SettingsModal: React.FC<Props> = ({ config, onClose, onSave }) => {
  const [localConfig, setLocalConfig] = React.useState(config);
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800/90 backdrop-blur-sm text-gray-200 p-6 rounded-lg w-96 max-h-[80vh] overflow-y-auto shadow-2xl">
        <h2 className="text-2xl font-bold mb-4">Settings</h2>
        <LlmConfigForm value={localConfig} onChange={setLocalConfig} />
        <div className="flex justify-end space-x-2 mt-4">
          <button className="px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded" onClick={onClose}>
            Cancel
          </button>
          <button className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded" onClick={() => onSave(localConfig)}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;