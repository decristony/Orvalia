const HEART = '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/></svg>'

const visible = (e: Element) => {
  const r = e.getBoundingClientRect()
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight
}

/** O coração sobe da peça e pousa em Favoritos no menu. Sem menu à vista, ou com menos movimento, resolve na hora. */
export async function flyHeart(from: Element) {
  const target = [...document.querySelectorAll("[data-fav-target]")].find(visible)
  if (!target || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const a = from.getBoundingClientRect(), b = target.getBoundingClientRect()
  const heart = document.createElement("span")
  heart.className = "bt-flying-heart"
  heart.setAttribute("aria-hidden", "true")
  heart.innerHTML = HEART
  document.body.append(heart)
  const x0 = a.left + a.width / 2 - 13, y0 = a.top + a.height / 2 - 13, x1 = b.left + b.width / 2 - 13, y1 = b.top + b.height / 2 - 13
  const xm = x0 + (x1 - x0) * 0.35, ym = Math.min(y0, y1) + Math.abs(y1 - y0) * 0.1 - 36
  try {
    await heart.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(.5)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 30}px) scale(1.25) rotate(-10deg)`, opacity: 1, offset: 0.28, easing: "cubic-bezier(.4,0,.6,1)" },
        { transform: `translate(${xm}px, ${Math.max(8, ym)}px) scale(1.05) rotate(8deg)`, opacity: 1, offset: 0.55, easing: "cubic-bezier(.4,0,.8,.6)" },
        { transform: `translate(${x1}px, ${y1}px) scale(.55)`, opacity: 0.9 },
      ],
      { duration: 700 }
    ).finished
  } finally {
    heart.remove()
  }
  target.animate([{ transform: "scale(1)" }, { transform: "scale(1.3)" }, { transform: "scale(.94)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" })
}
