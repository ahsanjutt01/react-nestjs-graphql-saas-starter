import { useCallback, useEffect, useState } from "react";

export const THEME_CONFIG_STORAGE_KEY = "project_starter_theme_config";
/** Pre-multi-theme key; migrated once on first load. */
const LEGACY_ACCENT_STORAGE_KEY = "project_starter_accent_color";

export type ThemeMode = "dark" | "light";

export type ThemePresetId =
  | "cyan"
  | "emerald"
  | "violet"
  | "amber"
  | "indigo"
  | "oled-black"
  | "light-cyan"
  | "light-emerald"
  | "light-violet"
  | "light-amber"
  | "light-indigo"
  | "pure-monochrome";

export interface ThemePreset {
  id: ThemePresetId;
  mode: ThemeMode;
  label: string;
  hint: string;
  /** Preview-only metadata (dropdown swatch); theming lives in index.css. */
  swatchSurface: string;
  swatchAccent: string;
}

export const DARK_PRESETS: ThemePreset[] = [
  {
    id: "cyan",
    mode: "dark",
    label: "Dark Cyan / Teal",
    hint: "Default theme",
    swatchSurface: "#15171f",
    swatchAccent: "#22d3ee",
  },
  {
    id: "emerald",
    mode: "dark",
    label: "Dark Emerald",
    hint: "Classic Financial",
    swatchSurface: "#15171f",
    swatchAccent: "#2dd4a8",
  },
  {
    id: "violet",
    mode: "dark",
    label: "Dark Violet",
    hint: "Modern Enterprise",
    swatchSurface: "#15171f",
    swatchAccent: "#a78bfa",
  },
  {
    id: "amber",
    mode: "dark",
    label: "Dark Amber",
    hint: "Warm Wholesale",
    swatchSurface: "#15171f",
    swatchAccent: "#fbbf24",
  },
  {
    id: "indigo",
    mode: "dark",
    label: "Dark Indigo",
    hint: "Corporate Standard",
    swatchSurface: "#15171f",
    swatchAccent: "#60a5fa",
  },
  {
    id: "oled-black",
    mode: "dark",
    label: "OLED Pitch Black",
    hint: "True Black & Neutral Mono",
    swatchSurface: "#000000",
    swatchAccent: "#fafafa",
  },
];

export const LIGHT_PRESETS: ThemePreset[] = [
  {
    id: "light-cyan",
    mode: "light",
    label: "Light Cyan / Teal",
    hint: "Crisp & Technical",
    swatchSurface: "#ffffff",
    swatchAccent: "#037b96",
  },
  {
    id: "light-emerald",
    mode: "light",
    label: "Light Emerald",
    hint: "Classic Financial",
    swatchSurface: "#ffffff",
    swatchAccent: "#0e9264",
  },
  {
    id: "light-violet",
    mode: "light",
    label: "Light Violet",
    hint: "Modern Enterprise",
    swatchSurface: "#ffffff",
    swatchAccent: "#7c4fe0",
  },
  {
    id: "light-amber",
    mode: "light",
    label: "Light Amber",
    hint: "Warm Wholesale",
    swatchSurface: "#ffffff",
    swatchAccent: "#e08c14",
  },
  {
    id: "light-indigo",
    mode: "light",
    label: "Light Indigo",
    hint: "Corporate Standard",
    swatchSurface: "#ffffff",
    swatchAccent: "#2456c9",
  },
  {
    id: "pure-monochrome",
    mode: "light",
    label: "Pure Monochrome",
    hint: "Stark White & Deep Ink",
    swatchSurface: "#ffffff",
    swatchAccent: "#1a1a1a",
  },
];

export const THEME_PRESETS: ThemePreset[] = [...DARK_PRESETS, ...LIGHT_PRESETS];

export const DEFAULT_THEME_PRESET: ThemePreset = DARK_PRESETS[0];

function isThemePresetId(value: unknown): value is ThemePresetId {
  return THEME_PRESETS.some((preset) => preset.id === value);
}

function findPreset(id: unknown): ThemePreset {
  return (
    THEME_PRESETS.find((preset) => preset.id === id) ?? DEFAULT_THEME_PRESET
  );
}

interface StoredThemeConfig {
  mode: ThemeMode;
  preset: ThemePresetId;
}

function readStoredPreset(): ThemePreset {
  try {
    const raw = localStorage.getItem(THEME_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredThemeConfig>;
      if (parsed && parsed.mode && isThemePresetId(parsed.preset)) {
        const preset = findPreset(parsed.preset);
        if (preset.mode === parsed.mode) return preset;
      }
    }
    // One-time migration from the accent-only era (always dark).
    const legacy = localStorage.getItem(LEGACY_ACCENT_STORAGE_KEY);
    if (isThemePresetId(legacy)) {
      const migrated = findPreset(legacy);
      localStorage.setItem(
        THEME_CONFIG_STORAGE_KEY,
        JSON.stringify({ mode: migrated.mode, preset: migrated.id }),
      );
      localStorage.removeItem(LEGACY_ACCENT_STORAGE_KEY);
      return migrated;
    }
  } catch {
    // Corrupted config or storage unavailable — fall through to default.
  }
  return DEFAULT_THEME_PRESET;
}

function applyThemePreset(preset: ThemePreset) {
  const root = document.documentElement;
  root.classList.toggle("dark", preset.mode === "dark");
  // Default dark cyan keeps stock :root tokens (no attribute).
  if (preset.id === DEFAULT_THEME_PRESET.id) {
    root.removeAttribute("data-theme");
  } else {
    root.setAttribute("data-theme", preset.id);
  }
}

export function useThemeAccent() {
  const [preset, setPresetState] = useState<ThemePreset>(readStoredPreset);

  useEffect(() => {
    applyThemePreset(readStoredPreset());
  }, []);

  const setPreset = useCallback((next: ThemePreset) => {
    applyThemePreset(next);
    try {
      localStorage.setItem(
        THEME_CONFIG_STORAGE_KEY,
        JSON.stringify({ mode: next.mode, preset: next.id } satisfies StoredThemeConfig),
      );
    } catch {
      // Storage unavailable (private mode etc.) — keep in-memory only.
    }
    setPresetState(next);
  }, []);

  return { preset, setPreset };
}
