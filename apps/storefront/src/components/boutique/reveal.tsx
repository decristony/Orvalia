"use client"
import { useEffect } from "react"

/**
 * Transição entre seções onde o navegador ainda não anima pela rolagem (o CSS do tema cuida dos outros).
 * Só esconde o que está abaixo da tela e só depois que o script rodou: sem script, nada some.
 */
export function Reveal() {
  useEffect(() => {
    if (CSS.supports("animation-timeline: view()") || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const secs = [...document.querySelectorAll<HTMLElement>("[data-sec]")].filter((e) => e.getBoundingClientRect().top > innerHeight)
    const io = new IntersectionObserver((all) => all.forEach((e) => {
      if (!e.isIntersecting) return
      ;(e.target as HTMLElement).dataset.in = "true"
      io.unobserve(e.target)
    }), { rootMargin: "0px 0px -12% 0px" })
    secs.forEach((e) => { e.dataset.in = "false"; io.observe(e) })
    return () => { io.disconnect(); secs.forEach((e) => delete e.dataset.in) }
  }, [])
  return null
}
