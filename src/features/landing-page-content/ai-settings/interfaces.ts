// AI assistant of the public website (ai-settings): one record. The API key is
// write-only: the API only sends back its last four characters.
export const AI_SETTINGS_RESOURCE = "ai-settings";
export const AI_SETTINGS_URL = "ai-settings";
export const AI_KEY_URL = "ai-settings/key";
export const AI_MODELS_URL = "ai-settings/models";
export const AI_TEST_URL = "ai-settings/test";

/** The API answers 403 for the others. */
export const AI_SETTINGS_ROLES = ["admin", "super_admin"];

export const GROQ_KEYS_URL = "https://console.groq.com/keys";

/** Select value for "no fallback model" (the API stores null). */
export const NO_FALLBACK = "-";

export type ReasoningEffort = "none" | "low" | "medium" | "high";

export interface IAiSettings {
  enabled: boolean;
  provider: "groq";
  model: string;
  fallbackModel: string | null;
  reasoningEffort: ReasoningEffort;
  hasKey: boolean;
  keyLast4: string | null;
  keyUpdatedAt: string | null;
  /** The server's encryption secret changed since the key was saved. */
  keyUnreadable: boolean;
  /** False while AI_CONFIG_SECRET is not set on the server. */
  canStoreKey: boolean;
  updatedAt: string;
}

export interface IAiSettingsForm {
  enabled: boolean;
  model: string;
  fallbackModel: string;
  reasoningEffort: ReasoningEffort;
}

export interface IAiModel {
  id: string;
  name: string;
  vendor: string;
  contextWindow: number;
  maxOutputTokens: number;
  /** Empty when the model has no reasoning setting. */
  reasoningEfforts: ReasoningEffort[];
}

export interface IAiTestResult {
  reply: string;
  latencyMs: number;
}
