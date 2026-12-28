/**
 * Clientes e pedidos inventados, usados pela área do cliente e pelo painel da demonstração.
 * As datas são contadas para trás a partir de hoje, para os gráficos nunca ficarem vazios.
 */
export type Peca = { id: string; sku: string; title: string; variant: string; handle: string; thumbnail: string; unit: number; productId?: string }
export type Pessoa = { id: string; first_name: string; last_name: string; email: string; phone: string; days: number; account: boolean; address: Endereco }
export type Endereco = { id: string; first_name: string; last_name: string; address_1: string; address_2: string; city: string; province: string; postal_code: string }
export type Pedido = {
  id: string; display_id: number; created_at: string; pessoa: Pessoa; status: string; payment_status: string; fulfillment_status: string
  currency_code: string; items: (Peca & { quantity: number; total: number })[]; subtotal: number; shipping_total: number; total: number; tracking: { code: string; url: null }[]
}

const p = (n: number, first_name: string, last_name: string, email: string, days: number, account: boolean, address_1: string, address_2: string, city: string, province: string, postal_code: string): Pessoa => ({
  id: `cus_demo_${n}`, first_name, last_name, email: `${email}@exemplo.com`, phone: "", days, account,
  address: { id: `end_demo_${n}`, first_name, last_name, address_1, address_2, city, province, postal_code },
})
/** A primeira é a conta de demonstração (user / user). */
export const pessoas: Pessoa[] = [
  p(1, "Cliente", "Exemplo", "cliente", 74, true, "Rua Exemplo, 100", "Apto 12 — Centro", "São Paulo", "SP", "01000-000"),
  p(2, "Lívia", "Amostra", "livia", 61, true, "Avenida Modelo, 250", "Jardim Exemplo", "Curitiba", "PR", "80000-000"),
  p(3, "Renata", "Modelo", "renata", 48, true, "Rua da Demonstração, 31", "Casa 2 — Vila Teste", "Belo Horizonte", "MG", "30000-000"),
  p(4, "Paulo", "Teste", "paulo", 33, false, "Quadra Exemplo, 8", "Asa Modelo", "Brasília", "DF", "70000-000"),
  p(5, "Joana", "Fictícia", "joana", 26, true, "Rua Amostra, 77", "Boa Vista", "Recife", "PE", "50000-000"),
  p(6, "Bianca", "Exemplar", "bianca", 12, false, "Travessa Modelo, 5", "Centro", "Florianópolis", "SC", "88000-000"),
]

/** [dias atrás, hora, pessoa, peças, situação]. Situação: n = aguardando pagamento, p = pago, e = enviado, r = entregue, c = cancelado */
const LISTA: [number, number, number, [string, number][], "n" | "p" | "e" | "r" | "c"][] = [
  [58, 20, 1, [["ARG-O", 1]], "r"],
  [44, 11, 3, [["COG-O", 1], ["BRN-O", 1]], "r"],
  [36, 15, 2, [["PUI-R", 1]], "r"],
  [29, 10, 1, [["ANO-O16", 1]], "r"],
  [27, 19, 4, [["COB-O", 1]], "r"],
  [25, 13, 5, [["BRC-R", 1], ["ARG-O", 1]], "r"],
  [22, 21, 2, [["ANE-R16", 1]], "c"],
  [20, 9, 3, [["PUN-O", 1]], "r"],
  [18, 16, 5, [["COC-O", 1]], "r"],
  [16, 12, 4, [["BRV-O", 1], ["COG-O", 1]], "r"],
  [14, 18, 2, [["ANH-R16", 1]], "r"],
  [12, 14, 6, [["ARG-O", 2]], "r"],
  [10, 20, 3, [["ANS-R18", 1]], "r"],
  [8, 11, 5, [["PUL-O", 1], ["BRN-O", 1]], "e"],
  [6, 17, 1, [["COG-O", 1], ["BRN-O", 1]], "e"],
  [5, 10, 6, [["BRC-R", 1]], "e"],
  [3, 22, 2, [["COB-R", 1], ["ARG-O", 1]], "p"],
  [2, 13, 4, [["ANO-O18", 1]], "p"],
  [1, 9, 3, [["PUI-R", 1], ["BRV-O", 1]], "p"],
  [1, 19, 5, [["ARG-O", 1]], "n"],
  [0, 0, 1, [["ANE-O16", 1]], "p"],
]
const SITUACAO = { n: ["pending", "authorized", "not_fulfilled"], p: ["pending", "captured", "not_fulfilled"], e: ["pending", "captured", "shipped"], r: ["completed", "captured", "delivered"], c: ["canceled", "canceled", "not_fulfilled"] }
const PRIMEIRO = 1024
export const IDS = LISTA.map((_, i) => `pedido-${PRIMEIRO + i}`)

/** Do mais novo para o mais antigo. */
export function criarPedidos(pecas: Peca[], agora = new Date()): Pedido[] {
  const porSku = new Map(pecas.map((x) => [x.sku, x]))
  return LISTA.map(([dias, hora, quem, lista, s], i) => {
    const data = new Date(agora.getTime() - dias * 86400000)
    // O pedido de hoje é de 40 minutos atrás, para nunca cair no futuro
    if (dias) data.setHours(hora, (i * 17) % 60, 0, 0)
    else data.setMinutes(data.getMinutes() - 40)
    const items = lista.map(([sku, quantity]) => {
      const x = porSku.get(sku)
      if (!x) throw new Error(`Peça ${sku} saiu do catálogo: ajuste demo/dados/pedidos.ts`)
      return { ...x, quantity, total: x.unit * quantity }
    })
    const subtotal = items.reduce((t, x) => t + x.total, 0), shipping_total = subtotal >= 300 ? 0 : 18.9
    const [status, payment_status, fulfillment_status] = SITUACAO[s]
    return {
      id: IDS[i], display_id: PRIMEIRO + i, created_at: data.toISOString(), pessoa: pessoas[quem - 1], status, payment_status, fulfillment_status, currency_code: "brl",
      items, subtotal, shipping_total, total: Math.round((subtotal + shipping_total) * 100) / 100, tracking: s === "e" || s === "r" ? [{ code: `EXEMPLO${PRIMEIRO + i}BR`, url: null }] : [],
    }
  }).reverse()
}
