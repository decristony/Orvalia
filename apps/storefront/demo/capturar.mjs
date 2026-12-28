/**
 * Fotografa o catálogo de uma loja rodando (produtos, categorias, aparência e fotos) para a demonstração estática.
 * Uso: MEDUSA_BACKEND_URL=http://localhost:9000 CHAVE=pk_... LOJA=http://localhost:8000 node demo/capturar.mjs
 * A chave só é usada na leitura e não vai para os arquivos.
 */
import { mkdir, readdir, rm, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const aqui = path.dirname(fileURLToPath(import.meta.url))
const API = (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/$/, "")
const LOJA = (process.env.LOJA || "http://localhost:8000").replace(/\/$/, "")
if (!process.env.CHAVE) throw new Error("Informe CHAVE (chave publicável da loja).")

const ler = async (rota, q = {}) => {
  const r = await fetch(`${API}${rota}?${new URLSearchParams(q)}`, { headers: { "x-publishable-api-key": process.env.CHAVE } })
  if (!r.ok) throw new Error(`${rota}: ${r.status} ${await r.text()}`)
  return r.json()
}

/** Só os campos que a loja mostra */
const so = (o, ...campos) => Object.fromEntries(campos.map((c) => [c, o[c] ?? null]))

const { regions } = await ler("/store/regions", { fields: "id,name,currency_code,*countries" })
const regiao = regions.find((r) => r.countries?.some((c) => c.iso_2 === "br")) ?? regions[0]
const { products } = await ler("/store/products", {
  region_id: regiao.id, limit: 200,
  fields: "id,handle,title,subtitle,description,thumbnail,material,created_at,collection_id,*images,*options,*options.values,*variants,*variants.options,*variants.images,*variants.calculated_price,variants.inventory_quantity,variants.manage_inventory,variants.allow_backorder,*categories",
})
const { product_categories } = await ler("/store/product-categories", { fields: "id,name,handle,description,rank,parent_category_id", limit: 200 })
const { collections } = await ler("/store/collections", { fields: "id,title,handle", limit: 100 })
const { appearance } = await ler("/store/storefront/appearance")

const dados = {
  regions: [{ id: regiao.id, name: regiao.name, currency_code: regiao.currency_code, countries: [{ iso_2: "br" }] }],
  products: products.map((p) => ({
    ...so(p, "id", "handle", "title", "subtitle", "description", "thumbnail", "material", "created_at", "collection_id"),
    images: p.images.map((i) => so(i, "id", "url", "rank")),
    options: p.options.map((o) => ({ ...so(o, "id", "title"), values: o.values.map((v) => so(v, "value")) })),
    categories: p.categories.map((c) => so(c, "id", "name", "handle")),
    variants: p.variants.map((v) => ({
      ...so(v, "id", "title", "sku", "manage_inventory", "allow_backorder", "inventory_quantity"),
      options: v.options.map((o) => so(o, "option_id", "value")),
      images: (v.images ?? []).map((i) => so(i, "url")),
      calculated_price: so(v.calculated_price, "calculated_amount", "original_amount", "currency_code"),
    })),
  })),
  product_categories,
  collections,
  appearance,
}

// Cada foto vira um arquivo local com a largura no nome (o carregador de imagens usa esse número)
const pasta = path.join(aqui, "fotos")
await mkdir(pasta, { recursive: true })
for (const f of await readdir(pasta)) await rm(path.join(pasta, f))
let texto = JSON.stringify(dados)
const urls = [...new Set(texto.match(/https?:\/\/[^"\\]+\.(?:webp|jpe?g|png|avif)/g) ?? [])]
for (const [i, url] of urls.entries()) {
  const buf = Buffer.from(await (await fetch(url)).arrayBuffer())
  const { width } = await sharp(buf).metadata()
  const nome = `${String(i + 1).padStart(2, "0")}_${width}.webp`
  // Já em webp entra como está; o resto é convertido
  await writeFile(path.join(pasta, nome), /\.webp$/.test(url) ? buf : await sharp(buf).webp({ quality: 88 }).toBuffer())
  texto = texto.replaceAll(`"${url}"`, `"/fotos/${nome}"`)
}
if (/localhost|127\.0\.0\.1/.test(texto)) throw new Error("Sobrou endereço local nos dados.")
await mkdir(path.join(aqui, "dados"), { recursive: true })
await writeFile(path.join(aqui, "dados", "loja.json"), JSON.stringify(JSON.parse(texto), null, 1) + "\n")

const icones = path.join(aqui, "public", "icones")
await mkdir(icones, { recursive: true })
for (const [rota, nome] of [["/icon", "aba"], ["/api/icone/180", "180"], ["/api/icone/192", "192"], ["/api/icone/512", "512"]]) {
  const r = await fetch(LOJA + rota)
  if (!r.ok) throw new Error(`${rota}: ${r.status}`)
  await writeFile(path.join(icones, `${nome}.png`), Buffer.from(await r.arrayBuffer()))
}
console.log(`${products.length} produtos, ${urls.length} fotos`)
