import { ChangeProposal, LlmConfig, ProjectFile } from '../types';

/**
 * Generate a change proposal based on the user's instruction and the current
 * project state. This function orchestrates the call to the underlying LLM
 * provider. It constructs a comprehensive prompt containing the project
 * metadata, the current files and the user's instruction. The LLM must
 * respond with a JSON object matching the ChangeProposal interface.
 */
export async function generateChanges(
  instruction: string,
  metadata: any,
  files: ProjectFile[],
  llmConfig: LlmConfig
): Promise<ChangeProposal> {
  // Build a textual representation of all files. Each file is prefixed with
  // a header so the AI can clearly delineate the file boundaries. Long files
  // should be truncated on the client side before sending to the API in
  // production but are included verbatim here for simplicity.
  const fileContents = files
    .map((f) => `### ${f.path}\n${f.content}`)
    .join('\n\n');

  const prompt = [
    'SYSTEM:\nYou are the QuietCode AI assistant. You MUST respond with a single JSON object matching the ChangeProposal type. Do not include any markdown or commentary. If you cannot perform the task, respond with an empty proposal.',
    `METADATA:\n${JSON.stringify(metadata, null, 2)}`,
    `FILES:\n${fileContents}`,
    `INSTRUCTION:\n${instruction}`,
  ].join('\n\n');

  switch (llmConfig.provider) {
    case 'gemini':
      return await generateWithGemini(prompt, llmConfig);
    case 'openrouter':
    case 'openai':
    case 'ollama':
    case 'anthropic':
      return await generateWithOpenAICompatible(prompt, llmConfig);
    default:
      return {
        summary: `Unsupported provider: ${llmConfig.provider}`,
        changes: [],
      };
  }
}

/**
 * Placeholder implementation for the Google Gemini provider. In a real
 * application this would use the @google/generative-ai SDK and take
 * advantage of its built‑in JSON output mode. Here we return a dummy
 * response to avoid network calls in the demo.
 */
async function generateWithGemini(prompt: string, config: LlmConfig): Promise<ChangeProposal> {
  console.warn('Gemini provider is not implemented in this demo');
  return {
    summary: 'Gemini provider not implemented',
    changes: [],
  };
}

/**
 * Generic implementation for providers compatible with the OpenAI API schema
 * (OpenRouter, Ollama, OpenAI, Anthropic via OpenAI). It sends a single
 * message containing the constructed prompt. A response_format hint is
 * provided so that the assistant knows to return a JSON object. Additional
 * headers such as HTTP‑Referer and X‑Title are included for OpenRouter.
 */
async function generateWithOpenAICompatible(prompt: string, config: LlmConfig): Promise<ChangeProposal> {
  try {
    const body = {
      model: config.model,
      messages: [
        { role: 'system', content: 'You are the QuietCode AI assistant. Only output JSON.' },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
    };
    const url = config.baseUrl || 'https://openrouter.ai/api/v1/chat/completions';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
        // Required for OpenRouter. They are ignored by other providers.
        'HTTP-Referer': 'https://quietcode.local',
        'X-Title': 'QuietCode',
      },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      const errText = await response.text();
      return {
        summary: `LLM error: ${response.status} ${errText}`,
        changes: [],
      };
    }
    const data = await response.json();
    const message = data.choices?.[0]?.message?.content;
    if (!message) {
      return { summary: 'Empty response from LLM', changes: [] };
    }
    try {
      const parsed = JSON.parse(message);
      return parsed;
    } catch (err) {
      return {
        summary: 'Invalid JSON from model',
        changes: [],
      };
    }
  } catch (error: any) {
    return {
      summary: `Network error: ${error.message || error}`,
      changes: [],
    };
  }
}

/**
 * Generate the initial project by delegating to generateChanges with a
 * scaffolding instruction. This helper takes the project description and
 * selected tech stack and asks the AI to produce a starting project along
 * with a project.yaml metadata file.
 */
export async function getInitialProject(
  description: string,
  techStack: string[],
  config: LlmConfig
): Promise<ChangeProposal> {
  const scaffoldingInstruction = `You are a project scaffolder. Build an initial project based on the following description: "${description}". Use the tech stack: ${techStack.join(', ')}. Create a reasonable set of starting files and include a project.yaml metadata file with basic project information.`;
  return await generateChanges(scaffoldingInstruction, { description, techStack }, [], config);
}