import "server-only"
import type { Entry } from "@/components/demo/catalog"
import { ProductCard } from "@/components/product/product-card"
import { inStock, priceOf, type Product } from "@/lib/medusa/catalog"
import { getTheme } from "@/themes"

/** Cartões prontos no HTML + o que o navegador precisa para filtrar e ordenar. */
export const toEntries = (products: Product[], first = 4): Entry[] => products.map((p, i) => ({
  id: p.handle,
  price: priceOf(p)?.amount ?? 0,
  created: String(p.created_at),
  stock: (p.variants ?? []).some(inStock),
  words: [p.title, p.subtitle, p.description, p.material, ...(p.categories ?? []).map((c) => c.name)].filter(Boolean).join(" "),
  card: <ProductCard product={p} theme={getTheme("orvalia")} priority={i < first} />,
}))

export function Nothing({ children }: { children: React.ReactNode }) {
  const { Mark } = getTheme("orvalia")
  return <>{Mark && <Mark className="bt-mark" facetas />}{children}</>
}
