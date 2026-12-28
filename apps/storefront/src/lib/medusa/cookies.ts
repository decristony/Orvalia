import "server-only"
import { cookies } from "next/headers"

const CART = "_sf_cart"
const AUTH = "_sf_jwt"
// Cookie Secure só com https: em produção sobre http (ex.: loja local) o navegador recusa o cookie e o carrinho some.
const secure = process.env.NODE_ENV === "production" && !/^http:\/\//.test(process.env.NEXT_PUBLIC_BASE_URL ?? "https://")
const base = { httpOnly: true, sameSite: "lax" as const, secure, path: "/" }

export async function getCartId() {
  return (await cookies()).get(CART)?.value
}
export async function setCartId(id: string) {
  ;(await cookies()).set(CART, id, { ...base, maxAge: 60 * 60 * 24 * 30 })
}
export async function clearCartId() {
  ;(await cookies()).delete(CART)
}

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const t = (await cookies()).get(AUTH)?.value
  return t ? { authorization: `Bearer ${t}` } : {}
}
export async function setAuthToken(token: string) {
  ;(await cookies()).set(AUTH, token, { ...base, maxAge: 60 * 60 * 24 * 7 })
}
export async function clearAuthToken() {
  ;(await cookies()).delete(AUTH)
}
