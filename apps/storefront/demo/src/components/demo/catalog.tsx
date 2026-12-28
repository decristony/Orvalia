"use client"
import { useSearchParams } from "next/navigation"
import { Suspense, type ReactNode } from "react"
import { CatalogFilters } from "@/components/catalog/filters"
import { catalogParams } from "@/lib/search-params"

export type Entry = { id: string; price: number; created: string; stock: boolean; words: string; card: ReactNode }
type Props = { basePath: string; entries: Entry[]; title: string; above?: ReactNode; intro?: ReactNode; empty: ReactNode }

const plain = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
export const GRID = "grid gap-x-4 gap-y-8 md:gap-x-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4"

/** Lista de peças com busca, filtro e ordenação no navegador; as regras são as mesmas do servidor da loja. */
function View({ basePath, entries, title, above, intro, empty, params }: Props & { params: Record<string, string> }) {
  const { raw, list: f } = catalogParams(params)
  const words = plain(f.q ?? "").split(/\s+/).filter(Boolean)
  const found = entries.filter((e) => words.every((w) => plain(e.words).includes(w)) && (f.min == null || e.price >= f.min) && (f.max == null || e.price <= f.max) && (!f.in_stock || e.stock))
  if (f.sort === "novidades") found.sort((a, b) => b.created.localeCompare(a.created))
  if (f.sort === "menor-preco") found.sort((a, b) => a.price - b.price)
  if (f.sort === "maior-preco") found.sort((a, b) => b.price - a.price)
  return (
    <div className="sf-container py-8">
      {above}
      <h1 className="sf-display mb-6 text-4xl md:text-5xl">{raw.q ? `Resultados para “${raw.q}”` : title}</h1>
      {basePath === "/busca" && (
        <form key={raw.q} action="/busca" role="search" className="mb-6 flex max-w-xl gap-2 md:hidden">
          <label htmlFor="q-mobile" className="sr-only">Buscar produtos</label>
          <input id="q-mobile" name="q" type="search" defaultValue={raw.q} className="sf-field" placeholder="O que você procura?" />
          <button className="sf-btn">Buscar</button>
        </form>
      )}
      {intro}
      <CatalogFilters key={JSON.stringify(raw)} basePath={basePath} params={raw} count={found.length} compact sortButtons />
      <div className="py-8">
        <h2 className="sr-only">Produtos</h2>
        {found.length ? <ul className={GRID}>{found.map((e) => <li key={e.id}>{e.card}</li>)}</ul> : <div className="py-10 text-center">{empty}</div>}
      </div>
    </div>
  )
}

function FromUrl(props: Props) {
  return <View {...props} params={Object.fromEntries(useSearchParams())} />
}

export function Catalog(props: Props) {
  return <Suspense fallback={<View {...props} params={{}} />}><FromUrl {...props} /></Suspense>
}
