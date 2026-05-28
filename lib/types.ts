// Internal keys preserved so the data plumbing stays identical across all reskins.
// Public labels are CookUnity growth-touchpoints (customer-facing surfaces).
export type Engine = "chatgpt" | "claude" | "gemini" | "perplexity";

export const ENGINES: Engine[] = ["chatgpt", "claude", "gemini", "perplexity"];

export const ENGINE_LABEL: Record<Engine, string> = {
  chatgpt: "Paid Acquisition",
  claude: "CRM Lifecycle",
  gemini: "Conversion (LP)",
  perplexity: "Brand & Organic",
};

export const ENGINE_COLOR: Record<Engine, string> = {
  chatgpt: "#10b981", // Paid Acquisition — emerald
  claude: "#a78bfa",  // CRM Lifecycle — violet
  gemini: "#38bdf8",  // Conversion / LP — sky
  perplexity: "#fb923c", // Brand & Organic — amber
};

export interface Brand {
  id: string;
  name: string;
  isOurs: boolean;
  color: string;
}

export interface DayPoint {
  date: string; // YYYY-MM-DD
  sov: Record<string, number>; // brandId -> share-of-voice 0..100
}

export interface EngineSeries {
  engine: Engine;
  days: DayPoint[];
}

export interface PromptSample {
  id: string;
  text: string;
  category: string;
  engine: Engine;
  capturedAt: string;
  response: string;
  mentions: Array<{ brandId: string; position: number }>;
  citations: Array<{ url: string; title: string; brandId: string | null }>;
}

export type AlertSeverity = "high" | "medium" | "info";

export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  engine: Engine | null;
  brandId: string | null;
  createdAt: string;
}

export interface SeedData {
  generatedAt: string;
  ourBrandId: string;
  brands: Brand[];
  series: EngineSeries[]; // one per engine
  prompts: PromptSample[];
  alerts: Alert[];
}
