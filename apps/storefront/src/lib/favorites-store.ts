"use client"
import { useSyncExternalStore } from "react"
import { FAVORITES_COOKIE, parseFavorites, serializeFavorites } from "./favorites"

/** Mudou a lista (corações). O número do menu espera COUNTED, disparado quando o coração chega lá. */
const CHANGED = "sf:favorites"
const COUNTED = "sf:favorites-count"
const YEAR = 60 * 60 * 24 * 365

const raw = () => document.cookie.split("; ").find((c) => c.startsWith(`${FAVORITES_COOKIE}=`))?.slice(FAVORITES_COOKIE.length + 1) ?? ""
const on = (event: string) => (cb: () => void) => {
  window.addEventListener(event, cb)
  return () => window.removeEventListener(event, cb)
}
const onChanged = on(CHANGED)
const onCounted = on(COUNTED)

export const readFavorites = () => parseFavorites(raw())
export const countFavorites = () => window.dispatchEvent(new Event(COUNTED))

export function writeFavorites(list: string[]) {
  const secure = location.protocol === "https:" ? "; secure" : ""
  document.cookie = `${FAVORITES_COOKIE}=${serializeFavorites(list)}; path=/; max-age=${YEAR}; samesite=lax${secure}`
  window.dispatchEvent(new Event(CHANGED))
}

export const useIsFavorite = (handle: string) => parseFavorites(useSyncExternalStore(onChanged, raw, () => "")).includes(handle)
/** `initial` vem do servidor, para o número já sair na primeira pintura */
export const useFavoriteCount = (initial = "") => parseFavorites(useSyncExternalStore(onCounted, raw, () => initial)).length
