export interface GenerationState {
  isLoading: boolean;
  error: string | null;
  generatedImage: string | null;
}

export interface PromptConfig {
  basePrompt: string;
  styleKeywords: string[];
}

export const DEFAULT_PROMPT = "A grid of 9 portraits, front facing, different hairstyles, short hair, long hair, bun, curly, buzz cut, studio lighting, high quality, photorealistic, 8k resolution";
