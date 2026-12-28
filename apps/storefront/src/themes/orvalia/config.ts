import { albert, philosopher } from "../fonts"
import type { ThemeDefinition } from "../types"
import { Gota, LogoOrvalia } from "./logo"

/** Orvália: semijoias. Casca de app com barra de rótulos, sacola em gaveta e a gota lapidada como sinal da marca. */
export const orvalia: ThemeDefinition = {
  key: "orvalia",
  fontClass: `${albert.variable} ${philosopher.variable}`,
  shell: "app",
  boutique: true,
  Logo: LogoOrvalia,
  Mark: Gota,
  appIcon: "drop",
  favorites: true,
  sortButtons: true,
  header: "left",
  hero: "stage",
  productImage: "portrait",
  grid: { base: 2, md: 3, lg: 4 },
  home: ["hero", "circles", "new", "offer", "intro", "gift"],
  newCount: 8,
}
