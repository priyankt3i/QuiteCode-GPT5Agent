import React, { useState } from 'react';

interface Props {
  onClose: () => void;
  onCreate: (path: string, isFolder: boolean) => void;
}

const CreateNodeModal: React.FC<Props> = ({ onClose, onCreate }) => {
  const [path, setPath] = useState('');
  const [isFolder, setIsFolder] = useState(false);

  const handleCreate = () => {
    if (path.trim()) {
      onCreate(path.trim(), isFolder);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800/90 backdrop-blur-sm text-gray-200 p-6 rounded-lg w-80 shadow-2xl">
        <h2 className="text-2xl font-bold mb-4">Create New {isFolder ? 'Folder' : 'File'}</h2>
        <input
          className="w-full p-2 mb-3 bg-gray-700 rounded"
          placeholder="Enter path e.g. src/components/NewFile.tsx"
          value={path}
          onChange={(e) => setPath(e.target.value)}
        />
        <label className="flex items-center mb-3 select-none">
          <input type="checkbox" className="mr-2" checked={isFolder} onChange={(e) => setIsFolder(e.target.checked)} />
          Folder?
        </label>
        <div className="flex justify-end space-x-2">
          <button className="px-3 py-1 bg-gray-600 hover:bg-gray-700 rounded" onClick={onClose}>
            Cancel
          </button>
          <button className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded" onClick={handleCreate}>
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateNodeModal;