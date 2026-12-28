"use client"
import { useEffect } from "react"
import { countFavorites, readFavorites, writeFavorites } from "@/lib/favorites-store"

/** Peça que saiu da loja some da lista; tira também do cookie, senão o número do menu não bate com a página. */
export function PruneFavorites({ gone }: { gone: string }) {
  useEffect(() => {
    if (!gone) return
    const out = gone.split(".")
    writeFavorites(readFavorites().filter((h) => !out.includes(h)))
    countFavorites()
  }, [gone])
  return null
}
