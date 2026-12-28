import type { Metadata } from "next"
import { Notice } from "@/components/demo/notice"

export const metadata: Metadata = { title: "Conta" }

export default function Page() {
  return <Notice title="Conta de cliente" text="Na loja completa, aqui ficam cadastro, endereços e pedidos. Esta demonstração não pede nem guarda dados pessoais." />
}
