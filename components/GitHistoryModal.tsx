import React from 'react';
import { GitCommit } from '../types';

interface Props {
  commits: GitCommit[];
  onClose: () => void;
}

const GitHistoryModal: React.FC<Props> = ({ commits, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800/90 backdrop-blur-sm text-gray-200 p-6 rounded-lg w-96 max-h-[80vh] overflow-y-auto shadow-2xl">
        <h2 className="text-2xl font-bold mb-4">Git History</h2>
        <ul className="text-sm mb-4">
          {commits.map((commit) => (
            <li key={commit.oid} className="mb-2 border-b border-gray-700 pb-2">
              <div className="font-semibold">{commit.message}</div>
              <div className="text-gray-400 text-xs">
                {new Date(commit.author.timestamp * 1000).toLocaleString()} – {commit.author.name}
              </div>
            </li>
          ))}
        </ul>
        <div className="flex justify-end">
          <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default GitHistoryModal;