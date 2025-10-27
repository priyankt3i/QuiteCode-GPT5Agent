import { ProjectFile } from './types';

/**
 * Build a complete HTML document suitable for injection into an iframe. It
 * transpiles any TypeScript or JSX files using Babel in the browser and
 * bundles them together with a very simple module loader. Script tags in
 * index.html that reference external JS/TS files are replaced with the
 * bundled script. If a compilation error occurs the error is returned as
 * HTML so it can be rendered in the preview pane.
 */
export async function buildPreviewContent(files: ProjectFile[]): Promise<string> {
  const indexFile = files.find((f) => f.path.toLowerCase().endsWith('index.html'));
  if (!indexFile) {
    throw new Error('index.html not found');
  }
  let html = indexFile.content;
  // Extract the first script tag that has a src attribute. This is assumed
  // to point at the application's entrypoint (e.g. index.tsx).
  const scriptMatch = html.match(/<script[^>]+src=["']([^"']+)["'][^>]*><\/script>/i);
  const entrySrc = scriptMatch ? scriptMatch[1] : null;

  // Transpile all JS/TS/TSX files found in the project. We key modules by
  // their path relative to the project root so that the module loader can
  // require them later on.
  const modules: Record<string, string> = {};
  for (const file of files) {
    const ext = file.path.split('.').pop()?.toLowerCase();
    if (['js', 'jsx', 'ts', 'tsx'].includes(ext || '')) {
      try {
        const result = (window as any).Babel.transform(file.content, {
          filename: file.path,
          presets: ['typescript', 'react'],
          sourceMaps: false,
        });
        modules[file.path] = result.code;
      } catch (err: any) {
        return `<pre style="color:red;padding:1rem;">${err.message || err}</pre>`;
      }
    }
  }

  // Build a tiny module system. Each module is wrapped in a function that
  // receives a require and exports object. The require function simply
  // retrieves the module from the modules table by its original path.
  let bundle = '(function(){\n';
  bundle += 'const modules = {};' + '\n';
  Object.entries(modules).forEach(([path, code]) => {
    // Escape backticks to prevent them from interfering with the template
    const sanitizedCode = code.replace(/`/g, '\\`');
    bundle += `modules[\`${path}\`] = function(require, exports){\n${sanitizedCode}\n};\n`;
  });
  bundle += `function require(moduleName){\n`;
  bundle += `  const mod = modules[moduleName];\n`;
  bundle += `  if(!mod) throw new Error('Module '+moduleName+' not found');\n`;
  bundle += `  const exports = {};\n`;
  bundle += `  mod(require, exports);\n`;
  bundle += `  return exports;\n`;
  bundle += `}\n`;
  if (entrySrc) {
    bundle += `require(\`${entrySrc}\`);\n`;
  }
  bundle += '})();';

  // Replace the original script tag with our bundled script. If no script
  // tag was found the bundle is appended at the end of the body.
  if (scriptMatch) {
    html = html.replace(scriptMatch[0], `<script>${bundle}</script>`);
  } else {
    html = html.replace('</body>', `<script>${bundle}</script></body>`);
  }
  return html;
}