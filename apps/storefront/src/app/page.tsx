import Link from "next/link"
import { Explore } from "@/components/app/explore"
import { Showcase, type Slide } from "@/components/app/showcase"
import { Reveal } from "@/components/boutique/reveal"
import { Band, Circles } from "@/components/boutique/sections"
import { Stage } from "@/components/boutique/stage"
import { Hero } from "@/components/home/hero"
import { MiddleBanner } from "@/components/home/middle-banner"
import { ProductGrid } from "@/components/product/product-card"
import { RichText } from "@/components/rich-text"
import { getAppearance, rich, text, type Banner } from "@/lib/appearance"
import { getProduct, listCategories, listCollections, listProducts, priceOf } from "@/lib/medusa/catalog"
import { richToPlain } from "@/lib/rich-text/types"
import { getTheme, type ThemeDefinition } from "@/themes"
import type { HomeSection } from "@/themes/types"

export async function generateMetadata() {
  const a = await getAppearance()
  const description = richToPlain(rich(a, "home_intro")).slice(0, 160) || undefined
  return { title: { absolute: a.store_name }, description }
}

/** Banner que leva a um produto ganha nome, preço e miniatura dele. */
async function toSlide(b: Banner, storeName: string): Promise<Slide> {
  const handle = b.link?.match(/^\/produto\/([^/?#]+)/)?.[1]
  const product = handle ? await getProduct(handle).catch(() => null) : null
  const price = product && priceOf(product)
  return {
    id: b.id,
    image: b.image.url,
    alt: b.alt,
    title: b.title || product?.title || storeName,
    subtitle: b.subtitle ?? "",
    link: b.link || "/busca",
    button: b.button_label || "Ver produto",
    word: product?.categories?.[0]?.name ?? storeName,
    thumb: product?.thumbnail ?? b.image.url,
    product: product && price ? { title: product.title, ...price } : null,
  }
}

/** Página inicial: as seções e a ordem vêm do tema; o conteúdo vem do painel e do catálogo. */
export default async function Home() {
  const appearance = await getAppearance()
  const theme = getTheme(appearance.theme)
  const [news, categories, collections] = await Promise.all([
    listProducts({ sort: "novidades", limit: theme.newCount }),
    listCategories(),
    listCollections(),
  ])
  const slides = theme.hero === "showcase" ? await Promise.all((appearance.banners["home-hero"] ?? []).map((b) => toSlide(b, appearance.store_name))) : []
  const title = text(appearance, "home_title") || appearance.store_name

  const sections: Record<HomeSection, () => React.ReactNode> = {
    hero: () => {
      if (theme.hero === "stage") {
        const banners = appearance.banners["home-hero"] ?? []
        return banners.length ? <Stage banners={banners} mark={theme.Mark && <theme.Mark facetas />} /> : <Hero banners={[]} variant="full-bleed" fallbackTitle={title} />
      }
      if (theme.hero !== "showcase") return <Hero banners={appearance.banners["home-hero"] ?? []} variant={theme.hero} fallbackTitle={title} />
      return slides.length ? <Showcase slides={slides} /> : <Hero banners={[]} variant="full-bleed" fallbackTitle={title} />
    },
    circles: () => <Circles banners={appearance.banners["home-categories"] ?? []} />,
    offer: () => <Band kind="offer" banner={appearance.banners["home-offer"]?.[0]} />,
    gift: () => <Band kind="gift" banner={appearance.banners["home-gift"]?.[0]} />,
    explore: () => <Explore banners={appearance.banners["home-cards"] ?? []} />,
    intro: () => {
      const intro = rich(appearance, "home_intro")
      if (!richToPlain(intro)) return null
      const { Mark } = theme
      if (Mark) {
        return (
          <section className="sf-container bt-intro">
            <span className="bt-gem"><Mark facetas /></span>
            <RichText doc={intro} />
          </section>
        )
      }
      return (
        <section className="sf-container py-12">
          <RichText doc={intro} className="max-w-2xl space-y-3 text-lg" />
        </section>
      )
    },
    categories: () => {
      const top = categories.filter((c) => !c.parent_category_id).slice(0, 8)
      if (!top.length) return null
      return (
        <section className="sf-container py-10" aria-labelledby="home-cats">
          <h2 id="home-cats" className="sf-heading mb-5 text-2xl md:text-3xl">Categorias</h2>
          <ul className="flex flex-wrap gap-3">
            {top.map((c) => (
              <li key={c.id}>
                <Link href={`/categoria/${c.handle}`} className="sf-btn sf-btn-ghost">{c.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      )
    },
    new: () => (
      <section className="sf-container py-10" aria-labelledby="home-new">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 id="home-new" className="sf-heading text-2xl md:text-3xl">{theme.boutique ? "Chegaram agora" : appearance.banners["home-hero"]?.length ? title : "Novidades"}</h2>
          {news.count > news.products.length && <Link href="/busca?ordem=novidades" className="sf-link text-sm">Ver todos</Link>}
        </div>
        {news.products.length ? (
          <ProductGrid products={news.products} theme={theme as ThemeDefinition} priorityFirst={appearance.banners["home-hero"]?.length ? 0 : 2} />
        ) : (
          <p className="text-muted">Os produtos aparecem aqui assim que forem publicados no painel.</p>
        )}
      </section>
    ),
    middle: () => <MiddleBanner banner={appearance.banners["home-middle"]?.[0]} />,
    collections: () =>
      collections.length ? (
        <section className="sf-container py-10" aria-labelledby="home-cols">
          <h2 id="home-cols" className="sf-heading mb-5 text-2xl md:text-3xl">Coleções</h2>
          <ul className="grid gap-3 md:grid-cols-3">
            {collections.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link href={`/colecao/${c.handle}`} className="sf-card bg-surface sf-heading block p-6 text-xl hover:underline">{c.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null,
  }

  return <>{theme.boutique && <Reveal />}{theme.home.map((s) => <div key={s} data-sec={s}>{sections[s]()}</div>)}</>
}
