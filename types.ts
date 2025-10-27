// Shared type definitions for QuietCode

export interface ProjectFile {
  /**
   * The path of the file relative to the project root. Example: "src/App.tsx".
   */
  path: string;
  /**
   * The textual contents of the file. For binary files you may want to store
   * base64‑encoded data instead.
   */
  content: string;
}

/**
 * Representation of a file system node used by the file explorer. A node can
 * either be a file or folder. When type === 'folder' the children array is
 * populated with the node's descendants.
 */
export interface FileSystemNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: FileSystemNode[];
}

/**
 * A single change proposed by the AI. When content is null, the change is a
 * deletion. Otherwise content holds the new or updated file contents.
 */
export interface Change {
  file: string;
  description: string;
  content: string | null;
}

/**
 * A change proposal returned by the AI. The summary should succinctly
 * describe the intent of the changes. The changes array contains a list of
 * modifications, additions or deletions the AI would like to perform.
 */
export interface ChangeProposal {
  summary: string;
  changes: Change[];
}

/**
 * A chat message exchanged between the user and the AI. The sender field
 * distinguishes between user and ai messages.
 */
export interface ChatMessage {
  sender: 'user' | 'ai';
  text: string;
}

/**
 * Supported large language model providers. Additional providers can be added
 * as needed.
 */
export type LlmProvider = 'gemini' | 'openrouter' | 'ollama' | 'openai' | 'anthropic';

/**
 * LLM configuration. apiKey is required for most providers. baseUrl is only
 * needed for providers like OpenRouter or self‑hosted deployments.
 */
export interface LlmConfig {
  provider: LlmProvider;
  apiKey: string;
  model: string;
  baseUrl?: string;
}

/**
 * Git commit metadata used by the Git history modal. The timestamp is an
 * epoch value measured in seconds.
 */
export interface GitCommit {
  oid: string;
  message: string;
  author: {
    name: string;
    email: string;
    timestamp: number;
  };
}

// Declare global variables for the CDN libraries. This allows TypeScript to
// resolve their types when they are accessed on the window object.
declare global {
  interface Window {
    JSZip: any;
    Babel: any;
    isomorphicGit: any;
    LightningFS: any;
  }
}