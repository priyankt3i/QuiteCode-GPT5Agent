# QuietCode

QuietCode is an AI‑native, in‑browser IDE designed to provide a focused, “zen‑like” coding experience. It runs entirely client‑side in your browser and includes its own file system, version control and live preview. The goal of QuietCode is to allow you to iterate on software projects using a conversational interface powered by large language models (LLMs) while still maintaining full control over your code.

## Features

- **Chat‑driven development.** Describe what you want to build and QuietCode will propose changes to your project in the form of a structured JSON object. You decide whether to accept or reject those changes.
- **In‑browser file system.** A virtual filesystem backed by IndexedDB is provided by [LightningFS](https://github.com/isomorphic-git/lightning-fs) and is integrated with [isomorphic‑git](https://isomorphic-git.org/) for version control. The recommended way to load these libraries in the browser is via unpkg script tags【718466027374568†L164-L176】.
- **Git history.** Every accepted change is committed to the local git repository. You can view your commit history at any time.
- **Live preview.** After accepting changes, the web app is automatically re‑transpiled and rendered in an iframe. Errors during compilation are shown directly in the preview pane.
- **Offline & private.** Since the entire application runs in your browser there is no backend server. Your project and its history stay on your machine until you choose to download them as a ZIP file.

## Running

To use QuietCode simply open `index.html` in a modern browser (Chrome, Firefox, Edge or Safari). The app relies on a number of CDN hosted libraries including React, Babel, jszip, js‑yaml, LightningFS and isomorphic‑git. No build tools are required; everything is loaded on demand from the CDN and executed in the browser.

If you wish to develop or modify QuietCode itself you can run it with a local dev server that supports TypeScript and JSX (e.g. Vite or Next.js). The provided file structure is compatible with most React setups.

## Project structure

```
Code/
├── index.html          # Entry point loading dependencies from CDNs
├── index.tsx           # Bootstraps React and mounts the App component
├── metadata.json       # Sample project metadata used by the scaffold
├── README.md           # This file
├── App.tsx             # The main application component
├── types.ts            # Shared type definitions
├── utils.ts            # Helper for live preview bundling
├── data/
│   └── techStack.ts    # List of technology options for scaffolding
├── services/
│   └── geminiService.ts # LLM integration layer for generating changes
└── components/
    ├── LandingPage.tsx
    ├── LlmConfigForm.tsx
    ├── FileExplorer.tsx
    ├── CodeEditor.tsx
    ├── ChatInterface.tsx
    ├── Preview.tsx
    ├── ChangeSummaryModal.tsx
    ├── SettingsModal.tsx
    ├── CreateNodeModal.tsx
    ├── GitHistoryModal.tsx
    └── Icons.tsx
```

## LLM Providers

QuietCode is designed to work with multiple LLM providers. At the moment the reference implementation supports providers compatible with the OpenAI API schema such as OpenRouter, Ollama, OpenAI and Anthropic. Gemini support is stubbed out but can be implemented using the `@google/generative-ai` SDK and its JSON response capability. When using OpenRouter you must set the `HTTP‑Referer` and `X‑Title` headers; these are added automatically in `geminiService.ts`.

> **CORS Note:** Some providers do not permit direct browser calls due to CORS restrictions. If you experience network errors try using OpenRouter or a proxy service that allows browser requests.

## Contributing

Contributions are welcome! This project is intended as a learning tool and a playground for experimenting with AI‑assisted coding workflows. Feel free to open issues or pull requests on GitHub.

## License

This project is licensed under the MIT license. See the [LICENSE](LICENSE) file for more details.