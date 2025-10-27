import React from 'react';
import { FileSystemNode, ProjectFile } from '../types';
import { FileIcon, FolderIcon, DownloadIcon, SettingsIcon } from './Icons';

interface Props {
  files: ProjectFile[];
  selected: string | null;
  onSelect: (path: string) => void;
  onDownload: () => void;
  onSettings: () => void;
  onCreate: () => void;
  onHistory: () => void;
}

/**
 * Convert a flat list of project files into a hierarchical tree. Each node is
 * keyed by its full path so that it can be easily selected later on. Folders
 * are created on the fly as they are encountered.
 */
function buildTree(files: ProjectFile[]): FileSystemNode[] {
  const root: FileSystemNode[] = [];
  const lookup: Record<string, FileSystemNode> = {};
  files.forEach((file) => {
    const parts = file.path.split('/');
    let currentPath = '';
    let parent: FileSystemNode | null = null;
    parts.forEach((part, index) => {
      currentPath = index === 0 ? part : `${currentPath}/${part}`;
      let node = lookup[currentPath];
      const isFile = index === parts.length - 1;
      if (!node) {
        node = {
          name: part,
          path: currentPath,
          type: isFile ? 'file' : 'folder',
          children: [],
        };
        lookup[currentPath] = node;
        if (parent) {
          parent.children!.push(node);
        } else {
          root.push(node);
        }
      }
      parent = node;
    });
  });
  // Sort children alphabetically (folders first)
  const sortNodes = (nodes: FileSystemNode[]) => {
    nodes.sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === 'folder' ? -1 : 1;
    });
    nodes.forEach((n) => n.children && sortNodes(n.children));
  };
  sortNodes(root);
  return root;
}

const TreeNode: React.FC<{
  node: FileSystemNode;
  selected: string | null;
  onSelect: (path: string) => void;
}> = ({ node, selected, onSelect }) => {
  const isFile = node.type === 'file';
  return (
    <div className="ml-2">
      <div
        className={`flex items-center cursor-pointer py-0.5 px-1 rounded ${selected === node.path ? 'bg-gray-700' : ''}`}
        onClick={() => onSelect(node.path)}
      >
        {isFile ? <FileIcon /> : <FolderIcon />}
        <span className="ml-1 text-sm">{node.name}</span>
      </div>
      {!isFile && node.children && node.children.map((child) => (
        <TreeNode key={child.path} node={child} selected={selected} onSelect={onSelect} />
      ))}
    </div>
  );
};

const FileExplorer: React.FC<Props> = ({ files, selected, onSelect, onDownload, onSettings, onCreate, onHistory }) => {
  const tree = buildTree(files);
  return (
    <div className="bg-gray-800/80 backdrop-blur-sm border-r border-gray-700 text-gray-200 w-64 p-3 flex flex-col">
      <div className="flex justify-between items-center mb-3 text-sm">
        <button title="Download Project" onClick={onDownload} className="p-1 hover:bg-gray-700 rounded">
          <DownloadIcon />
        </button>
        <button title="Settings" onClick={onSettings} className="p-1 hover:bg-gray-700 rounded">
          <SettingsIcon />
        </button>
        <button title="New File/Folder" onClick={onCreate} className="p-1 hover:bg-gray-700 rounded">
          +
        </button>
        <button title="Git History" onClick={onHistory} className="p-1 hover:bg-gray-700 rounded">
          H
        </button>
      </div>
      <div className="flex-1 overflow-y-auto pr-1">
        {tree.map((node) => (
          <TreeNode key={node.path} node={node} selected={selected} onSelect={(p) => onSelect(p)} />
        ))}
      </div>
    </div>
  );
};

export default FileExplorer;