"use client"
import { useSyncExternalStore, type ReactNode } from "react"
import { readFavorites } from "@/lib/favorites-store"
import { GRID } from "./catalog"

const subscribe = (cb: () => void) => { window.addEventListener("sf:favorites", cb); return () => window.removeEventListener("sf:favorites", cb) }

/** Favoritos na ordem em que foram guardados. `null` = o navegador ainda não leu a lista. */
export function Favorites({ cards, empty }: { cards: Record<string, ReactNode>; empty: ReactNode }) {
  const saved = useSyncExternalStore<string | null>(subscribe, () => readFavorites().join("."), () => null)
  if (saved === null) return <div className="min-h-[50vh]" />
  const list = saved.split(".").filter((h) => cards[h])
  return list.length ? <ul className={GRID}>{list.map((h) => <li key={h}>{cards[h]}</li>)}</ul> : empty
}
