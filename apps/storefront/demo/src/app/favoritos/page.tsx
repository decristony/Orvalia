import type { Metadata } from "next"
import Link from "next/link"
import { Favorites } from "@/components/demo/favorites"
import { Nothing, toEntries } from "@/lib/demo/entries"
import { listProducts } from "@/lib/medusa/catalog"

export const metadata: Metadata = { title: "Favoritos" }

export default async function FavoritesPage() {
  const { products } = await listProducts({ limit: 200 })
  return (
    <div className="sf-container py-8 md:py-12">
      <h1 className="sf-display mb-8 text-4xl">Favoritos</h1>
      <Favorites
        cards={Object.fromEntries(toEntries(products, 0).map((e) => [e.id, e.card]))}
        empty={<div className="py-12 text-center"><Nothing><p className="mb-8 text-lg">Toque no coração de uma peça para guardar aqui.</p><Link href="/busca" className="sf-btn">Ver peças</Link></Nothing></div>}
      />
    </div>
  )
}
