import { aurora } from "./aurora/config"
import { geada } from "./geada/config"
import { orvalia } from "./orvalia/config"
import { terra } from "./terra/config"
import type { ThemeDefinition } from "./types"

/** Temas disponíveis. Novo tema de cliente: criar a pasta e registrar aqui. */
const THEMES: Record<string, ThemeDefinition> = { aurora, geada, orvalia, terra }

export function getTheme(key: string): ThemeDefinition {
  return THEMES[key] ?? aurora
}
export type { ThemeDefinition }
