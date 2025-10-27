import React, { useEffect, useState } from 'react';
import LandingPage from './components/LandingPage';
import FileExplorer from './components/FileExplorer';
import CodeEditor from './components/CodeEditor';
import ChatInterface from './components/ChatInterface';
import Preview from './components/Preview';
import ChangeSummaryModal from './components/ChangeSummaryModal';
import SettingsModal from './components/SettingsModal';
import CreateNodeModal from './components/CreateNodeModal';
import GitHistoryModal from './components/GitHistoryModal';
import { ProjectFile, ChatMessage, ChangeProposal, LlmConfig, GitCommit } from './types';
import { generateChanges, getInitialProject } from './services/geminiService';
import { buildPreviewContent } from './utils';

declare const window: any;

const App: React.FC = () => {
  const [fs, setFs] = useState<any>(null);
  const [git, setGit] = useState<any>(null);
  const [projectFiles, setProjectFiles] = useState<ProjectFile[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [changeProposal, setChangeProposal] = useState<ChangeProposal | null>(null);
  const [llmConfig, setLlmConfig] = useState<LlmConfig>({ provider: 'openrouter', apiKey: '', model: 'gpt-3.5-turbo' });
  const [showSettings, setShowSettings] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [commits, setCommits] = useState<GitCommit[]>([]);
  const [previewHtml, setPreviewHtml] = useState('');

  // Initialize the in‑browser filesystem and git repository on first mount
  useEffect(() => {
    async function initFs() {
      if (!window.LightningFS || !window.isomorphicGit) return;
      const fsInstance = new window.LightningFS('quietcode', { wipe: false });
      const gitInstance = window.isomorphicGit;
      setFs(fsInstance);
      setGit(gitInstance);
      // Attempt to read existing project files from the virtual filesystem
      const files: ProjectFile[] = [];
      async function readDir(dir: string) {
        try {
          const entries = await fsInstance.promises.readdir(dir);
          for (const entry of entries) {
            const full = dir === '/' ? `/${entry}` : `${dir}/${entry}`;
            const stat = await fsInstance.promises.stat(full);
            if (stat.isFile()) {
              const content = await fsInstance.promises.readFile(full, { encoding: 'utf8' });
              files.push({ path: full.replace(/^\//, ''), content });
            } else {
              await readDir(full);
            }
          }
        } catch (err) {
          // Directory does not exist yet
        }
      }
      await readDir('/');
      if (files.length > 0) {
        setProjectFiles(files);
        // load latest commit history for display later
        if (gitInstance) {
          try {
            const log = await gitInstance.log({ fs: fsInstance, dir: '/', depth: 50 });
            setCommits(
              log.map((entry: any) => ({
                oid: entry.oid,
                message: entry.commit.message,
                author: {
                  name: entry.commit.author.name,
                  email: entry.commit.author.email,
                  timestamp: entry.commit.author.timestamp,
                },
              }))
            );
          } catch {
            // No history yet
          }
        }
      }
    }
    initFs();
  }, []);

  // Whenever the project files change, rebuild the preview in the background
  useEffect(() => {
    if (projectFiles.length === 0) return;
    async function rebuild() {
      try {
        const html = await buildPreviewContent(projectFiles);
        setPreviewHtml(html);
      } catch (err: any) {
        setPreviewHtml(`<pre style="color:red;padding:1rem;">${err.message || err}</pre>`);
      }
    }
    rebuild();
  }, [projectFiles]);

  // Start building a new project from the landing page
  const handleStart = async (description: string, tech: string[], config: LlmConfig) => {
    setLlmConfig(config);
    setLoading(true);
    const proposal = await getInitialProject(description, tech, config);
    setLoading(false);
    if (proposal.changes.length === 0) {
      alert(proposal.summary);
    } else {
      setChangeProposal(proposal);
    }
  };

  // Apply a proposed change set: update project files on disk and in state
  const applyChanges = async (proposal: ChangeProposal) => {
    if (!fs) return;
    let updated = [...projectFiles];
    for (const change of proposal.changes) {
      const path = change.file;
      if (change.content === null) {
        // deletion
        updated = updated.filter((f) => f.path !== path);
        try {
          await fs.promises.unlink('/' + path);
        } catch {
          // file might not exist
        }
        continue;
      }
      // ensure directory exists
      const segments = path.split('/');
      let dirPath = '/';
      for (let i = 0; i < segments.length - 1; i++) {
        dirPath += segments[i];
        try {
          await fs.promises.stat(dirPath);
        } catch {
          await fs.promises.mkdir(dirPath);
        }
        dirPath += '/';
      }
      // write file
      await fs.promises.writeFile('/' + path, change.content!, { encoding: 'utf8' });
      const idx = updated.findIndex((f) => f.path === path);
      if (idx !== -1) {
        updated[idx] = { path, content: change.content! };
      } else {
        updated.push({ path, content: change.content! });
      }
    }
    setProjectFiles(updated);
    // commit to git
    if (git) {
      try {
        // stage all files
        const list = await git.listFiles({ fs, dir: '/' });
        for (const file of list) {
          await git.add({ fs, dir: '/', filepath: file });
        }
        const sha = await git.commit({
          fs,
          dir: '/',
          message: proposal.summary || 'AI change',
          author: {
            name: 'QuietCode',
            email: 'quiet@code',
            timestamp: Math.floor(Date.now() / 1000),
          },
        });
        console.log('Committed', sha);
        const log = await git.log({ fs, dir: '/', depth: 50 });
        setCommits(
          log.map((entry: any) => ({
            oid: entry.oid,
            message: entry.commit.message,
            author: {
              name: entry.commit.author.name,
              email: entry.commit.author.email,
              timestamp: entry.commit.author.timestamp,
            },
          }))
        );
      } catch (err) {
        console.error('Git commit failed', err);
      }
    }
  };

  // Accept the AI's proposed changes
  const handleAccept = async () => {
    if (changeProposal) {
      await applyChanges(changeProposal);
      setChangeProposal(null);
    }
  };

  // Reject the AI's proposed changes
  const handleReject = () => {
    setChangeProposal(null);
  };

  // Send a message to the AI
  const handleSend = async (text: string) => {
    setChatHistory((prev) => [...prev, { sender: 'user', text }]);
    setLoading(true);
    const proposal = await generateChanges(text, {}, projectFiles, llmConfig);
    setLoading(false);
    // include the AI summary in the chat history for context
    setChatHistory((prev) => [...prev, { sender: 'ai', text: proposal.summary }]);
    setChangeProposal(proposal);
  };

  // Download the current project as a zip file
  const downloadZip = async () => {
    const zip = new window.JSZip();
    projectFiles.forEach((file) => {
      zip.file(file.path, file.content);
    });
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'quietcode-project.zip';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Create a new file or folder via the modal
  const createNode = async (path: string, isFolder: boolean) => {
    if (!fs) return;
    const normalized = path.replace(/^\/+/, '');
    const segments = normalized.split('/');
    let dirPath = '/';
    for (let i = 0; i < (isFolder ? segments.length : segments.length - 1); i++) {
      dirPath += segments[i];
      try {
        await fs.promises.stat(dirPath);
      } catch {
        await fs.promises.mkdir(dirPath);
      }
      dirPath += '/';
    }
    if (!isFolder) {
      await fs.promises.writeFile('/' + normalized, '', { encoding: 'utf8' });
      setProjectFiles((prev) => [...prev, { path: normalized, content: '' }]);
    }
    setShowCreate(false);
  };

  // Retrieve and display the git history
  const fetchHistory = async () => {
    if (!git || !fs) return;
    try {
      const log = await git.log({ fs, dir: '/', depth: 50 });
      setCommits(
        log.map((entry: any) => ({
          oid: entry.oid,
          message: entry.commit.message,
          author: {
            name: entry.commit.author.name,
            email: entry.commit.author.email,
            timestamp: entry.commit.author.timestamp,
          },
        }))
      );
      setShowHistory(true);
    } catch {
      alert('No git history available');
    }
  };

  if (projectFiles.length === 0) {
    return (
      <div>
        <LandingPage onStart={handleStart} />
        {loading && (
          <div className="text-center text-gray-300 mt-4">Generating project scaffolding…</div>
        )}
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      <div className="flex flex-1 overflow-hidden">
        <FileExplorer
          files={projectFiles}
          selected={selectedFile}
          onSelect={(path) => setSelectedFile(path)}
          onDownload={downloadZip}
          onSettings={() => setShowSettings(true)}
          onCreate={() => setShowCreate(true)}
          onHistory={fetchHistory}
        />
        <div className="flex flex-col flex-1">
          <div className="flex flex-1 overflow-hidden">
            <CodeEditor content={projectFiles.find((f) => f.path === selectedFile)?.content || null} />
            <Preview html={previewHtml} />
          </div>
          <div className="h-64 border-t border-gray-700">
            <ChatInterface history={chatHistory} onSend={handleSend} loading={loading} />
          </div>
        </div>
      </div>
      {/* Modals */}
      {changeProposal && (
        <ChangeSummaryModal
          proposal={changeProposal}
          onAccept={handleAccept}
          onReject={handleReject}
        />
      )}
      {showSettings && (
        <SettingsModal
          config={llmConfig}
          onClose={() => setShowSettings(false)}
          onSave={(config) => {
            setLlmConfig(config);
            setShowSettings(false);
          }}
        />
      )}
      {showCreate && (
        <CreateNodeModal
          onClose={() => setShowCreate(false)}
          onCreate={(path, isFolder) => createNode(path, isFolder)}
        />
      )}
      {showHistory && (
        <GitHistoryModal commits={commits} onClose={() => setShowHistory(false)} />
      )}
    </div>
  );
};

export default App;