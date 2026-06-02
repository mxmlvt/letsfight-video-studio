export interface IntroSceneData {
  type: "intro";
  hook: string;
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface TitleSceneData {
  type: "title";
  text: string;
  subtext?: string;
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface ContentSceneData {
  type: "content";
  headline: string;
  bullets: string[];
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface StatSceneData {
  type: "stat";
  number: string;
  label: string;
  context?: string;
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface ComparisonSceneData {
  type: "comparison";
  title: string;
  left: { label: string; value: string; note?: string };
  right: { label: string; value: string; note?: string };
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface OutroSceneData {
  type: "outro";
  cta: string;
  url: string;
  phone?: string;
  /** Główne zdanie na ekranie. Jeśli brak — używamy `cta`. */
  headline?: string;
  /** 2–4 krótkie korzyści wyświetlane jako checklista. Muszą być prawdziwe — klient się burzy o fake claimy. */
  benefits?: string[];
  /** Tekst pod kartą URL (np. „Zamów teraz →"). */
  subline?: string;
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface VisualSceneData {
  type: "visual";
  icon: string;
  headline: string;
  subtext?: string;
  variant?: "dark" | "light";
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface IconListSceneData {
  type: "iconlist";
  headline: string;
  items: { icon: string; text: string }[];
  variant?: "light" | "dark";
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface GridSceneData {
  type: "grid";
  headline: string;
  cards: { icon: string; title: string; subtitle?: string }[];
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface ProductsSceneData {
  type: "products";
  headline: string;
  products: {
    name: string;
    /** Pełny URL do zdjęcia produktu (z WP/WooCommerce) */
    imageUrl?: string;
    price?: string;
  }[];
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export interface HookSceneData {
  type: "hook";
  question: string;
  resolution: string;
  badges?: string[];
  punchFrame?: number;
  narration?: string;
  durationInFrames: number;
  audioFile?: string;
}

export type SceneData =
  | HookSceneData
  | IntroSceneData
  | TitleSceneData
  | ContentSceneData
  | StatSceneData
  | ComparisonSceneData
  | OutroSceneData
  | VisualSceneData
  | IconListSceneData
  | GridSceneData
  | ProductsSceneData;

export interface VideoScript {
  title: string;
  slug: string;
  scenes: SceneData[];
}
