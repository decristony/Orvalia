"use client"

import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import { toggleFavorite } from "@/lib/favorites"
import { countFavorites, readFavorites, useIsFavorite, writeFavorites } from "@/lib/favorites-store"
import { flyHeart } from "../boutique/fly-heart"
import { HeartIcon } from "./icons"

export function FavoriteButton({ handle, title, className = "" }: { handle: string; title: string; className?: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const on = useIsFavorite(handle)
  /** Só depois de um toque: ao abrir a página, coração já marcado não se mexe. O tema decide a animação. */
  const [just, setJust] = useState<"on" | "off">()

  async function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const button = e.currentTarget
    const list = toggleFavorite(readFavorites(), handle)
    const added = list.includes(handle)
    writeFavorites(list)
    setJust(added ? "on" : "off")
    if (added) await flyHeart(button).catch(() => {})
    countFavorites()
    if (pathname === "/favoritos") router.refresh()
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={on} aria-label={`Favoritar ${title}`} data-just={just} className={`sf-fav grid h-11 w-11 place-items-center rounded-full transition-transform active:scale-90 ${className}`}>
      <HeartIcon filled={on} size={20} />
    </button>
  )
}
