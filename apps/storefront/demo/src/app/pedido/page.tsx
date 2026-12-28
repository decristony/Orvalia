import type { Metadata } from "next"
import { Notice } from "@/components/demo/notice"

export const metadata: Metadata = { title: "Acompanhar pedido" }

export default function Page() {
  return <Notice title="Acompanhar pedido" text="Na loja completa, a pessoa acompanha a entrega com o número do pedido e o e-mail. Esta demonstração não recebe pedidos." />
}
