import React from 'react';
import { ChangeProposal } from '../types';

interface Props {
  proposal: ChangeProposal | null;
  onAccept: () => void;
  onReject: () => void;
}

const ChangeSummaryModal: React.FC<Props> = ({ proposal, onAccept, onReject }) => {
  if (!proposal) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
      <div className="bg-gray-800/90 backdrop-blur-sm text-gray-200 p-6 rounded-lg w-96 max-h-[80vh] overflow-y-auto shadow-2xl">
        <h2 className="text-xl font-bold mb-2">Proposed Changes</h2>
        <p className="mb-3 text-sm whitespace-pre-wrap">{proposal.summary}</p>
        <ul className="mb-4 text-sm">
          {proposal.changes.map((change, idx) => (
            <li key={idx} className="mb-1">
              <strong>{change.file}</strong>: {change.description}
            </li>
          ))}
        </ul>
        <div className="flex justify-end space-x-2">
          <button className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded" onClick={onReject}>
            Reject
          </button>
          <button className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded" onClick={onAccept}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangeSummaryModal;